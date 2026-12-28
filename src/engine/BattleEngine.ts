import { AudioEngine } from '../audio/AudioEngine';
import { BattleAttuneAction, BattleDef, GameState, SettingsState } from '../types';

export type BattlePhase = 'menu' | 'attune_menu' | 'strike_timing' | 'invoke_anim' | 'dodge' | 'resolving';

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: 'ember' | 'shard' | 'ring_dot' | 'memory_orb' | 'petal';
  life: number;
  maxLife: number;
  color: string;
  angle?: number;
  spin?: number;
}

interface Afterimage {
  x: number;
  y: number;
  alpha: number;
}

export interface BattleResult {
  outcome: 'soothed' | 'shattered' | 'defeated';
  invokeUsed: number;
  empathyGained: number;
  resolveGained: number;
  endingHp: number;
}

export class BattleEngine {
  public def: BattleDef;
  public phase: BattlePhase = 'menu';
  public bossHp: number;
  public soothe = 0;
  public playerHp: number;
  public playerMaxHp: number;
  public teaCount: number;
  public turnNumber = 0;
  public invokeUsedThisBattle = 0;
  public empathyGained = 0;
  public resolveGained = 0;
  public usedAttuneIds = new Set<string>();
  public narration: string;

  // Arena bounds (centered in canvas, computed on render/update)
  public box = { x: 0, y: 0, w: 300, h: 210 };
  public soul = { x: 0, y: 0, r: 7, invuln: 0, dashCd: 0, dashTimer: 0, dashVx: 0, dashVy: 0 };
  public projectiles: Projectile[] = [];
  public afterimages: Afterimage[] = [];
  public dodgeTimer = 0;
  public dodgeDuration = 6.2;
  private spawnAccum = 0;
  private patternIndex = 0;

  // Strike timing mini-game
  public strikeCursor = 0; // 0..1
  public strikeDir = 1;
  public strikeHitFlash = 0;

  // Invoke animation
  public invokeTimer = 0;
  public bossShake = 0;
  public playerHurtFlash = 0;
  public screenFlash = 0;
  public screenFlashColor = '#f6cf86';

  private audio: AudioEngine;
  private settings: SettingsState;
  private gameState: GameState;
  private onComplete: (result: BattleResult) => void;
  private onUiUpdate: () => void;
  private time = 0;
  private finaleStage = 1;

  constructor(
    def: BattleDef,
    state: GameState,
    settings: SettingsState,
    audio: AudioEngine,
    onUiUpdate: () => void,
    onComplete: (result: BattleResult) => void
  ) {
    this.def = def;
    this.gameState = state;
    this.settings = settings;
    this.audio = audio;
    this.onUiUpdate = onUiUpdate;
    this.onComplete = onComplete;

    this.bossHp = def.maxHp;
    this.playerMaxHp = settings.gentleFlame ? Math.max(150, state.maxHp) : state.maxHp;
    this.playerHp = Math.min(this.playerMaxHp, Math.max(state.hp, Math.floor(this.playerMaxHp * 0.65)));
    this.teaCount = state.teaCount;
    this.narration = def.introLine;

    this.audio.setTheme(def.music);
  }

  public isSootheReady(): boolean {
    return this.soothe >= this.def.sootheTarget;
  }

  public getAvailableAttuneActions(): BattleAttuneAction[] {
    const phaseNum = this.soothe >= 55 || this.turnNumber >= 2 ? 1 : 0;
    return this.def.attuneActions.filter((a) => {
      if (a.once && this.usedAttuneIds.has(a.id)) return false;
      if (a.minPhase && phaseNum < a.minPhase) return false;
      if (a.requiresLore && !this.gameState.loreUnlocked.includes(a.requiresLore)) return false;
      return true;
    });
  }

  public openAttuneMenu(): void {
    if (this.phase !== 'menu') return;
    this.audio.playSfx('ui_select');
    this.phase = 'attune_menu';
    this.onUiUpdate();
  }

  public backToMenu(): void {
    if (this.phase !== 'attune_menu') return;
    this.audio.playSfx('ui_hover');
    this.phase = 'menu';
    this.onUiUpdate();
  }

