export type Direction = 'up' | 'down' | 'left' | 'right';

export type WeatherType = 'none' | 'mist' | 'rain' | 'storm' | 'embers' | 'petals' | 'starlight' | 'dawn';

export type MusicThemeId =
  | 'silent'
  | 'title'
  | 'prologue'
  | 'wharf'
  | 'village'
  | 'viaduct'
  | 'orchard'
  | 'cathedral'
  | 'battle'
  | 'finale_1'
  | 'finale_2'
  | 'finale_3'
  | 'dawn';

export type AmbienceType = 'none' | 'rain' | 'storm' | 'ocean' | 'wind' | 'hearth' | 'quiet';

export type VoiceId =
  | 'nio'
  | 'auren'
  | 'maren'
  | 'pip'
  | 'talia'
  | 'corin'
  | 'sable'
  | 'orin'
  | 'spirit'
  | 'narrator';

export type Expression = 'neutral' | 'warm' | 'sad' | 'surprised' | 'determined' | 'radiant' | 'fading';

export type FloorTheme =
  | 'wharf_wood'
  | 'cellar_stone'
  | 'reed_marsh'
  | 'village_cobble'
  | 'teahouse_wood'
  | 'archive_tile'
  | 'hearth_hall'
  | 'viaduct_stone'
  | 'orchard_glass'
  | 'cathedral_water'
  | 'crypt_obsidian'
  | 'quiet_sea';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface LightSource {
  x: number;
  y: number;
  radius: number;
  color: string;
  intensity: number;
  flicker?: number;
  soulOnly?: boolean;
  flagRequired?: string;
}

export interface RoomProp {
  id: string;
  kind:
    | 'lantern_post'
    | 'brazier'
    | 'bell_tower'
    | 'boat'
    | 'crate'
    | 'pillar'
    | 'arch'
    | 'tablet'
    | 'bookshelf'
    | 'table_tea'
    | 'banquet_table'
    | 'well'
    | 'chalk_sun'
    | 'clock_gear'
    | 'chime_bell'
    | 'glass_tree'
    | 'memory_fruit'
    | 'mirror_tall'
    | 'statue'
    | 'campfire'
    | 'bench'
    | 'reed_cluster'
    | 'signpost'
    | 'crypt_seal'
    | 'great_bell'
    | 'phantom_bridge'
    | 'puddle'
    | 'soul_mural'
    | 'shard_pickup';
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
  solid?: boolean;
  soulOnly?: boolean;
  flagRequired?: string;
  flagHidden?: string;
  interactId?: string;
  chimeNote?: number;
  chimeIndex?: number;
  shardId?: string;
  bellIndex?: number;
  color?: string;
  rotation?: number;
}

export interface NpcDef {
  id: string;
  name: string;
  voice: VoiceId;
  x: number;
  y: number;
  appearance: 'maren' | 'pip' | 'talia' | 'corin' | 'sable' | 'spirit_drift' | 'spirit_hearth' | 'spirit_orin' | 'spirit_mirror' | 'spirit_echo' | 'auren_form';
  dialogueId: string;
  flagRequired?: string;
  flagHidden?: string;
  soulOnly?: boolean;
  facing?: Direction;
  bobSpeed?: number;
}

export interface RoomExit {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  targetRoom: string;
  targetX: number;
  targetY: number;
  targetDir?: Direction;
  label?: string;
  flagRequired?: string;
  lockedDialogueId?: string;
  soulOnly?: boolean;
}

export interface RoomDef {
  id: string;
  regionId: string;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  floorTheme: FloorTheme;
  ambientTint: string;
  darkness: number; // 0 to 0.88
  weather: WeatherType;
  music: MusicThemeId;
  ambience: AmbienceType;
  waterY?: number; // If set, y > waterY or whole floor reflects sky/lantern
  fullReflection?: boolean;
  walls: Rect[];
  soulBridges?: Rect[]; // Walkable only when Soul Sight is active OR bridge unlocked
  props: RoomProp[];
  npcs: NpcDef[];
  exits: RoomExit[];
  lights: LightSource[];
  aurenCommentId: string;
  enterDialogueId?: string;
  enterFlag?: string;
  isSanctuary?: boolean;
}

