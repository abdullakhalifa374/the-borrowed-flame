import { AmbienceType, MusicThemeId, SettingsState, VoiceId } from '../types';

interface ScoreStep {
  beat: number; // relative step index
  piano?: number[];
  celesta?: number[];
  harp?: number[];
  pad?: number[];
  bell?: number[];
  vel?: number;
}

interface ThemeScore {
  bpm: number;
  lengthBeats: number;
  steps: ScoreStep[];
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Shared haunting 5-note leitmotif (D - F - A - G - E) woven across every chapter!
const SCORES: Record<Exclude<MusicThemeId, 'silent'>, ThemeScore> = {
  title: {
    bpm: 58,
    lengthBeats: 32,
    steps: [
      { beat: 0, pad: [50, 57, 62], piano: [62], harp: [50], vel: 0.72 },
      { beat: 2, piano: [65], harp: [57], vel: 0.64 },
      { beat: 4, piano: [69], vel: 0.76 },
      { beat: 6, piano: [67], celesta: [74], vel: 0.64 },
      { beat: 8, pad: [46, 53, 58], piano: [64], harp: [46], vel: 0.7 },
      { beat: 10, piano: [62], vel: 0.56 },
      { beat: 12, harp: [58], vel: 0.52 },
      { beat: 14, celesta: [74, 77], vel: 0.44 },
      { beat: 16, pad: [48, 55, 60], piano: [60, 67], harp: [48], vel: 0.68 },
      { beat: 18, piano: [64], vel: 0.6 },
      { beat: 20, piano: [67], vel: 0.72 },
      { beat: 22, piano: [65], celesta: [76], vel: 0.58 },
      { beat: 24, pad: [45, 52, 57], piano: [64], bell: [57], vel: 0.66 },
      { beat: 26, piano: [61], vel: 0.54 },
      { beat: 28, piano: [62], celesta: [74], vel: 0.55 },
    ],
  },
  prologue: {
    bpm: 54,
    lengthBeats: 24,
    steps: [
      { beat: 0, pad: [50, 57, 62], bell: [50], piano: [69], vel: 0.72 },
      { beat: 2, piano: [67], harp: [57], vel: 0.6 },
      { beat: 4, piano: [65], vel: 0.64 },
      { beat: 6, pad: [46, 53, 58], piano: [64], celesta: [77], vel: 0.66 },
      { beat: 8, piano: [62], harp: [53], vel: 0.58 },
      { beat: 10, piano: [65], vel: 0.56 },
      { beat: 12, pad: [48, 55, 60], piano: [67], celesta: [79], vel: 0.68 },
      { beat: 14, piano: [65], harp: [55], vel: 0.58 },
      { beat: 16, piano: [64], vel: 0.6 },
      { beat: 18, pad: [45, 52, 57], piano: [62], bell: [57], vel: 0.64 },
      { beat: 21, celesta: [74], vel: 0.48 },
    ],
  },
  wharf: {
    bpm: 60,
    lengthBeats: 24,
    steps: [
      { beat: 0, pad: [50, 57], piano: [50, 62], vel: 0.62 },
      { beat: 1.5, piano: [65], vel: 0.45 },
      { beat: 3, piano: [69], vel: 0.58 },
      { beat: 4.5, piano: [67], vel: 0.48 },
      { beat: 6, pad: [46, 53], piano: [46, 65], vel: 0.58 },
      { beat: 8, piano: [64], vel: 0.48 },
      { beat: 10, piano: [62], vel: 0.45 },
      { beat: 12, pad: [48, 55], piano: [48, 60], vel: 0.55 },
      { beat: 13.5, piano: [64], vel: 0.46 },
      { beat: 15, piano: [67], vel: 0.6 },
      { beat: 16.5, piano: [65], vel: 0.48 },
      { beat: 18, pad: [45, 52], piano: [45, 64], vel: 0.56 },
      { beat: 20, piano: [61], vel: 0.44 },
      { beat: 22, celesta: [74], vel: 0.34 },
    ],
  },
  village: {
    bpm: 68,
    lengthBeats: 24,
    steps: [
      { beat: 0, pad: [53, 60], harp: [53, 65], celesta: [69], vel: 0.56 },
      { beat: 1.5, harp: [60], vel: 0.42 },
      { beat: 3, harp: [65], celesta: [72], vel: 0.54 },
      { beat: 4.5, harp: [69], vel: 0.45 },
      { beat: 6, pad: [50, 57], harp: [50, 62], celesta: [69], vel: 0.55 },
      { beat: 7.5, harp: [65], vel: 0.44 },
      { beat: 9, celesta: [67], harp: [62], vel: 0.52 },
      { beat: 10.5, harp: [64], vel: 0.4 },
      { beat: 12, pad: [46, 53], harp: [46, 58], celesta: [65], vel: 0.54 },
      { beat: 14, harp: [62], celesta: [69], vel: 0.5 },
      { beat: 16, harp: [65], celesta: [67], vel: 0.48 },
      { beat: 18, pad: [48, 55], harp: [48, 60], celesta: [64], vel: 0.52 },
      { beat: 20, harp: [64], vel: 0.44 },
      { beat: 21.5, celesta: [67], vel: 0.42 },
    ],
  },
  viaduct: {
    bpm: 54,
    lengthBeats: 32,
    steps: [
      { beat: 0, pad: [47, 54, 59], piano: [71], vel: 0.68 },
      { beat: 2, piano: [74], vel: 0.6 },
      { beat: 4, piano: [78], vel: 0.72 },
      { beat: 6, piano: [76], vel: 0.56 },
      { beat: 8, pad: [43, 50, 55], piano: [73], vel: 0.62 },
      { beat: 10, piano: [71], vel: 0.5 },
      { beat: 13, bell: [59], vel: 0.25 },
      { beat: 16, pad: [45, 52, 57], piano: [69], vel: 0.64 },
      { beat: 18, piano: [71], vel: 0.54 },
      { beat: 20, piano: [74], vel: 0.66 },
      { beat: 22, piano: [73], vel: 0.52 },
      { beat: 24, pad: [42, 49, 54], piano: [70], vel: 0.58 },
      { beat: 27, piano: [66], vel: 0.46 },
      { beat: 30, piano: [71], vel: 0.42 },
    ],
  },
  orchard: {
    bpm: 60,
    lengthBeats: 24,
    steps: [
      { beat: 0, pad: [51, 58, 63], celesta: [75], vel: 0.58 },
      { beat: 2, celesta: [79], harp: [63], vel: 0.52 },
      { beat: 4, celesta: [81], vel: 0.56 },
      { beat: 6, pad: [48, 55, 60], celesta: [79], piano: [67], vel: 0.54 },
      { beat: 8, celesta: [75], vel: 0.48 },
      { beat: 10, celesta: [74], harp: [62], vel: 0.46 },
      { beat: 12, pad: [46, 53, 58], celesta: [70], piano: [65], vel: 0.56 },
      { beat: 14, celesta: [74], vel: 0.48 },
      { beat: 16, celesta: [77], vel: 0.54 },
      { beat: 18, pad: [51, 58, 65], celesta: [75], piano: [63], vel: 0.56 },
      { beat: 21, celesta: [82], vel: 0.42 },
    ],
  },
  cathedral: {
    bpm: 50,
    lengthBeats: 32,
    steps: [
      { beat: 0, pad: [45, 52, 57, 64], bell: [45], vel: 0.68 },
      { beat: 4, piano: [69], vel: 0.58 },
      { beat: 6, piano: [72], vel: 0.64 },
      { beat: 8, pad: [41, 48, 53, 60], piano: [71], vel: 0.62 },
      { beat: 12, piano: [69], vel: 0.52 },
      { beat: 16, pad: [43, 50, 55, 62], piano: [67], vel: 0.62 },
      { beat: 18, piano: [69], vel: 0.55 },
      { beat: 20, piano: [71], vel: 0.6 },
      { beat: 24, pad: [40, 47, 52, 59], bell: [52], piano: [68], vel: 0.6 },
      { beat: 28, piano: [64], vel: 0.48 },
    ],
  },
  battle: {
    bpm: 92,
    lengthBeats: 16,
    steps: [
      // Emotional chamber strings + urgent arpeggiated piano — zero dance beats!
      { beat: 0, pad: [50, 57, 62], piano: [50, 62], vel: 0.72 },
      { beat: 1, piano: [57], vel: 0.52 },
      { beat: 2, piano: [65], vel: 0.68 },
      { beat: 3, piano: [57], vel: 0.5 },
      { beat: 4, piano: [69], vel: 0.74 },
      { beat: 5, piano: [65], vel: 0.55 },
      { beat: 6, piano: [67], vel: 0.7 },
      { beat: 7, piano: [64], vel: 0.55 },
      { beat: 8, pad: [46, 53, 58], piano: [46, 62], vel: 0.72 },
      { beat: 9, piano: [53], vel: 0.52 },
      { beat: 10, piano: [65], vel: 0.68 },
      { beat: 11, piano: [58], vel: 0.52 },
      { beat: 12, pad: [45, 52, 57], piano: [45, 64], vel: 0.74 },
      { beat: 13, piano: [61], vel: 0.58 },
      { beat: 14, piano: [64], celesta: [76], vel: 0.66 },
      { beat: 15, piano: [61], vel: 0.52 },
    ],
  },
  finale_1: {
    bpm: 78,
    lengthBeats: 16,
    steps: [
      { beat: 0, pad: [50, 57, 62], piano: [62, 74], vel: 0.75 },
      { beat: 1.5, piano: [65], vel: 0.58 },
      { beat: 3, piano: [69, 81], vel: 0.74 },
      { beat: 4.5, piano: [67], vel: 0.58 },
      { beat: 6, piano: [64, 76], vel: 0.7 },
      { beat: 8, pad: [46, 53, 58], piano: [58, 70], celesta: [77], vel: 0.74 },
      { beat: 10, piano: [62, 74], vel: 0.65 },
      { beat: 12, pad: [48, 55, 60], piano: [60, 72], vel: 0.72 },
      { beat: 14, piano: [64, 76], vel: 0.66 },
    ],
  },
  finale_2: {
    bpm: 88,
    lengthBeats: 16,
    steps: [
      { beat: 0, pad: [50, 57, 62, 69], piano: [50, 74], celesta: [86], vel: 0.82 },
      { beat: 1, piano: [65], vel: 0.62 },
      { beat: 2, piano: [69, 81], vel: 0.78 },
      { beat: 3, piano: [65], vel: 0.6 },
      { beat: 4, pad: [46, 53, 58, 65], piano: [67, 79], celesta: [81], vel: 0.8 },
      { beat: 5, piano: [62], vel: 0.6 },
      { beat: 6, piano: [65, 77], vel: 0.75 },
      { beat: 7, piano: [62], vel: 0.58 },
      { beat: 8, pad: [48, 55, 60, 67], piano: [64, 76], bell: [60], vel: 0.8 },
      { beat: 10, piano: [67, 79], vel: 0.74 },
      { beat: 12, pad: [45, 52, 57, 64], piano: [69, 81], celesta: [85], vel: 0.82 },
      { beat: 14, piano: [64, 76], vel: 0.68 },
    ],
  },
  finale_3: {
    bpm: 48,
    lengthBeats: 24,
    steps: [
      // Stripped back: solitary trembling felt piano & quiet dying bell
      { beat: 0, piano: [62], vel: 0.58 },
      { beat: 3, piano: [65], vel: 0.5 },
      { beat: 6, piano: [69], vel: 0.6 },
      { beat: 9, piano: [67], vel: 0.48 },
      { beat: 12, piano: [64], pad: [50, 57], vel: 0.54 },
      { beat: 16, piano: [62], vel: 0.44 },
      { beat: 20, celesta: [74], bell: [62], vel: 0.36 },
    ],
  },
  dawn: {
    bpm: 64,
    lengthBeats: 24,
    steps: [
      // Major sunlit reprise of the leitmotif (D major!)
      { beat: 0, pad: [50, 57, 62, 66], piano: [62], celesta: [74], vel: 0.68 },
      { beat: 2, piano: [66], vel: 0.6 },
      { beat: 4, piano: [69], harp: [62], vel: 0.7 },
      { beat: 6, piano: [71], vel: 0.62 },
      { beat: 8, pad: [47, 54, 59, 66], piano: [69], celesta: [81], vel: 0.66 },
      { beat: 10, piano: [66], harp: [59], vel: 0.58 },
      { beat: 12, pad: [43, 50, 55, 62], piano: [67], vel: 0.64 },
      { beat: 14, piano: [66], vel: 0.56 },
      { beat: 16, piano: [64], celesta: [76], vel: 0.62 },
      { beat: 18, pad: [45, 52, 57, 64], piano: [64], harp: [57], vel: 0.62 },
      { beat: 20, piano: [66], celesta: [78], vel: 0.64 },
      { beat: 22, piano: [69], vel: 0.58 },
    ],
  },
};

interface VoiceConfig {
  baseFreq: number;
  variance: number;
  wave: OscillatorType;
  filterFreq: number;
  duration: number;
  harmonics?: boolean;
  pitchGlide?: number;
}

const VOICES: Record<VoiceId, VoiceConfig> = {
  nio: { baseFreq: 310, variance: 48, wave: 'triangle', filterFreq: 1400, duration: 0.055, pitchGlide: 1.04 },
  auren: { baseFreq: 215, variance: 32, wave: 'sine', filterFreq: 1100, duration: 0.085, harmonics: true, pitchGlide: 0.98 },
  maren: { baseFreq: 145, variance: 22, wave: 'sawtooth', filterFreq: 520, duration: 0.065, pitchGlide: 0.94 },
  pip: { baseFreq: 520, variance: 110, wave: 'sine', filterFreq: 2400, duration: 0.048, pitchGlide: 1.12 },
  talia: { baseFreq: 375, variance: 55, wave: 'sine', filterFreq: 1700, duration: 0.065, harmonics: true, pitchGlide: 1.03 },
  corin: { baseFreq: 245, variance: 36, wave: 'triangle', filterFreq: 980, duration: 0.052, pitchGlide: 0.97 },
  sable: { baseFreq: 420, variance: 75, wave: 'triangle', filterFreq: 1950, duration: 0.042, pitchGlide: 1.06 },
  orin: { baseFreq: 165, variance: 25, wave: 'sawtooth', filterFreq: 680, duration: 0.08, harmonics: true, pitchGlide: 0.96 },
  spirit: { baseFreq: 280, variance: 65, wave: 'sine', filterFreq: 1500, duration: 0.095, harmonics: true, pitchGlide: 1.08 },
  narrator: { baseFreq: 195, variance: 15, wave: 'sine', filterFreq: 750, duration: 0.04, pitchGlide: 1.0 },
};

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;