  public startStrike(): void {
    if (this.phase !== 'menu') return;
    this.audio.playSfx('ui_select');
    this.strikeCursor = 0.05;
    this.strikeDir = 1;
    this.phase = 'strike_timing';
    this.narration = 'Press [SPACE / E] or Click when the ember crosses the golden center!';
    this.onUiUpdate();
  }

  public confirmStrike(): void {
    if (this.phase !== 'strike_timing') return;
    const dist = Math.abs(this.strikeCursor - 0.5);
    const crit = dist < 0.075;
    const good = dist < 0.2;
    const dmg = crit ? 34 : good ? 22 : 12;

    this.bossHp = Math.max(0, this.bossHp - dmg);
    this.bossShake = crit ? 0.5 : 0.3;
    this.resolveGained += 1;

    if (crit) {
      this.audio.playSfx('crit');
      this.narration = `Perfect Resonance! Your own flame rings true for ${dmg} damage!`;
      if (this.def.isFinale) {
        this.soothe = Math.min(this.def.sootheTarget, this.soothe + 16);
      }
    } else {
      this.audio.playSfx('strike');
      this.narration = `You swing your lantern-arc cleanly for ${dmg} damage.`;
      if (this.def.isFinale) {
        this.soothe = Math.min(this.def.sootheTarget, this.soothe + 10);
      }
    }

    this.checkFinaleMusicShift();

    if (this.bossHp <= 0) {
      this.finishBattle('shattered');
    } else {
      this.beginDodgePhase();
    }
  }

  public triggerInvoke(): void {
    if (this.phase !== 'menu') return;

    if (this.def.isFinale) {
      // Heartbreaking ludonarrative moment: Auren IS across from you!
      this.audio.playSfx('puzzle_fail');
      this.narration = this.def.invokeQuotes[0];
      this.onUiUpdate();
      return;
    }

    this.invokeUsedThisBattle += 1;
    this.audio.playSfx('invoke');
    this.phase = 'invoke_anim';
    this.invokeTimer = 1.4;
    this.screenFlash = 0.85;
    this.screenFlashColor = '#8fd0ff';

    const quote = this.def.invokeQuotes[Math.min(this.invokeUsedThisBattle - 1, this.def.invokeQuotes.length - 1)];
    this.narration = quote;

    // Powerful damage + small shield/heal
    const dmg = 48;
    this.bossHp = Math.max(0, this.bossHp - dmg);
    this.playerHp = Math.min(this.playerMaxHp, this.playerHp + 14);
    this.bossShake = 0.6;
    this.onUiUpdate();
  }

  public chooseAttune(action: BattleAttuneAction): void {
    if (this.phase !== 'attune_menu') return;
    this.audio.playSfx('catch_orb');
    this.usedAttuneIds.add(action.id);
    this.soothe = Math.min(this.def.sootheTarget, this.soothe + action.progressGain);
    this.empathyGained += action.empathyGain;
    this.resolveGained += 1;
    this.screenFlash = 0.45;
    this.screenFlashColor = '#86ecc4';

    const reaction = action.bossReaction ? `\n${action.bossReaction}` : '';
    this.narration = `${action.responseLines.join(' ')}${reaction}`;
    this.checkFinaleMusicShift();

    if (this.isSootheReady() && !this.def.isFinale) {
      this.narration += '\n(The spirit\'s storm is calming—select RELEASE to let it rest!)';
    }
    this.beginDodgePhase();
  }

  public triggerRelease(): void {
    if (this.phase !== 'menu' || !this.isSootheReady()) return;
    this.audio.playSfx('bell_great');
    this.screenFlash = 1.0;
    this.screenFlashColor = '#f9dca0';
    this.finishBattle('soothed');
  }

  public useTea(): void {
    if (this.phase !== 'menu' || this.teaCount <= 0) return;
    this.teaCount -= 1;
    const heal = Math.round(this.playerMaxHp * 0.45);
    this.playerHp = Math.min(this.playerMaxHp, this.playerHp + heal);
    this.audio.playSfx('heal');
    this.narration = `You sip Talia's warm chamomile tea. Restored ${heal} warmth. (${this.teaCount} left)`;
    this.beginDodgePhase();
  }

