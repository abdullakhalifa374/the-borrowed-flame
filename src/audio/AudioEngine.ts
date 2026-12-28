import { AmbienceType, MusicThemeId, SettingsState, VoiceId } from '../types';

interface ScoreStep {
  beat: number; // relative step index (supports half-beats like 1.5)
  piano?: number[];
  celesta?: number[];
  harp?: number[];
  pad?: number[];
  cello?: number[];
  bell?: number[];
  padBeats?: number;
  celloBeats?: number;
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
      { beat: 0, pad: [50, 57, 62], cello: [38], piano: [62], harp: [50], vel: 0.72 },
      { beat: 2, piano: [65], harp: [57], vel: 0.64 },
      { beat: 4, piano: [69], vel: 0.76 },
      { beat: 6, piano: [67], celesta: [74], vel: 0.64 },
      { beat: 8, pad: [46, 53, 58], cello: [34], piano: [64], harp: [46], vel: 0.7 },
      { beat: 10, piano: [62], vel: 0.56 },
      { beat: 12, harp: [58], cello: [41], vel: 0.54 },
      { beat: 14, celesta: [74, 77], vel: 0.44 },
      { beat: 16, pad: [48, 55, 60], cello: [36], piano: [60, 67], harp: [48], vel: 0.68 },
      { beat: 18, piano: [64], vel: 0.6 },
      { beat: 20, piano: [67], cello: [43], vel: 0.72 },
      { beat: 22, piano: [65], celesta: [76], vel: 0.58 },
      { beat: 24, pad: [45, 52, 57], cello: [45], piano: [64], bell: [57], vel: 0.66 },
      { beat: 26, piano: [61], vel: 0.54 },
      { beat: 28, piano: [64, 67], cello: [45], celesta: [73], vel: 0.56 },
    ],
  },
  prologue: {
    bpm: 54,
    lengthBeats: 24,
    steps: [
      { beat: 0, pad: [50, 57, 62], cello: [38], bell: [50], piano: [69], vel: 0.72 },
      { beat: 2, piano: [67], harp: [57], vel: 0.6 },
      { beat: 4, piano: [65], vel: 0.64 },
      { beat: 6, pad: [46, 53, 58], cello: [46], piano: [64], celesta: [77], vel: 0.66 },
      { beat: 8, piano: [62], harp: [53], vel: 0.58 },
      { beat: 10, piano: [65], cello: [41], vel: 0.56 },
      { beat: 12, pad: [48, 55, 60], cello: [36], piano: [67], celesta: [79], vel: 0.68 },
      { beat: 14, piano: [65], harp: [55], vel: 0.58 },
      { beat: 16, piano: [64], vel: 0.6 },
      { beat: 18, pad: [45, 52, 57], cello: [45], piano: [62], bell: [57], vel: 0.64 },
      { beat: 21, celesta: [73], cello: [45], vel: 0.48 },
    ],
  },
  wharf: {
    bpm: 60,
    lengthBeats: 24,
    steps: [
      { beat: 0, pad: [50, 57, 65], cello: [38], piano: [50, 62], vel: 0.62 },
      { beat: 1.5, piano: [65], vel: 0.45 },
      { beat: 3, piano: [69], vel: 0.58 },
      { beat: 4.5, piano: [67], cello: [45], vel: 0.48 },
      { beat: 6, pad: [46, 53, 62], cello: [46], piano: [46, 65], vel: 0.58 },
      { beat: 8, piano: [64], vel: 0.48 },
      { beat: 10, piano: [62], vel: 0.45 },
      { beat: 12, pad: [48, 55, 64], cello: [36], piano: [48, 60], vel: 0.55 },
      { beat: 13.5, piano: [64], vel: 0.46 },
      { beat: 15, piano: [67], cello: [43], vel: 0.6 },
      { beat: 16.5, piano: [65], vel: 0.48 },
      { beat: 18, pad: [45, 52, 60], cello: [45], piano: [45, 64], vel: 0.56 },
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
      { beat: 0, pad: [47, 54, 59], cello: [47], piano: [71], harp: [59], vel: 0.68 },
      { beat: 2, piano: [74], harp: [66], vel: 0.6 },
      { beat: 4, piano: [78], cello: [42], harp: [59], vel: 0.72 },
      { beat: 6, piano: [76], harp: [66], vel: 0.56 },
      { beat: 8, pad: [43, 50, 55], cello: [43], piano: [73], harp: [55], vel: 0.62 },
      { beat: 10, piano: [71], harp: [62], vel: 0.5 },
      { beat: 12, harp: [55], vel: 0.44 },
      { beat: 13, bell: [59], cello: [38], vel: 0.46 },
      { beat: 14, harp: [62], vel: 0.44 },
      { beat: 16, pad: [45, 52, 57], cello: [45], piano: [69], harp: [57], vel: 0.64 },
      { beat: 18, piano: [71], harp: [64], vel: 0.54 },
      { beat: 20, piano: [74], cello: [40], harp: [57], vel: 0.66 },
      { beat: 22, piano: [73], harp: [64], vel: 0.52 },
      { beat: 24, pad: [42, 49, 54, 58], cello: [42], piano: [70], harp: [54], vel: 0.58 },
      { beat: 26, harp: [61], vel: 0.46 },
      { beat: 27, piano: [66], vel: 0.46 },
      { beat: 28, harp: [54], vel: 0.44 },
      { beat: 30, piano: [73], cello: [42], harp: [61], vel: 0.44 },
    ],
  },
  orchard: {
    bpm: 60,
    lengthBeats: 24,
    steps: [
      { beat: 0, pad: [51, 58, 63], cello: [39], celesta: [75], vel: 0.58 },
      { beat: 2, celesta: [79], harp: [63], vel: 0.52 },
      { beat: 4, celesta: [82], vel: 0.56 },
      { beat: 6, pad: [48, 55, 60], cello: [36], celesta: [79], piano: [67], vel: 0.54 },
      { beat: 8, celesta: [75], vel: 0.48 },
      { beat: 10, celesta: [74], harp: [62], vel: 0.46 },
      { beat: 12, pad: [46, 53, 58], cello: [46], celesta: [70], piano: [65], vel: 0.56 },
      { beat: 14, celesta: [74], vel: 0.48 },
      { beat: 16, celesta: [77], vel: 0.54 },
      { beat: 18, pad: [51, 58, 65], cello: [39], celesta: [75], piano: [63], vel: 0.56 },
      { beat: 21, celesta: [80], vel: 0.42 },
    ],
  },
  cathedral: {
    bpm: 50,
    lengthBeats: 32,
    steps: [
      { beat: 0, pad: [45, 52, 60, 64], cello: [45], bell: [57], vel: 0.68 },
      { beat: 4, piano: [69], cello: [40], vel: 0.58 },
      { beat: 6, piano: [72], vel: 0.64 },
      { beat: 8, pad: [41, 48, 57, 64], cello: [41], piano: [71], vel: 0.62 },
      { beat: 12, piano: [69], cello: [36], vel: 0.52 },
      { beat: 16, pad: [43, 52, 57, 62], cello: [43], piano: [67], vel: 0.62 },
      { beat: 18, piano: [69], vel: 0.55 },
      { beat: 20, piano: [71], cello: [38], vel: 0.6 },
      { beat: 24, pad: [40, 47, 55, 62], cello: [40], bell: [52], piano: [68], vel: 0.6 },
      { beat: 28, piano: [64], cello: [45], vel: 0.5 },
    ],
  },
  battle: {
    // 32-beat A/B emotional chamber score · urgent arpeggiated piano, solo cello, breathing strings (zero dance beats!)
    bpm: 90,
    lengthBeats: 32,
    steps: [
      // Section A (beats 0-15): D minor leitmotif statement (D - F - A - G - E)
      { beat: 0, pad: [50, 57, 62], cello: [38], piano: [50, 62], vel: 0.72 },
      { beat: 1, piano: [57], harp: [62], vel: 0.5 },
      { beat: 2, piano: [65], vel: 0.68 },
      { beat: 3, piano: [57], vel: 0.48 },
      { beat: 4, piano: [69], cello: [45], vel: 0.74 },
      { beat: 5, piano: [65], vel: 0.54 },
      { beat: 6, piano: [67], vel: 0.7 },
      { beat: 7, piano: [64], vel: 0.54 },
      { beat: 8, pad: [46, 53, 58, 62], cello: [46], piano: [46, 62], harp: [58], vel: 0.72 },
      { beat: 9, piano: [53], vel: 0.5 },
      { beat: 10, piano: [65], vel: 0.68 },
      { beat: 11, piano: [58], vel: 0.5 },
      { beat: 12, pad: [45, 52, 57], cello: [45], piano: [45, 64], vel: 0.74 },
      { beat: 13, piano: [61], vel: 0.56 },
      { beat: 14, piano: [64], celesta: [76], vel: 0.66 },
      { beat: 15, piano: [61], vel: 0.5 },

      // Section B (beats 16-31): Lyrical expansion through F -> Gm -> Bb -> A7
      { beat: 16, pad: [48, 53, 57, 60], cello: [41], piano: [53, 69], harp: [60], vel: 0.76 },
      { beat: 17, piano: [60], vel: 0.52 },
      { beat: 18, piano: [70], vel: 0.72 },
      { beat: 19, piano: [65], vel: 0.54 },
      { beat: 20, pad: [46, 50, 55, 62], cello: [43], piano: [55, 72], celesta: [79], vel: 0.78 },
      { beat: 21, piano: [62], vel: 0.55 },
      { beat: 22, piano: [70], harp: [67], vel: 0.72 },
      { beat: 23, piano: [67], vel: 0.56 },
      { beat: 24, pad: [46, 53, 58, 65], cello: [46], piano: [58, 69], bell: [58], vel: 0.74 },
      { beat: 25, piano: [62], vel: 0.52 },
      { beat: 26, piano: [67], vel: 0.68 },
      { beat: 27, piano: [65], vel: 0.54 },
      { beat: 28, pad: [45, 52, 57, 61], cello: [45], piano: [57, 64], vel: 0.76 },
      { beat: 29, piano: [61], vel: 0.56 },
      { beat: 30, piano: [64, 69], cello: [45], celesta: [76], vel: 0.7 },
      { beat: 31, piano: [61], vel: 0.52 },
    ],
  },
  finale_1: {
    // 32-beat A/B noble tragic chamber duet with Auren · D minor leitmotif in octaves & cello lament
    bpm: 78,
    lengthBeats: 32,
    steps: [
      // Section A (beats 0-15)
      { beat: 0, pad: [50, 57, 62], cello: [38], piano: [62, 74], harp: [50], vel: 0.75 },
      { beat: 1.5, piano: [65], vel: 0.56 },
      { beat: 3, piano: [69, 81], vel: 0.74 },
      { beat: 4.5, piano: [67], cello: [45], vel: 0.58 },
      { beat: 6, piano: [64, 76], vel: 0.7 },
      { beat: 8, pad: [46, 53, 58], cello: [46], piano: [58, 70], celesta: [77], vel: 0.74 },
      { beat: 10, piano: [62, 74], harp: [53], vel: 0.65 },
      { beat: 12, pad: [48, 55, 60], cello: [36], piano: [60, 72], vel: 0.72 },
      { beat: 14, piano: [64, 76], celesta: [79], vel: 0.66 },

      // Section B (beats 16-31): Soaring relative major F -> Gm7 -> quiet Bb breath -> aching A cadence
      { beat: 16, pad: [48, 53, 57, 65], cello: [41], piano: [69, 81], harp: [57], vel: 0.78 },
      { beat: 18, piano: [67, 79], vel: 0.68 },
      { beat: 19.5, piano: [65], vel: 0.56 },
      { beat: 20, pad: [46, 50, 55, 60], cello: [43], piano: [67, 79], bell: [55], vel: 0.74 },
      { beat: 22, piano: [70, 82], celesta: [86], vel: 0.72 },
      { beat: 24, pad: [46, 53, 58, 62], cello: [46], piano: [65], harp: [58], vel: 0.56 },
      { beat: 26, piano: [62], celesta: [74], vel: 0.52 },
      { beat: 28, pad: [45, 52, 57, 64], cello: [45], piano: [64, 76], vel: 0.68 },
      { beat: 29.5, piano: [65], vel: 0.56 },
      { beat: 30.5, piano: [61, 73], cello: [45], vel: 0.64 },
    ],
  },
  finale_2: {
    // 32-beat A/B climactic chamber apotheosis · full strings, soaring celesta, bronze bells, driving solo cello
    bpm: 86,
    lengthBeats: 32,
    steps: [
      // Section A (beats 0-15)
      { beat: 0, pad: [50, 57, 62, 69], cello: [38], piano: [50, 74], celesta: [86], bell: [50], vel: 0.82 },
      { beat: 1, piano: [65], harp: [62], vel: 0.6 },
      { beat: 2, piano: [69, 81], vel: 0.78 },
      { beat: 3, piano: [65], vel: 0.58 },
      { beat: 4, pad: [46, 53, 58, 65], cello: [46], piano: [67, 79], celesta: [81], vel: 0.8 },
      { beat: 5, piano: [62], vel: 0.58 },
      { beat: 6, piano: [65, 77], harp: [58], vel: 0.74 },
      { beat: 7, piano: [62], vel: 0.56 },
      { beat: 8, pad: [48, 55, 60, 67], cello: [36], piano: [64, 76], bell: [60], vel: 0.8 },
      { beat: 10, piano: [67, 79], celesta: [84], vel: 0.74 },
      { beat: 12, pad: [45, 52, 57, 64], cello: [45], piano: [69, 81], celesta: [85], vel: 0.82 },
      { beat: 14, piano: [64, 76], cello: [45], vel: 0.68 },

      // Section B (beats 16-31): Cathartic harmonic sweep F -> Gm -> Bb -> A7sus4/A
      { beat: 16, pad: [48, 53, 57, 65], cello: [41], piano: [65, 77], harp: [60], celesta: [89], vel: 0.84 },
      { beat: 17, piano: [69], vel: 0.62 },
      { beat: 18, piano: [72, 84], vel: 0.8 },
      { beat: 19, piano: [69], vel: 0.6 },
      { beat: 20, pad: [46, 50, 55, 62], cello: [43], piano: [70, 82], bell: [55], vel: 0.82 },
      { beat: 21, piano: [67], harp: [62], vel: 0.62 },
      { beat: 22, piano: [74, 86], celesta: [86], vel: 0.84 },
      { beat: 23, piano: [70], vel: 0.6 },
      { beat: 24, pad: [46, 53, 58, 65], cello: [46], piano: [69, 81], bell: [58], vel: 0.8 },
      { beat: 25, piano: [65], vel: 0.58 },
      { beat: 26, piano: [67, 79], harp: [65], vel: 0.76 },
      { beat: 27, piano: [64], vel: 0.58 },
      { beat: 28, pad: [45, 52, 57, 64], cello: [45], piano: [64, 76], celesta: [81], vel: 0.78 },
      { beat: 29.5, piano: [69], vel: 0.62 },
      { beat: 30.5, piano: [61, 73], cello: [45], bell: [57], vel: 0.74 },
    ],
  },
  finale_3: {
    bpm: 48,
    lengthBeats: 24,
    steps: [
      // Stripped back: solitary trembling felt piano & quiet dying bell
      { beat: 0, piano: [62], pad: [50, 57], padBeats: 9.5, vel: 0.56 },
      { beat: 3, piano: [65], vel: 0.5 },
      { beat: 6, piano: [69], vel: 0.6 },
      { beat: 9, piano: [67], vel: 0.48 },
      { beat: 12, piano: [64], pad: [50, 57], padBeats: 8.5, vel: 0.5 },
      { beat: 16, piano: [62], vel: 0.44 },
      { beat: 20, celesta: [74], bell: [62], vel: 0.36 },
    ],
  },
  dawn: {
    bpm: 64,
    lengthBeats: 24,
    steps: [
      // Major sunlit reprise of the leitmotif (D major!)
      { beat: 0, pad: [50, 57, 62, 66], cello: [38], piano: [62], celesta: [74], vel: 0.68 },
      { beat: 2, piano: [66], vel: 0.6 },
      { beat: 4, piano: [69], harp: [62], vel: 0.7 },
      { beat: 6, piano: [71], cello: [45], vel: 0.62 },
      { beat: 8, pad: [47, 54, 59, 66], cello: [47], piano: [69], celesta: [81], vel: 0.66 },
      { beat: 10, piano: [66], harp: [59], vel: 0.58 },
      { beat: 12, pad: [43, 50, 55, 62], cello: [43], piano: [67], vel: 0.64 },
      { beat: 14, piano: [66], vel: 0.56 },
      { beat: 16, piano: [64], celesta: [76], vel: 0.62 },
      { beat: 18, pad: [45, 52, 57, 64], cello: [45], piano: [64], harp: [57], vel: 0.62 },
      { beat: 20, piano: [67], celesta: [79], vel: 0.64 },
      { beat: 22, piano: [73], cello: [45], vel: 0.58 },
    ],
  },
};

