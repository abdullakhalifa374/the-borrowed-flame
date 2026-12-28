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

  static importAllJSON(raw: string): { ok: boolean; importedSlots: number; error?: string } {
    try {
      const parsed = JSON.parse(raw) as {
        meta?: Partial<MetaProgress>;
        slots?: Array<{ slotId?: number; state?: GameState | null }>;
      };
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, importedSlots: 0, error: 'Backup file is empty or unreadable.' };
      }

      const validEndings = new Set<EndingId>(['dawn', 'amber', 'iron', 'echo']);
      let importedMeta = false;
      if (parsed.meta && typeof parsed.meta === 'object') {
        const cleanEndings = Array.isArray(parsed.meta.endingsSeen)
          ? parsed.meta.endingsSeen.filter((e): e is EndingId => typeof e === 'string' && validEndings.has(e as EndingId))
          : [];
        const cleanMeta: MetaProgress = {
          endingsSeen: Array.from(new Set(cleanEndings)),
          totalPlayTimeSeconds:
            typeof parsed.meta.totalPlayTimeSeconds === 'number' && Number.isFinite(parsed.meta.totalPlayTimeSeconds)
              ? Math.max(0, parsed.meta.totalPlayTimeSeconds)
              : 0,
          completedRuns:
            typeof parsed.meta.completedRuns === 'number' && Number.isFinite(parsed.meta.completedRuns)
              ? Math.max(0, Math.floor(parsed.meta.completedRuns))
              : 0,
          secretCryptUnlockedEver: !!parsed.meta.secretCryptUnlockedEver,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.meta.settings ?? {}) },
        };
        this.saveMeta(cleanMeta);
        importedMeta = true;
      }

      let importedSlots = 0;
      if (Array.isArray(parsed.slots)) {
        for (const entry of parsed.slots) {
          if (!entry || typeof entry.slotId !== 'number' || entry.slotId < 1 || entry.slotId > 3) continue;
          if (!entry.state) {
            this.deleteSlot(entry.slotId);
            continue;
          }
          const st = entry.state;
          if (typeof st.roomId === 'string' && typeof st.playerX === 'number' && typeof st.playerY === 'number') {
            this.saveSlot({
              ...createFreshGameState(entry.slotId),
              ...st,
              slotId: entry.slotId,
            });
            importedSlots += 1;
          }
        }
      }

      if (!importedMeta && importedSlots === 0) {
        return { ok: false, importedSlots: 0, error: 'No valid save data found in this file.' };
      }
      return { ok: true, importedSlots };
    } catch {
      return { ok: false, importedSlots: 0, error: 'Could not read backup JSON file.' };
    }
  }
}