  private checkFinaleMusicShift(): void {
    if (!this.def.isFinale) return;
    const progress = Math.max(this.soothe / this.def.sootheTarget, 1 - this.bossHp / this.def.maxHp);
    if (progress >= 0.72 && this.finaleStage < 3) {
      this.finaleStage = 3;
      this.audio.setTheme('finale_3');
    } else if (progress >= 0.35 && this.finaleStage < 2) {
      this.finaleStage = 2;
      this.audio.setTheme('finale_2');
    }
  }

  private beginDodgePhase(): void {
    this.phase = 'dodge';
    this.turnNumber += 1;
    this.projectiles = [];
    this.afterimages = [];
    this.spawnAccum = 0;
    this.patternIndex = (this.turnNumber - 1) % 3;
    this.dodgeDuration = this.def.isFinale && this.finaleStage === 3 ? 5.2 : 6.0;
    this.dodgeTimer = this.dodgeDuration;
    this.soul.x = this.box.x + this.box.w / 2;
    this.soul.y = this.box.y + this.box.h / 2;
    this.soul.invuln = 0.4;
    this.soul.dashCd = 0;
    this.soul.dashTimer = 0;
    this.onUiUpdate();
  }

  private finishBattle(outcome: 'soothed' | 'shattered' | 'defeated'): void {
    this.phase = 'resolving';
    this.projectiles = [];
    this.onUiUpdate();
    setTimeout(() => {
      this.onComplete({
        outcome,
        invokeUsed: this.invokeUsedThisBattle,
        empathyGained: this.empathyGained,
        resolveGained: this.resolveGained,
        endingHp: this.playerHp,
      });
    }, 950);
  }

  public update(
    dt: number,
    canvasW: number,
    canvasH: number,
    input: { mx: number; my: number; dashPressed: boolean; confirmPressed: boolean; touchTarget?: { x: number; y: number } | null }
  ): void {
    this.time += dt;
    if (this.bossShake > 0) this.bossShake = Math.max(0, this.bossShake - dt);
    if (this.playerHurtFlash > 0) this.playerHurtFlash = Math.max(0, this.playerHurtFlash - dt);
    if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - dt * 1.4);

    // Center Resonance Box responsively between boss header and bottom command bar
    const bw = Math.min(340, canvasW - 44);
    const bh = Math.min(210, Math.max(150, canvasH * 0.28));
    this.box.w = bw;
    this.box.h = bh;
    this.box.x = (canvasW - bw) / 2;
    this.box.y = canvasH * 0.54 - bh / 2;

    if (this.phase === 'strike_timing') {
      const speed = this.settings.gentleFlame ? 1.15 : 1.55;
      this.strikeCursor += this.strikeDir * speed * dt;
      if (this.strikeCursor >= 1) {
        this.strikeCursor = 1;
        this.strikeDir = -1;
      } else if (this.strikeCursor <= 0) {
        this.strikeCursor = 0;
        this.strikeDir = 1;
      }
      if (input.confirmPressed) {
        this.confirmStrike();
      }
      return;
    }

    if (this.phase === 'invoke_anim') {
      this.invokeTimer -= dt;
      if (this.invokeTimer <= 0) {
        if (this.bossHp <= 0) {
          this.finishBattle('shattered');
        } else {
          this.beginDodgePhase();
        }
      }
      return;
    }

    if (this.phase !== 'dodge') return;

    // Keep soul inside box on resize
    this.soul.x = Math.max(this.box.x + 12, Math.min(this.box.x + this.box.w - 12, this.soul.x));
    this.soul.y = Math.max(this.box.y + 12, Math.min(this.box.y + this.box.h - 12, this.soul.y));

    if (this.soul.invuln > 0) this.soul.invuln -= dt;
    if (this.soul.dashCd > 0) this.soul.dashCd -= dt;

    // Dash with brief i-frames!
    if (input.dashPressed && this.soul.dashCd <= 0 && (Math.abs(input.mx) > 0.1 || Math.abs(input.my) > 0.1)) {
      const len = Math.hypot(input.mx, input.my) || 1;
      this.soul.dashVx = (input.mx / len) * 430;
      this.soul.dashVy = (input.my / len) * 430;
      this.soul.dashTimer = 0.16;
      this.soul.dashCd = 0.72;
      this.soul.invuln = Math.max(this.soul.invuln, 0.22);
      this.audio.playSfx('dash');
    }

