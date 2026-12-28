import { ROOMS } from '../data/world';
import { Direction, EndingId, GameState, MetaProgress, SettingsState } from '../types';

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

function clampUnit(n: unknown, fallback: number): number {
  return typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
}

function clampInt(n: unknown, fallback: number, min = 0, max = 99999): number {
  return typeof n === 'number' && Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : fallback;
}

export function sanitizeSettings(raw?: Partial<SettingsState> | null): SettingsState {
  const s = raw ?? {};
  const textSpeed = s.textSpeed === 'slow' || s.textSpeed === 'fast' || s.textSpeed === 'normal' ? s.textSpeed : 'normal';
  const showTouchControls =
    s.showTouchControls === 'auto' || s.showTouchControls === 'always' || s.showTouchControls === 'off'
      ? s.showTouchControls
      : 'auto';
  return {
    masterVolume: clampUnit(s.masterVolume, DEFAULT_SETTINGS.masterVolume),
    musicVolume: clampUnit(s.musicVolume, DEFAULT_SETTINGS.musicVolume),
    sfxVolume: clampUnit(s.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
    ambienceVolume: clampUnit(s.ambienceVolume, DEFAULT_SETTINGS.ambienceVolume),
    gentleFlame: typeof s.gentleFlame === 'boolean' ? s.gentleFlame : DEFAULT_SETTINGS.gentleFlame,
    screenShake: typeof s.screenShake === 'boolean' ? s.screenShake : DEFAULT_SETTINGS.screenShake,
    textSpeed,
    showTouchControls,
  };
}

export function sanitizeGameState(raw: unknown, fallbackSlotId?: number): GameState | null {
  if (!raw || typeof raw !== 'object') return null;
  const st = raw as Partial<GameState>;
  if (typeof st.roomId !== 'string' || !(st.roomId in ROOMS)) return null;
  if (typeof st.playerX !== 'number' || !Number.isFinite(st.playerX)) return null;
  if (typeof st.playerY !== 'number' || !Number.isFinite(st.playerY)) return null;

  const slotId = Number.isInteger(st.slotId) && st.slotId! >= 1 && st.slotId! <= 3 ? st.slotId! : fallbackSlotId ?? 1;
  const base = createFreshGameState(slotId);
  const rm = ROOMS[st.roomId];
  const validDir: Direction =
    st.playerDir === 'up' || st.playerDir === 'down' || st.playerDir === 'left' || st.playerDir === 'right'
      ? st.playerDir
      : 'down';
  const maxHp = clampInt(st.maxHp, 100, 50, 300);
  const validEndings = new Set<EndingId>(['dawn', 'amber', 'iron', 'echo']);
  const cleanFlags: Record<string, boolean> = {};
  if (st.flags && typeof st.flags === 'object' && !Array.isArray(st.flags)) {
    for (const [k, v] of Object.entries(st.flags)) {
      if (typeof v === 'boolean') cleanFlags[k] = v;
    }
  }

  return {
    ...base,
    version: 1,
    slotId,
    savedAt: typeof st.savedAt === 'number' && Number.isFinite(st.savedAt) ? st.savedAt : Date.now(),
    playTimeSeconds:
      typeof st.playTimeSeconds === 'number' && Number.isFinite(st.playTimeSeconds)
        ? Math.max(0, st.playTimeSeconds)
        : 0,
    roomId: st.roomId,
    playerX: Math.max(20, Math.min(rm.width - 20, st.playerX)),
    playerY: Math.max(20, Math.min(rm.height - 20, st.playerY)),
    playerDir: validDir,
    maxHp,
    hp: clampInt(st.hp, maxHp, 1, maxHp),
    maxTea: clampInt(st.maxTea, 4, 1, 10),
    teaCount: clampInt(st.teaCount, 2, 0, 10),
    empathy: clampInt(st.empathy, 0),
    reliance: clampInt(st.reliance, 0),
    resolve: clampInt(st.resolve, 0),
    invokeCount: clampInt(st.invokeCount, 0),
    soothedSpirits: Array.isArray(st.soothedSpirits)
      ? st.soothedSpirits.filter((x): x is string => typeof x === 'string')
      : [],
    shatteredSpirits: Array.isArray(st.shatteredSpirits)
      ? st.shatteredSpirits.filter((x): x is string => typeof x === 'string')
      : [],
    bellsRung: Array.isArray(st.bellsRung)
      ? st.bellsRung.filter((x): x is number => Number.isInteger(x) && x >= 1 && x <= 5)
      : [],
    shardsFound: Array.isArray(st.shardsFound) ? st.shardsFound.filter((x): x is string => typeof x === 'string') : [],
    loreUnlocked: Array.isArray(st.loreUnlocked)
      ? st.loreUnlocked.filter((x): x is string => typeof x === 'string')
      : ['lore_dusk_vales'],
    visitedRooms: Array.isArray(st.visitedRooms)
      ? Array.from(new Set(st.visitedRooms.filter((x): x is string => typeof x === 'string' && x in ROOMS).concat(st.roomId)))
      : [st.roomId],
    flags: cleanFlags,
    chimeSequence: Array.isArray(st.chimeSequence)
      ? st.chimeSequence.filter((x): x is number => Number.isInteger(x) && x >= 1 && x <= 3)
      : [],
    epilogueMode: !!st.epilogueMode,
    activeEnding:
      typeof st.activeEnding === 'string' && validEndings.has(st.activeEnding as EndingId)
        ? (st.activeEnding as EndingId)
        : undefined,
  };
}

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
      const validEndings = new Set<EndingId>(['dawn', 'amber', 'iron', 'echo']);
      return {
        endingsSeen: Array.isArray(parsed.endingsSeen)
          ? Array.from(new Set(parsed.endingsSeen.filter((e): e is EndingId => typeof e === 'string' && validEndings.has(e as EndingId))))
          : [],
        totalPlayTimeSeconds:
          typeof parsed.totalPlayTimeSeconds === 'number' && Number.isFinite(parsed.totalPlayTimeSeconds)
            ? Math.max(0, parsed.totalPlayTimeSeconds)
            : 0,
        completedRuns:
          typeof parsed.completedRuns === 'number' && Number.isFinite(parsed.completedRuns)
            ? Math.max(0, Math.floor(parsed.completedRuns))
            : 0,
        secretCryptUnlockedEver: !!parsed.secretCryptUnlockedEver,
        settings: sanitizeSettings(parsed.settings),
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
    meta.totalPlayTimeSeconds += Math.max(0, playTimeDelta);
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
      return sanitizeGameState(JSON.parse(raw), slotId);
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
        slots?: Array<{ slotId?: number; state?: unknown }>;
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
          settings: sanitizeSettings(parsed.meta.settings),
        };
        this.saveMeta(cleanMeta);
        importedMeta = true;
      }

      let importedSlots = 0;
      if (Array.isArray(parsed.slots)) {
        for (const entry of parsed.slots) {
          if (!entry || !Number.isInteger(entry.slotId) || entry.slotId! < 1 || entry.slotId! > 3) continue;
          const sid = entry.slotId!;
          if (!entry.state) {
            this.deleteSlot(sid);
            continue;
          }
          const cleanState = sanitizeGameState(entry.state, sid);
          if (cleanState) {
            this.saveSlot(cleanState);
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
