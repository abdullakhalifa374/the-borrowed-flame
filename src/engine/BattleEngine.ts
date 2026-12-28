import { AudioEngine } from '../audio/AudioEngine';
import { BattleDef, Direction, GameState, SettingsState } from '../types';
import { PAL } from './ArtAssets';
import { SpriteLibrary } from './SpriteSheet';

type HazardKind =
  | 'shard'
  | 'wave_dot'
  | 'petal'
  | 'tidal_arc'
  | 'celestial_ring'
  | 'mist_orb'
  | 'coal_pool'
  | 'rain_shard'
  | 'inward_shard'
  | 'star_pair'
  | 'falling_star';

interface RadialHazard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
  kind: HazardKind;
  angle?: number;
  // Expanding ring / wave arc params
  waveR?: number;
  waveSpeed?: number;
  gapAngle?: number;
  gapAngle2?: number;
  gapWidth?: number;
  aurenAbsorbed?: boolean;
  // Sway / orbital params
  swayAmp?: number;
  swayFreq?: number;
  swayPhase?: number;
  orbitRadius?: number;
  radialSpeed?: number;
  angularSpeed?: number;
  constellationId?: number;
  // Floor coal pool polar anchor (resizes cleanly!)
  poolAngle?: number;
  poolRatio?: number;
  // Orin time-freeze surge state
  surged?: boolean;
}

interface AttackTelegraph {
  timer: number;
  duration: number;
  color: string;
  kind: 'arc_ring' | 'celestial_ring' | 'aim_fan' | 'coal_zone' | 'clock_sweep' | 'outer_inward' | 'constellation';
  angle: number;
  spread?: number;
  gapAngle?: number;
  gapAngle2?: number;
  gapWidth?: number;
  angles?: number[];
  pools?: Array<{ angle: number; ratio: number; radius: number }>;
  onFire: () => void;
}

interface AstrolabeChime {
  id: string;
  kind: 'memory' | 'strike';
  angle: number; // radians on arena ring
  radius: number;
  charge: number; // 0..1 while player stands inside
  chargeSfxPlayed?: boolean;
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

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
  drag: number;
  shape: 'spark' | 'mote' | 'shard';
}

interface ShockwaveRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

export interface BattleResult {
  outcome: 'soothed' | 'shattered' | 'defeated';
  invokeUsed: number;
  empathyGained: number;
  resolveGained: number;
  endingHp: number;
}