    if (this.soul.dashTimer > 0) {
      this.soul.dashTimer -= dt;
      this.soul.x += this.soul.dashVx * dt;
      this.soul.y += this.soul.dashVy * dt;
      this.afterimages.push({ x: this.soul.x, y: this.soul.y, alpha: 0.7 });
    } else if (input.touchTarget) {
      // Smooth touch follow inside box
      const dx = input.touchTarget.x - this.soul.x;
      const dy = input.touchTarget.y - this.soul.y;
      this.soul.x += dx * Math.min(1, dt * 16);
      this.soul.y += dy * Math.min(1, dt * 16);
    } else {
      const speed = 195;
      this.soul.x += input.mx * speed * dt;
      this.soul.y += input.my * speed * dt;
    }

    this.soul.x = Math.max(this.box.x + 11, Math.min(this.box.x + this.box.w - 11, this.soul.x));
    this.soul.y = Math.max(this.box.y + 11, Math.min(this.box.y + this.box.h - 11, this.soul.y));

    for (const img of this.afterimages) img.alpha -= dt * 3.5;
    this.afterimages = this.afterimages.filter((i) => i.alpha > 0);

    // Spawn boss-specific projectiles
    this.spawnAccum += dt;
    this.spawnPatterns();

    // Update projectiles & collisions
    const speedScale = this.settings.gentleFlame ? 0.74 : 1.0;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life += dt;
      p.x += p.vx * speedScale * dt;
      p.y += p.vy * speedScale * dt;
      if (p.kind === 'petal') {
        p.x += Math.sin(p.life * 3 + (p.angle ?? 0)) * 28 * dt;
      }

      const d = Math.hypot(p.x - this.soul.x, p.y - this.soul.y);
      if (p.kind === 'memory_orb') {
        if (d < p.r + this.soul.r + 5) {
          this.audio.playSfx('catch_orb');
          this.soothe = Math.min(this.def.sootheTarget, this.soothe + 8);
          this.playerHp = Math.min(this.playerMaxHp, this.playerHp + 4);
          this.projectiles.splice(i, 1);
          this.checkFinaleMusicShift();
          this.onUiUpdate();
          continue;
        }
      } else if (this.soul.invuln <= 0 && d < p.r + this.soul.r - 2) {
        const dmg = this.def.isFinale && this.finaleStage === 3 ? 6 : this.settings.gentleFlame ? 8 : 13;
        this.playerHp = Math.max(0, this.playerHp - dmg);
        this.soul.invuln = 0.85;
        this.playerHurtFlash = 0.35;
        this.audio.playSfx('hurt');
        this.projectiles.splice(i, 1);
        this.onUiUpdate();
        if (this.playerHp <= 0) {
          this.finishBattle('defeated');
          return;
        }
        continue;
      }