  private currentTheme: MusicThemeId = 'silent';
  private currentAmbience: AmbienceType = 'none';
  private schedulerId: number | null = null;
  private beatCursor = 0;
  private nextTickTime = 0;
  private settings: SettingsState;

  private ambienceNode: AudioBufferSourceNode | null = null;
  private ambienceFilter: BiquadFilterNode | null = null;
  private ambienceLocalGain: GainNode | null = null;

  private lastBlipTime = 0;

  constructor(settings: SettingsState) {
    this.settings = { ...settings };
  }

  public isUnlocked(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;

      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ambienceGain = this.ctx.createGain();

      this.reverbNode = this.createHallReverb(this.ctx, 2.2, 2.5);
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.36;

      this.musicGain.connect(compressor);
      this.musicGain.connect(this.reverbSend);
      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(compressor);

      this.sfxGain.connect(compressor);
      this.ambienceGain.connect(compressor);

      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyVolumes();
      this.startScheduler();
      if (this.currentAmbience !== 'none') {
        const amb = this.currentAmbience;
        this.currentAmbience = 'none';
        this.setAmbience(amb);
      }
    }

    // Mobile iOS Safari / Android Chrome strict unlock:
    // Resume synchronously inside gesture AND fire a 1-sample silent buffer!
    try {
      if (this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
      }
      const silentBuf = this.ctx.createBuffer(1, 1, 22050);
      const silentSrc = this.ctx.createBufferSource();
      silentSrc.buffer = silentBuf;
      silentSrc.connect(this.ctx.destination);
      silentSrc.start(0);
      if (this.nextTickTime < this.ctx.currentTime - 0.25) {
        this.nextTickTime = this.ctx.currentTime + 0.06;
      }
      // Immediately kick off a note tick so main menu / prologue music starts instantly!
      window.setTimeout(() => this.tickMusic(), 30);
    } catch {
      // ignore
    }
  }

  public updateSettings(settings: SettingsState): void {
    this.settings = { ...settings };
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain || !this.ambienceGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.settings.masterVolume, now, 0.08);
    this.musicGain.gain.setTargetAtTime(this.settings.musicVolume * 0.65, now, 0.12);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume * 0.72, now, 0.05);
    this.ambienceGain.gain.setTargetAtTime(this.settings.ambienceVolume * 0.35, now, 0.2);
  }

  private createHallReverb(ctx: AudioContext, duration: number, decay: number): ConvolverNode {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Soft filtered decay with gentle early reflections
        const env = Math.pow(1 - t, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.65;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  public setTheme(theme: MusicThemeId): void {
    if (this.currentTheme === theme) return;
    this.currentTheme = theme;
    this.beatCursor = 0;
    if (this.ctx) {
      this.nextTickTime = this.ctx.currentTime + 0.15;
    }
  }

  public setAmbience(type: AmbienceType): void {
    if (this.currentAmbience === type) return;
    this.currentAmbience = type;
    if (!this.ctx || !this.ambienceGain) return;

    const now = this.ctx.currentTime;
    if (this.ambienceLocalGain) {
      const oldGain = this.ambienceLocalGain;
      const oldSrc = this.ambienceNode;
      oldGain.gain.setTargetAtTime(0.0001, now, 0.45);
      setTimeout(() => {
        try {
          oldSrc?.stop();
          oldSrc?.disconnect();
        } catch {
          // ignore
        }
      }, 1500);
      this.ambienceLocalGain = null;
      this.ambienceNode = null;
    }

    if (type === 'none' || type === 'quiet') return;

    // Create looping pink-ish noise buffer
    const sr = this.ctx.sampleRate;
    const len = sr * 4;
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const out = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
      }
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    const localGain = this.ctx.createGain();
    localGain.gain.setValueAtTime(0.0001, now);

    if (type === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.65;
      localGain.gain.setTargetAtTime(0.55, now, 0.8);
    } else if (type === 'storm') {
      filter.type = 'bandpass';
      filter.frequency.value = 920;
      filter.Q.value = 0.5;
      localGain.gain.setTargetAtTime(0.85, now, 0.8);
    } else if (type === 'ocean') {
      filter.type = 'lowpass';
      filter.frequency.value = 460;
      filter.Q.value = 0.7;
      localGain.gain.setTargetAtTime(0.65, now, 1.0);
    } else if (type === 'wind') {
      filter.type = 'bandpass';
      filter.frequency.value = 540;
      filter.Q.value = 2.2;
      localGain.gain.setTargetAtTime(0.35, now, 1.0);
    } else if (type === 'hearth') {
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      localGain.gain.setTargetAtTime(0.4, now, 0.9);
    }

    src.connect(filter);
    filter.connect(localGain);
    localGain.connect(this.ambienceGain);
    src.start(now);

    this.ambienceNode = src;
    this.ambienceFilter = filter;
    this.ambienceLocalGain = localGain;
  }

  private startScheduler(): void {
    if (this.schedulerId !== null) return;
    if (this.ctx) {
      this.nextTickTime = this.ctx.currentTime + 0.1;
    }
    this.schedulerId = window.setInterval(() => this.tickMusic(), 80);
  }

  private tickMusic(): void {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    if (this.currentTheme === 'silent') return;

    const score = SCORES[this.currentTheme];
    if (!score) return;

    // Mobile background / suspended-tab guard: never pile up stale past timestamps!
    if (this.nextTickTime < this.ctx.currentTime - 0.5) {
      this.nextTickTime = this.ctx.currentTime + 0.05;
    }

    const secondsPerHalfBeat = (60 / score.bpm) * 0.5;
    const lookAhead = 0.28;

    while (this.nextTickTime < this.ctx.currentTime + lookAhead) {
      const currentBeat = this.beatCursor * 0.5;
      for (const step of score.steps) {
        if (Math.abs(step.beat - currentBeat) < 0.01) {
          const vel = step.vel ?? 0.6;
          // Subtle humanizing timing & velocity micro-variation
          const jitter = (Math.random() - 0.5) * 0.015;
          const t = Math.max(this.ctx.currentTime + 0.01, this.nextTickTime + jitter);

          if (step.piano) {
            step.piano.forEach((m, i) =>
              this.playPiano(m, secondsPerHalfBeat * 7, vel * (0.94 + Math.random() * 0.1), t + i * 0.025)
            );
          }
          if (step.celesta) {
            step.celesta.forEach((m, i) =>
              this.playCelesta(m, secondsPerHalfBeat * 6, vel * 0.72, t + i * 0.03)
            );
          }
          if (step.harp) {
            step.harp.forEach((m, i) =>
              this.playHarp(m, vel * 0.62, t + i * 0.04)
            );
          }
          if (step.pad) {
            this.playStringPad(step.pad, secondsPerHalfBeat * 14, vel * 0.44, t);
          }
          if (step.bell) {
            step.bell.forEach((m) => this.playBellTone(m, 5.2, vel * 0.42, t));
          }
        }
      }

      this.nextTickTime += secondsPerHalfBeat;
      this.beatCursor = (this.beatCursor + 1) % (score.lengthBeats * 2);
    }
  }

  private playPiano(midi: number, duration: number, velocity: number, time: number): void {
    if (!this.ctx || !this.musicGain) return;
    const freq = midiToFreq(midi);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2600, freq * 5.5), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.4), time + duration * 0.7);

    const gain = this.ctx.createGain();
    const peak = velocity * 0.2;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.018);
    gain.gain.exponentialRampToValueAtTime(peak * 0.36, time + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.24;

    osc1.connect(filter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.05);
    osc2.stop(time + duration + 0.05);
  }

  private playCelesta(midi: number, duration: number, velocity: number, time: number): void {
    if (!this.ctx || !this.musicGain) return;
    const freq = midiToFreq(midi);

    const carrier = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    carrier.type = 'sine';
    mod.type = 'sine';
    carrier.frequency.setValueAtTime(freq, time);
    mod.frequency.setValueAtTime(freq * 3.01, time);
    modGain.gain.setValueAtTime(freq * 0.35, time);
    modGain.gain.exponentialRampToValueAtTime(0.01, time + 0.6);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(velocity * 0.14, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(gain);
    gain.connect(this.musicGain);

    carrier.start(time);
    mod.start(time);
    carrier.stop(time + duration + 0.05);
    mod.stop(time + duration + 0.05);
  }

  private playHarp(midi: number, velocity: number, time: number): void {
    if (!this.ctx || !this.musicGain) return;
    const freq = midiToFreq(midi);
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4, time);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.2, time + 1.4);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(velocity * 0.16, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.8);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 1.85);
  }

  private playStringPad(midis: number[], duration: number, velocity: number, time: number): void {
    if (!this.ctx || !this.musicGain) return;
    const perNoteVel = (velocity * 0.14) / Math.max(1, midis.length);

    for (const midi of midis) {
      const freq = midiToFreq(midi);
      for (const detune of [-5, 5]) {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime(detune, time);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(620, time);
        filter.Q.value = 0.8;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(perNoteVel, time + duration * 0.35);
        gain.gain.setValueAtTime(perNoteVel, time + duration * 0.65);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);

        osc.start(time);
        osc.stop(time + duration + 0.1);
      }
    }
  }

  public playBellTone(midi: number, duration = 4.5, velocity = 0.55, startTime?: number): void {
    if (!this.ctx || !this.sfxGain) return;
    const t = startTime ?? this.ctx.currentTime;
    const root = midiToFreq(midi);
    const ratios = [1, 2.0, 2.42, 3.01, 4.18];
    const amps = [1.0, 0.52, 0.34, 0.22, 0.12];

    ratios.forEach((ratio, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(root * ratio, t);

      const gain = this.ctx.createGain();
      const peak = velocity * 0.18 * amps[idx];
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration / (1 + idx * 0.35));

      osc.connect(gain);
      gain.connect(this.sfxGain);
      if (this.reverbSend) gain.connect(this.reverbSend);

      osc.start(t);
      osc.stop(t + duration + 0.08);
    });
  }

  // Undertale / Hollow-Knight style expressive character dialogue voice blips!
  public playVoiceBlip(voice: VoiceId, char: string): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    if (now - this.lastBlipTime < 0.042) return;
    if (/[\s.,!?;:'"()\-—…]/.test(char)) return;
    this.lastBlipTime = now;

    const cfg = VOICES[voice] ?? VOICES.narrator;
    const charSeed = (char.toLowerCase().charCodeAt(0) % 7) / 7;
    const freq = cfg.baseFreq + (charSeed - 0.5) * cfg.variance * 2 + (Math.random() - 0.5) * 14;

    const osc = this.ctx.createOscillator();
    osc.type = cfg.wave;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(60, freq * (cfg.pitchGlide ?? 1)), now + cfg.duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cfg.filterFreq, now);
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + cfg.duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    if (cfg.harmonics) {
      const hOsc = this.ctx.createOscillator();
      const hGain = this.ctx.createGain();
      hOsc.type = 'sine';
      hOsc.frequency.setValueAtTime(freq * 1.5, now);
      hGain.gain.setValueAtTime(0.035, now);
      hGain.gain.exponentialRampToValueAtTime(0.0008, now + cfg.duration * 1.2);
      hOsc.connect(hGain);
      hGain.connect(this.sfxGain);
      hOsc.start(now);
      hOsc.stop(now + cfg.duration * 1.25);
    }

    osc.start(now);
    osc.stop(now + cfg.duration + 0.02);
  }

  public playSfx(
    kind:
      | 'step'
      | 'soul_toggle'
      | 'ui_select'
      | 'ui_hover'
      | 'strike'
      | 'crit'
      | 'invoke'
      | 'heal'
      | 'hurt'
      | 'catch_orb'
      | 'dash'
      | 'shard'
      | 'bell_great'
      | 'puzzle_ok'
      | 'puzzle_fail'
  ): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    if (kind === 'bell_great') {
      this.playBellTone(50, 6.2, 0.85, now);
      this.playBellTone(62, 5.0, 0.45, now + 0.04);
      return;
    }

    if (kind === 'shard' || kind === 'puzzle_ok') {
      [62, 69, 74, 81].forEach((m, i) => {
        this.playCelesta(m, 2.2, 0.72, now + i * 0.09);
      });
      return;
    }

    if (kind === 'invoke') {
      [50, 57, 62, 69, 74].forEach((m, i) => {
        this.playBellTone(m, 2.6, 0.38, now + i * 0.045);
      });
      return;
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    switch (kind) {
      case 'step': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(95 + Math.random() * 28, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.045);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        break;
      }
      case 'soul_toggle': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(560, now + 0.22);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        break;
      }
      case 'ui_hover': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        break;
      }
      case 'ui_select': {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.09);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        break;
      }
      case 'strike': {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        break;
      }
      case 'crit': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        this.playBellTone(74, 1.5, 0.35, now);
        break;
      }
      case 'heal': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(392, now);
        osc.frequency.exponentialRampToValueAtTime(587, now + 0.25);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        break;
      }
      case 'hurt': {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.18);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        break;
      }
      case 'catch_orb': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(659, now);
        osc.frequency.exponentialRampToValueAtTime(987, now + 0.14);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        break;
      }
      case 'dash': {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        break;
      }
      case 'puzzle_fail': {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(196, now);
        osc.frequency.exponentialRampToValueAtTime(146, now + 0.25);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        break;
      }
    }

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.45);
  }
}