const MIN_CHIME_SEPARATION = 1.15; // radians (~66 deg)
const HIT_STOP_SECONDS = 0.045;
const TOUCH_THUMB_OFFSET_Y = 28; // px upward offset so finger doesn't cover Nio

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

  // Circular Astrolabe geometry (dynamically fitted to viewport safe area)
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
  private telegraphs: AttackTelegraph[] = [];
  private chimes: AstrolabeChime[] = [];
  private afterimages: Afterimage[] = [];
  private slashes: SlashArc[] = [];
  private particles: SparkParticle[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private usedAttuneIdx = new Set<number>();
  private lastMemoryIdx = -1;

  private audio: AudioEngine;
  private sprites = new SpriteLibrary();
  private settings: SettingsState;
  private gameState: GameState;
  private onUiUpdate: () => void;
  private onComplete: (result: BattleResult) => void;

  private time = 0;
  private spawnTimer = 0;
  private patternStep = 0;
  private constellationSeq = 1;
  private memoryRespawnTimer = 0;
  private strikeRespawnTimer = 0;
  private topSafeReserve = 128;
  private bottomSafeReserve = 96;
  private bossShake = 0;
  private hurtFlash = 0;
  private screenFlash = 0;
  private screenFlashColor = '#ecc06e';
  private finaleStage = 1;
  private resolving = false;
  private resolveTimer = 0;
  private resolveOutcome: 'soothed' | 'shattered' | 'defeated' | null = null;
  private initializedPos = false;
  private uiTickAccum = 0;

  // Juice, animation & input feel state
  private hitStopTimer = 0;
  private telegraphSfxCd = 0;
  private bufferedDash = false;
  private bufferedConfirm = false;
  private bufferedShift = false;
  private bufferedTea = false;

  private playerFacing: Direction = 'up';
  private playerAnimTime = 0;
  private playerMoving = false;
  private lastMoveDir = { x: 0, y: 0 };
  private activeTouchVisual: { x: number; y: number } | null = null;

  // Narration organic ambient cycling
  private narrationIdleTimer = 0;
  private ambientQuoteIdx = 0;

  // Orin 11:55 Time-Freeze TICK (and Auren Stage 2 callback)
  private timeFreezeCd = 3.8;
  private timeFreezeTimer = 0;
  private timeFreezeDuration = 0.55;
  private timeFreezeMode: 'orin' | 'auren' = 'orin';

  // Responsive layout tracking
  private prevCx = 480;
  private prevCy = 320;
  private prevArenaR = 205;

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

    // Give Orin a crisp first time-freeze early enough to be unmistakable
    this.timeFreezeCd = def.appearance === 'orin' ? 3.6 : 4.8;

    this.audio.setTheme(def.music);
    this.spawnInitialChimes();
  }

  public isSootheReady(): boolean {
    return this.soothe >= this.def.sootheTarget;
  }

  public getDashReadyFraction(): number {
    return Math.max(0, Math.min(1, 1 - Math.max(0, this.player.dashCd) / 0.62));
  }

  public updateSettings(s: SettingsState): void {
    const prevMax = this.playerMaxHp;
    const nextMax = s.gentleFlame ? Math.max(150, this.gameState.maxHp) : Math.min(100, this.gameState.maxHp);
    this.settings = s;
    if (nextMax !== prevMax && prevMax > 0) {
      const ratio = this.playerHp / prevMax;
      this.playerMaxHp = nextMax;
      this.playerHp = Math.max(1, Math.min(nextMax, Math.round(ratio * nextMax)));
    }
    this.onUiUpdate();
  }

  public toggleAurenShift(): void {
    if (this.resolving) return;
    if (this.def.isFinale) {
      this.audio.playSfx('puzzle_fail');
      this.showWhisper('The brass lantern is empty in your hand; Auren is standing across from you now.');
      this.onUiUpdate();
      return;
    }

    if (this.aurenShiftActive) {
      this.aurenShiftActive = false;
      this.audio.playSfx('soul_toggle');
      this.spawnParticles(this.player.x, this.player.y, 10, '#84c5ff', 35, 110, 'mote');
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
    this.hitStopTimer = HIT_STOP_SECONDS;

    // Radiant starlight shockwave & spark burst on activation
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      r: 14,
      maxR: 132,
      life: 0,
      maxLife: 0.42,
      color: '#84c5ff',
      lineWidth: 3.5,
    });
    this.spawnParticles(this.player.x, this.player.y, 24, '#84c5ff', 70, 220, 'spark');
    this.spawnParticles(this.player.x, this.player.y, 10, '#fff0c4', 45, 150, 'mote');

    // Instantly shatter nearby projectiles with crisp particle bursts!
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      if (h.kind === 'tidal_arc' || h.kind === 'celestial_ring' || h.kind === 'coal_pool' || h.kind === 'petal') {
        continue;
      }
      if (Math.hypot(h.x - this.player.x, h.y - this.player.y) < 130) {
        this.spawnParticles(h.x, h.y, 9, '#cce8ff', 60, 190, 'shard');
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
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      r: 8,
      maxR: 62,
      life: 0,
      maxLife: 0.45,
      color: '#84e3be',
      lineWidth: 2.5,
    });
    this.spawnParticles(this.player.x, this.player.y, 16, '#84e3be', 35, 125, 'mote');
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
    this.whisperTimer = 4.4;
    this.narration = text;
    this.narrationIdleTimer = 0;
  }

  private angleDiff(a: number, b: number): number {
    let d = Math.abs((a - b) % (Math.PI * 2));
    if (d > Math.PI) d = Math.PI * 2 - d;
    return d;
  }

  private getEligibleAttuneIndices(): number[] {
    const unlocked = this.gameState.loreUnlocked;
    const eligible: number[] = [];
    for (let i = 0; i < this.def.attuneActions.length; i++) {
      const a = this.def.attuneActions[i];
      if (!a.requiresLore || unlocked.includes(a.requiresLore)) {
        eligible.push(i);
      }
    }
    return eligible;
  }

  private pickMemoryActionIndex(): number {
    const eligible = this.getEligibleAttuneIndices();
    if (eligible.length === 0) return -1;

    const progress = Math.max(this.soothe / this.def.sootheTarget, 1 - this.bossHp / this.def.maxHp);
    const unused = eligible.filter((i) => !this.usedAttuneIdx.has(i));

    if (unused.length > 0) {
      const phaseReady = unused.find((i) => {
        const minP = this.def.attuneActions[i].minPhase ?? 0;
        return minP === 0 || progress >= 0.25;
      });
      return phaseReady !== undefined ? phaseReady : unused[0];
    }

    // Fallback: ONLY select from eligible (unlocked lore) actions! Never leak requiresLore.
    const repeatable = eligible.filter((i) => !this.def.attuneActions[i].once);
    const pool = repeatable.length > 0 ? repeatable : eligible;
    if (pool.length === 1) return pool[0];
    const nonRepeat = pool.filter((i) => i !== this.lastMemoryIdx);
    const pickFrom = nonRepeat.length > 0 ? nonRepeat : pool;
    return pickFrom[Math.floor(Math.random() * pickFrom.length)];
  }

  private pickSeparatedChimeAngle(): number {
    const forbidden: number[] = this.chimes.map((c) => c.angle);
    if (this.initializedPos) {
      forbidden.push(Math.atan2(this.player.y - this.cy, this.player.x - this.cx));
    }

    // Random rejection sampling first for lively organic placement
    const minSep = this.arenaR < 110 ? 1.85 : MIN_CHIME_SEPARATION;
    for (let attempt = 0; attempt < 40; attempt++) {
      const cand = Math.random() * Math.PI * 2;
      if (forbidden.every((f) => this.angleDiff(cand, f) >= minSep)) {
        return cand;
      }
    }

    // Deterministic fallback: maximize minimum angular separation across 24 slots
    let bestAngle = 0;
    let bestMinDist = -1;
    const offset = Math.random() * (Math.PI / 12);
    for (let k = 0; k < 24; k++) {
      const cand = offset + (k / 24) * Math.PI * 2;
      const minDist = forbidden.length > 0 ? Math.min(...forbidden.map((f) => this.angleDiff(cand, f))) : Math.PI;
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        bestAngle = cand;
      }
    }
    return bestAngle;
  }

  private spawnInitialChimes(): void {
    this.chimes = [];
    // Separated by ~1.76 rad from each other and ~2.26 rad from player at bottom (+PI/2)
    this.spawnChime('memory', -Math.PI * 0.78);
    this.spawnChime('strike', -Math.PI * 0.22);
  }

  private spawnChime(kind: 'memory' | 'strike', forcedAngle?: number): void {
    const angle = forcedAngle ?? this.pickSeparatedChimeAngle();
    const r = this.arenaR * 0.72;
    let label = 'Strike';
    let attuneIndex: number | undefined;

    if (kind === 'memory') {
      const chosen = this.pickMemoryActionIndex();
      if (chosen >= 0) {
        attuneIndex = chosen;
        this.lastMemoryIdx = chosen;
        label = this.def.attuneActions[chosen].label;
      } else {
        label = 'Illuminate Memory';
      }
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
      this.audio.setTheme('finale_3', true);
      // Softly clear aggressive projectiles so Stage 3 immediately breathes
      this.telegraphs = [];
      this.hazards = this.hazards.filter((h) => h.kind === 'petal' || h.kind === 'falling_star');
      this.timeFreezeTimer = 0;
      this.shockwaves.push({
        x: this.cx,
        y: this.cy,
        r: this.innerR,
        maxR: this.arenaR * 1.15,
        life: 0,
        maxLife: 0.9,
        color: '#ecc06e',
        lineWidth: 2.5,
      });
      this.showWhisper('The storm slows into drifting golden petals... step close to Auren.');
    } else if (progress >= 0.34 && this.finaleStage < 2) {
      this.finaleStage = 2;
      this.audio.setTheme('finale_2', true);
      this.timeFreezeCd = 3.2;
      this.shockwaves.push({
        x: this.cx,
        y: this.cy,
        r: this.innerR,
        maxR: this.arenaR,
        life: 0,
        maxLife: 0.7,
        color: '#84c5ff',
        lineWidth: 3,
      });
      this.showWhisper('Auren\'s radiant grief swells across the Quiet Sea!');
    }
  }

  private finishBattle(outcome: 'soothed' | 'shattered' | 'defeated'): void {
    if (this.resolving) return;
    this.resolving = true;
    this.resolveTimer = 0;
    this.resolveOutcome = outcome;
    this.hazards = [];
    this.telegraphs = [];
    this.chimes = [];
    this.timeFreezeTimer = 0;

    // Grand harmonic bell shockwave + boss dissolution particle burst!
    const ringCol = outcome === 'soothed' ? '#7ee3b8' : outcome === 'shattered' ? '#ecc06e' : '#84c5ff';
    this.shockwaves.push({
      x: this.cx,
      y: this.cy,
      r: 20,
      maxR: this.arenaR * 1.22,
      life: 0,
      maxLife: 0.85,
      color: ringCol,
      lineWidth: 4.5,
    });
    this.shockwaves.push({
      x: this.cx,
      y: this.cy,
      r: 8,
      maxR: this.arenaR * 0.78,
      life: 0,
      maxLife: 0.65,
      color: '#fff0c4',
      lineWidth: 2.5,
    });

    if (outcome === 'soothed') {
      this.spawnParticles(this.cx, this.cy, 36, '#7ee3b8', 35, 175, 'mote');
      this.spawnParticles(this.cx, this.cy, 22, '#fff0c4', 45, 195, 'spark');
    } else if (outcome === 'shattered') {
      this.bossShake = 0.75;
      this.spawnParticles(this.cx, this.cy, 44, '#ecc06e', 80, 260, 'shard');
      this.spawnParticles(this.cx, this.cy, 20, '#e06070', 60, 210, 'spark');
    } else {
      this.spawnParticles(this.player.x, this.player.y, 28, '#84c5ff', 40, 160, 'mote');
    }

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

  private spawnParticles(
    x: number,
    y: number,
    count: number,
    color: string,
    minSpeed: number,
    maxSpeed: number,
    shape: 'spark' | 'mote' | 'shard' = 'spark'
  ): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = minSpeed + Math.random() * (maxSpeed - minSpeed);
      this.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (shape === 'mote' ? 28 : 0),
        r: shape === 'mote' ? 2.2 + Math.random() * 2.8 : 1.8 + Math.random() * 2.6,
        life: 0,
        maxLife: shape === 'mote' ? 0.55 + Math.random() * 0.45 : 0.28 + Math.random() * 0.28,
        color,
        drag: shape === 'mote' ? 1.8 : 3.6,
        shape,
      });
    }
  }

  private updateResponsiveLayout(canvasW: number, canvasH: number): void {
    let topReserve = Math.min(128, canvasH * 0.34);
    let bottomReserve = Math.min(96, canvasH * 0.26);

    if (typeof document !== 'undefined') {
      const header = document.querySelector('.astrolabe-header') as HTMLElement | null;
      const footer = document.querySelector('.astrolabe-footer') as HTMLElement | null;
      if (header) {
        const hb = header.getBoundingClientRect().bottom;
        if (hb > 32 && hb < canvasH * 0.65) {
          topReserve = hb + 8;
        }
      }
      if (footer) {
        const ft = footer.getBoundingClientRect().top;
        if (ft > topReserve + 72 && ft < canvasH - 18) {
          bottomReserve = canvasH - ft + 8;
        }
      }
    }

    this.topSafeReserve = topReserve;
    this.bottomSafeReserve = bottomReserve;

    const usableH = Math.max(92, canvasH - topReserve - bottomReserve);
    const usableW = Math.max(180, canvasW - 24);

    const newCx = canvasW * 0.5;
    const newCy = topReserve + usableH * 0.5;
    const maxRByH = usableH * 0.5 - 12;
    const maxRByW = usableW * 0.5 - 12;
    const newArenaR = Math.max(46, Math.min(235, maxRByH, maxRByW));
    const newInnerR = Math.max(18, Math.min(68, newArenaR * 0.30));

    // If viewport resized mid-duel, shift player smoothly with the arena center
    if (this.initializedPos && (Math.abs(newCx - this.prevCx) > 0.5 || Math.abs(newCy - this.prevCy) > 0.5)) {
      const relX = this.player.x - this.prevCx;
      const relY = this.player.y - this.prevCy;
      const scaleRatio = this.prevArenaR > 1 ? newArenaR / this.prevArenaR : 1;
      this.player.x = newCx + relX * scaleRatio;
      this.player.y = newCy + relY * scaleRatio;
    }

    this.cx = newCx;
    this.cy = newCy;
    this.arenaR = newArenaR;
    this.innerR = newInnerR;
    this.prevCx = newCx;
    this.prevCy = newCy;
    this.prevArenaR = newArenaR;
  }

  private getArenaScale(): number {
    return Math.max(0.55, Math.min(1.0, this.arenaR / 175));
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
    this.updateResponsiveLayout(canvasW, canvasH);

    if (!this.initializedPos) {
      this.player.x = this.cx;
      this.player.y = this.cy + this.arenaR * 0.72;
      this.initializedPos = true;
    }

    // Buffer one-shot actions so hit-stop never eats an input!
    if (input.dashPressed) this.bufferedDash = true;
    if (input.confirmPressed) this.bufferedConfirm = true;
    if (input.shiftPressed) this.bufferedShift = true;
    if (input.teaPressed) this.bufferedTea = true;

    // Crisp 45ms tactile hit-stop pause on Strike, Player Hit, and Auren Shift activation
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      return;
    }

    const dashPressed = this.bufferedDash;
    const confirmPressed = this.bufferedConfirm;
    const shiftPressed = this.bufferedShift;
    const teaPressed = this.bufferedTea;
    this.bufferedDash = false;
    this.bufferedConfirm = false;
    this.bufferedShift = false;
    this.bufferedTea = false;

    this.time += dt;

    if (this.bossShake > 0) this.bossShake = Math.max(0, this.bossShake - dt);
    if (this.hurtFlash > 0) this.hurtFlash = Math.max(0, this.hurtFlash - dt);
    if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - dt * 1.3);
    if (this.whisperTimer > 0) this.whisperTimer = Math.max(0, this.whisperTimer - dt);
    if (this.telegraphSfxCd > 0) this.telegraphSfxCd = Math.max(0, this.telegraphSfxCd - dt);

    // Always update particles, shockwaves, afterimages & slashes (including during 950ms finish transition!)
    this.updateEffects(dt);

    if (this.resolving) {
      this.resolveTimer += dt;
      // Continuous soft boss dissolution motes during the 950ms finish fade-out
      if (this.resolveTimer < 0.85 && (this.resolveOutcome === 'soothed' || this.resolveOutcome === 'shattered')) {
        if (Math.random() < dt * 28) {
          const col = this.resolveOutcome === 'soothed' ? (Math.random() < 0.6 ? '#7ee3b8' : '#fff0c4') : '#ecc06e';
          this.spawnParticles(
            this.cx + (Math.random() - 0.5) * 44,
            this.cy + (Math.random() - 0.5) * 44,
            1,
            col,
            18,
            85,
            this.resolveOutcome === 'soothed' ? 'mote' : 'shard'
          );
        }
      }
      return;
    }

    // Cycle ambient quotes organically if narration has been idle for >6 seconds
    this.narrationIdleTimer += dt;
    if (this.narrationIdleTimer >= 6.2 && this.def.ambientQuotes.length > 0) {
      const q = this.def.ambientQuotes[this.ambientQuoteIdx % this.def.ambientQuotes.length];
      this.ambientQuoteIdx += 1;
      this.showWhisper(q);
      this.onUiUpdate();
    }

    if (shiftPressed) this.toggleAurenShift();
    if (teaPressed) this.useTea();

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

    // Compute offset touch target (28px upward visual offset so thumb never covers Nio!)
    const offsetTouch = input.touchTarget
      ? { x: input.touchTarget.x, y: input.touchTarget.y - TOUCH_THUMB_OFFSET_Y }
      : null;
    this.activeTouchVisual = offsetTouch;

    // Player movement inside Circular Bell-Astrolabe
    if (this.player.invuln > 0) this.player.invuln -= dt;
    if (this.player.dashCd > 0) this.player.dashCd -= dt;

    // Mobile-bulletproof Dash: works even when mx === 0 && my === 0!
    if (dashPressed && this.player.dashCd <= 0) {
      let dvx = 0;
      let dvy = 0;

      if (Math.hypot(input.mx, input.my) > 0.1) {
        const len = Math.hypot(input.mx, input.my);
        dvx = input.mx / len;
        dvy = input.my / len;
      } else if (offsetTouch && Math.hypot(offsetTouch.x - this.player.x, offsetTouch.y - this.player.y) > 4) {
        const tx = offsetTouch.x - this.player.x;
        const ty = offsetTouch.y - this.player.y;
        const tlen = Math.hypot(tx, ty);
        dvx = tx / tlen;
        dvy = ty / tlen;
      } else if (Math.hypot(this.lastMoveDir.x, this.lastMoveDir.y) > 0.1) {
        const len = Math.hypot(this.lastMoveDir.x, this.lastMoveDir.y);
        dvx = this.lastMoveDir.x / len;
        dvy = this.lastMoveDir.y / len;
      } else {
        // Standing completely still: dash cleanly tangent around the Astrolabe ring!
        const rdx = this.player.x - this.cx;
        const rdy = this.player.y - this.cy;
        const rlen = Math.hypot(rdx, rdy) || 1;
        dvx = -rdy / rlen;
        dvy = rdx / rlen;
      }

      this.lastMoveDir.x = dvx;
      this.lastMoveDir.y = dvy;
      const dashSpeed = 480 * Math.max(0.75, this.getArenaScale());
      this.player.dashVx = dvx * dashSpeed;
      this.player.dashVy = dvy * dashSpeed;
      this.player.dashTimer = 0.16;
      this.player.dashCd = 0.62;
      this.player.invuln = Math.max(this.player.invuln, 0.25);
      this.audio.playSfx('dash');
      this.spawnParticles(
        this.player.x,
        this.player.y,
        8,
        this.aurenShiftActive ? '#84c5ff' : '#ecc06e',
        40,
        140,
        'spark'
      );
    }

    const prevPx = this.player.x;
    const prevPy = this.player.y;
    const moveSpeed = (this.aurenShiftActive ? 255 : 215) * Math.max(0.78, this.getArenaScale());

    if (this.player.dashTimer > 0) {
      this.player.dashTimer -= dt;
      this.player.x += this.player.dashVx * dt;
      this.player.y += this.player.dashVy * dt;
      this.afterimages.push({
        x: this.player.x,
        y: this.player.y,
        alpha: 0.75,
        color: this.aurenShiftActive ? '#84c5ff' : '#ecc06e',
      });
    } else if (offsetTouch) {
      // Clamp touch-follow movement speed to moveSpeed (never teleports faster than keyboard!)
      const tdx = offsetTouch.x - this.player.x;
      const tdy = offsetTouch.y - this.player.y;
      const tdist = Math.hypot(tdx, tdy);
      if (tdist > 2) {
        const step = Math.min(tdist, moveSpeed * dt);
        this.player.x += (tdx / tdist) * step;
        this.player.y += (tdy / tdist) * step;
      }
    } else {
      this.player.x += input.mx * moveSpeed * dt;
      this.player.y += input.my * moveSpeed * dt;
    }

    // Constrain player neatly inside the Astrolabe ring (outside inner spirit aura unless releasing!)
    const dx = this.player.x - this.cx;
    const dy = this.player.y - this.cy;
    const dist = Math.hypot(dx, dy) || 1;
    const minDist = this.isSootheReady() ? 18 : this.innerR + 9;
    const maxDist = Math.max(minDist + 8, this.arenaR - 12);
    if (dist > maxDist) {
      this.player.x = this.cx + (dx / dist) * maxDist;
      this.player.y = this.cy + (dy / dist) * maxDist;
    } else if (dist < minDist) {
      this.player.x = this.cx + (dx / dist) * minDist;
      this.player.y = this.cy + (dy / dist) * minDist;
    }

    // True 4-directional facing & idle vs walk animation from actual velocity!
    const movedX = this.player.x - prevPx;
    const movedY = this.player.y - prevPy;
    const actualSpeed = Math.hypot(movedX, movedY) / Math.max(0.0001, dt);
    if (actualSpeed > 16) {
      this.playerMoving = true;
      this.lastMoveDir.x = movedX / (actualSpeed * dt);
      this.lastMoveDir.y = movedY / (actualSpeed * dt);
      if (Math.abs(movedX) > Math.abs(movedY)) {
        this.playerFacing = movedX > 0 ? 'right' : 'left';
      } else {
        this.playerFacing = movedY > 0 ? 'down' : 'up';
      }
      this.playerAnimTime += dt * Math.min(11, 5.2 + actualSpeed * 0.018);
    } else {
      this.playerMoving = false;
      this.playerAnimTime = 0;
    }

    // If Soothe is 100%, walking into the center halo OR pressing E releases the spirit!
    const finalDist = Math.hypot(this.player.x - this.cx, this.player.y - this.cy);
    if (this.isSootheReady() && (finalDist < this.innerR + 14 || confirmPressed)) {
      this.triggerRelease();
      return;
    }

    // Update Harmonic Astrolabe Chimes (separate respawn timers so neither delays the other)
    if (this.chimes.filter((c) => c.kind === 'memory').length < 1 && !this.isSootheReady()) {
      this.memoryRespawnTimer += dt;
      if (this.memoryRespawnTimer > 0.9) {
        this.spawnChime('memory');
        this.memoryRespawnTimer = 0;
      }
    } else {
      this.memoryRespawnTimer = 0;
    }

    if (this.chimes.filter((c) => c.kind === 'strike').length < 1) {
      this.strikeRespawnTimer += dt;
      if (this.strikeRespawnTimer > 1.05) {
        this.spawnChime('strike');
        this.strikeRespawnTimer = 0;
      }
    } else {
      this.strikeRespawnTimer = 0;
    }

    const chimeHitR = Math.max(17, Math.min(34, this.arenaR * 0.24));
    for (let i = this.chimes.length - 1; i >= 0; i--) {
      const ch = this.chimes[i];
      ch.pulse += dt * 3;
      const chx = this.cx + Math.cos(ch.angle) * (this.arenaR * 0.72);
      const chy = this.cy + Math.sin(ch.angle) * (this.arenaR * 0.72);
      const d = Math.hypot(this.player.x - chx, this.player.y - chy);

      if (d < chimeHitR) {
        const rate = this.aurenShiftActive ? 1.48 : 1.08;
        ch.charge = Math.min(1, ch.charge + dt * rate + (confirmPressed ? 0.55 : 0));
        if (!ch.chargeSfxPlayed && ch.charge >= 0.22) {
          ch.chargeSfxPlayed = true;
          this.audio.playSfx('chime_charge');
        }
        if (ch.charge >= 1) {
          this.triggerChime(ch, chx, chy);
          this.chimes.splice(i, 1);
          continue;
        }
      } else {
        ch.charge = Math.max(0, ch.charge - dt * 0.35);
        if (d > chimeHitR + 4 || ch.charge < 0.18) {
          ch.chargeSfxPlayed = false;
        }
      }
    }

    // Orin 11:55 Time-Freeze TICK (and Auren Stage 2 callback)
    const timeSlow = this.aurenShiftActive ? 0.62 : this.settings.gentleFlame ? 0.74 : 1.0;
    this.updateTimeFreeze(dt);

    // Update active Attack Telegraphs (0.55s warning before firing!)
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tg = this.telegraphs[i];
      tg.timer += dt * (this.timeFreezeTimer > 0 ? 0.25 : 1);
      if (tg.timer >= tg.duration) {
        this.telegraphs.splice(i, 1);
        tg.onFire();
      }
    }

    // Schedule next boss pattern
    if (this.timeFreezeTimer <= 0) {
      this.spawnTimer += dt * timeSlow;
      const prevTeleCount = this.telegraphs.length;
      this.spawnBossPatterns();
      if (this.telegraphs.length > prevTeleCount && this.telegraphSfxCd <= 0) {
        this.audio.playSfx('telegraph');
        this.telegraphSfxCd = 0.45;
      }
    }

    // Update hazards & collisions
    this.updateHazards(dt, timeSlow);

    this.uiTickAccum += dt;
    if (this.uiTickAccum >= 0.2) {
      this.uiTickAccum = 0;
      this.onUiUpdate();
    }
  }

  private updateEffects(dt: number): void {
    for (const a of this.afterimages) a.alpha -= dt * 3.4;
    this.afterimages = this.afterimages.filter((a) => a.alpha > 0);

    for (const s of this.slashes) s.life -= dt * 2.8;
    this.slashes = this.slashes.filter((s) => s.life > 0);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      const damp = Math.exp(-p.drag * dt);
      p.vx *= damp;
      p.vy *= damp;
      if (p.shape === 'mote') p.vy -= 14 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life += dt;
      if (sw.life >= sw.maxLife) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const t = 1 - Math.pow(1 - sw.life / sw.maxLife, 3);
      sw.r = sw.maxR * t;
    }
  }

  private updateTimeFreeze(dt: number): void {
    const isOrin = this.def.appearance === 'orin';
    const isAurenStage2 = this.def.appearance === 'auren' && this.finaleStage === 2;
    if (!isOrin && !isAurenStage2) {
      this.timeFreezeTimer = 0;
      return;
    }

    if (this.timeFreezeTimer > 0) {
      this.timeFreezeTimer -= dt;
      if (this.timeFreezeTimer <= 0) {
        this.timeFreezeTimer = 0;
        // Surge all frozen shards forward crisply!
        const boost = isOrin ? 1.32 : 1.18;
        for (const hz of this.hazards) {
          if ((hz.kind === 'rain_shard' || hz.kind === 'shard') && !hz.surged) {
            hz.vx *= boost;
            hz.vy *= boost;
            hz.surged = true;
            this.spawnParticles(hz.x, hz.y, 3, isOrin ? '#cbd9f0' : '#ecc06e', 25, 70, 'spark');
          }
        }
        this.shockwaves.push({
          x: this.cx,
          y: this.cy,
          r: this.innerR * 0.8,
          maxR: this.arenaR * 0.96,
          life: 0,
          maxLife: 0.36,
          color: isOrin ? '#cbd9f0' : '#ecc06e',
          lineWidth: 2,
        });
      }
      return;
    }

    this.timeFreezeCd -= dt;
    if (this.timeFreezeCd <= 0) {
      this.timeFreezeDuration = isOrin ? 0.55 : 0.45;
      this.timeFreezeTimer = this.timeFreezeDuration;
      this.timeFreezeMode = isOrin ? 'orin' : 'auren';
      this.timeFreezeCd = isOrin ? 4.5 : 5.4;
      // Crisp antique clock TICK sound
      this.audio.playBellTone(isOrin ? 81 : 76, 0.32, 0.26);
      this.audio.playBellTone(isOrin ? 69 : 64, 0.42, 0.14);
      this.screenFlash = 0.22;
      this.screenFlashColor = isOrin ? '#b8d0f5' : '#ecc06e';
    }
  }

  private hurtPlayer(): void {
    const isFinalStage3 = !!(this.def.isFinale && this.finaleStage === 3);
    const dmg = isFinalStage3 ? 3 : this.settings.gentleFlame ? 8 : 12;
    this.playerHp = isFinalStage3 ? Math.max(1, this.playerHp - dmg) : Math.max(0, this.playerHp - dmg);
    this.player.invuln = 0.85;
    this.hurtFlash = 0.42;
    this.hitStopTimer = HIT_STOP_SECONDS;
    this.audio.playSfx('hurt');
    this.spawnParticles(this.player.x, this.player.y, 16, '#e06070', 70, 220, 'spark');
    this.spawnParticles(this.player.x, this.player.y, 8, '#ecc06e', 45, 145, 'shard');
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      r: 8,
      maxR: 54,
      life: 0,
      maxLife: 0.32,
      color: '#e06070',
      lineWidth: 3,
    });
    this.onUiUpdate();
    if (this.playerHp <= 0) {
      this.finishBattle('defeated');
    }
  }

  private updateHazards(dt: number, timeSlow: number): void {
    const frozen = this.timeFreezeTimer > 0;
    const pDist = Math.hypot(this.player.x - this.cx, this.player.y - this.cy);
    const pAngle = Math.atan2(this.player.y - this.cy, this.player.x - this.cx);

    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const hz = this.hazards[i];

      // Expanding circular waves (Drift tidal arcs & Lyra celestial rings)
      if (hz.kind === 'tidal_arc' || hz.kind === 'celestial_ring') {
        hz.life += dt;
        hz.waveR = (hz.waveR ?? this.innerR) + (hz.waveSpeed ?? 105) * timeSlow * dt;

        const bandHalf = hz.r + this.player.r - 3;
        if (Math.abs(pDist - hz.waveR) < bandHalf) {
          const halfGap = (hz.gapWidth ?? 1.05) * 0.5;
          const inGap1 = hz.gapAngle !== undefined && this.angleDiff(pAngle, hz.gapAngle) < halfGap;
          const inGap2 = hz.gapAngle2 !== undefined && this.angleDiff(pAngle, hz.gapAngle2) < halfGap;
          if (!inGap1 && !inGap2) {
            if (this.aurenShiftActive && !hz.aurenAbsorbed) {
              hz.aurenAbsorbed = true;
              this.aurenEnergy = Math.max(0, this.aurenEnergy - 6);
              this.audio.playSfx('catch_orb');
              this.spawnParticles(this.player.x, this.player.y, 12, '#84c5ff', 55, 170, 'spark');
            } else if (this.player.invuln <= 0 && !hz.aurenAbsorbed) {
              this.hurtPlayer();
              if (this.resolving) return;
            }
          }
        }

        if (hz.waveR > this.arenaR + 18 || hz.life >= hz.maxLife) {
          this.hazards.splice(i, 1);
        }
        continue;
      }

      // Stationary glowing floor coal pools (Hearth & Auren Stage 1)
      if (hz.kind === 'coal_pool') {
        hz.life += dt;
        if (hz.poolAngle !== undefined && hz.poolRatio !== undefined) {
          hz.x = this.cx + Math.cos(hz.poolAngle) * (this.arenaR * hz.poolRatio);
          hz.y = this.cy + Math.sin(hz.poolAngle) * (this.arenaR * hz.poolRatio);
        }
        // Subtle rising ember motes from burning coals
        if (Math.random() < dt * 7 && hz.life < hz.maxLife - 0.5) {
          this.spawnParticles(
            hz.x + (Math.random() - 0.5) * hz.r * 1.1,
            hz.y + (Math.random() - 0.5) * hz.r * 1.1,
            1,
            '#f2944b',
            12,
            38,
            'mote'
          );
        }

        const activePool = hz.life > 0.14 && hz.life < hz.maxLife - 0.35;
        if (activePool) {
          const dPlayer = Math.hypot(hz.x - this.player.x, hz.y - this.player.y);
          if (dPlayer < hz.r + this.player.r - 4) {
            if (this.aurenShiftActive) {
              this.aurenEnergy = Math.max(0, this.aurenEnergy - dt * 10);
              if (Math.random() < dt * 10) {
                this.spawnParticles(this.player.x, this.player.y, 2, '#84c5ff', 35, 95, 'spark');
              }
            } else if (this.player.invuln <= 0) {
              this.hurtPlayer();
              if (this.resolving) return;
            }
          }
        }

        if (hz.life >= hz.maxLife) {
          this.hazards.splice(i, 1);
        }
        continue;
      }

      // Freeze rain-shards & shards mid-air during Orin / Auren Time-Freeze TICK!
      const isFrozenThisFrame = frozen && (hz.kind === 'rain_shard' || hz.kind === 'shard');
      if (!isFrozenThisFrame) {
        hz.life += dt;
        if (hz.kind === 'star_pair') {
          hz.orbitRadius = (hz.orbitRadius ?? this.innerR) + (hz.radialSpeed ?? 78) * timeSlow * dt;
          hz.angle = (hz.angle ?? 0) + (hz.angularSpeed ?? 0.9) * timeSlow * dt;
          hz.x = this.cx + Math.cos(hz.angle) * hz.orbitRadius;
          hz.y = this.cy + Math.sin(hz.angle) * hz.orbitRadius;
        } else {
          hz.x += hz.vx * timeSlow * dt;
          hz.y += hz.vy * timeSlow * dt;
          if (hz.kind === 'petal') {
            hz.x += Math.cos(hz.life * 2.4 + (hz.angle ?? 0)) * 24 * dt;
            hz.y += Math.sin(hz.life * 1.9 + (hz.angle ?? 0)) * 12 * dt;
          } else if (hz.kind === 'mist_orb') {
            const perpAng = Math.atan2(hz.vy, hz.vx) + Math.PI / 2;
            const sway = Math.cos(hz.life * (hz.swayFreq ?? 3.2) + (hz.swayPhase ?? 0)) * (hz.swayAmp ?? 34);
            hz.x += Math.cos(perpAng) * sway * timeSlow * dt;
            hz.y += Math.sin(perpAng) * sway * timeSlow * dt;
          } else if (hz.kind === 'falling_star') {
            hz.x += Math.sin(hz.life * 1.6 + (hz.angle ?? 0)) * 18 * dt;
          }
        }
      }

      const dPlayer = Math.hypot(hz.x - this.player.x, hz.y - this.player.y);
      if (this.aurenShiftActive && dPlayer < 32 && hz.kind !== 'petal' && hz.kind !== 'falling_star') {
        // Auren's radiant starlight aura shatters incoming grief projectiles with crisp spark bursts!
        this.aurenEnergy = Math.max(0, this.aurenEnergy - 5);
        this.audio.playSfx('catch_orb');
        this.spawnParticles(hz.x, hz.y, 10, '#a8daff', 60, 185, 'shard');
        this.shockwaves.push({
          x: hz.x,
          y: hz.y,
          r: 4,
          maxR: 26,
          life: 0,
          maxLife: 0.24,
          color: '#84c5ff',
          lineWidth: 2,
        });
        this.hazards.splice(i, 1);
        continue;
      }

      if (this.player.invuln <= 0 && dPlayer < hz.r + this.player.r - 2) {
        this.hazards.splice(i, 1);
        this.hurtPlayer();
        if (this.resolving) return;
        continue;
      }

      const dCenter = Math.hypot(hz.x - this.cx, hz.y - this.cy);
      if (hz.kind === 'inward_shard') {
        if (hz.life >= hz.maxLife || dCenter < this.innerR * 0.55) {
          this.hazards.splice(i, 1);
        }
      } else if (hz.kind === 'falling_star') {
        if (hz.life >= hz.maxLife || dCenter > this.arenaR + 55) {
          this.hazards.splice(i, 1);
        }
      } else if (hz.life >= hz.maxLife || dCenter > this.arenaR + 36) {
        this.hazards.splice(i, 1);
      }
    }
  }

  private triggerChime(ch: AstrolabeChime, x: number, y: number): void {
    if (ch.kind === 'memory') {
      const action = ch.attuneIndex !== undefined ? this.def.attuneActions[ch.attuneIndex] : undefined;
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

      // Crisp emerald spark burst + expanding harmonic shockwave ring!
      this.spawnParticles(x, y, 22, '#7ee3b8', 55, 200, 'spark');
      this.spawnParticles(x, y, 10, '#fff0c4', 35, 130, 'mote');
      this.spawnParticles(this.cx, this.cy, 12, '#7ee3b8', 30, 120, 'mote');
      this.shockwaves.push({
        x,
        y,
        r: 16,
        maxR: 78,
        life: 0,
        maxLife: 0.48,
        color: '#7ee3b8',
        lineWidth: 3.2,
      });

      const msg = action?.bossReaction || action?.responseLines[0] || 'A forgotten memory glows brighter.';
      this.showWhisper(msg);
      this.checkFinaleMusicShift();

      if (this.isSootheReady()) {
        this.shockwaves.push({
          x: this.cx,
          y: this.cy,
          r: this.innerR,
          maxR: this.arenaR,
          life: 0,
          maxLife: 0.72,
          color: '#7ee3b8',
          lineWidth: 3.5,
        });
        this.showWhisper('Their storm has quieted. Step into the center or activate Release to let them rest.');
      }
    } else {
      const dmg = this.aurenShiftActive ? 42 : 26;
      this.bossHp = Math.max(0, this.bossHp - dmg);
      this.bossShake = 0.48;
      this.hitStopTimer = HIT_STOP_SECONDS;
      this.resolveGained += 1;
      if (this.def.isFinale && this.soothe < this.def.sootheTarget - 5) {
        // Keep strike-sourced soothe just below sootheTarget so Strike runs don't hijack into the Soothe choice
        this.soothe = Math.min(this.def.sootheTarget - 5, this.soothe + 14);
      }
      const col = this.aurenShiftActive ? '#84c5ff' : '#ecc06e';
      this.audio.playSfx(this.aurenShiftActive ? 'crit' : 'strike');
      this.slashes.push({ x, y, tx: this.cx, ty: this.cy, life: 1, color: col });

      // Tactile Strike spark burst + harmonic shockwaves at chime AND boss impact!
      this.spawnParticles(x, y, 20, col, 65, 210, 'spark');
      this.spawnParticles(this.cx, this.cy, 18, col, 70, 230, 'shard');
      this.shockwaves.push({
        x,
        y,
        r: 14,
        maxR: 74,
        life: 0,
        maxLife: 0.42,
        color: col,
        lineWidth: 3.2,
      });
      this.shockwaves.push({
        x: this.cx,
        y: this.cy,
        r: 12,
        maxR: this.innerR * 1.35,
        life: 0,
        maxLife: 0.36,
        color: '#fff0c4',
        lineWidth: 2.5,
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

  private spawnBossPatterns(): void {
    const app = this.def.appearance;
    const scale = Math.max(0.7, this.getArenaScale());
    const teleDur = this.settings.gentleFlame ? 0.62 : 0.54;

    // 6. AUREN STAGE 3: Slow, tender drifting golden petals & gently falling starlight
    if (this.def.isFinale && this.finaleStage === 3) {
      if (this.spawnTimer < 0.56) return;
      this.spawnTimer = 0;
      const ang = this.time * 0.95 + Math.random() * 0.5;
      this.hazards.push({
        x: this.cx + Math.cos(ang) * 20,
        y: this.cy + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 48 * scale,
        vy: Math.sin(ang) * 48 * scale,
        r: 5,
        life: 0,
        maxLife: 5.5,
        color: '#ecc06e',
        kind: 'petal',
        angle: ang,
      });
      if (Math.random() < 0.55) {
        const rx = this.cx + (Math.random() - 0.5) * this.arenaR * 1.5;
        this.hazards.push({
          x: rx,
          y: this.cy - this.arenaR * 0.96,
          vx: (Math.random() - 0.5) * 14,
          vy: (42 + Math.random() * 18) * scale,
          r: 4.5,
          life: 0,
          maxLife: 6.5,
          color: '#fff0c4',
          kind: 'falling_star',
          angle: Math.random() * Math.PI * 2,
        });
      }
      return;
    }

    // Per-boss cadence
    const cadence =
      app === 'drift'
        ? 1.55
        : app === 'hearth'
        ? 1.48
        : app === 'orin'
        ? 1.18
        : app === 'mirror'
        ? 1.38
        : app === 'echo'
        ? 1.42
        : this.finaleStage === 2
        ? 1.32
        : 1.48;

    if (this.spawnTimer < cadence) return;
    this.spawnTimer = 0;
    this.patternStep += 1;

    const pAngle = Math.atan2(this.player.y - this.cy, this.player.x - this.cx);

    // 1. DRIFT-WARDEN: Expanding circular tidal-wave arcs with clear safe gaps + drifting harbor mist orbs
    if (app === 'drift') {
      if (this.patternStep % 2 === 1) {
        // Place safe gap near an accessible angle (offset slightly from player so weaving feels rhythmic)
        const gapAngle = pAngle + (this.patternStep % 4 === 1 ? 0.55 : -0.55);
        const gapWidth = this.settings.gentleFlame ? 1.3 : 1.12;
        this.telegraphs.push({
          timer: 0,
          duration: teleDur,
          color: '#6bb8f0',
          kind: 'arc_ring',
          angle: 0,
          gapAngle,
          gapWidth,
          onFire: () => {
            this.hazards.push({
              x: this.cx,
              y: this.cy,
              vx: 0,
              vy: 0,
              r: 6,
              life: 0,
              maxLife: 4.5,
              color: '#6bb8f0',
              kind: 'tidal_arc',
              waveR: this.innerR,
              waveSpeed: 102 * scale,
              gapAngle,
              gapWidth,
            });
          },
        });
      } else {
        // Drifting harbor mist orbs
        const base = this.time * 0.7;
        const count = 5;
        this.telegraphs.push({
          timer: 0,
          duration: teleDur * 0.85,
          color: '#9ad6f5',
          kind: 'constellation',
          angle: base,
          onFire: () => {
            for (let i = 0; i < count; i++) {
              const a = base + (i * Math.PI * 2) / count;
              this.hazards.push({
                x: this.cx + Math.cos(a) * (this.innerR * 0.65),
                y: this.cy + Math.sin(a) * (this.innerR * 0.65),
                vx: Math.cos(a) * 86 * scale,
                vy: Math.sin(a) * 86 * scale,
                r: 6.5,
                life: 0,
                maxLife: 4.8,
                color: '#8ecdf2',
                kind: 'mist_orb',
                swayAmp: 36 * scale,
                swayFreq: 3.1,
                swayPhase: i * 1.2,
              });
            }
          },
        });
      }
      return;
    }

    // 2. HEARTH-KEEPER: Aimed warm ember fans + 2-3 lingering floor glowing coal pools (3.2s)
    if (app === 'hearth') {
      if (this.patternStep % 2 === 1) {
        const aim = pAngle;
        const spread = 0.68;
        this.telegraphs.push({
          timer: 0,
          duration: teleDur,
          color: '#f2944b',
          kind: 'aim_fan',
          angle: aim,
          spread,
          onFire: () => {
            for (let k = -2; k <= 2; k++) {
              const a = aim + k * (spread * 0.5);
              this.hazards.push({
                x: this.cx + Math.cos(a) * (this.innerR * 0.6),
                y: this.cy + Math.sin(a) * (this.innerR * 0.6),
                vx: Math.cos(a) * 116 * scale,
                vy: Math.sin(a) * 116 * scale,
                r: 6,
                life: 0,
                maxLife: 4.2,
                color: k === 0 ? '#ffc470' : '#f28b42',
                kind: 'shard',
              });
            }
          },
        });
      } else {
        // 2-3 lingering floor glowing coal pools burning softly for 3.2s!
        const poolCount = this.settings.gentleFlame ? 2 : 3;
        const pools: Array<{ angle: number; ratio: number; radius: number }> = [];
        for (let i = 0; i < poolCount; i++) {
          const ang = pAngle + (i === 0 ? 0.15 : i === 1 ? 1.55 : -1.45) + (Math.random() - 0.5) * 0.35;
          const ratio = 0.56 + (i % 2) * 0.2;
          pools.push({ angle: ang, ratio, radius: Math.max(18, 25 * scale) });
        }
        this.telegraphs.push({
          timer: 0,
          duration: teleDur + 0.08,
          color: '#f0783c',
          kind: 'coal_zone',
          angle: 0,
          pools,
          onFire: () => {
            for (const pl of pools) {
              this.hazards.push({
                x: this.cx + Math.cos(pl.angle) * (this.arenaR * pl.ratio),
                y: this.cy + Math.sin(pl.angle) * (this.arenaR * pl.ratio),
                vx: 0,
                vy: 0,
                r: pl.radius,
                life: 0,
                maxLife: 3.2,
                color: '#f0783c',
                kind: 'coal_pool',
                poolAngle: pl.angle,
                poolRatio: pl.ratio,
              });
            }
          },
        });
      }
      return;
    }

    // 3. ORIN (PENDULUM SENTINEL): Sweeping bronze clock-hand radial volley + 11:55 Time-Freeze TICK
    if (app === 'orin') {
      const baseHand = this.patternStep * 0.58;
      const hands =
        this.patternStep % 3 === 0
          ? [baseHand, baseHand + Math.PI * 0.5, baseHand + Math.PI, baseHand + Math.PI * 1.5]
          : [baseHand, baseHand + Math.PI, pAngle];
      this.telegraphs.push({
        timer: 0,
        duration: teleDur,
        color: '#cbd9f0',
        kind: 'clock_sweep',
        angle: baseHand,
        angles: hands,
        onFire: () => {
          for (const arm of hands) {
            // Fire a crisp 2-shard radial needle pair along each clock hand
            for (let step = 0; step < 2; step++) {
              const spd = (104 + step * 30) * scale;
              this.hazards.push({
                x: this.cx + Math.cos(arm) * (this.innerR * 0.55 + step * 10),
                y: this.cy + Math.sin(arm) * (this.innerR * 0.55 + step * 10),
                vx: Math.cos(arm) * spd,
                vy: Math.sin(arm) * spd,
                r: 5.5,
                life: 0,
                maxLife: 4.6,
                color: step === 0 ? '#cbd9f0' : '#ecc06e',
                kind: 'rain_shard',
              });
            }
          }
        },
      });
      return;
    }

    // 4. MIRROR OF BORROWED FACES: Inward-converging rim silver shards + counter-rotating gold/lavender spirals
    if (app === 'mirror') {
      if (this.patternStep % 2 === 1) {
        // Launch silver shards FROM the outer Astrolabe rim INWARD toward center!
        const count = this.settings.gentleFlame ? 4 : 5;
        const offset = pAngle + 0.32;
        const rimAngles = Array.from({ length: count }, (_, i) => offset + (i * Math.PI * 2) / count);
        this.telegraphs.push({
          timer: 0,
          duration: teleDur + 0.06,
          color: '#d8d2f7',
          kind: 'outer_inward',
          angle: offset,
          angles: rimAngles,
          onFire: () => {
            for (const a of rimAngles) {
              const sx = this.cx + Math.cos(a) * (this.arenaR - 2);
              const sy = this.cy + Math.sin(a) * (this.arenaR - 2);
              const spd = 112 * scale;
              this.hazards.push({
                x: sx,
                y: sy,
                vx: -Math.cos(a) * spd,
                vy: -Math.sin(a) * spd,
                r: 6,
                life: 0,
                maxLife: 3.8,
                color: '#dfd9ff',
                kind: 'inward_shard',
              });
            }
          },
        });
      } else {
        // Counter-rotating gold & lavender spirals
        const a1 = this.time * 1.15;
        const a2 = -this.time * 1.15;
        this.telegraphs.push({
          timer: 0,
          duration: teleDur * 0.9,
          color: '#bfb5e6',
          kind: 'constellation',
          angle: a1,
          angles: [a1, a1 + Math.PI, a2, a2 + Math.PI],
          onFire: () => {
            const arms: Array<[number, string]> = [
              [a1, '#bfb5e6'],
              [a1 + Math.PI, '#bfb5e6'],
              [a2, '#ecc06e'],
              [a2 + Math.PI, '#ecc06e'],
            ];
            for (const [a, col] of arms) {
              this.hazards.push({
                x: this.cx + Math.cos(a) * (this.innerR * 0.6),
                y: this.cy + Math.sin(a) * (this.innerR * 0.6),
                vx: Math.cos(a) * 116 * scale,
                vy: Math.sin(a) * 116 * scale,
                r: 5.5,
                life: 0,
                maxLife: 4.2,
                color: col,
                kind: 'shard',
              });
            }
          },
        });
      }
      return;
    }

    // 5. LYRA (ECHO · SECRET CRYPT BOSS): Orbiting starlight constellation pairs + glowing celestial rings
    if (app === 'echo') {
      if (this.patternStep % 2 === 1) {
        const cid = this.constellationSeq++;
        const base = this.time * 0.9;
        const dir = this.patternStep % 4 === 1 ? 1 : -1;
        this.telegraphs.push({
          timer: 0,
          duration: teleDur,
          color: '#a8dcff',
          kind: 'constellation',
          angle: base,
          angles: [0, 1, 2].map((p) => base + (p * Math.PI * 2) / 3),
          onFire: () => {
            // 3 linked constellation pairs (6 graceful orbiting stars!)
            for (let p = 0; p < 3; p++) {
              const pairBase = base + (p * Math.PI * 2) / 3;
              for (const delta of [-0.17, 0.17]) {
                const a = pairBase + delta;
                this.hazards.push({
                  x: this.cx + Math.cos(a) * this.innerR,
                  y: this.cy + Math.sin(a) * this.innerR,
                  vx: 0,
                  vy: 0,
                  r: 5.5,
                  life: 0,
                  maxLife: 4.6,
                  color: delta < 0 ? '#cdeaff' : '#7ec2ff',
                  kind: 'star_pair',
                  angle: a,
                  orbitRadius: this.innerR * 0.85,
                  radialSpeed: 74 * scale,
                  angularSpeed: 0.78 * dir,
                  constellationId: cid * 10 + p,
                });
              }
            }
          },
        });
      } else {
        // Glowing celestial ring with 2 symmetrical star-framed safe portals
        const gap1 = pAngle + 0.45;
        const gap2 = gap1 + Math.PI;
        const gapWidth = this.settings.gentleFlame ? 1.25 : 1.04;
        this.telegraphs.push({
          timer: 0,
          duration: teleDur,
          color: '#cdeaff',
          kind: 'celestial_ring',
          angle: 0,
          gapAngle: gap1,
          gapAngle2: gap2,
          gapWidth,
          onFire: () => {
            this.hazards.push({
              x: this.cx,
              y: this.cy,
              vx: 0,
              vy: 0,
              r: 5.5,
              life: 0,
              maxLife: 4.5,
              color: '#cdeaff',
              kind: 'celestial_ring',
              waveR: this.innerR,
              waveSpeed: 96 * scale,
              gapAngle: gap1,
              gapAngle2: gap2,
              gapWidth,
            });
          },
        });
      }
      return;
    }

    // 6. AUREN FINALE · Stage 1 (Drift & Hearth callbacks) & Stage 2 (Orin & Mirror callbacks)
    if (this.finaleStage === 1) {
      if (this.patternStep % 2 === 1) {
        // Tender Drift tidal-wave callback in warm golden-blue
        const gapAngle = pAngle + (this.patternStep % 4 === 1 ? 0.5 : -0.5);
        const gapWidth = this.settings.gentleFlame ? 1.32 : 1.15;
        this.telegraphs.push({
          timer: 0,
          duration: teleDur,
          color: '#ecc06e',
          kind: 'arc_ring',
          angle: 0,
          gapAngle,
          gapWidth,
          onFire: () => {
            this.hazards.push({
              x: this.cx,
              y: this.cy,
              vx: 0,
              vy: 0,
              r: 6,
              life: 0,
              maxLife: 4.6,
              color: '#ecc06e',
              kind: 'tidal_arc',
              waveR: this.innerR,
              waveSpeed: 98 * scale,
              gapAngle,
              gapWidth,
            });
          },
        });
      } else {
        // Tender Hearth callback: warm golden ember fan + 2 soft floor embers
        const aim = pAngle;
        const spread = 0.64;
        const pools = [
          { angle: pAngle + 1.15, ratio: 0.64, radius: Math.max(17, 22 * scale) },
          { angle: pAngle - 1.15, ratio: 0.64, radius: Math.max(17, 22 * scale) },
        ];
        this.telegraphs.push({
          timer: 0,
          duration: teleDur,
          color: '#f5b864',
          kind: 'aim_fan',
          angle: aim,
          spread,
          pools,
          onFire: () => {
            for (let k = -2; k <= 2; k++) {
              const a = aim + k * (spread * 0.5);
              this.hazards.push({
                x: this.cx + Math.cos(a) * (this.innerR * 0.6),
                y: this.cy + Math.sin(a) * (this.innerR * 0.6),
                vx: Math.cos(a) * 108 * scale,
                vy: Math.sin(a) * 108 * scale,
                r: 5.5,
                life: 0,
                maxLife: 4.2,
                color: k % 2 === 0 ? '#ecc06e' : '#84c5ff',
                kind: 'shard',
              });
            }
            for (const pl of pools) {
              this.hazards.push({
                x: this.cx + Math.cos(pl.angle) * (this.arenaR * pl.ratio),
                y: this.cy + Math.sin(pl.angle) * (this.arenaR * pl.ratio),
                vx: 0,
                vy: 0,
                r: pl.radius,
                life: 0,
                maxLife: 2.8,
                color: '#e6ae54',
                kind: 'coal_pool',
                poolAngle: pl.angle,
                poolRatio: pl.ratio,
              });
            }
          },
        });
      }
      return;
    }

    // AUREN STAGE 2: Orin's brief time-freeze + Mirror's inward golden shards & golden starlight rings!
    if (this.patternStep % 2 === 1) {
      // Inward golden mirror shards from the Astrolabe rim!
      const count = this.settings.gentleFlame ? 4 : 5;
      const offset = pAngle + 0.38;
      const rimAngles = Array.from({ length: count }, (_, i) => offset + (i * Math.PI * 2) / count);
      this.telegraphs.push({
        timer: 0,
        duration: teleDur + 0.04,
        color: '#ecc06e',
        kind: 'outer_inward',
        angle: offset,
        angles: rimAngles,
        onFire: () => {
          for (const a of rimAngles) {
            const sx = this.cx + Math.cos(a) * (this.arenaR - 2);
            const sy = this.cy + Math.sin(a) * (this.arenaR - 2);
            const spd = 110 * scale;
            this.hazards.push({
              x: sx,
              y: sy,
              vx: -Math.cos(a) * spd,
              vy: -Math.sin(a) * spd,
              r: 5.5,
              life: 0,
              maxLife: 3.8,
              color: '#ecc06e',
              kind: 'inward_shard',
            });
          }
        },
      });
    } else {
      // Golden starlight ring + radial rain shards (affected by Stage 2's brief time-freeze!)
      const gap1 = pAngle + 0.42;
      const gap2 = gap1 + Math.PI;
      const gapWidth = this.settings.gentleFlame ? 1.25 : 1.08;
      const base = this.time * 0.85;
      this.telegraphs.push({
        timer: 0,
        duration: teleDur,
        color: '#fff0c4',
        kind: 'celestial_ring',
        angle: base,
        gapAngle: gap1,
        gapAngle2: gap2,
        gapWidth,
        onFire: () => {
          this.hazards.push({
            x: this.cx,
            y: this.cy,
            vx: 0,
            vy: 0,
            r: 5.5,
            life: 0,
            maxLife: 4.5,
            color: '#ecc06e',
            kind: 'celestial_ring',
            waveR: this.innerR,
            waveSpeed: 96 * scale,
            gapAngle: gap1,
            gapAngle2: gap2,
            gapWidth,
          });
          for (let i = 0; i < 4; i++) {
            const a = base + (i * Math.PI) / 2;
            this.hazards.push({
              x: this.cx + Math.cos(a) * (this.innerR * 0.65),
              y: this.cy + Math.sin(a) * (this.innerR * 0.65),
              vx: Math.cos(a) * 108 * scale,
              vy: Math.sin(a) * 108 * scale,
              r: 5,
              life: 0,
              maxLife: 4.2,
              color: i % 2 === 0 ? '#ecc06e' : '#84c5ff',
              kind: 'rain_shard',
            });
          }
        },
      });
    }
  }

  private formatChimeLabel(raw: string): string[] {
    const clean = raw.trim();
    if (clean.length <= 20) return [clean];
    const words = clean.split(/\s+/);
    if (words.length === 1) return [clean.slice(0, 20) + '…'];
    let line1 = '';
    let line2 = '';
    const mid = clean.length * 0.5;
    for (const w of words) {
      if (line1.length === 0 || (line1.length + w.length + 1 <= Math.max(15, mid + 3) && line2.length === 0)) {
        line1 = line1 ? `${line1} ${w}` : w;
      } else {
        line2 = line2 ? `${line2} ${w}` : w;
      }
    }
    if (line2.length > 22) line2 = line2.slice(0, 21) + '…';
    return line2 ? [line1, line2] : [line1];
  }

  public render(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const scale = this.getArenaScale();

    // 1. Deep nocturnal astral backdrop (tint shifts gold-blue during Auren Shift!)
    const bg = ctx.createRadialGradient(this.cx, this.cy, 24, this.cx, this.cy, Math.max(w, h) * 0.72);
    if (this.aurenShiftActive) {
      bg.addColorStop(0, '#1e2c52');
      bg.addColorStop(0.55, '#0e1630');
      bg.addColorStop(1, '#050814');
    } else if (this.timeFreezeTimer > 0 && this.timeFreezeMode === 'orin') {
      bg.addColorStop(0, '#1c2947');
      bg.addColorStop(0.55, '#0c1326');
      bg.addColorStop(1, '#04060d');
    } else {
      bg.addColorStop(0, '#151e38');
      bg.addColorStop(0.58, '#0a0f1f');
      bg.addColorStop(1, '#04060d');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 2. Sculpted Bronze Bell-Astrolabe Floor Rings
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

    // Progress Arc right on the Astrolabe rim (Soothe Understanding)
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

    // Slow rotating sacred geometry square
    ctx.rotate(this.time * (this.aurenShiftActive ? 0.35 : 0.12));
    ctx.strokeStyle = this.aurenShiftActive ? 'rgba(132, 197, 255, 0.14)' : 'rgba(236, 192, 110, 0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(-this.arenaR * 0.52, -this.arenaR * 0.52, this.arenaR * 1.04, this.arenaR * 1.04);
    ctx.restore();

    // 2.5. Orin 11:55 Time-Freeze Clock-Face Overlay (and Auren Stage 2 subtle starlight chime overlay)
    if (this.timeFreezeTimer > 0) {
      this.renderTimeFreezeOverlay(ctx);
    }

    // 2.75. Crisp 0.55s Attack Telegraphs (floor zones, directional arcs, rim chevrons, boss charge pulse)
    this.renderTelegraphs(ctx);

    // 3. Lingering Floor Coal Pools (drawn beneath chimes & player for clarity!)
    this.renderFloorHazards(ctx);

    // 3.5. Expanding Harmonic Shockwave Rings
    for (const sw of this.shockwaves) {
      const alpha = Math.max(0, 1 - sw.life / sw.maxLife);
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = Math.max(1, sw.lineWidth * alpha);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Harmonic Chime Sigils around the Astrolabe (with bespoke emotional action labels!)
    for (const ch of this.chimes) {
      const x = this.cx + Math.cos(ch.angle) * (this.arenaR * 0.72);
      const y = this.cy + Math.sin(ch.angle) * (this.arenaR * 0.72);
      const isMem = ch.kind === 'memory';
      const baseCol = isMem ? '#7ee3b8' : '#ecc06e';

      ctx.save();
      ctx.translate(x, y);
      const r = (Math.max(15, Math.min(24, this.arenaR * 0.16))) + Math.sin(ch.pulse) * 1.8;
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r + 10);
      g.addColorStop(0, isMem ? 'rgba(126, 227, 184, 0.3)' : 'rgba(236, 192, 110, 0.3)');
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
      const dia = 6.5 * Math.max(0.78, scale);
      ctx.beginPath();
      ctx.moveTo(0, -dia);
      ctx.lineTo(dia, 0);
      ctx.lineTo(0, dia);
      ctx.lineTo(-dia, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Crisp bespoke label pill beneath chime (clamped cleanly inside viewport width!)
      const lines = isMem ? this.formatChimeLabel(ch.label) : ['STRIKE'];
      const fontSize = scale < 0.72 ? 10 : 11;
      ctx.save();
      ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const maxTextW = Math.max(...lines.map((ln) => ctx.measureText(ln).width));
      const padX = 7;
      const lineH = fontSize + 3;
      const pillW = maxTextW + padX * 2;
      const pillH = lines.length * lineH + 5;
      const clampedX = Math.max(pillW * 0.5 + 8, Math.min(w - pillW * 0.5 - 8, x));
      const placeAbove = y + r + pillH + 10 > h - this.bottomSafeReserve - 4 || y + r + pillH + 10 > this.cy + this.arenaR + 12;
      const rawTopY = placeAbove ? y - r - pillH - 6 : y + r + 6;
      const pillTopY = Math.max(this.topSafeReserve + 4, Math.min(h - this.bottomSafeReserve - pillH - 4, rawTopY));

      ctx.fillStyle = 'rgba(7, 11, 22, 0.84)';
      ctx.strokeStyle = isMem ? 'rgba(126, 227, 184, 0.52)' : 'rgba(236, 192, 110, 0.48)';
      ctx.lineWidth = 1;
      this.roundRect(ctx, clampedX - pillW / 2, pillTopY, pillW, pillH, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isMem ? '#dcfff0' : '#fff0c4';
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, clampedX, pillTopY + 3 + lineH * (idx + 0.5));
      });
      ctx.restore();
    }

    // 5. Center Pixel-Art Boss Sprite (with smooth dissolution fade-out during finish transition!)
    const bx = this.cx + (this.bossShake > 0 ? (Math.random() - 0.5) * 14 * this.bossShake : 0);
    const by = this.cy + Math.sin(this.time * 2.1) * 5;
    ctx.save();
    ctx.translate(bx, by);
    this.drawBossArt(ctx, scale);
    ctx.restore();

    // 6. Resonance Slash Beams from triggered chimes to spirit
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

    // 6.5. Subtle touch-glide beacon when dragging on mobile (shows offset target cleanly)
    if (this.activeTouchVisual && !this.resolving) {
      ctx.save();
      ctx.strokeStyle = this.aurenShiftActive ? 'rgba(132, 197, 255, 0.35)' : 'rgba(236, 192, 110, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(this.activeTouchVisual.x, this.activeTouchVisual.y, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Player Lantern Beam, Dash Afterimages & 4-Directional Nio (or Radiant Auren) Sprite!
    for (const img of this.afterimages) {
      ctx.fillStyle = img.color;
      ctx.globalAlpha = img.alpha * 0.45;
      ctx.beginPath();
      ctx.arc(img.x, img.y, 10 * Math.max(0.75, scale), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Directional lantern cone pointing gently toward the spirit center
    const aimAng = Math.atan2(this.cy - this.player.y, this.cx - this.player.x);
    ctx.save();
    ctx.translate(this.player.x, this.player.y);
    ctx.rotate(aimAng);
    const coneLen = (this.aurenShiftActive ? 92 : 68) * Math.max(0.72, scale);
    const cone = ctx.createRadialGradient(0, 0, 4, 0, 0, coneLen);
    cone.addColorStop(0, this.aurenShiftActive ? 'rgba(132, 197, 255, 0.32)' : 'rgba(236, 192, 110, 0.26)');
    cone.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, coneLen, -0.45, 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Subtle brass/celestial dash cooldown arc beneath Nio's feet while recharging
    if (this.player.dashCd > 0 && !this.resolving) {
      const readyFrac = this.getDashReadyFraction();
      const footScale = Math.max(0.74, scale);
      const footY = this.player.y + 17 * footScale;
      const arcR = 14.5 * footScale;
      const arcCol = this.aurenShiftActive ? '#84c5ff' : '#ecc06e';
      ctx.save();
      ctx.translate(this.player.x, footY);
      ctx.scale(1, 0.48);
      ctx.lineCap = 'round';
      // Faint recessed track
      ctx.strokeStyle = this.aurenShiftActive ? 'rgba(132, 197, 255, 0.22)' : 'rgba(236, 192, 110, 0.2)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, arcR, 0, Math.PI * 2);
      ctx.stroke();
      // Crisp filling readiness arc
      if (readyFrac > 0.01) {
        ctx.strokeStyle = arcCol;
        ctx.shadowColor = arcCol;
        ctx.shadowBlur = 6;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(0, 0, arcR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * readyFrac);
        ctx.stroke();
      }
      ctx.restore();
    }

    const blinkSkip = this.player.invuln > 0 && Math.floor(this.time * 20) % 2 === 0;
    if (!blinkSkip) {
      if (this.aurenShiftActive) {
        ctx.strokeStyle = 'rgba(132, 197, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.player.x, this.player.y, 26 * Math.max(0.75, scale), 0, Math.PI * 2);
        ctx.stroke();
      }
      const walkFrame = this.playerMoving ? Math.floor(this.playerAnimTime) % 4 : 0;
      const pSpr = this.aurenShiftActive
        ? this.sprites.getNpc('auren_form')
        : this.sprites.getNio(this.playerFacing, walkFrame);
      const sprScale = (this.aurenShiftActive ? 1.85 : 1.9) * Math.max(0.74, scale);
      const pw = Math.round(pSpr.width * sprScale);
      const ph = Math.round(pSpr.height * sprScale);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pSpr, Math.round(this.player.x - pw / 2), Math.round(this.player.y - ph / 2), pw, ph);
      ctx.imageSmoothingEnabled = true;
    }

    // 8. Active Boss Hazards (arcs, constellation stars, inward mirror needles, frozen rain-shards, petals)
    this.renderActiveHazards(ctx);

    // 9. Crisp Spark / Shard / Mote Particle Bursts
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.shape === 'spark') {
        const ang = Math.atan2(p.vy, p.vx);
        ctx.translate(p.x, p.y);
        ctx.rotate(ang);
        ctx.fillRect(-p.r * 1.9, -p.r * 0.45, p.r * 3.8, p.r * 0.9);
      } else if (p.shape === 'shard') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 8);
        ctx.beginPath();
        ctx.moveTo(0, -p.r * 1.4);
        ctx.lineTo(p.r, 0);
        ctx.lineTo(0, p.r * 1.4);
        ctx.lineTo(-p.r, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.5 + alpha * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 10. Flashes & hurt vignette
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

  private renderTimeFreezeOverlay(ctx: CanvasRenderingContext2D): void {
    const t = this.timeFreezeTimer / Math.max(0.01, this.timeFreezeDuration);
    const alpha = Math.min(1, Math.sin(t * Math.PI) * 1.35);
    const isOrin = this.timeFreezeMode === 'orin';

    ctx.save();
    ctx.translate(this.cx, this.cy);

    // Subtle frozen-time radial veil
    const veil = ctx.createRadialGradient(0, 0, this.innerR * 0.4, 0, 0, this.arenaR);
    veil.addColorStop(0, isOrin ? `rgba(184, 208, 245, ${0.14 * alpha})` : `rgba(236, 192, 110, ${0.12 * alpha})`);
    veil.addColorStop(1, 'rgba(10, 16, 32, 0)');
    ctx.fillStyle = veil;
    ctx.beginPath();
    ctx.arc(0, 0, this.arenaR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp antique clock dial & ticks
    ctx.strokeStyle = isOrin ? `rgba(214, 228, 250, ${0.58 * alpha})` : `rgba(236, 192, 110, ${0.5 * alpha})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, this.arenaR * 0.88, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const major = i % 3 === 0;
      ctx.lineWidth = major ? 2.4 : 1.1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (this.arenaR * (major ? 0.78 : 0.83)), Math.sin(a) * (this.arenaR * (major ? 0.78 : 0.83)));
      ctx.lineTo(Math.cos(a) * (this.arenaR * 0.88), Math.sin(a) * (this.arenaR * 0.88));
      ctx.stroke();
    }

    if (isOrin) {
      // Authentic 11:55 Hands! Minute hand locked sharply at 11, hour hand 5 minutes shy of 12
      const minuteAng = -Math.PI / 2 - Math.PI / 6; // 11 o'clock (55 min)
      const hourAng = -Math.PI / 2 - (Math.PI / 6) * (5 / 60); // 11:55 exact!

      ctx.strokeStyle = `rgba(236, 192, 110, ${0.85 * alpha})`;
      ctx.lineCap = 'round';
      // Hour hand
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(hourAng) * (this.arenaR * 0.5), Math.sin(hourAng) * (this.arenaR * 0.5));
      ctx.stroke();
      // Minute hand
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(minuteAng) * (this.arenaR * 0.76), Math.sin(minuteAng) * (this.arenaR * 0.76));
      ctx.stroke();

      // Glowing "11:55" stamp softly below inner ring
      ctx.font = `600 ${Math.max(11, Math.round(13 * this.getArenaScale()))}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(255, 240, 196, ${0.82 * alpha})`;
      ctx.fillText('11 : 55', 0, this.innerR + 22);
    }

    ctx.restore();
  }

  private renderTelegraphs(ctx: CanvasRenderingContext2D): void {
    for (const tg of this.telegraphs) {
      const p = Math.min(1, tg.timer / Math.max(0.01, tg.duration));
      const pulse = 0.35 + p * 0.6;

      ctx.save();
      // Universal boss inner-ring charge pulse so every attack is immediately readable!
      ctx.strokeStyle = tg.color;
      ctx.globalAlpha = (0.25 + p * 0.55) * (0.75 + Math.sin(p * Math.PI * 4) * 0.25);
      ctx.lineWidth = 1.8 + p * 2.2;
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, this.innerR * (0.76 + p * 0.28), 0, Math.PI * 2);
      ctx.stroke();

      if (tg.kind === 'arc_ring' || tg.kind === 'celestial_ring') {
        const halfGap = (tg.gapWidth ?? 1.08) * 0.5;
        ctx.globalAlpha = pulse * 0.85;
        ctx.lineWidth = 3.5;
        ctx.setLineDash([7, 5]);
        const r = this.innerR + 8;
        if (tg.gapAngle !== undefined && tg.gapAngle2 !== undefined) {
          // Two symmetrical safe portals
          ctx.beginPath();
          ctx.arc(this.cx, this.cy, r, tg.gapAngle + halfGap, tg.gapAngle2 - halfGap);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(this.cx, this.cy, r, tg.gapAngle2 + halfGap, tg.gapAngle + Math.PI * 2 - halfGap);
          ctx.stroke();
        } else if (tg.gapAngle !== undefined) {
          ctx.beginPath();
          ctx.arc(this.cx, this.cy, r, tg.gapAngle + halfGap, tg.gapAngle + Math.PI * 2 - halfGap);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      } else if (tg.kind === 'aim_fan') {
        const sp = tg.spread ?? 0.65;
        ctx.globalAlpha = pulse * 0.42;
        ctx.fillStyle = tg.color;
        ctx.beginPath();
        ctx.moveTo(this.cx, this.cy);
        ctx.arc(this.cx, this.cy, this.innerR + (this.arenaR - this.innerR) * (0.35 + p * 0.25), tg.angle - sp, tg.angle + sp);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = pulse * 0.8;
        ctx.lineWidth = 1.6;
        for (const edge of [tg.angle - sp, tg.angle, tg.angle + sp]) {
          ctx.beginPath();
          ctx.moveTo(this.cx + Math.cos(edge) * this.innerR, this.cy + Math.sin(edge) * this.innerR);
          ctx.lineTo(this.cx + Math.cos(edge) * (this.arenaR * 0.92), this.cy + Math.sin(edge) * (this.arenaR * 0.92));
          ctx.stroke();
        }
      } else if (tg.kind === 'clock_sweep' && tg.angles) {
        ctx.globalAlpha = pulse * 0.72;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 6]);
        for (const arm of tg.angles) {
          ctx.beginPath();
          ctx.moveTo(this.cx + Math.cos(arm) * this.innerR, this.cy + Math.sin(arm) * this.innerR);
          ctx.lineTo(this.cx + Math.cos(arm) * this.arenaR, this.cy + Math.sin(arm) * this.arenaR);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      } else if (tg.kind === 'outer_inward' && tg.angles) {
        // Shimmering inward-pointing chevrons right on the outer Astrolabe rim!
        ctx.globalAlpha = pulse * 0.92;
        ctx.fillStyle = tg.color;
        for (const a of tg.angles) {
          const rx = this.cx + Math.cos(a) * (this.arenaR - 2);
          const ry = this.cy + Math.sin(a) * (this.arenaR - 2);
          ctx.save();
          ctx.translate(rx, ry);
          ctx.rotate(a + Math.PI); // point inward toward center!
          const sz = 7 + p * 4;
          ctx.beginPath();
          ctx.moveTo(sz, 0);
          ctx.lineTo(-sz * 0.6, -sz * 0.6);
          ctx.lineTo(-sz * 0.2, 0);
          ctx.lineTo(-sz * 0.6, sz * 0.6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Faint inward sightline
          ctx.globalAlpha = pulse * 0.28;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(this.cx + Math.cos(a) * this.innerR, this.cy + Math.sin(a) * this.innerR);
          ctx.stroke();
          ctx.globalAlpha = pulse * 0.92;
        }
      } else if (tg.kind === 'constellation') {
        ctx.globalAlpha = pulse * 0.72;
        ctx.lineWidth = 1.6;
        if (tg.angles && tg.angles.length > 0) {
          for (const a of tg.angles) {
            ctx.beginPath();
            ctx.moveTo(this.cx + Math.cos(a) * (this.innerR * 0.72), this.cy + Math.sin(a) * (this.innerR * 0.72));
            ctx.lineTo(this.cx + Math.cos(a) * (this.innerR + 18), this.cy + Math.sin(a) * (this.innerR + 18));
            ctx.stroke();
          }
        } else {
          const pts = 5;
          const r = this.innerR + 10;
          ctx.beginPath();
          for (let i = 0; i <= pts; i++) {
            const a = tg.angle + (i * Math.PI * 2) / pts;
            const px = this.cx + Math.cos(a) * r;
            const py = this.cy + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }

      // Floor coal-zone previews (used by Hearth coal_zone AND Auren Stage 1 dual fan+coal callback)
      if (tg.pools) {
        for (const pl of tg.pools) {
          const px = this.cx + Math.cos(pl.angle) * (this.arenaR * pl.ratio);
          const py = this.cy + Math.sin(pl.angle) * (this.arenaR * pl.ratio);
          ctx.globalAlpha = 0.22 + p * 0.28;
          ctx.fillStyle = tg.color;
          ctx.beginPath();
          ctx.arc(px, py, pl.radius * p, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = 0.78;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(px, py, pl.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      ctx.restore();
    }
  }

  private renderFloorHazards(ctx: CanvasRenderingContext2D): void {
    for (const hz of this.hazards) {
      if (hz.kind !== 'coal_pool') continue;
      const fadeIn = Math.min(1, hz.life / 0.18);
      const fadeOut = Math.min(1, Math.max(0, (hz.maxLife - hz.life) / 0.6));
      const alpha = fadeIn * fadeOut;

      ctx.save();
      ctx.globalAlpha = alpha;
      const pulse = 0.92 + Math.sin(this.time * 9 + (hz.poolAngle ?? 0)) * 0.08;
      const g = ctx.createRadialGradient(hz.x, hz.y, 2, hz.x, hz.y, hz.r * pulse);
      g.addColorStop(0, 'rgba(255, 224, 148, 0.72)');
      g.addColorStop(0.55, 'rgba(240, 120, 60, 0.48)');
      g.addColorStop(1, 'rgba(180, 48, 32, 0.06)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.r * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hz.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderActiveHazards(ctx: CanvasRenderingContext2D): void {
    // First draw gossamer silver constellation lines between sister 'star_pair' orbs!
    const pairs = new Map<number, RadialHazard[]>();
    for (const hz of this.hazards) {
      if (hz.kind === 'star_pair' && hz.constellationId !== undefined) {
        const list = pairs.get(hz.constellationId) ?? [];
        list.push(hz);
        pairs.set(hz.constellationId, list);
      }
    }
    pairs.forEach((group) => {
      if (group.length >= 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(188, 224, 255, 0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(group[0].x, group[0].y);
        for (let i = 1; i < group.length; i++) ctx.lineTo(group[i].x, group[i].y);
        ctx.stroke();
        ctx.restore();
      }
    });

    const frozen = this.timeFreezeTimer > 0;

    for (const hz of this.hazards) {
      if (hz.kind === 'coal_pool') continue; // already rendered under player

      // Expanding tidal wave arcs & celestial rings
      if (hz.kind === 'tidal_arc' || hz.kind === 'celestial_ring') {
        const wr = hz.waveR ?? this.innerR;
        const halfGap = (hz.gapWidth ?? 1.08) * 0.5;
        const fadeOut = wr > this.arenaR - 14 ? Math.max(0, 1 - (wr - (this.arenaR - 14)) / 32) : 1;

        ctx.save();
        ctx.globalAlpha = fadeOut * (hz.aurenAbsorbed ? 0.42 : 0.95);
        ctx.strokeStyle = hz.color;
        ctx.lineCap = 'round';
        ctx.lineWidth = hz.kind === 'tidal_arc' ? 6.5 : 4.5;

        const drawSeg = (startA: number, endA: number) => {
          ctx.beginPath();
          ctx.arc(this.cx, this.cy, wr, startA, endA);
          ctx.stroke();

          // Bright inner highlight crest
          ctx.strokeStyle = PAL.brassHi;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(this.cx, this.cy, wr, startA, endA);
          ctx.stroke();

          // Luminous endcap beads framing the safe gap!
          ctx.fillStyle = PAL.brassHi;
          for (const capA of [startA, endA]) {
            ctx.beginPath();
            ctx.arc(this.cx + Math.cos(capA) * wr, this.cy + Math.sin(capA) * wr, 3.8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = hz.color;
          ctx.lineWidth = hz.kind === 'tidal_arc' ? 6.5 : 4.5;
        };

        if (hz.gapAngle !== undefined && hz.gapAngle2 !== undefined) {
          drawSeg(hz.gapAngle + halfGap, hz.gapAngle2 - halfGap);
          drawSeg(hz.gapAngle2 + halfGap, hz.gapAngle + Math.PI * 2 - halfGap);
        } else if (hz.gapAngle !== undefined) {
          drawSeg(hz.gapAngle + halfGap, hz.gapAngle + Math.PI * 2 - halfGap);
        }
        ctx.restore();
        continue;
      }

      ctx.save();

      if (hz.kind === 'inward_shard') {
        // Faceted inward-pointing mirror diamond needle
        const ang = Math.atan2(hz.vy, hz.vx);
        ctx.translate(hz.x, hz.y);
        ctx.rotate(ang);
        ctx.fillStyle = hz.color;
        ctx.beginPath();
        ctx.moveTo(hz.r * 1.9, 0);
        ctx.lineTo(-hz.r * 0.4, -hz.r * 0.85);
        ctx.lineTo(-hz.r * 1.4, 0);
        ctx.lineTo(-hz.r * 0.4, hz.r * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(hz.r * 0.2, 0, hz.r * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (hz.kind === 'rain_shard') {
        const ang = Math.atan2(hz.vy, hz.vx);
        const jitterX = frozen ? (Math.random() - 0.5) * 1.8 : 0;
        const jitterY = frozen ? (Math.random() - 0.5) * 1.8 : 0;
        ctx.translate(hz.x + jitterX, hz.y + jitterY);
        ctx.rotate(ang);
        ctx.fillStyle = hz.color;
        ctx.beginPath();
        ctx.moveTo(hz.r * 1.8, 0);
        ctx.lineTo(-hz.r * 1.3, -hz.r * 0.65);
        ctx.lineTo(-hz.r * 0.8, 0);
        ctx.lineTo(-hz.r * 1.3, hz.r * 0.65);
        ctx.closePath();
        ctx.fill();
        if (frozen) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(0, 0, hz.r * 1.75, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (hz.kind === 'star_pair' || hz.kind === 'falling_star') {
        // Twinkling 4-point celestial star
        ctx.translate(hz.x, hz.y);
        ctx.rotate(this.time * 2.2 + (hz.angle ?? 0));
        ctx.fillStyle = hz.color;
        const outer = hz.r * 1.65;
        const inner = hz.r * 0.55;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const rad = k % 2 === 0 ? outer : inner;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, hz.r * 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (hz.kind === 'petal') {
        ctx.translate(hz.x, hz.y);
        ctx.rotate(this.time * 1.6 + (hz.angle ?? 0));
        ctx.fillStyle = hz.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, hz.r * 1.35, hz.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PAL.brassHi;
        ctx.beginPath();
        ctx.ellipse(0, 0, hz.r * 0.55, hz.r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (hz.kind === 'mist_orb') {
        const g = ctx.createRadialGradient(hz.x, hz.y, 1, hz.x, hz.y, hz.r * 1.5);
        g.addColorStop(0, '#e6f7ff');
        g.addColorStop(0.55, hz.color);
        g.addColorStop(1, 'rgba(110, 176, 237, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, hz.r * 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Default glowing shard / ember orb
        ctx.fillStyle = hz.color;
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, hz.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PAL.brassHi;
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, hz.r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  private drawBossArt(ctx: CanvasRenderingContext2D, arenaScale: number): void {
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
    const baseScale = (app === 'auren' ? 3.8 : 3.6) * Math.max(0.56, arenaScale);

    // Smooth boss dissolution animation during the 950ms finish transition!
    let bossAlpha = 1;
    let dissolveScale = 1;
    let liftY = 0;
    if (this.resolving && (this.resolveOutcome === 'soothed' || this.resolveOutcome === 'shattered')) {
      const p = Math.min(1, this.resolveTimer / 0.85);
      bossAlpha = Math.max(0, 1 - p);
      if (this.resolveOutcome === 'soothed') {
        liftY = -p * 26;
        dissolveScale = 1 + p * 0.14;
      } else {
        dissolveScale = 1 - p * 0.25;
      }
    }

    const dw = Math.round(spr.width * baseScale * dissolveScale);
    const dh = Math.round(spr.height * baseScale * dissolveScale);

    const auraColor =
      app === 'auren'
        ? 'rgba(236, 192, 110, 0.42)'
        : app === 'hearth'
        ? 'rgba(230, 140, 76, 0.36)'
        : app === 'mirror'
        ? 'rgba(152, 136, 201, 0.38)'
        : app === 'echo'
        ? 'rgba(168, 220, 255, 0.4)'
        : 'rgba(110, 176, 237, 0.36)';

    ctx.save();
    ctx.globalAlpha = bossAlpha;
    ctx.translate(0, liftY);

    const auraR = Math.max(36, 74 * arenaScale);
    const g = ctx.createRadialGradient(0, 0, 6, 0, 0, auraR);
    g.addColorStop(0, auraColor);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(spr, Math.round(-dw / 2), Math.round(-dh / 2), dw, dh);
    ctx.imageSmoothingEnabled = true;
    ctx.restore();
  }
}