      if (
        p.life >= p.maxLife ||
        p.x < this.box.x - 90 ||
        p.x > this.box.x + this.box.w + 90 ||
        p.y < this.box.y - 90 ||
        p.y > this.box.y + this.box.h + 90
      ) {
        this.projectiles.splice(i, 1);
      }
    }

    this.dodgeTimer -= dt;
    if (this.dodgeTimer <= 0) {
      this.projectiles = [];
      this.phase = 'menu';
      const q = this.def.ambientQuotes[this.turnNumber % this.def.ambientQuotes.length];
      this.narration = this.isSootheReady()
        ? `${q}\n(Their storm has quieted—you can RELEASE them now.)`
        : q;
      this.onUiUpdate();
    }
  }

  private spawnPatterns(): void {
    const b = this.box;
    const app = this.def.appearance;

    // Finale Stage 3: tender drifting golden embers—almost a lullaby
    if (this.def.isFinale && this.finaleStage === 3) {
      if (this.spawnAccum >= 0.42) {
        this.spawnAccum = 0;
        const isOrb = Math.random() < 0.38;
        this.projectiles.push({
          x: b.x + 15 + Math.random() * (b.w - 30),
          y: b.y - 10,
          vx: (Math.random() - 0.5) * 18,
          vy: 42 + Math.random() * 24,
          r: isOrb ? 7 : 5,
          kind: isOrb ? 'memory_orb' : 'petal',
          life: 0,
          maxLife: 6,
          color: isOrb ? '#7ee3b8' : '#f6cf86',
          angle: Math.random() * 6,
        });
      }
      return;
    }

    const interval = app === 'drift' ? 0.48 : app === 'hearth' ? 0.4 : app === 'orin' ? 0.36 : 0.34;
    if (this.spawnAccum < interval) return;
    this.spawnAccum = 0;

    // Occasional golden/emerald catchable Memory Orb!
    if (Math.random() < 0.2) {
      this.projectiles.push({
        x: b.x + 20 + Math.random() * (b.w - 40),
        y: b.y - 12,
        vx: (Math.random() - 0.5) * 28,
        vy: 64,
        r: 7,
        kind: 'memory_orb',
        life: 0,
        maxLife: 5,
        color: '#7ee3b8',
      });
    }

    if (app === 'drift') {
      // Swaying harbor tide droplets & horizontal buoy chains
      if (this.patternIndex % 2 === 0) {
        const fromLeft = Math.random() < 0.5;
        this.projectiles.push({
          x: fromLeft ? b.x - 10 : b.x + b.w + 10,
          y: b.y + 18 + Math.random() * (b.h - 36),
          vx: fromLeft ? 112 : -112,
          vy: (Math.random() - 0.5) * 22,
          r: 6,
          kind: 'ember',
          life: 0,
          maxLife: 4.5,
          color: '#7ab8f5',
        });
      } else {
        const cx = b.x + b.w / 2;
        const cy = b.y - 12;
        for (let k = -1; k <= 1; k++) {
          const ang = Math.PI / 2 + k * 0.42 + Math.sin(this.time * 2) * 0.2;
          this.projectiles.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * 105,
            vy: Math.sin(ang) * 105,
            r: 5.5,
            kind: 'ring_dot',
            life: 0,
            maxLife: 4,
            color: '#a3d1ff',
          });
        }
      }
    } else if (app === 'hearth') {
      // Falling candle embers + warm pulsing ring
      for (let i = 0; i < 2; i++) {
        this.projectiles.push({
          x: b.x + 12 + Math.random() * (b.w - 24),
          y: b.y - 10,
          vx: (Math.random() - 0.5) * 35,
          vy: 96 + Math.random() * 48,
          r: 6,
          kind: 'ember',
          life: 0,
          maxLife: 4,
          color: '#f79c52',
        });
      }
    } else if (app === 'orin') {
      // Clockwork radial hand sweep + rain needles
      const cx = b.x + b.w / 2;
      const cy = b.y + 14;
      const handAngle = Math.PI * 0.5 + Math.sin(this.time * 2.2) * 1.15;
      for (let s = 0; s < 2; s++) {
        const spd = 105 + s * 42;
        this.projectiles.push({
          x: cx,
          y: cy,
          vx: Math.cos(handAngle) * spd,
          vy: Math.sin(handAngle) * spd,
          r: 5.5,
          kind: 'shard',
          life: 0,
          maxLife: 4,
          color: '#cbd8f0',
        });
      }
    } else if (app === 'mirror') {
      // Symmetric twin beams from left & right edges
      const ry = b.y + 20 + Math.random() * (b.h - 40);
      this.projectiles.push({
        x: b.x - 10,
        y: ry,
        vx: 122,
        vy: 0,
        r: 5.5,
        kind: 'shard',
        life: 0,
        maxLife: 4,
        color: '#d8b4fe',
      });
      this.projectiles.push({
        x: b.x + b.w + 10,
        y: b.y + b.h - (ry - b.y),
        vx: -122,
        vy: 0,
        r: 5.5,
        kind: 'shard',
        life: 0,
        maxLife: 4,
        color: '#f4c574',
      });
    } else {
      // Echo & Auren Finale Stage 1/2: graceful starlight constellation bursts
      const cx = b.x + b.w / 2 + Math.cos(this.time * 1.5) * (b.w * 0.34);
      const cy = b.y - 8;
      const count = this.finaleStage === 2 ? 5 : 4;
      const baseAng = Math.atan2(this.soul.y - cy, this.soul.x - cx);
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.36;
        const spd = this.finaleStage === 2 ? 128 : 112;
        this.projectiles.push({
          x: cx,
          y: cy,
          vx: Math.cos(baseAng + spread) * spd,
          vy: Math.sin(baseAng + spread) * spd,
          r: 5.5,
          kind: 'ring_dot',
          life: 0,
          maxLife: 4.2,
          color: i % 2 === 0 ? '#f6cf86' : '#96ceff',
        });
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Deep astral backdrop
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.34, 24, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    if (this.def.isFinale) {
      bg.addColorStop(0, this.finaleStage === 3 ? '#2c2944' : '#1b284d');
      bg.addColorStop(0.55, '#0c1328');
      bg.addColorStop(1, '#04060e');
    } else {
      bg.addColorStop(0, '#16203d');
      bg.addColorStop(0.6, '#0a0f1f');
      bg.addColorStop(1, '#04060d');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle rotating geometric resonance circles behind boss
    const bossX = w / 2 + (this.bossShake > 0 ? (Math.random() - 0.5) * 14 * this.bossShake : 0);
    const bossY = Math.max(138, this.box.y - 84) + Math.sin(this.time * 1.9) * 5;

    ctx.save();
    ctx.translate(bossX, bossY);
    ctx.strokeStyle = 'rgba(240, 195, 109, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(this.time * 0.25);
    ctx.strokeStyle = 'rgba(132, 197, 255, 0.18)';
    ctx.strokeRect(-48, -48, 96, 96);
    ctx.rotate(-this.time * 0.25);

    this.drawBossArt(ctx);
    ctx.restore();

    // Resonance Arena Box
    const b = this.box;
    ctx.save();
    ctx.fillStyle = 'rgba(7, 11, 24, 0.86)';
    ctx.strokeStyle = this.phase === 'dodge' ? '#f0c36d' : 'rgba(232, 193, 122, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.stroke();

    if (this.phase === 'strike_timing') {
      // Draw harmonic alignment bar inside box
      const barX = b.x + 28;
      const barW = b.w - 56;
      const barY = b.y + b.h / 2;

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(barX, barY - 10, barW, 20);

      // Golden critical sweet spot
      ctx.fillStyle = 'rgba(240, 195, 109, 0.36)';
      ctx.fillRect(barX + barW * 0.425, barY - 14, barW * 0.15, 28);
      ctx.fillStyle = '#fff1c2';
      ctx.fillRect(barX + barW * 0.49, barY - 18, barW * 0.02, 36);

      // Moving ember cursor
      const cx = barX + barW * this.strikeCursor;
      ctx.fillStyle = '#99d5ff';
      ctx.shadowColor = '#99d5ff';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(cx, barY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else if (this.phase === 'dodge') {
      // Clip projectiles to slightly outside box
      // Draw timer bar at top of box
      const pct = Math.max(0, this.dodgeTimer / this.dodgeDuration);
      ctx.fillStyle = 'rgba(240, 195, 109, 0.45)';
      ctx.fillRect(b.x + 2, b.y + 2, (b.w - 4) * pct, 3);

      // Afterimages
      for (const img of this.afterimages) {
        ctx.fillStyle = `rgba(246, 207, 134, ${img.alpha * 0.5})`;
        ctx.beginPath();
        ctx.arc(img.x, img.y, this.soul.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Player Soul Flame
      const blinkSkip = this.soul.invuln > 0 && Math.floor(this.time * 20) % 2 === 0;
      if (!blinkSkip) {
        const sg = ctx.createRadialGradient(this.soul.x, this.soul.y, 1, this.soul.x, this.soul.y, 18);
        sg.addColorStop(0, '#fff7dc');
        sg.addColorStop(0.45, '#f2be6b');
        sg.addColorStop(1, 'rgba(242, 190, 107, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(this.soul.x, this.soul.y, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff9e6';
        ctx.beginPath();
        ctx.arc(this.soul.x, this.soul.y, this.soul.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Projectiles
      for (const p of this.projectiles) {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.kind === 'memory_orb' ? 14 : 8;
        ctx.beginPath();
        if (p.kind === 'memory_orb') {
          // Diamond star for catchable memory orb!
          ctx.translate(p.x, p.y);
          ctx.rotate(this.time * 3);
          ctx.moveTo(0, -p.r - 2);
          ctx.lineTo(p.r + 2, 0);
          ctx.lineTo(0, p.r + 2);
          ctx.lineTo(-p.r - 2, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    } else if (this.phase === 'invoke_anim') {
      // Majestic Auren starlight geometry inside arena
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * 1.4);
      ctx.strokeStyle = '#99d5ff';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.strokeRect(-42, -42, 84, 84);
      }
      ctx.restore();
    } else {
      // Idle calm ember waiting in box
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2 + Math.sin(this.time * 2.5) * 4;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
      g.addColorStop(0, '#fff7dc');
      g.addColorStop(0.5, 'rgba(242, 190, 107, 0.5)');
      g.addColorStop(1, 'rgba(242, 190, 107, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Screen flash / hurt vignette
    if (this.screenFlash > 0) {
      ctx.fillStyle = this.screenFlashColor;
      ctx.globalAlpha = this.screenFlash * 0.32;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    if (this.playerHurtFlash > 0) {
      ctx.strokeStyle = `rgba(239, 111, 124, ${this.playerHurtFlash * 1.4})`;
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, w, h);
    }
  }

  private drawBossArt(ctx: CanvasRenderingContext2D): void {
    const app = this.def.appearance;
    if (app === 'auren') {
      // Radiant golden-blue dual-winged spirit with luminous blade
      const g = ctx.createRadialGradient(0, -10, 6, 0, 0, 76);
      g.addColorStop(0, 'rgba(255, 245, 214, 0.92)');
      g.addColorStop(0.45, 'rgba(242, 190, 107, 0.42)');
      g.addColorStop(1, 'rgba(132, 197, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 76, 0, Math.PI * 2);
      ctx.fill();

      // Cloak & Starlight Halo
      ctx.fillStyle = '#f4cb7d';
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.quadraticCurveTo(36, -12, 32, 46);
      ctx.lineTo(-32, 46);
      ctx.quadraticCurveTo(-36, -12, 0, -44);
      ctx.fill();

      ctx.fillStyle = '#141e38';
      ctx.beginPath();
      ctx.ellipse(0, -18, 12, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff7e0';
      ctx.beginPath();
      ctx.arc(-4, -18, 2.2, 0, Math.PI * 2);
      ctx.arc(4, -18, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Blade of light lowered in Stage 3!
      if (this.finaleStage < 3) {
        ctx.strokeStyle = '#b9e0ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(28, -28);
        ctx.lineTo(54, 34);
        ctx.stroke();
      }
      return;
    }

    if (app === 'drift') {
      // Lantern-bell buoy & iron chains
      ctx.fillStyle = '#6b94c7';
      ctx.beginPath();
      ctx.arc(0, -8, 30, Math.PI, 0);
      ctx.lineTo(36, 30);
      ctx.lineTo(-36, 30);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f6d28b';
      ctx.beginPath();
      ctx.arc(0, 4, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (app === 'hearth') {
      // Wax & ember crown
      ctx.fillStyle = '#d97b43';
      ctx.beginPath();
      ctx.roundRect(-30, -34, 60, 72, 18);
      ctx.fill();
      ctx.fillStyle = '#fff0b8';
      ctx.beginPath();
      ctx.arc(-10, -8, 4.5, 0, Math.PI * 2);
      ctx.arc(10, -8, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (app === 'orin') {
      // Clockface silhouette with frozen 11:55 hands
      ctx.strokeStyle = '#c4d4ec';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -6, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(20, 32, 56, 0.85)';
      ctx.fill();
      ctx.strokeStyle = '#f0c36d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(-4, -30);
      ctx.moveTo(0, -6);
      ctx.lineTo(-14, -22);
      ctx.stroke();
    } else if (app === 'mirror') {
      // Tall silver ornate mirror with dual overlapping silhouettes
      ctx.strokeStyle = '#d8e4fa';
      ctx.lineWidth = 3;
      ctx.fillStyle = 'rgba(180, 198, 240, 0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(246, 207, 134, 0.55)';
      ctx.beginPath();
      ctx.arc(-6, -4, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(132, 197, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(7, 4, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Lyra's Starlight Echo
      ctx.strokeStyle = '#b7d4ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e8f1ff';
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(14, 0);
      ctx.lineTo(0, 34);
      ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();
    }
  }
}
