import { AudioEngine } from '../audio/AudioEngine';
import { BattleDef, GameState, SettingsState } from '../types';
import { PAL } from './ArtAssets';
import { SpriteLibrary } from './SpriteSheet';

interface RadialHazard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'shard' | 'wave_dot' | 'petal';
  angle?: number;
}

interface AstrolabeChime {
  id: string;
  kind: 'memory' | 'strike';
  angle: number; // radians on arena ring
  radius: number;
  charge: number; // 0..1 while player stands inside
  label: string;
  attuneIndex?: number;
  pulse: number;
}

interface Afterimage {
  x: number;
  y: number;
  alpha: number;
  color: string;
}

interface SlashArc {
  x: number;
  y: number;
  tx: number;
  ty: number;
  life: number;
  color: string;
}

export interface BattleResult {
  outcome: 'soothed' | 'shattered' | 'defeated';
  invokeUsed: number;
  empathyGained: number;
  resolveGained: number;
  endingHp: number;
}

// Unique Real-Time Circular Bell-Astrolabe Resonance Duel!
// Move 360° around the spirit inside a giant glowing bronze astrolabe.
// Stand inside Emerald Memory Chimes to illuminate forgotten memories & soothe,
// strike Amber Resonance Chimes to attack, or toggle [Q] AUREN SHIFT in real time!
export class BattleEngine {
  public def: BattleDef;
  public bossHp: number;
  public soothe = 0;
  public playerHp: number;
  public playerMaxHp: number;
  public teaCount: number;
  public invokeUsedThisBattle = 0;
  public empathyGained = 0;
  public resolveGained = 0;
  public narration: string;
  public whisperQuote = '';
  public whisperTimer = 0;

  // Dual-Soul real-time state
  public aurenShiftActive = false;
  public aurenEnergy = 100; // 0..100, slowly drains while shifted, recharges gently when unshifted
  public aurenShiftUnlockedNotice = false;

  // Circular Astrolabe geometry
  public cx = 480;
  public cy = 320;
  public arenaR = 205;
  public innerR = 68;

  // Player position in arena
  public player = {
    x: 480,
    y: 470,
    r: 10,
    invuln: 0,
    dashCd: 0,
    dashTimer: 0,
    dashVx: 0,
    dashVy: 0,
  };

  private hazards: RadialHazard[] = [];
  private chimes: AstrolabeChime[] = [];
  private afterimages: Afterimage[] = [];
  private slashes: SlashArc[] = [];
  private usedAttuneIdx = new Set<number>();

  private audio: AudioEngine;
  private sprites = new SpriteLibrary();
  private settings: SettingsState;
  private gameState: GameState;
  private onUiUpdate: () => void;
  private onComplete: (result: BattleResult) => void;

  private time = 0;
  private spawnTimer = 0;
  private chimeRespawnTimer = 0;
  private bossShake = 0;
  private hurtFlash = 0;
  private screenFlash = 0;
  private screenFlashColor = '#ecc06e';
  private finaleStage = 1;
  private resolving = false;
  private initializedPos = false;
  private uiTickAccum = 0;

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
    this.playerHp = Math.min(this.playerMaxHp, Math.max(state.hp, Math.floor(this.playerMaxHp * 0.7)));
    this.teaCount = state.teaCount;
    this.narration = def.introLine;