export interface DialogueChoice {
  text: string;
  next?: string; // jump to script id or line label
  setFlags?: string[];
  clearFlags?: string[];
  delta?: {
    empathy?: number;
    reliance?: number;
    resolve?: number;
    hp?: number;
    tea?: number;
  };
  unlockLore?: string[];
  startBattle?: string;
  triggerEnding?: EndingId;
  condition?: (state: GameState) => boolean;
}

export interface DialogueLine {
  speaker: string;
  voice: VoiceId;
  expression?: Expression;
  text: string;
  effect?: 'shake' | 'flash_gold' | 'flash_white' | 'bell_toll' | 'heal' | 'whisper' | 'fade_slow';
  unlockLore?: string[];
  setFlags?: string[];
  delta?: {
    empathy?: number;
    reliance?: number;
    resolve?: number;
    hp?: number;
    tea?: number;
  };
  choices?: DialogueChoice[];
  nextScript?: string;
  startBattle?: string;
  triggerEnding?: EndingId;
  giveShard?: string;
  ringBell?: number;
  teleport?: { room: string; x: number; y: number };
}

export interface DialogueScript {
  id: string;
  lines: DialogueLine[] | ((state: GameState) => DialogueLine[]);
}

export interface LoreNode {
  id: string;
  title: string;
  region: string;
  category: 'history' | 'auren' | 'people' | 'secret';
  x: number; // 0..100 constellation map coordinates
  y: number;
  connections: string[];
  summary: string;
  inscription: string;
}

export type EndingId = 'dawn' | 'amber' | 'iron' | 'echo';

export interface BattleAttuneAction {
  id: string;
  label: string;
  hint: string;
  minPhase?: number;
  requiresLore?: string;
  once?: boolean;
  progressGain: number;
  empathyGain: number;
  responseLines: string[];
  bossReaction?: string;
}

export interface BattleDef {
  id: string;
  name: string;
  subtitle: string;
  music: MusicThemeId;
  maxHp: number;
  sootheTarget: number;
  isFinale?: boolean;
  isSecret?: boolean;
  appearance: 'drift' | 'hearth' | 'orin' | 'mirror' | 'echo' | 'auren';
  introLine: string;
  ambientQuotes: string[];
  invokeQuotes: string[];
  attuneActions: BattleAttuneAction[];
  onSootheFlags: string[];
  onShatterFlags: string[];
  onSootheDialogue: string;
  onShatterDialogue: string;
  unlockLoreOnWin?: string[];
  bellIndex?: number;
}

export interface SettingsState {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  ambienceVolume: number;
  gentleFlame: boolean; // Accessibility assist: +50% max HP, slightly slower projectiles
  screenShake: boolean;
  textSpeed: 'normal' | 'fast' | 'slow';
  showTouchControls: 'auto' | 'always' | 'off';
}

export interface MetaProgress {
  endingsSeen: EndingId[];
  totalPlayTimeSeconds: number;
  completedRuns: number;
  secretCryptUnlockedEver: boolean;
  settings: SettingsState;
}

export interface GameState {
  version: number;
  slotId: number;
  savedAt: number;
  playTimeSeconds: number;
  roomId: string;
  playerX: number;
  playerY: number;
  playerDir: Direction;
  hp: number;
  maxHp: number;
  teaCount: number;
  maxTea: number;
  empathy: number;     // Understanding & soothing spirits, listening
  reliance: number;    // Leaning on Auren's borrowed strength
  resolve: number;     // Standing on your own two feet
  invokeCount: number; // Total times Invoke was used
  soothedSpirits: string[];
  shatteredSpirits: string[];
  bellsRung: number[]; // 1..5
  shardsFound: string[];
  loreUnlocked: string[];
  visitedRooms: string[];
  flags: Record<string, boolean>;
  chimeSequence: number[];
  epilogueMode: boolean;
  activeEnding?: EndingId;
}
