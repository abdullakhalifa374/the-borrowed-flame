import { EndingId, GameState, MetaProgress, SettingsState } from '../types';

const SLOT_KEY_PREFIX = 'borrowed_flame_slot_v1_';
const META_KEY = 'borrowed_flame_meta_v1';

export const DEFAULT_SETTINGS: SettingsState = {
  masterVolume: 0.85,
  musicVolume: 0.72,
  sfxVolume: 0.8,
  ambienceVolume: 0.55,
  gentleFlame: false,
  screenShake: true,
  textSpeed: 'normal',
  showTouchControls: 'auto',
};

export function createInitialMeta(): MetaProgress {
  return {
    endingsSeen: [],
    totalPlayTimeSeconds: 0,
    completedRuns: 0,
    secretCryptUnlockedEver: false,
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function createFreshGameState(slotId = 1, gentleFlame = false): GameState {
  const maxHp = gentleFlame ? 150 : 100;
  return {
    version: 1,
    slotId,
    savedAt: Date.now(),
    playTimeSeconds: 0,
    roomId: 'wharf_cellar',
    playerX: 480,
    playerY: 420,
    playerDir: 'down',
    hp: maxHp,
    maxHp,
    teaCount: 2,
    maxTea: 4,
    empathy: 0,
    reliance: 0,
    resolve: 0,
    invokeCount: 0,
    soothedSpirits: [],
    shatteredSpirits: [],
    bellsRung: [],
    shardsFound: [],
    loreUnlocked: ['lore_dusk_vales'],
    visitedRooms: ['wharf_cellar'],
    flags: {},
    chimeSequence: [],
    epilogueMode: false,
  };
}

export class SaveManager {
  static loadMeta(): MetaProgress {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (!raw) return createInitialMeta();
      const parsed = JSON.parse(raw) as Partial<MetaProgress>;
      return {
        endingsSeen: Array.isArray(parsed.endingsSeen) ? parsed.endingsSeen : [],
        totalPlayTimeSeconds: parsed.totalPlayTimeSeconds ?? 0,
        completedRuns: parsed.completedRuns ?? 0,
        secretCryptUnlockedEver: !!parsed.secretCryptUnlockedEver,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      };
    } catch {
      return createInitialMeta();
    }
  }

  static saveMeta(meta: MetaProgress): void {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(meta));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  static recordEnding(ending: EndingId, playTimeDelta: number): MetaProgress {
    const meta = this.loadMeta();
    if (!meta.endingsSeen.includes(ending)) {
      meta.endingsSeen.push(ending);
    }
    meta.completedRuns += 1;
    meta.totalPlayTimeSeconds += playTimeDelta;
    this.saveMeta(meta);
    return meta;
  }

  static saveSlot(state: GameState): void {
    try {
      const copy: GameState = { ...state, savedAt: Date.now() };
      localStorage.setItem(`${SLOT_KEY_PREFIX}${state.slotId}`, JSON.stringify(copy));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  static loadSlot(slotId: number): GameState | null {
    try {
      const raw = localStorage.getItem(`${SLOT_KEY_PREFIX}${slotId}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as GameState;
      if (!parsed || typeof parsed.roomId !== 'string') return null;
      return parsed;
    } catch {
      return null;
    }
  }

  static deleteSlot(slotId: number): void {
    try {
      localStorage.removeItem(`${SLOT_KEY_PREFIX}${slotId}`);
    } catch {
      // ignore
    }
  }

  static listSlots(): Array<{ slotId: number; state: GameState | null }> {
    return [1, 2, 3].map((slotId) => ({
      slotId,
      state: this.loadSlot(slotId),
    }));
  }

  static getMostRecentSlot(): GameState | null {
    const slots = this.listSlots()
      .map((s) => s.state)
      .filter((s): s is GameState => s !== null)
      .sort((a, b) => b.savedAt - a.savedAt);
    return slots[0] ?? null;
  }

  static exportAllJSON(): string {
    return JSON.stringify(
      {
        meta: this.loadMeta(),
        slots: this.listSlots(),
      },
      null,
      2
    );
  }
}