    this.audio.setTheme(def.music);
    this.spawnInitialChimes();
  }

  public isSootheReady(): boolean {
    return this.soothe >= this.def.sootheTarget;
  }

  public toggleAurenShift(): void {
    if (this.resolving) return;
    if (this.def.isFinale) {
      this.audio.playSfx('puzzle_fail');
      this.showWhisper('The brass lantern is empty in your hand—Auren is standing across from you now.');
      this.onUiUpdate();
      return;
    }

    if (this.aurenShiftActive) {
      this.aurenShiftActive = false;
      this.audio.playSfx('soul_toggle');
      this.onUiUpdate();
      return;
    }

    if (this.aurenEnergy < 22) {
      this.audio.playSfx('puzzle_fail');
      this.showWhisper('Auren\'s ember needs a breath to recover...');
      return;
    }

    this.aurenShiftActive = true;
    this.invokeUsedThisBattle += 1;
    this.audio.playSfx('invoke');
    this.screenFlash = 0.75;
    this.screenFlashColor = '#78bfff';

    // Instantly disperse nearby shadow projectiles when Auren steps forward!
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      if (Math.hypot(h.x - this.player.x, h.y - this.player.y) < 120) {
        this.hazards.splice(i, 1);
      }
    }

    const q = this.def.invokeQuotes[Math.min(this.invokeUsedThisBattle - 1, this.def.invokeQuotes.length - 1)];
    this.showWhisper(q);
    this.onUiUpdate();
  }

  public useTea(): void {
    if (this.resolving || this.teaCount <= 0) return;
    this.teaCount -= 1;
    const heal = Math.round(this.playerMaxHp * 0.45);
    this.playerHp = Math.min(this.playerMaxHp, this.playerHp + heal);
    this.audio.playSfx('heal');
    this.screenFlash = 0.35;
    this.screenFlashColor = '#84e3be';
    this.showWhisper(`Warm chamomile steadies your hands (+${heal} Warmth).`);
    this.onUiUpdate();
  }

  public triggerRelease(): void {
    if (this.resolving || !this.isSootheReady()) return;
    this.audio.playSfx('bell_great');
    this.screenFlash = 1.0;
    this.screenFlashColor = '#fff0c4';
    this.finishBattle('soothed');
  }

  private showWhisper(text: string): void {
    this.whisperQuote = text;
    this.whisperTimer = 4.2;
    this.narration = text;
  }

  private spawnInitialChimes(): void {
    this.chimes = [];
    this.spawnChime('memory', -Math.PI * 0.75);
    this.spawnChime('strike', -Math.PI * 0.25);
  }

  private spawnChime(kind: 'memory' | 'strike', forcedAngle?: number): void {
    const angle = forcedAngle ?? Math.random() * Math.PI * 2;
    const r = this.arenaR * 0.72;
    let label = 'Resonance Strike';
    let attuneIndex: number | undefined;

    if (kind === 'memory') {
      const actions = this.def.attuneActions;
      const unusedIdx = actions.findIndex(
        (a, i) => !this.usedAttuneIdx.has(i) && (!a.requiresLore || this.gameState.loreUnlocked.includes(a.requiresLore))
      );
      attuneIndex = unusedIdx >= 0 ? unusedIdx : Math.floor(Math.random() * actions.length);
      label = actions[attuneIndex]?.label ?? 'Illuminate Memory';
    }

    this.chimes.push({
      id: `${kind}_${Math.random().toString(36).slice(2, 7)}`,
      kind,
      angle,
      radius: r,
      charge: 0,
      label,
      attuneIndex,
      pulse: Math.random() * 6,
    });
  }

  private checkFinaleMusicShift(): void {
    if (!this.def.isFinale) return;
    const progress = Math.max(this.soothe / this.def.sootheTarget, 1 - this.bossHp / this.def.maxHp);
    if (progress >= 0.7 && this.finaleStage < 3) {
      this.finaleStage = 3;
      this.audio.setTheme('finale_3');
      this.showWhisper('The storm slows into drifting golden petals... step close to Auren.');
    } else if (progress >= 0.34 && this.finaleStage < 2) {
      this.finaleStage = 2;
      this.audio.setTheme('finale_2');
      this.showWhisper('Auren\'s radiant grief swells across the Quiet Sea!');
    }
  }

  private finishBattle(outcome: 'soothed' | 'shattered' | 'defeated'): void {
    if (this.resolving) return;
    this.resolving = true;
    this.hazards = [];
    this.chimes = [];
    this.onUiUpdate();
    window.setTimeout(() => {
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
    input: {
      mx: number;
      my: number;
      dashPressed: boolean;
      confirmPressed: boolean;
      shiftPressed?: boolean;
      teaPressed?: boolean;
      touchTarget?: { x: number; y: number } | null;
    }
  ): void {
    this.time += dt;
    this.cx = canvasW * 0.5;
    this.cy = canvasH * 0.52;
    this.arenaR = Math.max(145, Math.min(235, Math.min(canvasW * 0.4, canvasH * 0.33)));
    this.innerR = Math.max(52, this.arenaR * 0.3);

    if (!this.initializedPos) {
      this.player.x = this.cx;
      this.player.y = this.cy + this.arenaR * 0.72;
      this.initializedPos = true;
    }

    if (this.bossShake > 0) this.bossShake = Math.max(0, this.bossShake - dt);
    if (this.hurtFlash > 0) this.hurtFlash = Math.max(0, this.hurtFlash - dt);
    if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - dt * 1.3);
    if (this.whisperTimer > 0) this.whisperTimer = Math.max(0, this.whisperTimer - dt);

    if (this.resolving) return;

    if (input.shiftPressed) this.toggleAurenShift();
    if (input.teaPressed) this.useTea();

    // Update Auren Shift real-time wick energy
    if (this.aurenShiftActive) {
      this.aurenEnergy = Math.max(0, this.aurenEnergy - dt * 19);
      if (this.aurenEnergy <= 0) {
        this.aurenShiftActive = false;
        this.audio.playSfx('soul_toggle');
        this.showWhisper('Auren\'s borrowed glow flickers back into the brass lantern.');
      }
    } else {
      this.aurenEnergy = Math.min(100, this.aurenEnergy + dt * 9);
    }

    // Player movement inside Circular Bell-Astrolabe
    if (this.player.invuln > 0) this.player.invuln -= dt;
    if (this.player.dashCd > 0) this.player.dashCd -= dt;

    if (input.dashPressed && this.player.dashCd <= 0 && (Math.abs(input.mx) > 0.1 || Math.abs(input.my) > 0.1)) {
      const len = Math.hypot(input.mx, input.my) || 1;
      this.player.dashVx = (input.mx / len) * 480;
      this.player.dashVy = (input.my / len) * 480;
      this.player.dashTimer = 0.16;
      this.player.dashCd = 0.65;
      this.player.invuln = Math.max(this.player.invuln, 0.24);
      this.audio.playSfx('dash');
    }

    const moveSpeed = this.aurenShiftActive ? 255 : 215;
    if (this.player.dashTimer > 0) {
      this.player.dashTimer -= dt;
      this.player.x += this.player.dashVx * dt;
      this.player.y += this.player.dashVy * dt;
      this.afterimages.push({
        x: this.player.x,
        y: this.player.y,
        alpha: 0.72,
        color: this.aurenShiftActive ? '#84c5ff' : '#ecc06e',
      });
    } else if (input.touchTarget) {
      this.player.x += (input.touchTarget.x - this.player.x) * Math.min(1, dt * 12);
      this.player.y += (input.touchTarget.y - this.player.y) * Math.min(1, dt * 12);
    } else {
      this.player.x += input.mx * moveSpeed * dt;
      this.player.y += input.my * moveSpeed * dt;
    }

    // Constrain player neatly inside the Astrolabe ring (outside inner spirit aura unless releasing!)
    const dx = this.player.x - this.cx;
    const dy = this.player.y - this.cy;
    const dist = Math.hypot(dx, dy) || 1;
    const minDist = this.isSootheReady() ? 22 : this.innerR + 10;
    const maxDist = this.arenaR - 14;
    if (dist > maxDist) {
      this.player.x = this.cx + (dx / dist) * maxDist;
      this.player.y = this.cy + (dy / dist) * maxDist;
    } else if (dist < minDist) {
      this.player.x = this.cx + (dx / dist) * minDist;
      this.player.y = this.cy + (dy / dist) * minDist;
    }

    // If Soothe is 100%, walking into the center halo OR pressing E releases the spirit!
    if (this.isSootheReady() && (dist < this.innerR + 14 || input.confirmPressed)) {
      this.triggerRelease();
      return;
    }

    // Update trailing dash afterimages & resonance slashes
    for (const a of this.afterimages) a.alpha -= dt * 3.4;
    this.afterimages = this.afterimages.filter((a) => a.alpha > 0);
    for (const s of this.slashes) s.life -= dt * 2.8;
    this.slashes = this.slashes.filter((s) => s.life > 0);

    // Update Harmonic Astrolabe Chimes (stand inside to resonate!)
    this.chimeRespawnTimer += dt;
    if (this.chimes.filter((c) => c.kind === 'memory').length < 1 && !this.isSootheReady() && this.chimeRespawnTimer > 0.9) {
      this.spawnChime('memory');
      this.chimeRespawnTimer = 0;
    }
    if (this.chimes.filter((c) => c.kind === 'strike').length < 1 && this.chimeRespawnTimer > 1.1) {
      this.spawnChime('strike');
      this.chimeRespawnTimer = 0;
    }

    for (let i = this.chimes.length - 1; i >= 0; i--) {
      const ch = this.chimes[i];
      ch.pulse += dt * 3;
      const chx = this.cx + Math.cos(ch.angle) * (this.arenaR * 0.72);
      const chy = this.cy + Math.sin(ch.angle) * (this.arenaR * 0.72);
      const d = Math.hypot(this.player.x - chx, this.player.y - chy);

      if (d < 34) {
        const rate = this.aurenShiftActive ? 1.45 : 1.05;
        ch.charge = Math.min(1, ch.charge + dt * rate + (input.confirmPressed ? 0.55 : 0));
        if (ch.charge >= 1) {
          this.triggerChime(ch, chx, chy);
          this.chimes.splice(i, 1);
          continue;
        }
      } else {
        ch.charge = Math.max(0, ch.charge - dt * 0.35);
      }
    }

    // Spawn radial hazards from center spirit
    const timeSlow = this.aurenShiftActive ? 0.62 : this.settings.gentleFlame ? 0.72 : 1.0;
    this.spawnTimer += dt * timeSlow;
    this.spawnBossHazards();

    // Update hazards & collisions
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const hz = this.hazards[i];
      hz.life += dt;
      hz.x += hz.vx * timeSlow * dt;
      hz.y += hz.vy * timeSlow * dt;
      if (hz.kind === 'petal') {
        hz.x += Math.cos(hz.life * 2.5 + (hz.angle ?? 0)) * 22 * dt;
      }

      const dPlayer = Math.hypot(hz.x - this.player.x, hz.y - this.player.y);
      if (this.aurenShiftActive && dPlayer < 32 && hz.kind !== 'petal') {
        // Auren's radiant starlight aura shatters incoming grief projectiles at a tiny wick cost!
        this.aurenEnergy = Math.max(0, this.aurenEnergy - 5);
        this.audio.playSfx('catch_orb');
        this.hazards.splice(i, 1);
        continue;
      }

      if (this.player.invuln <= 0 && dPlayer < hz.r + this.player.r - 2) {
        const dmg = this.def.isFinale && this.finaleStage === 3 ? 5 : this.settings.gentleFlame ? 8 : 12;
        this.playerHp = Math.max(0, this.playerHp - dmg);
        this.player.invuln = 0.85;
        this.hurtFlash = 0.38;
        this.audio.playSfx('hurt');
        this.hazards.splice(i, 1);
        this.onUiUpdate();
        if (this.playerHp <= 0) {
          this.finishBattle('defeated');
          return;
        }
        continue;
      }

      const dCenter = Math.hypot(hz.x - this.cx, hz.y - this.cy);
      if (hz.life >= hz.maxLife || dCenter > this.arenaR + 40) {
        this.hazards.splice(i, 1);
      }
    }

    this.uiTickAccum += dt;
    if (this.uiTickAccum >= 0.2) {
      this.uiTickAccum = 0;
      this.onUiUpdate();
    }
  }

  private triggerChime(ch: AstrolabeChime, x: number, y: number): void {
    if (ch.kind === 'memory') {
      const action = this.def.attuneActions[ch.attuneIndex ?? 0];
      if (ch.attuneIndex !== undefined) this.usedAttuneIdx.add(ch.attuneIndex);

      const gain = action?.progressGain ?? 30;
      this.soothe = Math.min(this.def.sootheTarget, this.soothe + gain);
      this.empathyGained += action?.empathyGain ?? 1;
      this.resolveGained += 1;
      this.playerHp = Math.min(this.playerMaxHp, this.playerHp + 6);
      this.audio.playSfx('shard');
      this.screenFlash = 0.42;
      this.screenFlashColor = '#7ee3b8';
      this.slashes.push({ x, y, tx: this.cx, ty: this.cy, life: 1, color: '#7ee3b8' });

      const msg = action?.bossReaction || action?.responseLines[0] || 'A forgotten memory glows brighter.';
      this.showWhisper(msg);
      this.checkFinaleMusicShift();

      if (this.isSootheReady()) {
        this.showWhisper('Their storm has quieted—step into the center (or press E) to let them rest.');
      }
    } else {
      const dmg = this.aurenShiftActive ? 42 : 26;
      this.bossHp = Math.max(0, this.bossHp - dmg);
      this.bossShake = 0.45;
      this.resolveGained += 1;
      if (this.def.isFinale) {
        this.soothe = Math.min(this.def.sootheTarget, this.soothe + 14);
      }
      this.audio.playSfx(this.aurenShiftActive ? 'crit' : 'strike');
      this.slashes.push({
        x,
        y,
        tx: this.cx,
        ty: this.cy,
        life: 1,
        color: this.aurenShiftActive ? '#84c5ff' : '#ecc06e',
      });
      this.showWhisper(
        this.aurenShiftActive
          ? `Auren's starlight arc cleaves through the mist (${dmg} resonance)!`
          : `Your bronze chime rings true across the Astrolabe (${dmg} resonance)!`
      );
      this.checkFinaleMusicShift();

      if (this.bossHp <= 0) {
        this.finishBattle('shattered');
        return;
      }
    }
    this.onUiUpdate();
  }

  private spawnBossHazards(): void {
    const app = this.def.appearance;

    if (this.def.isFinale && this.finaleStage === 3) {
      if (this.spawnTimer < 0.48) return;
      this.spawnTimer = 0;
      const ang = this.time * 1.1;
      this.hazards.push({
        x: this.cx + Math.cos(ang) * 24,
        y: this.cy + Math.sin(ang) * 24,
        vx: Math.cos(ang) * 58,
        vy: Math.sin(ang) * 58,
        r: 5,
        life: 0,
        maxLife: 5,
        color: '#ecc06e',
        kind: 'petal',
        angle: ang,
      });
      return;
    }

    const cadence = app === 'drift' ? 0.72 : app === 'hearth' ? 0.62 : app === 'orin' ? 0.56 : 0.52;
    if (this.spawnTimer < cadence) return;
    this.spawnTimer = 0;

    if (app === 'drift') {
      // Spiral harbor tide pulses
      const count = 4;
      const offset = this.time * 0.9;
      for (let i = 0; i < count; i++) {
        const a = offset + (i * Math.PI * 2) / count;
        this.hazards.push({
          x: this.cx + Math.cos(a) * 24,
          y: this.cy + Math.sin(a) * 24,
          vx: Math.cos(a) * 102,
          vy: Math.sin(a) * 102,
          r: 6,
          life: 0,
          maxLife: 4.5,
          color: '#78b8f0',
          kind: 'wave_dot',
        });
      }
    } else if (app === 'hearth') {
      // Bursting candle-ember rings aimed with gentle spread
      const base = Math.atan2(this.player.y - this.cy, this.player.x - this.cx);
      for (let k = -2; k <= 2; k++) {
        const a = base + k * 0.34;
        this.hazards.push({
          x: this.cx + Math.cos(a) * 22,
          y: this.cy + Math.sin(a) * 22,
          vx: Math.cos(a) * 114,
          vy: Math.sin(a) * 114,
          r: 6,
          life: 0,
          maxLife: 4,
          color: '#f2944b',
          kind: 'shard',
        });
      }
    } else if (app === 'orin') {
      // Sweeping clock-hand radial beams!
      const hand = this.time * 1.4;
      for (const arm of [hand, hand + Math.PI]) {
        this.hazards.push({
          x: this.cx + Math.cos(arm) * 24,
          y: this.cy + Math.sin(arm) * 24,
          vx: Math.cos(arm) * 124,
          vy: Math.sin(arm) * 124,
          r: 5.5,
          life: 0,
          maxLife: 4,
          color: '#cbd9f0',
          kind: 'shard',
        });
      }
    } else if (app === 'mirror') {
      // Twin opposing reflection spirals (lavender & gold)
      const a1 = this.time * 1.2;
      const a2 = -this.time * 1.2;
      for (const [a, col] of [
        [a1, '#bfb5e6'],
        [a1 + Math.PI, '#bfb5e6'],
        [a2, '#ecc06e'],
        [a2 + Math.PI, '#ecc06e'],
      ] as Array<[number, string]>) {
        this.hazards.push({
          x: this.cx + Math.cos(a) * 22,
          y: this.cy + Math.sin(a) * 22,
          vx: Math.cos(a) * 118,
          vy: Math.sin(a) * 118,
          r: 5.5,
          life: 0,
          maxLife: 4,
          color: col,
          kind: 'shard',
        });
      }
    } else {
      // Lyra & Auren Finale: Starlight Constellation Orbits
      const spokes = this.finaleStage === 2 ? 6 : 5;
      const twist = this.time * 0.85;
      for (let i = 0; i < spokes; i++) {
        const a = twist + (i * Math.PI * 2) / spokes;
        this.hazards.push({
          x: this.cx + Math.cos(a) * 26,
          y: this.cy + Math.sin(a) * 26,
          vx: Math.cos(a) * (this.finaleStage === 2 ? 126 : 108),
          vy: Math.sin(a) * (this.finaleStage === 2 ? 126 : 108),
          r: 5.5,
          life: 0,
          maxLife: 4.2,
          color: i % 2 === 0 ? '#ecc06e' : '#84c5ff',
          kind: 'wave_dot',
        });
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // 1. Deep nocturnal astral backdrop (tint shifts gold-blue during Auren Shift!)
    const bg = ctx.createRadialGradient(this.cx, this.cy, 24, this.cx, this.cy, Math.max(w, h) * 0.72);
    if (this.aurenShiftActive) {
      bg.addColorStop(0, '#1e2c52');
      bg.addColorStop(0.55, '#0e1630');
      bg.addColorStop(1, '#050814');
    } else {
      bg.addColorStop(0, '#151e38');
      bg.addColorStop(0.58, '#0a0f1f');
      bg.addColorStop(1, '#04060d');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 2. Sculpted Bronze Bell-Astrolabe Floor Rings (NOT an Undertale box!)
    ctx.save();
    ctx.translate(this.cx, this.cy);

    // Outer engraved compass ring
    ctx.strokeStyle = this.aurenShiftActive ? 'rgba(132, 197, 255, 0.65)' : 'rgba(236, 192, 110, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.arenaR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(236, 192, 110, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, this.arenaR + 10, 0, Math.PI * 2);
    ctx.stroke();

    // 12 compass / clock dial tick marks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (this.arenaR - 6), Math.sin(a) * (this.arenaR - 6));
      ctx.lineTo(Math.cos(a) * (this.arenaR + 10), Math.sin(a) * (this.arenaR + 10));
      ctx.stroke();
    }

    // Orbit track for Chime Sigils
    ctx.strokeStyle = 'rgba(148, 178, 224, 0.14)';
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, this.arenaR * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Progress Arcs right on the Astrolabe rim!
    // Left arc = Soothe Understanding (emerald), Right arc = Boss Form (crimson/brass)
    const soothePct = Math.min(1, this.soothe / this.def.sootheTarget);
    if (soothePct > 0) {
      ctx.strokeStyle = '#7ee3b8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, this.arenaR + 10, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * soothePct);
      ctx.stroke();
    }

    // Inner sanctuary ring around spirit (glows emerald when ready to RELEASE!)
    ctx.strokeStyle = this.isSootheReady()
      ? `rgba(126, 227, 184, ${0.65 + Math.sin(this.time * 5) * 0.3})`
      : 'rgba(236, 192, 110, 0.22)';
    ctx.lineWidth = this.isSootheReady() ? 3 : 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, this.innerR, 0, Math.PI * 2);
    ctx.stroke();

    // Slow rotating sacred geometry triangles
    ctx.rotate(this.time * (this.aurenShiftActive ? 0.35 : 0.12));
    ctx.strokeStyle = this.aurenShiftActive ? 'rgba(132, 197, 255, 0.14)' : 'rgba(236, 192, 110, 0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(-this.arenaR * 0.52, -this.arenaR * 0.52, this.arenaR * 1.04, this.arenaR * 1.04);
    ctx.restore();

    // 3. Harmonic Chime Sigils around the Astrolabe
    for (const ch of this.chimes) {
      const x = this.cx + Math.cos(ch.angle) * (this.arenaR * 0.72);
      const y = this.cy + Math.sin(ch.angle) * (this.arenaR * 0.72);
      const isMem = ch.kind === 'memory';
      const baseCol = isMem ? '#7ee3b8' : '#ecc06e';

      ctx.save();
      ctx.translate(x, y);
      const r = 26 + Math.sin(ch.pulse) * 2.5;
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r + 10);
      g.addColorStop(0, isMem ? 'rgba(126, 227, 184, 0.28)' : 'rgba(236, 192, 110, 0.28)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r + 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = baseCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Charge ring fill while player stands inside
      if (ch.charge > 0) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ch.charge);
        ctx.stroke();
      }

      // Inner diamond/bell symbol
      ctx.fillStyle = baseCol;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(7, 0);
      ctx.lineTo(0, 7);
      ctx.lineTo(-7, 0);
      ctx.closePath();
      ctx.fill();

      // Crisp short label beneath chime
      ctx.font = '500 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isMem ? '#d9fff0' : '#fff0c4';
      ctx.fillText(isMem ? 'MEMORY' : 'STRIKE', 0, r + 15);
      ctx.restore();
    }

    // 4. Center Pixel-Art Boss Sprite
    const bx = this.cx + (this.bossShake > 0 ? (Math.random() - 0.5) * 14 * this.bossShake : 0);
    const by = this.cy + Math.sin(this.time * 2.1) * 5;
    ctx.save();
    ctx.translate(bx, by);
    this.drawBossArt(ctx);
    ctx.restore();

    // 5. Resonance Slash Beams from triggered chimes to spirit
    for (const sl of this.slashes) {
      ctx.save();
      ctx.strokeStyle = sl.color;
      ctx.globalAlpha = sl.life;
      ctx.lineWidth = 4 * sl.life;
      ctx.beginPath();
      ctx.moveTo(sl.x, sl.y);
      ctx.lineTo(sl.tx, sl.ty);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Player Lantern Beam & Handcrafted Nio (or Radiant Auren) Sprite inside the Astrolabe!
    for (const img of this.afterimages) {
      ctx.fillStyle = img.color;
      ctx.globalAlpha = img.alpha * 0.45;
      ctx.beginPath();
      ctx.arc(img.x, img.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Directional lantern cone pointing gently toward the spirit center
    const aimAng = Math.atan2(this.cy - this.player.y, this.cx - this.player.x);
    ctx.save();
    ctx.translate(this.player.x, this.player.y);
    ctx.rotate(aimAng);
    const cone = ctx.createRadialGradient(0, 0, 4, 0, 0, this.aurenShiftActive ? 92 : 68);
    cone.addColorStop(0, this.aurenShiftActive ? 'rgba(132, 197, 255, 0.32)' : 'rgba(236, 192, 110, 0.26)');
    cone.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, this.aurenShiftActive ? 92 : 68, -0.45, 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const blinkSkip = this.player.invuln > 0 && Math.floor(this.time * 20) % 2 === 0;
    if (!blinkSkip) {
      if (this.aurenShiftActive) {
        // Radiant Auren protective starlight ring around Nio
        ctx.strokeStyle = 'rgba(132, 197, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.player.x, this.player.y, 26, 0, Math.PI * 2);
        ctx.stroke();
      }
      const pSpr = this.aurenShiftActive
        ? this.sprites.getNpc('auren_form')
        : this.sprites.getNio(this.player.y > this.cy ? 'up' : 'down', Math.floor(this.time * 6) % 4);
      const scale = this.aurenShiftActive ? 1.85 : 1.9;
      const pw = Math.round(pSpr.width * scale);
      const ph = Math.round(pSpr.height * scale);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pSpr, Math.round(this.player.x - pw / 2), Math.round(this.player.y - ph / 2), pw, ph);
      ctx.imageSmoothingEnabled = true;
    }

    // 7. Radial Hazards
    for (const hz of this.hazards) {
      ctx.save();
      ctx.fillStyle = hz.color;
      ctx.shadowColor = hz.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PAL.brassHi;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Flashes & hurt vignette
    if (this.screenFlash > 0) {
      ctx.fillStyle = this.screenFlashColor;
      ctx.globalAlpha = this.screenFlash * 0.28;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    if (this.hurtFlash > 0) {
      ctx.strokeStyle = `rgba(224, 96, 112, ${this.hurtFlash * 1.4})`;
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, w, h);
    }
  }

  private drawBossArt(ctx: CanvasRenderingContext2D): void {
    const app = this.def.appearance;
    const keyMap: Record<string, string> = {
      drift: 'spirit_drift',
      hearth: 'spirit_hearth',
      orin: 'spirit_orin',
      mirror: 'spirit_mirror',
      echo: 'spirit_echo',
      auren: 'auren_form',
    };
    const spr = this.sprites.getNpc(keyMap[app] ?? 'spirit_drift');
    const scale = app === 'auren' ? 3.8 : 3.6;
    const dw = Math.round(spr.width * scale);
    const dh = Math.round(spr.height * scale);

    const auraColor =
      app === 'auren'
        ? 'rgba(236, 192, 110, 0.42)'
        : app === 'hearth'
        ? 'rgba(230, 140, 76, 0.36)'
        : app === 'mirror'
        ? 'rgba(152, 136, 201, 0.38)'
        : 'rgba(110, 176, 237, 0.36)';
    const g = ctx.createRadialGradient(0, 0, 6, 0, 0, 74);
    g.addColorStop(0, auraColor);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(spr, Math.round(-dw / 2), Math.round(-dh / 2), dw, dh);
    ctx.imageSmoothingEnabled = true;
  }
}