interface VoiceConfig {
  baseFreq: number;
  variance: number;
  wave: OscillatorType;
  filterFreq: number;
  filterQ?: number;
  duration: number;
  gain?: number;
  harmonics?: boolean;
  warmSub?: boolean;
  feltTick?: boolean;
  pitchGlide?: number;
}

const VOICES: Record<VoiceId, VoiceConfig> = {
  nio: { baseFreq: 312, variance: 42, wave: 'triangle', filterFreq: 960, filterQ: 0.9, duration: 0.056, gain: 0.1, pitchGlide: 1.035 },
  auren: { baseFreq: 218, variance: 28, wave: 'sine', filterFreq: 720, filterQ: 0.9, duration: 0.085, gain: 0.105, harmonics: true, pitchGlide: 0.985 },
  maren: { baseFreq: 152, variance: 18, wave: 'triangle', filterFreq: 490, filterQ: 0.95, duration: 0.068, gain: 0.105, warmSub: true, pitchGlide: 0.96 },
  pip: { baseFreq: 465, variance: 74, wave: 'sine', filterFreq: 1350, filterQ: 0.95, duration: 0.046, gain: 0.088, pitchGlide: 1.09 },
  talia: { baseFreq: 370, variance: 48, wave: 'sine', filterFreq: 1100, filterQ: 0.9, duration: 0.065, gain: 0.095, harmonics: true, pitchGlide: 1.025 },
  corin: { baseFreq: 245, variance: 32, wave: 'triangle', filterFreq: 760, filterQ: 0.9, duration: 0.054, gain: 0.098, pitchGlide: 0.975 },
  sable: { baseFreq: 410, variance: 64, wave: 'triangle', filterFreq: 1200, filterQ: 0.95, duration: 0.044, gain: 0.09, pitchGlide: 1.05 },
  orin: { baseFreq: 174, variance: 22, wave: 'triangle', filterFreq: 600, filterQ: 0.95, duration: 0.08, gain: 0.102, harmonics: true, warmSub: true, pitchGlide: 0.97 },
  spirit: { baseFreq: 282, variance: 56, wave: 'sine', filterFreq: 920, filterQ: 1.0, duration: 0.096, gain: 0.095, harmonics: true, pitchGlide: 1.07 },
  narrator: { baseFreq: 182, variance: 11, wave: 'sine', filterFreq: 540, filterQ: 0.8, duration: 0.036, gain: 0.062, feltTick: true, pitchGlide: 0.975 },
};

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private activeThemeBus: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private musicReverbSend: GainNode | null = null;
  private sfxReverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private currentTheme: MusicThemeId = 'silent';
  private currentAmbience: AmbienceType = 'none';
  private schedulerId: number | null = null;
  private beatCursor = 0;
  private nextTickTime = 0;
  private settings: SettingsState;

  private ambienceNode: AudioBufferSourceNode | null = null;
  private ambienceFilter: BiquadFilterNode | null = null;
  private ambienceLocalGain: GainNode | null = null;
  private ambienceLfo: OscillatorNode | null = null;
  private ambienceLfo2: OscillatorNode | null = null;
  private ambienceLfoGain: GainNode | null = null;
  private ambienceLfo2Gain: GainNode | null = null;
  private hearthCrackleTimer: number | null = null;

  private lastBlipTime = 0;
  private stepParity = 0;
  private lifecycleBound = false;

  constructor(settings: SettingsState) {
    this.settings = { ...settings };
    this.bindLifecycleListeners();
  }

  private bindLifecycleListeners(): void {
    if (this.lifecycleBound || typeof document === 'undefined' || typeof window === 'undefined') return;
    this.lifecycleBound = true;

    const handleResume = () => {
      if (!this.ctx) return;
      if (document.visibilityState === 'hidden') return;
      const state = this.ctx.state as string;
      if (state === 'suspended' || state === 'interrupted') {
        this.ctx
          .resume()
          .then(() => {
            if (!this.ctx) return;
            this.nextTickTime = this.ctx.currentTime + 0.05;
            this.tickMusic();
          })
          .catch(() => {
            // ignore until next gesture
          });
      } else if (state === 'running') {
        if (this.nextTickTime < this.ctx.currentTime - 0.25) {
          this.nextTickTime = this.ctx.currentTime + 0.05;
        }
        this.tickMusic();
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        handleResume();
      }
    });

    window.addEventListener('pageshow', () => {
      handleResume();
    });
  }

  public isUnlocked(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  public unlock(): void {
    if (this.ctx && this.ctx.state === 'running') {
      if (this.nextTickTime < this.ctx.currentTime - 0.1 || this.nextTickTime > this.ctx.currentTime + 1.5) {
        this.nextTickTime = this.ctx.currentTime + 0.05;
      }
      return;
    }

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.ctx.addEventListener('statechange', () => {
        if (!this.ctx) return;
        const st = this.ctx.state as string;
        if (st === 'running') {
          if (this.nextTickTime < this.ctx.currentTime - 0.1 || this.nextTickTime > this.ctx.currentTime + 1.5) {
            this.nextTickTime = this.ctx.currentTime + 0.05;
          }
          this.tickMusic();
        }
      });

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;

      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -1.5;
      limiter.knee.value = 0;
      limiter.ratio.value = 20;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.08;

      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.activeThemeBus = this.ctx.createGain();
      this.activeThemeBus.gain.value = 1;
      this.sfxGain = this.ctx.createGain();
      this.ambienceGain = this.ctx.createGain();

      // Warm 1-pole lowpass damped 1.8s concert hall impulse + 130 Hz reverb clarity HPF
      this.reverbNode = this.createHallReverb(this.ctx, 1.8, 2.55);
      const reverbHpf = this.ctx.createBiquadFilter();
      reverbHpf.type = 'highpass';
      reverbHpf.frequency.value = 130;

      this.musicReverbSend = this.ctx.createGain();
      this.musicReverbSend.gain.value = 0.3;
      this.sfxReverbSend = this.ctx.createGain();
      this.sfxReverbSend.gain.value = this.settings.sfxVolume * 0.24;

      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 0.5);

      this.activeThemeBus.connect(this.musicGain);
      this.musicGain.connect(compressor);
      this.musicGain.connect(this.musicReverbSend);
      this.musicReverbSend.connect(this.reverbNode);

      this.sfxGain.connect(compressor);
      this.sfxReverbSend.connect(this.reverbNode);

      this.reverbNode.connect(reverbHpf);
      reverbHpf.connect(compressor);
      this.ambienceGain.connect(compressor);

      compressor.connect(limiter);
      limiter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyVolumes();
      this.startScheduler();
      if (this.currentAmbience !== 'none') {
        const amb = this.currentAmbience;
        this.currentAmbience = 'none';
        this.setAmbience(amb);
      }
    }

    try {
      this.ctx
        .resume()
        .then(() => {
          if (!this.ctx) return;
          if (this.nextTickTime < this.ctx.currentTime - 0.1 || this.nextTickTime > this.ctx.currentTime + 1.5) {
            this.nextTickTime = this.ctx.currentTime + 0.05;
          }
          this.tickMusic();
        })
        .catch(() => {});

      const silentBuf = this.ctx.createBuffer(1, 1, 22050);
      const silentSrc = this.ctx.createBufferSource();
      silentSrc.buffer = silentBuf;
      silentSrc.connect(this.ctx.destination);
      silentSrc.start(0);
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
    if (this.sfxReverbSend) {
      this.sfxReverbSend.gain.setTargetAtTime(this.settings.sfxVolume * 0.26, now, 0.06);
    }
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  private createHallReverb(ctx: AudioContext, duration: number, decay: number): ConvolverNode {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = ctx.createBuffer(2, length, rate);
    const preDelaySamples = Math.floor(rate * 0.012);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        if (i < preDelaySamples) {
          data[i] = 0;
          continue;
        }
        const t = (i - preDelaySamples) / Math.max(1, length - preDelaySamples);
        const env = Math.pow(1 - t, decay);
        const white = (Math.random() * 2 - 1) * env;
        // Progressive 1-pole lowpass damping (warm ~3000 Hz early -> ~850 Hz silky dark tail)
        const cutoff = 850 + 2150 * Math.pow(1 - t, 1.5);
        const alpha = 1 - Math.exp((-2 * Math.PI * cutoff) / rate);
        lp = lp + alpha * (white - lp);
        data[i] = lp * 0.78;
      }

      // Gentle warm early reflections for intimate chamber depth
      const tapTimes = ch === 0 ? [0.017, 0.029, 0.043] : [0.021, 0.034, 0.049];
      const tapGains = [0.22, 0.14, 0.09];
      tapTimes.forEach((sec, idx) => {
        const pos = Math.floor(sec * rate);
        if (pos < length) {
          data[pos] += tapGains[idx] * (idx % 2 === 0 ? 1 : -1);
        }
      });
    }

    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  public setTheme(theme: MusicThemeId, preservePhase = false): void {
    if (this.currentTheme === theme) return;
    const prevTheme = this.currentTheme;
    this.currentTheme = theme;
    if (!preservePhase || theme === 'silent') {
      this.beatCursor = 0;
    } else {
      const score = SCORES[theme];
      if (score) {
        this.beatCursor = this.beatCursor % (score.lengthBeats * 2);
      }
    }

    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    if (this.activeThemeBus) {
      const oldBus = this.activeThemeBus;
      try {
        const param = oldBus.gain as AudioParam & { cancelAndHoldAtTime?: (t: number) => void };
        if (typeof param.cancelAndHoldAtTime === 'function') {
          param.cancelAndHoldAtTime(now);
        } else {
          param.cancelScheduledValues(now);
          param.setValueAtTime(Math.max(0.0001, param.value), now);
        }
        oldBus.gain.linearRampToValueAtTime(0.0001, now + 0.85);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        try {
          oldBus.disconnect();
        } catch {
          // ignore
        }
      }, 1600);
    }

    const newBus = this.ctx.createGain();
    const hadAudio = prevTheme !== 'silent';
    const fadeInStart = hadAudio ? now + 0.14 : now;
    newBus.gain.setValueAtTime(0.0001, now);
    newBus.gain.setValueAtTime(0.0001, fadeInStart);
    newBus.gain.linearRampToValueAtTime(1.0, fadeInStart + 0.95);
    newBus.connect(this.musicGain);
    this.activeThemeBus = newBus;

    if (!preservePhase) {
      this.nextTickTime = hadAudio ? now + 0.22 : now + 0.08;
    } else if (this.nextTickTime < now) {
      this.nextTickTime = now + 0.04;
    }
  }

  public setAmbience(type: AmbienceType): void {
    if (this.currentAmbience === type) return;
    this.currentAmbience = type;
    if (!this.ctx || !this.ambienceGain) return;

    const now = this.ctx.currentTime;
    this.clearHearthCrackle();
    if (this.ambienceLocalGain) {
      const oldGain = this.ambienceLocalGain;
      const oldSrc = this.ambienceNode;
      const oldLfo = this.ambienceLfo;
      const oldLfo2 = this.ambienceLfo2;
      const oldLfoGain = this.ambienceLfoGain;
      const oldLfo2Gain = this.ambienceLfo2Gain;
      try {
        const param = oldGain.gain as AudioParam & { cancelAndHoldAtTime?: (t: number) => void };
        if (typeof param.cancelAndHoldAtTime === 'function') param.cancelAndHoldAtTime(now);
        else {
          param.cancelScheduledValues(now);
          param.setValueAtTime(Math.max(0.0001, param.value), now);
        }
        oldGain.gain.linearRampToValueAtTime(0.0001, now + 1.05);
        oldSrc?.stop(now + 1.12);
        oldLfo?.stop(now + 1.12);
        oldLfo2?.stop(now + 1.12);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        try {
          oldSrc?.disconnect();
          oldLfo?.disconnect();
          oldLfo2?.disconnect();
          oldLfoGain?.disconnect();
          oldLfo2Gain?.disconnect();
          oldGain.disconnect();
        } catch {
          // ignore
        }
      }, 1350);
      this.ambienceLocalGain = null;
      this.ambienceNode = null;
      this.ambienceFilter = null;
      this.ambienceLfo = null;
      this.ambienceLfo2 = null;
      this.ambienceLfoGain = null;
      this.ambienceLfo2Gain = null;
    }

    if (type === 'none') return;

    // Seamless looping pink-ish noise buffer with equal-power loop seam crossfade
    const sr = this.ctx.sampleRate;
    const len = sr * 4;
    const xfade = Math.floor(sr * 0.25);
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const out = buf.getChannelData(ch);
      const raw = new Float32Array(len + xfade);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < raw.length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
      }
      for (let i = 0; i < len; i++) {
        if (i < xfade) {
          const wIn = Math.sin((i / xfade) * Math.PI * 0.5);
          const wOut = Math.cos((i / xfade) * Math.PI * 0.5);
          out[i] = raw[i] * wIn + raw[len + i] * wOut;
        } else {
          out[i] = raw[i];
        }
      }
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    const localGain = this.ctx.createGain();
    localGain.gain.setValueAtTime(0.0001, now);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.11, now);

    const lfo2 = this.ctx.createOscillator();
    const lfo2Gain = this.ctx.createGain();
    lfo2.type = 'sine';
    lfo2.frequency.setValueAtTime(0.047, now);

    let lfoDepth = 140;
    if (type === 'quiet') {
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      filter.Q.value = 0.5;
      lfoDepth = 35;
      localGain.gain.setTargetAtTime(0.08, now, 1.0);
    } else if (type === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1120;
      filter.Q.value = 0.65;
      lfoDepth = 160;
      localGain.gain.setTargetAtTime(0.55, now, 0.8);
    } else if (type === 'storm') {
      filter.type = 'bandpass';
      filter.frequency.value = 880;
      filter.Q.value = 0.52;
      lfoDepth = 250;
      localGain.gain.setTargetAtTime(0.85, now, 0.8);
    } else if (type === 'ocean') {
      filter.type = 'lowpass';
      filter.frequency.value = 440;
      filter.Q.value = 0.72;
      lfoDepth = 185;
      localGain.gain.setTargetAtTime(0.65, now, 1.0);
    } else if (type === 'wind') {
      filter.type = 'bandpass';
      filter.frequency.value = 520;
      filter.Q.value = 2.1;
      lfoDepth = 165;
      localGain.gain.setTargetAtTime(0.35, now, 1.0);
    } else if (type === 'hearth') {
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.Q.value = 0.65;
      lfoDepth = 75;
      localGain.gain.setTargetAtTime(0.4, now, 0.9);
    }

    lfoGain.gain.setValueAtTime(lfoDepth * 0.65, now);
    lfo2Gain.gain.setValueAtTime(lfoDepth * 0.45, now);
    lfo.connect(lfoGain);
    lfo2.connect(lfo2Gain);
    lfoGain.connect(filter.frequency);
    lfo2Gain.connect(filter.frequency);

    src.connect(filter);
    filter.connect(localGain);
    localGain.connect(this.ambienceGain);

    src.start(now);
    lfo.start(now);
    lfo2.start(now);

    this.ambienceNode = src;
    this.ambienceFilter = filter;
    this.ambienceLocalGain = localGain;
    this.ambienceLfo = lfo;
    this.ambienceLfo2 = lfo2;
    this.ambienceLfoGain = lfoGain;
    this.ambienceLfo2Gain = lfo2Gain;

    if (type === 'hearth') {
      this.scheduleHearthCrackle(localGain);
    }
  }

  private clearHearthCrackle(): void {
    if (this.hearthCrackleTimer !== null) {
      window.clearTimeout(this.hearthCrackleTimer);
      this.hearthCrackleTimer = null;
    }
  }

  private scheduleHearthCrackle(targetGain: GainNode): void {
    this.clearHearthCrackle();
    if (this.currentAmbience !== 'hearth' || this.ambienceLocalGain !== targetGain) return;

    const delayMs = 900 + Math.random() * 1500;
    this.hearthCrackleTimer = window.setTimeout(() => {
      this.hearthCrackleTimer = null;
      if (this.currentAmbience !== 'hearth' || this.ambienceLocalGain !== targetGain) return;

      if (
        this.ctx &&
        this.ctx.state === 'running' &&
        this.noiseBuffer &&
        (typeof document === 'undefined' || document.visibilityState !== 'hidden')
      ) {
        const now = this.ctx.currentTime;
        const spawnEmberPop = (offsetSec: number, gainScale: number) => {
          if (!this.ctx || !this.noiseBuffer) return;
          const t0 = now + offsetSec;
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;

          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(1850 + Math.random() * 1750, t0);
          bp.Q.value = 2.4;

          const g = this.ctx.createGain();
          const peak = (0.042 + Math.random() * 0.036) * gainScale;
          g.gain.setValueAtTime(0.0005, t0);
          g.gain.linearRampToValueAtTime(peak, t0 + 0.0015);
          g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.0095);

          src.connect(bp);
          bp.connect(g);
          g.connect(targetGain);
          src.start(t0, Math.random() * 0.42, 0.014);
        };

        spawnEmberPop(0, 1.0);
        if (Math.random() < 0.28) {
          spawnEmberPop(0.028 + Math.random() * 0.04, 0.55);
        }
      }

      this.scheduleHearthCrackle(targetGain);
    }, delayMs);
  }

  private startScheduler(): void {
    if (this.schedulerId !== null) return;
    if (this.ctx) {
      this.nextTickTime = this.ctx.currentTime + 0.1;
    }
    this.schedulerId = window.setInterval(() => this.tickMusic(), 80);
  }

  private getSustainedBeatSpan(score: ThemeScore, currentBeat: number, key: 'pad' | 'cello', maxBeats: number): number {
    const beats = score.steps
      .filter((s) => Boolean(s[key] && s[key]!.length > 0))
      .map((s) => s.beat)
      .sort((a, b) => a - b);

    if (beats.length <= 1) {
      return Math.min(maxBeats, score.lengthBeats * 0.5);
    }
    for (const b of beats) {
      if (b > currentBeat + 0.01) {
        return Math.min(maxBeats, b - currentBeat);
      }
    }
    return Math.min(maxBeats, score.lengthBeats - currentBeat + beats[0]);
  }

  private getMusicDestination(): AudioNode | null {
    return this.activeThemeBus ?? this.musicGain;
  }

  private tickMusic(): void {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    if (this.currentTheme === 'silent') return;

    const score = SCORES[this.currentTheme];
    if (!score) return;

    // Mobile background / suspended-tab guard: never pile up stale past timestamps!
    if (this.nextTickTime < this.ctx.currentTime - 0.5) {
      this.nextTickTime = this.ctx.currentTime + 0.05;
    }

    const secondsPerBeat = 60 / score.bpm;
    const secondsPerHalfBeat = secondsPerBeat * 0.5;
    const lookAhead = 0.28;

    while (this.nextTickTime < this.ctx.currentTime + lookAhead) {
      const currentBeat = this.beatCursor * 0.5;
      for (const step of score.steps) {
        if (Math.abs(step.beat - currentBeat) < 0.01) {
          const vel = step.vel ?? 0.6;
          const jitter = (Math.random() - 0.5) * 0.014;
          const t = Math.max(this.ctx.currentTime + 0.01, this.nextTickTime + jitter);

          if (step.piano) {
            step.piano.forEach((m, i) =>
              this.playPiano(m, secondsPerHalfBeat * 7.5, vel * (0.94 + Math.random() * 0.1), t + i * 0.024)
            );
          }
          if (step.celesta) {
            step.celesta.forEach((m, i) =>
              this.playCelesta(m, secondsPerHalfBeat * 6.5, vel * 0.72, t + i * 0.03, 'music')
            );
          }
          if (step.harp) {
            step.harp.forEach((m, i) =>
              this.playHarp(m, vel * 0.62, t + i * 0.04)
            );
          }
          if (step.pad) {
            const padBeats = step.padBeats ?? this.getSustainedBeatSpan(score, currentBeat, 'pad', 9.5) + 0.85;
            this.playStringPad(step.pad, secondsPerBeat * padBeats, vel * 0.44, t);
          }
          if (step.cello) {
            const celloBeats = step.celloBeats ?? this.getSustainedBeatSpan(score, currentBeat, 'cello', 8.5) + 0.12;
            step.cello.forEach((m) =>
              this.playCello(m, secondsPerBeat * celloBeats, vel * 0.66, t)
            );
          }
          if (step.bell) {
            step.bell.forEach((m) => this.playBellTone(m, 5.2, vel * 0.42, t, 'music'));
          }
        }
      }

      this.nextTickTime += secondsPerHalfBeat;
      this.beatCursor = (this.beatCursor + 1) % (score.lengthBeats * 2);
    }
  }

  private playPiano(midi: number, duration: number, velocity: number, time: number): void {
    const dest = this.getMusicDestination();
    if (!this.ctx || !dest) return;
    const freq = midiToFreq(midi);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const osc3 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc3.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);
    osc3.frequency.setValueAtTime(freq * 3, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const openFreq = Math.min(2600, freq * (3.2 + velocity * 2.8));
    filter.frequency.setValueAtTime(openFreq, time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 1.4), time + duration * 0.72);
    filter.Q.value = 0.55;

    const gain = this.ctx.createGain();
    const peak = velocity * 0.2;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.017);
    gain.gain.exponentialRampToValueAtTime(peak * 0.38, time + 0.48);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    const overtone2 = this.ctx.createGain();
    overtone2.gain.value = 0.22;
    const overtone3 = this.ctx.createGain();
    overtone3.gain.setValueAtTime(0.06, time);
    overtone3.gain.exponentialRampToValueAtTime(0.0005, time + Math.min(0.45, duration * 0.4));

    osc1.connect(filter);
    osc2.connect(overtone2);
    overtone2.connect(filter);
    osc3.connect(overtone3);
    overtone3.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc1.start(time);
    osc2.start(time);
    osc3.start(time);
    osc1.stop(time + duration + 0.06);
    osc2.stop(time + duration + 0.06);
    osc3.stop(time + duration + 0.06);
  }

  private playCello(midi: number, duration: number, velocity: number, time: number): void {
    const dest = this.getMusicDestination();
    if (!this.ctx || !dest) return;
    const freq = midiToFreq(midi);

    // Warm bowed solo cello: detuned saw pair + woody triangle fundamental + blooming vibrato
    const sawA = this.ctx.createOscillator();
    const sawB = this.ctx.createOscillator();
    const bodyTri = this.ctx.createOscillator();
    sawA.type = 'sawtooth';
    sawB.type = 'sawtooth';
    bodyTri.type = 'triangle';
    sawA.frequency.setValueAtTime(freq, time);
    sawB.frequency.setValueAtTime(freq, time);
    sawB.detune.setValueAtTime(4.5, time);
    bodyTri.frequency.setValueAtTime(freq, time);

    // Organic expressive vibrato blooming after the initial bow attack
    const vibLfo = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    vibLfo.type = 'sine';
    vibLfo.frequency.setValueAtTime(4.8, time);
    vibGain.gain.setValueAtTime(0.01, time);
    vibGain.gain.linearRampToValueAtTime(6.5, time + Math.min(0.75, duration * 0.45));
    vibLfo.connect(vibGain);
    vibGain.connect(sawA.detune);
    vibGain.connect(sawB.detune);
    vibGain.connect(bodyTri.detune);

    // Breathing bow-pressure lowpass filter
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.05;
    filter.frequency.setValueAtTime(250, time);
    filter.frequency.linearRampToValueAtTime(610, time + duration * 0.4);
    filter.frequency.linearRampToValueAtTime(320, time + duration);

    const sawMix = this.ctx.createGain();
    sawMix.gain.value = 0.52;
    const bodyMix = this.ctx.createGain();
    bodyMix.gain.value = 0.58;

    const gain = this.ctx.createGain();
    const peak = velocity * 0.145;
    const attack = Math.min(0.42, duration * 0.24);
    const sustainEnd = Math.max(attack + 0.05, duration * 0.72);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + attack);
    gain.gain.linearRampToValueAtTime(peak * 0.86, time + sustainEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    sawA.connect(sawMix);
    sawB.connect(sawMix);
    bodyTri.connect(bodyMix);
    sawMix.connect(filter);
    bodyMix.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    sawA.start(time);
    sawB.start(time);
    bodyTri.start(time);
    vibLfo.start(time);

    const stopAt = time + duration + 0.1;
    sawA.stop(stopAt);
    sawB.stop(stopAt);
    bodyTri.stop(stopAt);
    vibLfo.stop(stopAt);
  }

  private playCelesta(
    midi: number,
    duration: number,
    velocity: number,
    time: number,
    targetBus: 'music' | 'sfx' = 'music'
  ): void {
    if (!this.ctx) return;
    const dest = targetBus === 'music' ? this.getMusicDestination() : this.sfxGain;
    if (!dest) return;
    const freq = midiToFreq(midi);

    const carrier = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    carrier.type = 'sine';
    mod.type = 'sine';
    carrier.frequency.setValueAtTime(freq, time);
    mod.frequency.setValueAtTime(freq * 3.01, time);
    modGain.gain.setValueAtTime(freq * 0.34, time);
    modGain.gain.exponentialRampToValueAtTime(0.01, time + 0.55);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(velocity * 0.14, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(gain);
    gain.connect(dest);
    if (targetBus === 'sfx' && this.sfxReverbSend) {
      gain.connect(this.sfxReverbSend);
    }

    carrier.start(time);
    mod.start(time);
    carrier.stop(time + duration + 0.05);
    mod.stop(time + duration + 0.05);
  }

  private playHarp(midi: number, velocity: number, time: number): void {
    const dest = this.getMusicDestination();
    if (!this.ctx || !dest) return;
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
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 1.85);
  }

  private playStringPad(midis: number[], duration: number, velocity: number, time: number): void {
    const dest = this.getMusicDestination();
    if (!this.ctx || !dest) return;
    const perNoteVel = (velocity * 0.14) / Math.max(1, midis.length);

    // Shared warm breathing lowpass filter across the chord keeps mobile DSP light
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.75;
    filter.frequency.setValueAtTime(380, time);
    filter.frequency.linearRampToValueAtTime(840, time + duration * 0.48);
    filter.frequency.linearRampToValueAtTime(420, time + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(perNoteVel * midis.length, time + duration * 0.32);
    gain.gain.setValueAtTime(perNoteVel * midis.length, time + duration * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    filter.connect(gain);
    gain.connect(dest);

    midis.forEach((midi, idx) => {
      if (!this.ctx) return;
      const freq = midiToFreq(midi);
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -4.5 : 4.5, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.12);
    });
  }

  public playBellChord(midis: number[], staggerSec = 0.19, duration = 4.8, velocity = 0.52): void {
    if (!this.ctx) return;
    const base = this.ctx.currentTime + 0.015;
    midis.forEach((m, idx) => {
      this.playBellTone(m, duration, velocity, base + idx * staggerSec, 'sfx');
    });
  }

  public playBellTone(
    midi: number,
    duration = 4.5,
    velocity = 0.55,
    startTime?: number,
    targetBus: 'music' | 'sfx' = 'sfx'
  ): void {
    if (!this.ctx) return;
    const dest = targetBus === 'music' ? this.getMusicDestination() : this.sfxGain;
    if (!dest) return;

    const t = startTime ?? this.ctx.currentTime;
    const root = midiToFreq(midi);
    const ratios = [1, 2.0, 2.42, 3.01, 4.18];
    const amps = [1.0, 0.5, 0.3, 0.19, 0.09];

    ratios.forEach((ratio, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(root * ratio, t);

      const gain = this.ctx.createGain();
      const peak = velocity * 0.18 * amps[idx];
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration / (1 + idx * 0.38));

      osc.connect(gain);
      gain.connect(dest);
      if (targetBus === 'sfx' && this.sfxReverbSend) {
        gain.connect(this.sfxReverbSend);
      }

      osc.start(t);
      osc.stop(t + duration + 0.08);
    });
  }

  // Undertale / Hollow-Knight style expressive character dialogue voice blips with vowel & punctuation inflection!
  public playVoiceBlip(voice: VoiceId, char: string, moodHint?: 'question' | 'exclaim' | 'normal'): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const minSpacing =
      voice === 'sable' || voice === 'pip'
        ? 0.038
        : voice === 'auren' || voice === 'orin'
          ? 0.056
          : 0.044;
    if (now - this.lastBlipTime < minSpacing) return;
    if (/[\s.!?;:'"()\-,…\u2014\u2013]/.test(char)) return;
    this.lastBlipTime = now;

    const cfg = VOICES[voice] ?? VOICES.narrator;
    const lower = char.toLowerCase();
    const charSeed = (lower.charCodeAt(0) % 7) / 7;

    // Subtle organic vowel pitch & formant inflection
    let vowelPitchMul = 1.0;
    let vowelFilterMul = 1.0;
    let vowelDurMul = 1.0;
    if (lower === 'a' || lower === 'o') {
      vowelPitchMul = 0.965;
      vowelFilterMul = 0.9;
      vowelDurMul = 1.08;
    } else if (lower === 'e' || lower === 'i') {
      vowelPitchMul = 1.055;
      vowelFilterMul = 1.12;
      vowelDurMul = 1.04;
    } else if (lower === 'u') {
      vowelPitchMul = 0.935;
      vowelFilterMul = 0.82;
      vowelDurMul = 1.08;
    } else {
      vowelDurMul = 0.92;
    }

    const moodPitchMul = moodHint === 'question' || moodHint === 'exclaim' ? 1.045 : 1.0;
    const moodGlideMul = moodHint === 'question' ? 1.035 : 1.0;
    const moodGainMul = moodHint === 'exclaim' ? 1.08 : 1.0;
    const moodFilterMul = moodHint === 'exclaim' ? 1.06 : 1.0;

    const base = cfg.baseFreq + (charSeed - 0.5) * cfg.variance * 2 + (Math.random() - 0.5) * 10;
    const freq = Math.max(70, base * vowelPitchMul * moodPitchMul);
    const dur = cfg.duration * vowelDurMul;
    const peakGain = (cfg.gain ?? 0.095) * moodGainMul;

    const osc = this.ctx.createOscillator();
    osc.type = cfg.wave;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(55, freq * (cfg.pitchGlide ?? 1) * moodGlideMul), now + dur);

    // Smooth warm lowpass shaping so sine/triangle fundamentals never attenuate
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cfg.filterFreq * vowelFilterMul * moodFilterMul, now);
    filter.Q.value = cfg.filterQ ?? 0.9;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + (cfg.feltTick ? 0.005 : 0.009));
    gain.gain.exponentialRampToValueAtTime(0.0006, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    if ((voice === 'auren' || voice === 'spirit') && this.sfxReverbSend) {
      const voiceRev = this.ctx.createGain();
      voiceRev.gain.value = 0.12;
      gain.connect(voiceRev);
      voiceRev.connect(this.sfxReverbSend);
    }

    if (cfg.warmSub) {
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(freq * 0.75, now);
      subGain.gain.setValueAtTime(0.0008, now);
      subGain.gain.linearRampToValueAtTime(peakGain * 0.45, now + 0.01);
      subGain.gain.exponentialRampToValueAtTime(0.0006, now + dur * 1.1);
      subOsc.connect(subGain);
      subGain.connect(this.sfxGain);
      subOsc.start(now);
      subOsc.stop(now + dur * 1.15);
    }

    if (cfg.harmonics) {
      const hOsc = this.ctx.createOscillator();
      const hGain = this.ctx.createGain();
      hOsc.type = 'sine';
      hOsc.frequency.setValueAtTime(freq * 1.5, now);
      hGain.gain.setValueAtTime(0.0008, now);
      hGain.gain.linearRampToValueAtTime(peakGain * 0.28, now + 0.01);
      hGain.gain.exponentialRampToValueAtTime(0.0006, now + dur * 1.18);
      hOsc.connect(hGain);
      hGain.connect(filter);
      hOsc.start(now);
      hOsc.stop(now + dur * 1.24);
    }

    // Ultra-soft felt tap for Narrator prose
    if (cfg.feltTick && this.noiseBuffer) {
      const tap = this.ctx.createBufferSource();
      tap.buffer = this.noiseBuffer;
      const tapFilter = this.ctx.createBiquadFilter();
      tapFilter.type = 'lowpass';
      tapFilter.frequency.setValueAtTime(420, now);
      const tapGain = this.ctx.createGain();
      tapGain.gain.setValueAtTime(0.0008, now);
      tapGain.gain.linearRampToValueAtTime(0.022, now + 0.004);
      tapGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.024);
      tap.connect(tapFilter);
      tapFilter.connect(tapGain);
      tapGain.connect(this.sfxGain);
      tap.start(now, Math.random() * 0.3, 0.03);
    }

    osc.start(now);
    osc.stop(now + dur + 0.025);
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
      | 'chime_charge'
      | 'telegraph',
    surface?: 'stone' | 'wood' | 'water' | 'marsh' | 'glass'
  ): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    if (kind === 'bell_great') {
      this.playBellTone(50, 6.2, 0.85, now, 'sfx');
      this.playBellTone(62, 5.0, 0.45, now + 0.04, 'sfx');
      return;
    }

    if (kind === 'shard') {
      [62, 69, 74, 81].forEach((m, i) => {
        this.playCelesta(m, 2.2, 0.72, now + i * 0.09, 'sfx');
      });
      return;
    }

    if (kind === 'puzzle_ok') {
      [50, 57, 62, 66, 74].forEach((m, i) => {
        this.playCelesta(m, 2.6, 0.56, now + i * 0.075, 'sfx');
      });
      return;
    }

    if (kind === 'invoke') {
      [50, 57, 62, 69, 74].forEach((m, i) => {
        this.playBellTone(m, 2.6, 0.38, now + i * 0.045, 'sfx');
      });
      return;
    }

    if (kind === 'step') {
      this.playFootstep(surface ?? 'stone', now);
      return;
    }

    if (kind === 'dash') {
      // Silky bandpass air-whoosh + faint brass shimmer
      if (this.noiseBuffer) {
        const air = this.ctx.createBufferSource();
        air.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 1.9;
        bp.frequency.setValueAtTime(560, now);
        bp.frequency.exponentialRampToValueAtTime(1680, now + 0.055);
        bp.frequency.exponentialRampToValueAtTime(480, now + 0.16);
        const aGain = this.ctx.createGain();
        aGain.gain.setValueAtTime(0.001, now);
        aGain.gain.linearRampToValueAtTime(0.11, now + 0.028);
        aGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.17);
        air.connect(bp);
        bp.connect(aGain);
        aGain.connect(this.sfxGain);
        air.start(now, Math.random() * 0.25, 0.2);
      }

      [587.33, 880].forEach((freq, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const sh = this.ctx.createOscillator();
        const shGain = this.ctx.createGain();
        sh.type = 'sine';
        sh.frequency.setValueAtTime(freq, now);
        sh.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.16);
        shGain.gain.setValueAtTime(0.0008, now);
        shGain.gain.linearRampToValueAtTime(idx === 0 ? 0.036 : 0.022, now + 0.022);
        shGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);
        sh.connect(shGain);
        shGain.connect(this.sfxGain);
        if (this.sfxReverbSend) shGain.connect(this.sfxReverbSend);
        sh.start(now);
        sh.stop(now + 0.2);
      });
      return;
    }

    if (kind === 'soul_toggle') {
      // Shimmering harmonic fifth (D4 + A4 + airy D5) with lush reverb tail
      const notes = [293.66, 440, 587.33];
      const amps = [0.095, 0.072, 0.042];
      notes.forEach((f, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = idx === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(f * 0.985, now + idx * 0.024);
        o.frequency.exponentialRampToValueAtTime(f * 1.005, now + 0.22 + idx * 0.024);
        g.gain.setValueAtTime(0.0008, now + idx * 0.024);
        g.gain.linearRampToValueAtTime(amps[idx], now + 0.065 + idx * 0.024);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.56 + idx * 0.04);
        o.connect(g);
        g.connect(this.sfxGain);
        if (this.sfxReverbSend) g.connect(this.sfxReverbSend);
        o.start(now + idx * 0.024);
        o.stop(now + 0.65);
      });
      return;
    }

    if (kind === 'hurt') {
      // Warm lowpass-filtered impact + subtle glass crackle (zero harsh raw sawtooth buzz)
      const body = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const bGain = this.ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(132, now);
      body.frequency.exponentialRampToValueAtTime(44, now + 0.18);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(280, now);
      lp.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      bGain.gain.setValueAtTime(0.001, now);
      bGain.gain.linearRampToValueAtTime(0.22, now + 0.01);
      bGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
      body.connect(lp);
      lp.connect(bGain);
      bGain.connect(this.sfxGain);
      body.start(now);
      body.stop(now + 0.24);

      if (this.noiseBuffer) {
        // Low impact thump + two subtle glass crackle grains
        const thumpN = this.ctx.createBufferSource();
        thumpN.buffer = this.noiseBuffer;
        const thumpLp = this.ctx.createBiquadFilter();
        thumpLp.type = 'lowpass';
        thumpLp.frequency.setValueAtTime(340, now);
        const thumpG = this.ctx.createGain();
        thumpG.gain.setValueAtTime(0.0008, now);
        thumpG.gain.linearRampToValueAtTime(0.11, now + 0.004);
        thumpG.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
        thumpN.connect(thumpLp);
        thumpLp.connect(thumpG);
        thumpG.connect(this.sfxGain);
        thumpN.start(now, 0, 0.13);

        [0.014, 0.048].forEach((offset, idx) => {
          if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
          const crackle = this.ctx.createBufferSource();
          crackle.buffer = this.noiseBuffer;
          const hp = this.ctx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.frequency.setValueAtTime(idx === 0 ? 2750 : 3450, now + offset);
          hp.Q.value = 3.2;
          const cg = this.ctx.createGain();
          cg.gain.setValueAtTime(0.0008, now + offset);
          cg.gain.linearRampToValueAtTime(idx === 0 ? 0.055 : 0.036, now + offset + 0.004);
          cg.gain.exponentialRampToValueAtTime(0.0005, now + offset + 0.036);
          crackle.connect(hp);
          hp.connect(cg);
          cg.connect(this.sfxGain);
          crackle.start(now + offset, 0.1 + idx * 0.12, 0.045);
        });
      }
      return;
    }

    if (kind === 'chime_charge') {
      // Rising luminous lantern chime resonance
      const freqs = [293.66, 440, 587.33];
      freqs.forEach((f, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        const t0 = now + idx * 0.045;
        o.frequency.setValueAtTime(f * 0.94, t0);
        o.frequency.exponentialRampToValueAtTime(f * 1.06, t0 + 0.32);
        g.gain.setValueAtTime(0.0008, t0);
        g.gain.linearRampToValueAtTime(0.085 - idx * 0.016, t0 + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.42);
        o.connect(g);
        g.connect(this.sfxGain);
        if (this.sfxReverbSend) g.connect(this.sfxReverbSend);
        o.start(t0);
        o.stop(t0 + 0.46);
      });
      return;
    }

    if (kind === 'telegraph') {
      // Haunting, clear bronze harmonic warning shimmer
      [659.25, 987.77].forEach((f, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now);
        o.detune.setValueAtTime(idx === 0 ? -4 : 6, now);
        g.gain.setValueAtTime(0.0008, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.09 : 0.048, now + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0006, now + 0.24);
        o.connect(g);
        g.connect(this.sfxGain);
        if (this.sfxReverbSend) g.connect(this.sfxReverbSend);
        o.start(now);
        o.stop(now + 0.27);
      });
      return;
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    switch (kind) {
      case 'ui_hover': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.0008, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.042);
        break;
      }
      case 'ui_select': {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.09);
        gain.gain.setValueAtTime(0.0008, now);
        gain.gain.linearRampToValueAtTime(0.085, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
        break;
      }
      case 'strike': {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
        gain.gain.setValueAtTime(0.0008, now);
        gain.gain.linearRampToValueAtTime(0.17, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
        if (this.sfxReverbSend) gain.connect(this.sfxReverbSend);
        break;
      }
      case 'crit': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
        gain.gain.setValueAtTime(0.0008, now);
        gain.gain.linearRampToValueAtTime(0.19, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);
        if (this.sfxReverbSend) gain.connect(this.sfxReverbSend);
        this.playBellTone(74, 1.5, 0.35, now, 'sfx');
        break;
      }
      case 'heal': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(392, now);
        osc.frequency.exponentialRampToValueAtTime(587, now + 0.25);
        gain.gain.setValueAtTime(0.0008, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.35);
        if (this.sfxReverbSend) gain.connect(this.sfxReverbSend);
        break;
      }
      case 'catch_orb': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(659, now);
        osc.frequency.exponentialRampToValueAtTime(987, now + 0.14);
        gain.gain.setValueAtTime(0.0008, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
        if (this.sfxReverbSend) gain.connect(this.sfxReverbSend);
        break;
      }
      case 'puzzle_fail': {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(196, now);
        osc.frequency.exponentialRampToValueAtTime(146, now + 0.25);
        gain.gain.setValueAtTime(0.0008, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
        break;
      }
    }

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  private playFootstep(surface: 'stone' | 'wood' | 'water' | 'marsh' | 'glass', now: number): void {
    if (!this.ctx || !this.sfxGain) return;
    this.stepParity = 1 - this.stepParity;
    const altPitch = this.stepParity === 0 ? 1.035 : 0.965;

    if (surface === 'water') {
      // Airy 1900-2800 Hz droplet splash + soft watery ripple
      if (this.noiseBuffer) {
        const splash = this.ctx.createBufferSource();
        splash.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        const splashFreq = 1900 + Math.random() * 900;
        bp.frequency.setValueAtTime(splashFreq, now);
        bp.frequency.exponentialRampToValueAtTime(splashFreq * 0.72, now + 0.095);
        bp.Q.value = 1.7;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.0008, now);
        nGain.gain.linearRampToValueAtTime(0.056, now + 0.009);
        nGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.105);
        splash.connect(bp);
        bp.connect(nGain);
        nGain.connect(this.sfxGain);
        if (this.sfxReverbSend) nGain.connect(this.sfxReverbSend);
        splash.start(now, Math.random() * 0.3, 0.12);
      }

      const ripple = this.ctx.createOscillator();
      const rGain = this.ctx.createGain();
      ripple.type = 'sine';
      const baseRipple = 330 + Math.random() * 85;
      ripple.frequency.setValueAtTime(baseRipple, now);
      ripple.frequency.exponentialRampToValueAtTime(baseRipple * 1.65, now + 0.075);
      rGain.gain.setValueAtTime(0.0008, now);
      rGain.gain.linearRampToValueAtTime(0.036, now + 0.012);
      rGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.088);
      ripple.connect(rGain);
      rGain.connect(this.sfxGain);
      if (this.sfxReverbSend) rGain.connect(this.sfxReverbSend);
      ripple.start(now);
      ripple.stop(now + 0.095);

      const drop = this.ctx.createOscillator();
      const dGain = this.ctx.createGain();
      drop.type = 'sine';
      const dStart = now + 0.024;
      const dFreq = 1350 + Math.random() * 480;
      drop.frequency.setValueAtTime(dFreq, dStart);
      drop.frequency.exponentialRampToValueAtTime(dFreq * 1.32, dStart + 0.042);
      dGain.gain.setValueAtTime(0.0006, dStart);
      dGain.gain.linearRampToValueAtTime(0.018, dStart + 0.007);
      dGain.gain.exponentialRampToValueAtTime(0.0004, dStart + 0.05);
      drop.connect(dGain);
      dGain.connect(this.sfxGain);
      if (this.sfxReverbSend) dGain.connect(this.sfxReverbSend);
      drop.start(dStart);
      drop.stop(dStart + 0.056);
      return;
    }

    if (surface === 'wood') {
      // Warm hollow cedar board knock (~205 Hz resonant body + gentle tap)
      const knock = this.ctx.createOscillator();
      const bodyFilter = this.ctx.createBiquadFilter();
      const kGain = this.ctx.createGain();
      knock.type = 'triangle';
      const f0 = 205 + (Math.random() - 0.5) * 26;
      knock.frequency.setValueAtTime(f0, now);
      knock.frequency.exponentialRampToValueAtTime(f0 * 0.64, now + 0.052);
      bodyFilter.type = 'bandpass';
      bodyFilter.frequency.setValueAtTime(320, now);
      bodyFilter.Q.value = 1.4;
      kGain.gain.setValueAtTime(0.0008, now);
      kGain.gain.linearRampToValueAtTime(0.082, now + 0.005);
      kGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.062);
      knock.connect(bodyFilter);
      bodyFilter.connect(kGain);
      kGain.connect(this.sfxGain);
      knock.start(now);
      knock.stop(now + 0.07);

      if (this.noiseBuffer) {
        const tap = this.ctx.createBufferSource();
        tap.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(920 + Math.random() * 260, now);
        bp.Q.value = 1.8;
        const tGain = this.ctx.createGain();
        tGain.gain.setValueAtTime(0.0008, now);
        tGain.gain.linearRampToValueAtTime(0.036, now + 0.004);
        tGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.028);
        tap.connect(bp);
        bp.connect(tGain);
        tGain.connect(this.sfxGain);
        tap.start(now, Math.random() * 0.35, 0.036);
      }
      return;
    }

    if (surface === 'marsh') {
      // Muted damp low-mid squish and soft earth thud
      if (this.noiseBuffer) {
        const squish = this.ctx.createBufferSource();
        squish.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(480 + Math.random() * 140, now);
        bp.frequency.exponentialRampToValueAtTime(220, now + 0.072);
        bp.Q.value = 2.0;
        const sGain = this.ctx.createGain();
        sGain.gain.setValueAtTime(0.0008, now);
        sGain.gain.linearRampToValueAtTime(0.056, now + 0.014);
        sGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.082);
        squish.connect(bp);
        bp.connect(sGain);
        sGain.connect(this.sfxGain);
        squish.start(now, Math.random() * 0.3, 0.095);
      }

      const mudThud = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const mGain = this.ctx.createGain();
      mudThud.type = 'sine';
      mudThud.frequency.setValueAtTime((92 + Math.random() * 14) * altPitch, now);
      mudThud.frequency.exponentialRampToValueAtTime(52, now + 0.058);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(145, now);
      mGain.gain.setValueAtTime(0.0008, now);
      mGain.gain.linearRampToValueAtTime(0.06, now + 0.008);
      mGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.068);
      mudThud.connect(lp);
      lp.connect(mGain);
      mGain.connect(this.sfxGain);
      mudThud.start(now);
      mudThud.stop(now + 0.076);
      return;
    }

    if (surface === 'glass') {
      // Soft slate step + ultra-delicate crystalline harmonic tap
      if (this.noiseBuffer) {
        const scuff = this.ctx.createBufferSource();
        scuff.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1150 + Math.random() * 320, now);
        bp.Q.value = 2.0;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.0008, now);
        nGain.gain.linearRampToValueAtTime(0.034, now + 0.004);
        nGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.032);
        scuff.connect(bp);
        bp.connect(nGain);
        nGain.connect(this.sfxGain);
        scuff.start(now, Math.random() * 0.35, 0.04);
      }

      const baseTap = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      baseTap.type = 'triangle';
      baseTap.frequency.setValueAtTime(112 + Math.random() * 16, now);
      baseTap.frequency.exponentialRampToValueAtTime(56, now + 0.036);
      bGain.gain.setValueAtTime(0.0008, now);
      bGain.gain.linearRampToValueAtTime(0.04, now + 0.004);
      bGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.042);
      baseTap.connect(bGain);
      bGain.connect(this.sfxGain);
      baseTap.start(now);
      baseTap.stop(now + 0.05);

      const chimeRoot = 2240 + Math.random() * 260;
      [chimeRoot, chimeRoot * 1.505].forEach((freq, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const ping = this.ctx.createOscillator();
        const pGain = this.ctx.createGain();
        ping.type = 'sine';
        ping.frequency.setValueAtTime(freq, now);
        pGain.gain.setValueAtTime(0.0005, now);
        pGain.gain.linearRampToValueAtTime(idx === 0 ? 0.017 : 0.009, now + 0.004);
        pGain.gain.exponentialRampToValueAtTime(0.0004, now + (idx === 0 ? 0.072 : 0.052));
        ping.connect(pGain);
        pGain.connect(this.sfxGain);
        if (this.sfxReverbSend) pGain.connect(this.sfxReverbSend);
        ping.start(now);
        ping.stop(now + 0.08);
      });
      return;
    }

    // Default 'stone': crisp stone scuff + muted low thud
    if (this.noiseBuffer) {
      const scuff = this.ctx.createBufferSource();
      scuff.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(760 + Math.random() * 300, now);
      bp.Q.value = 1.5;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.0008, now);
      nGain.gain.linearRampToValueAtTime(0.052, now + 0.005);
      nGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);
      scuff.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.sfxGain);
      scuff.start(now, Math.random() * 0.35, 0.048);
    }

    const thud = this.ctx.createOscillator();
    const thudLp = this.ctx.createBiquadFilter();
    const thudGain = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime((98 + Math.random() * 16) * altPitch, now);
    thud.frequency.exponentialRampToValueAtTime(52, now + 0.045);
    thudLp.type = 'lowpass';
    thudLp.frequency.setValueAtTime(180, now);
    thudGain.gain.setValueAtTime(0.001, now);
    thudGain.gain.linearRampToValueAtTime(0.064, now + 0.005);
    thudGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.05);
    thud.connect(thudLp);
    thudLp.connect(thudGain);
    thudGain.connect(this.sfxGain);
    thud.start(now);
    thud.stop(now + 0.058);
  }
}
