// Handcrafted HD-2D Pixel Art Sprite Compiler & Atlas
// Every character, boss, and prop shares one locked Moonlit Ink & Warm Brass palette,
// crisp 1px dark-ink outlines, 3-step shading, and unmistakable unique silhouettes.

export const PIXEL_PALETTE: Record<string, string> = {
  '.': '', // transparent
  'k': '#090c16', // deep ink outline
  'K': '#131829', // soft dark ink / hair / boots
  // Slate & Stone
  's': '#1e283d', // dark slate
  'S': '#2f3f5c', // mid slate
  'l': '#495f82', // light slate
  'L': '#748db5', // highlight slate
  // Cloak / Indigo / Teal / Burgundy
  'i': '#1e2c48', // deep indigo cloak shadow
  'I': '#30476e', // mid indigo cloak
  'j': '#496796', // indigo highlight
  't': '#1e3c42', // dark teal (Sable)
  'T': '#316066', // mid teal
  'e': '#4d878a', // light teal
  'r': '#45242d', // dark burgundy (Talia)
  'R': '#6b3844', // mid burgundy
  'p': '#8f525e', // rose highlight
  // Leather / Wood / Brown
  'w': '#2b1e1b', // dark timber
  'W': '#4a342c', // mid timber
  'b': '#6e4d3c', // warm cedar / leather
  'B': '#946c54', // light cedar / wood highlight
  // Skin tones
  'f': '#c4967a', // skin shadow
  'F': '#e8c1a4', // skin mid
  'h': '#f7dec8', // skin highlight
  // Hair tones
  'c': '#4f2c1f', // dark chestnut
  'C': '#824b31', // warm chestnut (Pip)
  'g': '#8a95a8', // silver hair shadow (Maren/Corin)
  'G': '#c9d2e0', // silver hair highlight
  // Warm Scarf / Ochre / Brass / Gold
  'o': '#995329', // deep rust ochre
  'O': '#d97e3b', // warm ochre scarf
  'a': '#b57431', // dark brass
  'A': '#e6ae54', // bright brass / gold
  'y': '#fff1bd', // lantern flame core / cream
  'Y': '#fff9e6', // pure warm white
  // Soul / Starlight / Glass / Linen / Emerald
  'u': '#3566a3', // deep soul blue
  'U': '#6bb2f0', // bright soul blue
  'z': '#cdeaff', // starlight white-blue
  'v': '#5b4d82', // deep glass violet
  'V': '#9888c9', // lavender crystal
  'm': '#264447', // dark moss
  'M': '#44706e', // light moss
  'q': '#c94c4c', // ember red
  'n': '#cfc4b2', // aged parchment / linen / sail shadow
  'N': '#e8decb', // bright linen / sail mid
  'd': '#594f43', // tarnished silent bronze mid
  'D': '#3b342c', // tarnished silent bronze dark
  'x': '#49b58e', // emerald rune mid
  'X': '#96f2cc', // emerald rune highlight
};

function compileGrid(rows: string[], overrides?: Record<string, string>): HTMLCanvasElement {
  const h = rows.length;
  const w = rows.reduce((max, r) => Math.max(max, r.length), 0);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const col = overrides?.[ch] ?? PIXEL_PALETTE[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

function flipHorizontal(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const ctx = c.getContext('2d')!;
  ctx.translate(src.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(src, 0, 0);
  return c;
}

// ==================== NIO (PLAYER) · 18x23 UNIQUE COURIER DESIGN ====================
// Tousled dark hair, expressive eyes, warm ochre scarf with trailing tail,
// layered deep-indigo courier cloak, belted leather satchel, swinging brass lantern!
const NIO_DOWN_IDLE = [
  '.....kkkkkk.......',
  '....kKKKKKKk......',
  '...kKKlKKlKKk.....',
  '...kKKKKKKKKk.....',
  '...kKFhFFhFKk.....',
  '...kKFkFFkFKk.....',
  '...kKfFFFFfKk.....',
  '....kkoOOokk......',
  '...koOOOOOOok.....',
  '..kOoOkkkkOoOk....',
  '..kOkiIjjIiOk.....',
  '..kikiIjjIikik....',
  '.kFikiIbbIikik....',
  '.kkikiIjjIikaAk...',
  '...kiIIiiIIkaYyk..',
  '...kiIIiiIIkaAyk..',
  '...kiIiiiiIkaAk...',
  '...kiiiiiiiikkk...',
  '...kiIiiiiIik.....',
  '....kiiiiiiik.....',
  '....kksskkssk.....',
  '....kKkk..kKk.....',
  '....kkk....kkk....',
];

const NIO_DOWN_STEP1 = [
  '.....kkkkkk.......',
  '....kKKKKKKk......',
  '...kKKlKKlKKk.....',
  '...kKKKKKKKKk.....',
  '...kKFhFFhFKk.....',
  '...kKFkFFkFKk.....',
  '...kKfFFFFfKk.....',
  '....kkoOOokk......',
  '...koOOOOOOok.....',
  '..kOoOkkkkOoOk....',
  '..kOkiIjjIiOk.....',
  '..kikiIjjIikik....',
  '.kFikiIbbIikik....',
  '.kkikiIjjIikaAk...',
  '...kiIIiiIIkaYyk..',
  '...kiIIiiIIkaAyk..',
  '...kiIiiiiIkaAk...',
  '...kiiiiiiiikkk...',
  '...kiIiiiiIik.....',
  '....kiiiiiiik.....',
  '...kkssk..kssk....',
  '...kKKk....kkk....',
  '...kkk............',
];

const NIO_DOWN_STEP2 = [
  '.....kkkkkk.......',
  '....kKKKKKKk......',
  '...kKKlKKlKKk.....',
  '...kKKKKKKKKk.....',
  '...kKFhFFhFKk.....',
  '...kKFkFFkFKk.....',
  '...kKfFFFFfKk.....',
  '....kkoOOokk......',
  '...koOOOOOOok.....',
  '..kOoOkkkkOoOk....',
  '..kOkiIjjIiOk.....',
  '..kikiIjjIikik....',
  '.kFikiIbbIikik....',
  '.kkikiIjjIikaAk...',
  '...kiIIiiIIkaYyk..',
  '...kiIIiiIIkaAyk..',
  '...kiIiiiiIkaAk...',
  '...kiiiiiiiikkk...',
  '...kiIiiiiIik.....',
  '....kiiiiiiik.....',
  '....kssk..kkssk...',
  '....kkk....kKKk...',
  '............kkk...',
];

const NIO_UP_IDLE = [
  '.....kkkkkk.......',
  '....kKKKKKKk......',
  '...kKKKKKKKKk.....',
  '...kKKlKKlKKk.....',
  '...kKKKKKKKKk.....',
  '...kKKKKKKKKk.....',
  '....kKKKKKKk......',
  '....kkoOOokk......',
  '...koOOOOOOok.....',
  '..kOkkOOOOkkOk....',
  '..kOkiiIIiikOk....',
  '..kOkiiIIiikkk....',
  '..kOkiiIIiikaAk...',
  '...kkiiIIiikaYyk..',
  '...kiiIIIIikaAyk..',
  '...kiiIIIIikaAk...',
  '...kiiiiiiiikkk...',
  '...kiiiiiiiik.....',
  '...kiIiiiiIik.....',
  '....kiiiiiiik.....',
  '....kksskkssk.....',
  '....kKkk..kKk.....',
  '....kkk....kkk....',
];

const NIO_UP_STEP1 = [
  '.....kkkkkk.......',
  '....kKKKKKKk......',
  '...kKKKKKKKKk.....',
  '...kKKlKKlKKk.....',
  '...kKKKKKKKKk.....',
  '...kKKKKKKKKk.....',
  '....kKKKKKKk......',
  '....kkoOOokk......',
  '...koOOOOOOok.....',
  '..kOkkOOOOkkOk....',
  '..kOkiiIIiikOk....',
  '..kOkiiIIiikkk....',
  '..kOkiiIIiikaAk...',
  '...kkiiIIiikaYyk..',
  '...kiiIIIIikaAyk..',
  '...kiiIIIIikaAk...',
  '...kiiiiiiiikkk...',
  '...kiiiiiiiik.....',
  '...kiIiiiiIik.....',
  '....kiiiiiiik.....',
  '...kkssk..kssk....',
  '...kKKk....kkk....',
  '...kkk............',
];

// Dedicated NIO_UP_STEP2: keeps brass lantern firmly in Nio's right hand while alternating legs cleanly!
const NIO_UP_STEP2 = [
  '.....kkkkkk.......',
  '....kKKKKKKk......',
  '...kKKKKKKKKk.....',
  '...kKKlKKlKKk.....',
  '...kKKKKKKKKk.....',
  '...kKKKKKKKKk.....',
  '....kKKKKKKk......',
  '....kkoOOokk......',
  '...koOOOOOOok.....',
  '..kOkkOOOOkkOk....',
  '..kOkiiIIiikOk....',
  '..kOkiiIIiikkk....',
  '..kOkiiIIiikaAk...',
  '...kkiiIIiikaYyk..',
  '...kiiIIIIikaAyk..',
  '...kiiIIIIikaAk...',
  '...kiiiiiiiikkk...',
  '...kiiiiiiiik.....',
  '...kiIiiiiIik.....',
  '....kiiiiiiik.....',
  '....kssk..kkssk...',
  '....kkk....kKKk...',
  '............kkk...',
];

const NIO_RIGHT_IDLE = [
  '.....kkkkkk.......',
  '....kKKKKKKk......',
  '...kKKlKKKKKk.....',
  '...kKKKKKKKKk.....',
  '...kKKKKhFFKk.....',
  '...kKKKKFkFFk.....',
  '...kKKKfFFFFk.....',
  '....kkoOOokk......',
  '..kkoOOOOOOok.....',
  '.kOOoOkkkOOok.....',
  '.kOok.kiIjjIk.....',
  '..kk..kiIjjIik....',
  '......kiIbbIik....',
  '......kiIjjIikaAk.',
  '.....kiIIiiIIkaYyk',
  '.....kiIIiiIIkaAyk',
  '.....kiIiiiiIkaAk.',
  '.....kiiiiiiiikkk.',
  '.....kiIiiiiIik...',
  '......kiiiiiiik...',
  '......kksskkssk...',
  '......kKkk..kKk...',
  '......kkk....kkk..',
];

const NIO_RIGHT_STEP1 = [
  '.....kkkkkk.......',
  '....kKKKKKKk......',
  '...kKKlKKKKKk.....',
  '...kKKKKKKKKk.....',
  '...kKKKKhFFKk.....',
  '...kKKKKFkFFk.....',
  '...kKKKfFFFFk.....',
  '....kkoOOokk......',
  '.kkoOOOOOOOok.....',
  'kOOooOkkkOOok.....',
  '.kkk..kiIjjIk.....',
  '......kiIjjIik....',
  '......kiIbbIik....',
  '......kiIjjIikaAk.',
  '.....kiIIiiIIkaYyk',
  '.....kiIIiiIIkaAyk',
  '.....kiIiiiiIkaAk.',
  '.....kiiiiiiiikkk.',
  '.....kiIiiiiIik...',
  '......kiiiiiiik...',
  '.....kkssk..kssk..',
  '....kKKk.....kKk..',
  '....kkk......kkk..',
];

// Dedicated NIO_RIGHT_STEP2: opposite leg stride forward + lifted scarf tail + slight lantern bob
const NIO_RIGHT_STEP2 = [
  '.....kkkkkk.......',
  '....kKKKKKKk......',
  '...kKKlKKKKKk.....',
  '...kKKKKKKKKk.....',
  '...kKKKKhFFKk.....',
  '...kKKKKFkFFk.....',
  '...kKKKfFFFFk.....',
  '....kkoOOokk......',
  '..kkoOOOOOOok.....',
  '.kOOooOkkOOok.....',
  '..kkk.kiIjjIk.....',
  '......kiIjjIik....',
  '......kiIbbIikaAk.',
  '......kiIjjIikaYyk',
  '.....kiIIiiIIkaAyk',
  '.....kiIIiiIIkaAk.',
  '.....kiIiiiiIikkk.',
  '.....kiiiiiiiik...',
  '.....kiIiiiiIik...',
  '......kiiiiiiik...',
  '......ksskksskk...',
  '.......kKk.kKKk...',
  '.......kkk..kkk...',
];

// ==================== UNIQUE NPC CHARACTER DESIGNS ====================

// OLD MAREN (Wharf Boatwright): Silver-haired elder with tied kerchief,
// broad wool fisherman's sweater, heavy leather carpenter apron, wooden mallet!
const NPC_MAREN = [
  '....kkkkkkkk......',
  '...kGGgGGgGGk.....',
  '..kGssGGGGssGk....',
  '..kGgGGGGGGgGk....',
  '..kGFhFFFFhFGk....',
  '..kGFkFFFFkFGk....',
  '..kGfFFffFFfGk....',
  '...kksSSSSskk.....',
  '..ksSSlSSlSSsk....',
  '.ksSSkbbbbkSSsk...',
  '.kSSskBbbBkSSSk...',
  '.kFsskBbbBkssFk...',
  '.kFsskBwwBkskBwk..',
  '..kkskBbbBkskBBk..',
  '...kskBbbBkskwwk..',
  '...kskbbbbkskkk...',
  '...kssbbbbssk.....',
  '...kssssssssk.....',
  '....ksskkssk......',
  '....kwwkkwwk......',
  '....kkk..kkk......',
];

// PIP (Village Child): Small, tousled chestnut hair, oversized vest,
// bright golden scarf, chalk-dusted hands holding bright yellow chalk!
const NPC_PIP = [
  '..................',
  '..................',
  '.....kkkkkk.......',
  '....kCCcCCCk......',
  '...kCCcCCcCCk.....',
  '...kCFhFFhFCk.....',
  '...kCFkFFkFCk.....',
  '...kCfFFFFfCk.....',
  '....kkAAAAkk......',
  '...kAAyAAyAAk.....',
  '...kAkWWWWkAk.....',
  '..kFkkWbbWkkFk....',
  '..kYkkWbbWkkFk....',
  '...kkkWWWWkkk.....',
  '....kWWkkWWk......',
  '....ksskkssk......',
  '....kKKkkKKk......',
  '....kkk..kkk......',
];

// TALIA (Teahouse Keeper): Low bun with brass hairpin, burgundy-plum shawl,
// cream apron, holding a warm porcelain teacup!
const NPC_TALIA = [
  '.....kkkkkk.......',
  '....kKKAAKKk......',
  '...kKKKKKKKkk.....',
  '...kKrhFFhrKk.....',
  '...kKrkFFkrKk.....',
  '...kKfFFFFfKk.....',
  '....kkrRRrkk......',
  '...krRRppRRrk.....',
  '..krRRkYYkRRrk....',
  '..kRRkYYYYkRRk....',
  '.kFRRkYyyYkRRFk...',
  '.kYykRYyyYRkkFk...',
  '..kkkrRyyRrrkk....',
  '...krrRyyRrrk.....',
  '...krrRyyRrrk.....',
  '...krrrRRrrrk.....',
  '...krrrrrrrrk.....',
  '....krrkkrrk......',
  '....kKKkkKKk......',
  '....kkk..kkk......',
];

// ARCHIVIST CORIN: Tall scholarly Keeper archivist, gleaming round brass spectacles,
// silver beard, high-collared slate robes, cradling an ancient bound ledger!
const NPC_CORIN = [
  '....kkkkkkkk......',
  '...kGGgGGgGGk.....',
  '...kGggggggGk.....',
  '...kGFhFFhFGk.....',
  '...kGAzAAzAGk.....',
  '...kGfGGGGfGk.....',
  '....kkGGGGkk......',
  '...ksSllllSsk.....',
  '..ksSSiIIiSSsk....',
  '..kSSsiIIisSSk....',
  '.kFSSsbAAbsSSFk...',
  '.kFsssbWWbsSsFk...',
  '..kkssbAAbsSkk....',
  '...kssbbbbssk.....',
  '...kssIIIIssk.....',
  '...kssiiiiisk.....',
  '...kssiiiiisk.....',
  '...kssssssssk.....',
  '....ksskkssk......',
  '....kKKkkKKk......',
  '....kkk..kkk......',
];

// SABLE (Wandering Cartographer): Tilted wide-brimmed rain hat, teal weatherproof poncho,
// bright ochre scarf, rolled parchment map tube strapped to shoulder!
const NPC_SABLE = [
  '.....kkkkkk.......',
  '...kkTTTTTTkk.....',
  '.kkTTteeeetTTkk...',
  '..kkkKKKKKKkkk....',
  '...kKKhFFhKKk.....',
  '...kKKkFFkKKk.....',
  '...kKKfFFfKKk.....',
  '....kkoOOokk......',
  '...ktTTOOTTtkbYk..',
  '..ktTTeeeeTTkbYk..',
  '.ktTTTeeeeTTTkk...',
  '.ktTTtTTTTtTTk....',
  '..kTTttTTttTTk....',
  '...kttttttttk.....',
  '...kttTTTTttk.....',
  '...kttttttttk.....',
  '....ksskkssk......',
  '....kwwkkwwk......',
  '....kkk..kkk......',
];

// AUREN (Manifest Radiant Form at the Quiet Sea):
// Tall ceremonial Toll-Keeper with fractured golden halo, pale starlight hair,
// flowing gold-and-starlight mantle, serene luminous eyes, blade of starlight!
const NPC_AUREN_MANIFEST = [
  '.....kkAAkk.......',
  '...kkAyyyyAkk.....',
  '..kAykkzzkkAyk....',
  '..kAkzzzzzzkAk....',
  '...kkzUzzUzk......',
  '...kzkYkkYkzkk....',
  '....kzzzzzzk......',
  '...kkAAyyAAkk.....',
  '..kAAyyyyyyAAk....',
  '.kAAyUUzzUUyAAk...',
  '.kAyUUzzzzUUyAk..k',
  'kAAyUUzzzzUUyAAkkz',
  'kAyUUUzzzzUUUyAkzU',
  '.kAyUUzzzzUUyAkzU.',
  '.kAAyUUzzUUyAAkz..',
  '..kAAyUUUUyAAkk...',
  '..kAAyyUUyyAAk....',
  '..kAAyUUUUyAAk....',
  '..kAyyUUUUyyAk....',
  '...kAyyyyyyAk.....',
  '...kAAyyyyAAk.....',
  '....kkAAAAkk......',
  '.....kkkkkk.......',
];

// ==================== AUREN COMPANION WISP (12x16, 2 frames) ====================
const AUREN_WISP_1 = [
  '.....kk.....',
  '....kzzk....',
  '...kzUUzk...',
  '...kUzzUk...',
  '..kUzzzzUk..',
  '..kUzYYzUk..',
  '.kUUzYYzUUk.',
  '.kUUzyyzUUk.',
  '.kUUzAAzUUk.',
  '..kUUzzUUk..',
  '..kUuUUuUk..',
  '...kuUUuk...',
  '....kuuk....',
  '.....kk.....',
  '....kzk.....',
  '.....k......',
];

const AUREN_WISP_2 = [
  '......kk....',
  '.....kzzk...',
  '....kzUUzk..',
  '...kUzzUk...',
  '..kUzzzzUk..',
  '..kUzYYzUk..',
  '.kUUzYYzUUk.',
  '.kUUzyyzUUk.',
  '.kUUzAAzUUk.',
  '..kUUzzUUk..',
  '..kUuUUuUk..',
  '...kuUUuk...',
  '....kuuk....',
  '.....kk.....',
  '.....kzk....',
  '......k.....',
];

// ==================== UNIQUE OVERWORLD SPIRIT / BOSS SPRITES (24x18) ====================
const SPIRIT_DRIFT = [
  '.......kkkkkkkk.........',
  '.....kkSllllllSkk.......',
  '....kSllLLLLLLllSk......',
  '...kSllSSssssSSllSk.....',
  '...kSlSskkYYkkssSlk.....',
  '...kSlSsAkYYkAsSlk......',
  '...kSlSskkYYkkssSlk.....',
  '...kSllSSssssSSllSk.....',
  '..kkSlllSSSSSSlllSkk....',
  '.kMmkSllllllllllSkmMk...',
  '.kmMkSSSSSSSSSSSSkMmk...',
  '..kkksSSkSSSSkSSskkk....',
  '..kSksSSkSSSSkSSskSk....',
  '.kSk.ksskkSSkksssk.kSk..',
  '.kSk..kssskkssssk..kSk..',
  '..k...kMmskksmMk....k...',
  '......kmmk..kmmk........',
  '.......kk....kk.........',
];

const SPIRIT_HEARTH = [
  '.....kYkkYkkYk..........',
  '.....kAykAykAyk.........',
  '....kkYkkYkkYkk.........',
  '...kYYyYYYYyYYk.........',
  '..kYYyYyyyyYyYYk........',
  '..kYyYkYkkYkYyYk........',
  '..kYyYkYkkYkYyYk........',
  '..kYYyYyyyyYyYYk........',
  '..kYYyqAAAAqyYYk........',
  '.kYYyqAOqqOAqyYYk.......',
  '.kYyYqAqqqqAqYyYk.......',
  '.kYyyqAOqqOAqyyYk.......',
  '..kYyqqAAAAqqyYk........',
  '..kYyyqqqqqqyyYk........',
  '...kYyyyOOyyyYk.........',
  '...kYyyOyyOyyYk.........',
  '....kYyk..kYyk..........',
  '.....kk....kk...........',
];

const SPIRIT_ORIN = [
  '......kkkkkkkk..........',
  '....kkAAyyyyAAkk........',
  '...kAySSSSSSSSyAk.......',
  '..kAySSsllllsSSyAk......',
  '..kAySSsAkllsSSyAk......',
  '..kAySSsAklAsSSyAk......',
  '..kAySSssAAssSSyAk......',
  '..kAySSssssssSSyAk......',
  '...kAySSSSSSSSyAk.......',
  '....kkAAyyyyAAkk........',
  '.....kssiiiiiskk........',
  '....kssiiIIiiisk........',
  '...kssiiIIIIiiisk.......',
  '...kssiiIkkIiiisk.......',
  '....kssiiAAiiisk........',
  '.....kssikAiskk.........',
  '......ksskAssk..........',
  '.......kkAAkk...........',
];

const SPIRIT_MIRROR = [
  '......kkkkkkkk..........',
  '....kkLLzzzzLLkk........',
  '...kLzzVVzzAAzzLk.......',
  '..kLzzVVVzzAAAzzLk......',
  '..kLzVVvVzzAAyAzLk......',
  '..kLzVVvVzzAAyAzLk......',
  '..kLzVVVVzzAAAAzLk......',
  '..kLzzVVVzzAAAzzLk......',
  '..kLzzVVVzzAAAzzLk......',
  '..kLzzzVVzzAAzzzLk......',
  '..kLzzzzVzzAzzzzLk......',
  '..kLzzzzzzzzzzzzLk......',
  '...kLLzzzzzzzzLLk.......',
  '....kkLLLLLLLLkk........',
  '......kkLLLLkk..........',
  '.......kLzzLk...........',
  '........kkkk............',
];

const SPIRIT_ECHO = [
  '.......kkkkkk...........',
  '.....kkzzzzzzkk.........',
  '....kzzUUUUUUzzk........',
  '...kzUUzzzzzzUUzk.......',
  '...kzUzYkzzkYzUzk.......',
  '...kzUUzzzzzzUUzk.......',
  '....kzzUUUUUUzzk........',
  '...kkzUUUUUUUUzkk.......',
  '..kzzUUzYYYYzUUzzk......',
  '..kzUUzzYYYYzzUUzk......',
  '..kzUUzUUzzUUzUUzk......',
  '...kzUUzUzzUzUUzk.......',
  '...kzUUzzUUzzUUzk.......',
  '....kzUUzzzzUUzk........',
  '.....kzzUUUUzzk.........',
  '......kkzzzzkk..........',
  '........kkkk............',
];

// ==================== HANDCRAFTED PIXEL PROPS ====================
const PROP_CRATE = [
  'kkkkkkkkkkkkkkkk',
  'kBBBBBBBBBBBBBBk',
  'kBbbbbbbbbbbbbBk',
  'kBbbwwwwwwwwbbBk',
  'kkkkkkkkkkkkkkkk',
  'kWbbwwwwwwwwbbWk',
  'kWbwBBBBBBBBwbWk',
  'kWbwBBbwwbBBwbWk',
  'kWbwBbbwwbbBwbWk',
  'kWbwBbwBBwbBwbWk',
  'kWbwBwbBBbwBwbWk',
  'kWbwbbBwwBbbwbWk',
  'kWbwBBBBBBBBwbWk',
  'kWbbwwwwwwwwbbWk',
  'kWWWWWWWWWWWWWWk',
  'kkkkkkkkkkkkkkkk',
];

const PROP_TABLET = [
  '....kkkkkkkk....',
  '..kkLLLLLLLLkk..',
  '.kLLSSSSSSSSLLk.',
  '.kLSssssssssSLk.',
  '.kLSsSllllSsSLk.',
  '.kLSsSAAAAAsSLk.',
  '.kLSsSssssSsSLk.',
  '.kLSsSAAAsSsSLk.',
  '.kLSsSssssSsSLk.',
  '.kLSsSAAAAAsSLk.',
  '.kLSsSssssSsSLk.',
  '.kLSsSlllsSsSLk.',
  '.kLSssssssssSLk.',
  '.kMSSSSSSSSSSMk.',
  'kMMmSSSSSSSSmMMk',
  'kmmMssssssssMmmk',
  'kkkkkkkkkkkkkkkk',
];

const PROP_PILLAR = [
  'kkkkkkkkkkkkkkkk',
  'kLLLLLLLLLLLLLLk',
  'kLSSSSSSSSSSSSSk',
  'kssssssssssssssk',
  '.kkLSSLSSLSSLkk.',
  '..kLSSLSSLSSLk..',
  '..kLSSLSSLSSLk..',
  '..kLSSLSSLSSLk..',
  '..kLSSlSSlSSLk..',
  '..kLSSLSSLSSLk..',
  '..kLSSLSSLSSLk..',
  '..kLSSLSSLSSLk..',
  '..kLSSLSSLSSLk..',
  '..kLSSLSSLSSLk..',
  '..kLSSLSSLSSLk..',
  '..kMSSLSSLSSMk..',
  '.kkMSSSSSSSSMkk.',
  'kLLLLLLLLLLLLLLk',
  'kSSSSSSSSSSSSSSk',
  'kkkkkkkkkkkkkkkk',
];

// Fixed uniform 18-char width · crisp unbroken dark-ink outline around the entire lantern!
const PROP_LANTERN_POST = [
  '......kkkkkkk.....',
  '....kkSSSSSSSk....',
  '...kSSk....kSSk...',
  '...kSk....kkAAkk..',
  '...kSk...kAAAAAAk.',
  '...kSk...kAaYYaAk.',
  '...kSk...kAYYYYAk.',
  '...kSk...kAaYYaAk.',
  '...kSk...kAAAAAAk.',
  '...kSk....kkAAkk..',
  '...kSk......kk....',
  '...kSk............',
  '...kSk............',
  '...kSk............',
  '...kSk............',
  '...kSk............',
  '...kSk............',
  '...kSk............',
  '...kSk............',
  '...kSk............',
  '..kSSSk...........',
  '.kLSSSLk..........',
  '.ksssssk..........',
  '.kkkkkkk..........',
];

const PROP_CAMPFIRE_1 = [
  '.......kk.......',
  '......kAAk......',
  '.....kAyyAk.....',
  '....kAOyyOAk....',
  '...kOAOYYOAOok..',
  '...kOqOYYOqOk...',
  '...kOqqYYqqOk...',
  '..kSkoqqqqokSk..',
  '.kLSsBwwwwBsSLk.',
  'kLSSsWBBBBWsSSLk',
  'kSSsskwwwwkssSSk',
  '.kkSSSSSSSSSSkk.',
  '...kkkkkkkkkk...',
];

const PROP_CAMPFIRE_2 = [
  '........kk......',
  '.......kAAk.....',
  '.....kkAyyAk....',
  '....kAOyYyOAk...',
  '...kOAOYYOAOk...',
  '...kOqOYYOqOk...',
  '...kOqqYYqqOk...',
  '..kSkoqqqqokSk..',
  '.kLSsBwwwwBsSLk.',
  'kLSSsWBBBBWsSSLk',
  'kSSsskwwwwkssSSk',
  '.kkSSSSSSSSSSkk.',
  '...kkkkkkkkkk...',
];

const PROP_SHARD = [
  '....kk....',
  '...kzzk...',
  '..kzYYzk..',
  '.kzYUUYzk.',
  'kzYUUUUYzk',
  'kzUuuuuUzk',
  '.kzUuuUzk.',
  '..kzuuzk..',
  '...kuuk...',
  '....kk....',
];

const PROP_BOAT = [
  '..........kkkkkkkkkkkkkkkkkk........',
  '......kkkkBBBBBBBBBBBBBBBBBBkkkk....',
  '....kkBBBbbbbbbbbbbbbbbbbbbbbBBBkk..',
  '..kkBBbbwwwwwwwwwwwwwwwwwwwwwwbbBBkk',
  '.kBBbwwwbWWbwwwbWWbwwwbWWbwwwbwwwbBk',
  'kBBbwwwwbWWbwwwbBBbwwwbWWbwwwwwwwwBk',
  'kBbwwwwwbWWbwwwbBBbwwwbWWbwwwwwwwwbk',
  'kBBbwwwwbWWbwwwbBBbwwwbWWbwwwwwwwwBk',
  '.kBBbwwwbWWbwwwbWWbwwwbWWbwwwbwwwbBk',
  '..kkBBbbwwwwwwwwwwwwwwwwwwwwwwbbBBkk',
  '....kkWWWbbbbbbbbbbbbbbbbbbbbWWWkk..',
  '......kkkkWWWWWWWWWWWWWWWWWWkkkk....',
  '..........kkkkkkkkkkkkkkkkkk........',
];

// Completed cedar boat with stepped mast, rigged parchment sail & bow brass lantern (Epilogue!) · 36x28
const PROP_BOAT_FINISHED = [
  '................kk..................',
  '...............kBBk.................',
  '..............kBkkNk................',
  '..............kBkkNNk...............',
  '.............kBbkNNNNk..............',
  '............kBBbkNNNNNk.............',
  '...........kNBBbkNNNNNNk............',
  '..........kNNBBbkNNNNNNNk...........',
  '.........kNNNBBbkNNNNNNNNk..........',
  '........kNNNNBBbkNNNNNNNNNk.........',
  '.......kNNNNNBBbkNNnnnnNNNNk........',
  '......kNNNNnnBBbkNNnnnnnnnnk........',
  '.....kNNNnnnnBBbknnnnnnnnnnk........',
  '.....kkkkkkkkBBbkkkkkkkkkkkk........',
  '.............kBbk...................',
  '..........kkkkBBbkkkkkkkkkkk...kk...',
  '......kkkkBBBBBBbBBBBBBBBBBBkkAyyAk.',
  '....kkBBBbbbbbbbbbbbbbbbbbbbbBAAAAk.',
  '..kkBBbbwwwwwwwwwwwwwwwwwwwwwwbbBBkk',
  '.kBBbwwwbWWbwwwbWWbwwwbWWbwwwbwwwbBk',
  'kBBbwwwwbWWbwwwbBBbwwwbWWbwwwwwwwwBk',
  'kBbwwwwwbWWbwwwbBBbwwwbWWbwwwwwwwwbk',
  'kBBbwwwwbWWbwwwbBBbwwwbWWbwwwwwwwwBk',
  '.kBBbwwwbWWbwwwbWWbwwwbWWbwwwbwwwbBk',
  '..kkBBbbwwwwwwwwwwwwwwwwwwwwwwbbBBkk',
  '....kkWWWbbbbbbbbbbbbbbbbbbbbWWWkk..',
  '......kkkkWWWWWWWWWWWWWWWWWWkkkk....',
  '..........kkkkkkkkkkkkkkkkkk........',
];

// BELL TOWER (Rung & Silent) · 28x32 handcrafted stone-and-timber belfry + bronze bell
const PROP_BELL_TOWER_RUNG = [
  '....kkkkkkkkkkkkkkkkkkkk....',
  '..kkBBBBBBBBBBBBBBBBBBBBkk..',
  '.kBBbbbbbbbbbbbbbbbbbbbbBBk.',
  'kWbbbbWWWWWWWWWWWWWWWWbbbbWk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '..kLSsk......kk......kSLk...',
  '..kLSsk.....kAAk.....kSLk...',
  '..kLSsk....kAyyAk....kSLk...',
  '..kLSsk...kAyAAAak...kSLk...',
  '..kLSsk..kAyAAAAaak..kSLk...',
  '..kLSsk..kAyAAAAaak..kSLk...',
  '..kLSsk..kAyAAAAaak..kSLk...',
  '..kLSsk.kAyAAAAAAaak.kSLk...',
  '..kLSsk.kAyAAAAAAaak.kSLk...',
  '..kLSskkAyAAyyyyAAaakkSLk...',
  '..kLSskkAAAAAAAAAAAAkkSLk...',
  '..kLSsk.kkkkkYYkkkkk.kSLk...',
  '..kLSsk.....kYYk.....kSLk...',
  '..kLSsk......kk......kSLk...',
  '..kLSsk..............kSLk...',
  '..kLSsk..............kSLk...',
  '..kLSsk..............kSLk...',
  '..kLSsk..............kSLk...',
  '..kLSsk..............kSLk...',
  '..kMSsk..............kSMk...',
  '.kkMSsk..............kSMkk..',
  'kLLSSSk..............kSSSLk.',
  'kSSSSSk..............kSSSSk.',
  'ksssssk..............kssssk.',
  'kLLLLLLkkkkkkkkkkkkkkLLLLLk.',
  'kSSSSSSSSSSSSSSSSSSSSSSSSSk.',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkk.',
];

const PROP_BELL_TOWER_SILENT = [
  '....kkkkkkkkkkkkkkkkkkkk....',
  '..kkBBBBBBBBBBBBBBBBBBBBkk..',
  '.kBBbbbbbbbbbbbbbbbbbbbbBBk.',
  'kWbbbbWWWWWWWWWWWWWWWWbbbbWk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '..kLSsk......kk......kSLk...',
  '..kLSsk.....kddk.....kSLk...',
  '..kLSsk....kdlldk....kSLk...',
  '..kLSsk...kdlddDDk...kSLk...',
  '..kLSsk..kdlddddDDk..kSLk...',
  '..kLSsk..kdlddddDDk..kSLk...',
  '..kLSsk..kdlddddDDk..kSLk...',
  '..kLSsk.kdlddddddDDk.kSLk...',
  '..kLSsk.kdlddddddDDk.kSLk...',
  '..kLSskkdlddmmmmddDDkkSLk...',
  '..kLSskkddddddddddddkkSLk...',
  '..kLSsk.kkkkkDDkkkkk.kSLk...',
  '..kLSsk.....kDDk.....kSLk...',
  '..kLSsk......kk......kSLk...',
  '..kLSsk..............kSLk...',
  '..kLSsk..............kSLk...',
  '..kLSsk..............kSLk...',
  '..kLSsk..............kSLk...',
  '..kLSsk..............kSLk...',
  '..kMSsk..............kSMk...',
  '.kkMSsk..............kSMkk..',
  'kLLSSSk..............kSSSLk.',
  'kSSSSSk..............kSSSSk.',
  'ksssssk..............kssssk.',
  'kLLLLLLkkkkkkkkkkkkkkLLLLLk.',
  'kSSSSSSSSSSSSSSSSSSSSSSSSSk.',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkk.',
];

// GREAT DUSK-BELL · 36x42 monumental multi-tier coastal belfry with twin-flame crest
const PROP_GREAT_BELL_RUNG = [
  '................kkkk................',
  '..............kkAAAAkk..............',
  '............kkAAyyyyAAkk............',
  '..........kkAAyLLLLLLyAAkk..........',
  '........kkLLLLSSSSSSSSLLLLkk........',
  '......kkLLSSSSSSSSSSSSSSSSLLkk......',
  '....kkLLSSssssAAAAAAAAssssSSLLkk....',
  '..kkLLLLLLssssssssssssssssLLLLLLkk..',
  '.kBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBk.',
  'kWbbbbWWWWWWWWWWWWWWWWWWWWWWWWbbbbWk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '..kLSSSk.........kk.........kSSSLk..',
  '..kLSSSk........kAAk........kSSSLk..',
  '..kLSSSk.......kAyyAk.......kSSSLk..',
  '..kLSSSk.....kkAyAAyAkk.....kSSSLk..',
  '..kLSSSk....kAyAAAAAAaak....kSSSLk..',
  '..kLSSSk...kAyAAAUUAAAaak...kSSSLk..',
  '..kLSSSk...kAyAAUzzUAAaak...kSSSLk..',
  '..kLSSSk..kAyAAAUYYUAAAaak..kSSSLk..',
  '..kLSSSk..kAyAAAUzzUAAAaak..kSSSLk..',
  '..kLSSSk..kAyAAAAUUAAAAaak..kSSSLk..',
  '..kLSSSk.kAyAAAAAAAAAAAAaak.kSSSLk..',
  '..kLSSSk.kAyAAAyyyyyyAAAaak.kSSSLk..',
  '..kLSSSkkAyAAyyyyyyyyyyAAaakkSSSLk..',
  '..kLSSSkkAAAAAAAAAAAAAAAAAAkkSSSLk..',
  '..kLSSSk.kkkkkkkYYYYkkkkkkk.kSSSLk..',
  '..kLSSSk........kYYk........kSSSLk..',
  '..kLSSSk.........kk.........kSSSLk..',
  '..kLSSSk....................kSSSLk..',
  '..kLSSSk....................kSSSLk..',
  '..kLSSSk....................kSSSLk..',
  '..kLSSSk....................kSSSLk..',
  '..kMSSSk....................kSSSMk..',
  '.kkMSSSk....................kSSSMkk.',
  'kLLLSSSk....................kSSSLLLk',
  'kSSSSSSk....................kSSSSSSk',
  'kssssssk....................kssssssk',
  'kLLLLLLLkkkkkkkkkkkkkkkkkkkkLLLLLLLk',
  'kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk',
  'kssSllllSssSllllSssSllllSssSllllSssk',
  'kssssssssssssssssssssssssssssssssssk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
];

const PROP_GREAT_BELL_SILENT = [
  '................kkkk................',
  '..............kkLLLLkk..............',
  '............kkLLzzzzLLkk............',
  '..........kkLLsSSSSSSsLLkk..........',
  '........kkLLLLSSSSSSSSLLLLkk........',
  '......kkLLSSSSSSSSSSSSSSSSLLkk......',
  '....kkLLSSssssddddddddssssSSLLkk....',
  '..kkLLLLLLssssssssssssssssLLLLLLkk..',
  '.kBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBk.',
  'kWbbbbWWWWWWWWWWWWWWWWWWWWWWWWbbbbWk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '..kLSSSk.........kk.........kSSSLk..',
  '..kLSSSk........kddk........kSSSLk..',
  '..kLSSSk.......kdlldk.......kSSSLk..',
  '..kLSSSk.....kkdlddldkk.....kSSSLk..',
  '..kLSSSk....kdlddddddDDk....kSSSLk..',
  '..kLSSSk...kdldddUUdddDDk...kSSSLk..',
  '..kLSSSk...kdlddUzzUddDDk...kSSSLk..',
  '..kLSSSk..kdldddUzzUdddDDk..kSSSLk..',
  '..kLSSSk..kdlddddUUddddDDk..kSSSLk..',
  '..kLSSSk..kdlddddddddddDDk..kSSSLk..',
  '..kLSSSk.kdlddddddddddddDDk.kSSSLk..',
  '..kLSSSk.kdldddmmmmmmdddDDk.kSSSLk..',
  '..kLSSSkkdlddddddddddddddDDkkSSSLk..',
  '..kLSSSkkddddddddddddddddddkkSSSLk..',
  '..kLSSSk.kkkkkkkDDDDkkkkkkk.kSSSLk..',
  '..kLSSSk........kDDk........kSSSLk..',
  '..kLSSSk.........kk.........kSSSLk..',
  '..kLSSSk....................kSSSLk..',
  '..kLSSSk....................kSSSLk..',
  '..kLSSSk....................kSSSLk..',
  '..kLSSSk....................kSSSLk..',
  '..kMSSSk....................kSSSMk..',
  '.kkMSSSk....................kSSSMkk.',
  'kLLLSSSk....................kSSSLLLk',
  'kSSSSSSk....................kSSSSSSk',
  'kssssssk....................kssssssk',
  'kLLLLLLLkkkkkkkkkkkkkkkkkkkkLLLLLLLk',
  'kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk',
  'kssSllllSssSllllSssSllllSssSllllSssk',
  'kssssssssssssssssssssssssssssssssssk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
];

// CHIME BELLS (Low / Mid / High) · 18x28 carved slate frame + suspended brass chime tube
const PROP_CHIME_LOW = [
  'kkkkkkkkkkkkkkkkkk',
  'kLLLLLLLLLLLLLLLLk',
  'kSSSSSSSSSSSSSSSSk',
  'kskkkkkkAAkkkkkksk',
  'kSk....kAyk....kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAAAak...kSk',
  'kSk....kkkk....kSk',
  'kSk.....kUk....kSk',
  'kSk....kUzzk...kSk',
  'kSk.....kUk....kSk',
  'kSk......k.....kSk',
  'kMk............kMk',
  'kLSk..........kSLk',
  'kSSk..........kSSk',
  'kkkk..........kkkk',
];

const PROP_CHIME_MID = [
  'kkkkkkkkkkkkkkkkkk',
  'kLLLLLLLLLLLLLLLLk',
  'kSSSSSSSSSSSSSSSSk',
  'kskkkkkkAAkkkkkksk',
  'kSk....kAyk....kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAAAak...kSk',
  'kSk....kkkk....kSk',
  'kSk.....kAk....kSk',
  'kSk....kAyyk...kSk',
  'kSk.....kAk....kSk',
  'kSk......k.....kSk',
  'kSk............kSk',
  'kSk............kSk',
  'kSk............kSk',
  'kSk............kSk',
  'kMk............kMk',
  'kLSk..........kSLk',
  'kSSk..........kSSk',
  'kkkk..........kkkk',
];

const PROP_CHIME_HIGH = [
  'kkkkkkkkkkkkkkkkkk',
  'kLLLLLLLLLLLLLLLLk',
  'kSSSSSSSSSSSSSSSSk',
  'kskkkkkkAAkkkkkksk',
  'kSk....kAyk....kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAyAak...kSk',
  'kSk...kAAAak...kSk',
  'kSk....kkkk....kSk',
  'kSk.....kUk....kSk',
  'kSk....kUzzk...kSk',
  'kSk.....kUk....kSk',
  'kSk......k.....kSk',
  'kSk............kSk',
  'kSk............kSk',
  'kSk............kSk',
  'kSk............kSk',
  'kSk............kSk',
  'kSk............kSk',
  'kSk............kSk',
  'kSk............kSk',
  'kMk............kMk',
  'kLSk..........kSLk',
  'kSSk..........kSSk',
  'kkkk..........kkkk',
];

// WISHING WELL · 28x28 stone rim, timber roof/winch, wound hemp rope & bucket
const PROP_WELL = [
  '....kkkkkkkkkkkkkkkkkkkk....',
  '..kkBBBBBBBBBBBBBBBBBBBBkk..',
  '.kBBbbbbbbbbbbbbbbbbbbbbBBk.',
  'kWWbbbbWWWWWWWWWWWWWWbbbbWWk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '...kBbk..............kBbk...',
  '...kBbk..kkkkkkkkkk..kBbk...',
  '...kBbk.kBnnBnnBnnBk.kBbk...',
  '...kBbkkkBnnBnnBnnBkkkBbkkk.',
  '...kBbk..kkkkNNkkkk..kBbkBBk',
  '...kBbk......nk......kBbkkk.',
  '...kBbk.....kBBk.....kBbk...',
  '...kBbk....kBwwBk....kBbk...',
  '....kkkk...kBbbBk...kkkk....',
  '..kkLLLLkkkkbbbbkkkkLLLLkk..',
  '.kLLSSSSLLLLkkkkLLLLSSSSLLk.',
  'kLSSsssskkkksssskkkkssssSSLk',
  'kSSskkkkssKssssssKsskkkkSSSk',
  'kSskssKKKKKssssssKKKKKssksSk',
  'kSSskkkkkkkkkkkkkkkkkkkkSSSk',
  'kLSSLLLLSSLLLLSSLLLLSSLLSSLk',
  'kSSSSSSSSSSSSSSSSSSSSSSSSSSk',
  'kSSsMMsSSSSsMMsSSSSsMMsSSSSk',
  'ksssmmmsssssmmmsssssmmmssssk',
  '.kSSSSSSSSSSSSSSSSSSSSSSSSk.',
  '..kksssssssssssssssssssskk..',
  '....kkkkkkkkkkkkkkkkkkkk....',
  '............................',
];

// BANQUET TABLE · 64x24: twelve cold place settings (6 top + 6 bottom), folded napkins, melted ivory candles!
const PROP_BANQUET_TABLE = [
  '..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
  '.kBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBk.',
  'kBbbNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNbbBk',
  'kBbNNkYYkNknkNNkYYkNknkNNkYYkNknkNNkYYkNknkNNkYYkNknkNNkYYkNNbBk',
  'kBbNNkNNkNknkNNkNNkNknkNNkNNkNknkNNkNNkNknkNNkNNkNknkNNkNNkNNbBk',
  'kBbNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNbBk',
  'kBbNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNbBk',
  'kBbNNNNNNNkkNNNNNNNNNNkkNNNNNNNNNNkkNNNNNNNNNNkkNNNNNNNNNNNNNbBk',
  'kBbNNNNNNkAykNNNNNNNNkAykNNNNNNNNkAykNNNNNNNNkAykNNNNNNNNNNNNbBk',
  'kBbNNNNNNkYYkNNNNNNNNkYYkNNNNNNNNkYYkNNNNNNNNkYYkNNNNNNNNNNNNbBk',
  'kBbNNNNNNkNYkNNNNNNNNkNYkNNNNNNNNkNYkNNNNNNNNkNYkNNNNNNNNNNNNbBk',
  'kBbNNNNNkAAAAkNNNNNNkAAAAkNNNNNNkAAAAkNNNNNNkAAAAkNNNNNNNNNNNbBk',
  'kBbNNNNNNkkkkNNNNNNNNkkkkNNNNNNNNkkkkNNNNNNNNkkkkNNNNNNNNNNNNbBk',
  'kBbNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNbBk',
  'kBbNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNkkNNNbBk',
  'kBbNNkNNkNknkNNkNNkNknkNNkNNkNknkNNkNNkNknkNNkNNkNknkNNkNNkNNbBk',
  'kBbNNkYYkNknkNNkYYkNknkNNkYYkNknkNNkYYkNknkNNkYYkNknkNNkYYkNNbBk',
  'kBbbnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnbbBk',
  'kWbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbWk',
  'kWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWk',
  '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.',
  '...kWbk..................................................kWbk...',
  '...kwwk..................................................kwwk...',
  '...kkkk..................................................kkkk...',
];

// ARCHIVIST BOOKSHELF · 32x26: dark timber shelves, varied aged tomes + brass desk lamp on top!
const PROP_BOOKSHELF = [
  '......................kkkk......',
  '.....................kAyyAk.....',
  '....................kAAAAAAk....',
  '.....................kkAAkk.....',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  'kBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBk',
  'kWwwwwwwwwwwwwwwwwwwwwwwwwwwwwWk',
  'kWkrRkiIkAmkqrkBiIkrrkAAkiIkmmWk',
  'kWkrRkiIkAmkqrkBiIkrrkAAkiIkmmWk',
  'kWkrRkiIkAmkqrkBiIkrrkAAkiIkmmWk',
  'kWkrRkiIkAmkqrkBiIkrrkAAkiIkmmWk',
  'kWbbbbbbbbbbbbbbbbbbbbbbbbbbbbWk',
  'kWwwwwwwwwwwwwwwwwwwwwwwwwwwwwWk',
  'kWkIikmmkRrkiIkAAkmmkRrkiIkbBkWk',
  'kWkIikmmkRrkiIkAAkmmkRrkiIkbBkWk',
  'kWkIikmmkRrkiIkAAkmmkRrkiIkbBkWk',
  'kWkIikmmkRrkiIkAAkmmkRrkiIkbBkWk',
  'kWbbbbbbbbbbbbbbbbbbbbbbbbbbbbWk',
  'kWwwwwwwwwwwwwwwwwwwwwwwwwwwwwWk',
  'kWkmMkrRkiIkBBkAAkrRkiIkmMkqqkWk',
  'kWkmMkrRkiIkBBkAAkrRkiIkmMkqqkWk',
  'kWkmMkrRkiIkBBkAAkrRkiIkmMkqqkWk',
  'kWbbbbbbbbbbbbbbbbbbbbbbbbbbbbWk',
  'kWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWk',
  'kWWkkWWWWWWWWWWWWWWWWWWWWWWkkWWk',
  'kkkk........................kkkk',
];

// TEAHOUSE TABLE (Normal: teapot + 2 cups) · 26x20
const PROP_TABLE_TEA = [
  '........kkkkkkkkkk........',
  '.....kkkBBBBBBBBBBkkk.....',
  '...kkBBBbbbbbbbbbbBBBkk...',
  '..kBBbbbbkkAAkkbbbbbbbBBk.',
  '.kBBbbbkkAAyyAAkkbbbbbbBBk',
  '.kBbkYYkkAAaaAAkkbbkYYkbBk',
  'kBBbkNNk.kAAAAk.kbbkNNkbBB',
  'kBbbbkk...kkkk...bbbkkbbbB',
  'kBbbbbbbbbbbbbbbbbbbbbbbbB',
  'kWbbbbbbbbbbbbbbbbbbbbbbbW',
  '.kWWbbbbbbbbbbbbbbbbbbbWWk',
  '.kkWWWbbbbbbbbbbbbbbbWWWkk',
  '...kkWWWWWWWWWWWWWWWWWkk..',
  '.....kkkkkkkkkkkkkkkkk....',
  '......kWbk.......kWbk.....',
  '......kWbk.......kWbk.....',
  '......kWbk.......kWbk.....',
  '......kwwk.......kwwk.....',
  '......kkkk.......kkkk.....',
  '..........................',
];

// TEAHOUSE TABLE (Epilogue: 1 cup + dawn flower vase!) · 26x20
const PROP_TABLE_TEA_EPILOGUE = [
  '........kkkkkkkkkk........',
  '.....kkkBBkppkBBBBkkk.....',
  '...kkBBBbkpyypkbbbBBBkk...',
  '..kBBbbbbkAApkMbbbbbbbBBk.',
  '.kBBbbbbbbkMMkbbbbbbbbbBBk',
  '.kBbkYYkbbkUUkbbbbbbbbbbBk',
  'kBBbkNNk.kUzzUk.bbbbbbbbBB',
  'kBbbbkk...kUUk...bbbbbbbbB',
  'kBbbbbbbbbbkkbbbbbbbbbbbbB',
  'kWbbbbbbbbbbbbbbbbbbbbbbbW',
  '.kWWbbbbbbbbbbbbbbbbbbbWWk',
  '.kkWWWbbbbbbbbbbbbbbbWWWkk',
  '...kkWWWWWWWWWWWWWWWWWkk..',
  '.....kkkkkkkkkkkkkkkkk....',
  '......kWbk.......kWbk.....',
  '......kWbk.......kWbk.....',
  '......kWbk.......kWbk.....',
  '......kwwk.......kwwk.....',
  '......kkkk.......kkkk.....',
  '..........................',
];

// CLOCK GEAR (Free brass cogwheel) · 28x28
const PROP_CLOCK_GEAR = [
  '...........kkkkkk...........',
  '...........kAAAAk...........',
  '....kkk....kAyyAk....kkk....',
  '...kAAAk.kkkAAAAkkk.kAAAk...',
  '..kAyyAAkAAyyyyyyAAkAAyyAk..',
  '...kAAAAyAAaaaaaaAAyAAAAk...',
  '....kAAyAaakkkkkkaaaAyAAk...',
  '...kAAyAak..kAAk..kaAyAAk...',
  '..kAAyAak...kAyk...kaAyAAk..',
  '..kAAaak....kAAk....kaaAAk..',
  '.kkAAak.....kAAk.....kaAAkk.',
  'kAAAaak....kkAAkk....kaaAAAk',
  'kAyyAak..kkAAyyAAkk..kaAyyAk',
  'kAyyAakkkAAyykkAAyykkkaAyyAk',
  'kAyyAakkkAAyykkAAyykkkaAyyAk',
  'kAyyAak..kkAAyyAAkk..kaAyyAk',
  'kAAAaak....kkAAkk....kaaAAAk',
  '.kkAAak.....kAAk.....kaAAkk.',
  '..kAAaak....kAAk....kaaAAk..',
  '..kAAyAak...kAyk...kaAyAAk..',
  '...kAAyAak..kAAk..kaAyAAk...',
  '....kAAyAaakkkkkkaaaAyAAk...',
  '...kAAAAyAAaaaaaaAAyAAAAk...',
  '..kAyyAAkAAyyyyyyAAkAAyyAk..',
  '...kAAAk.kkkAAAAkkk.kAAAk...',
  '....kkk....kAyyAk....kkk....',
  '...........kAAAAk...........',
  '...........kkkkkk...........',
];

// CLOCK GEAR (Jammed with dark iron wedge!) · 28x28
const PROP_CLOCK_GEAR_JAMMED = [
  '...........kkkkkk...........',
  '...........kAAAAk...........',
  '....kkk....kAyyAk....kkk....',
  '...kAAAk.kkkAAAAkkk.kAAAk...',
  '..kAyyAAkAAyyyyyyAAkAAyyAk..',
  '...kAAAAyAAaaaaaaAAyAAAAk...',
  '....kAAyAaakkkkkkaaaAyAAk...',
  '...kAAyAak..kAAk..kaAyAAk...',
  '..kAAyAak...kAyk...kaAyAAk..',
  '..kAAaak....kAAk....kaaAAk..',
  '.kkAAak.....kAAk.....kaAAkk.',
  'kAAAaak....kkAAkk....kaaAAAk',
  'kAyyAak..kkAAyyAAkk..kaAyyAk',
  'kAyyAakkkAAyykkAAyykkkaAyyAk',
  'kAyyAakkkAAyykkAAyykkkaAyyAk',
  'kAyyAak..kkAAyyAAkk..kaAyyAk',
  'kAAAaak....kkAAkk....kaaAAAk',
  '.kkAAak.....kAAk.....kaAAkk.',
  '..kAAaak....kAAk....kaaAAk..',
  '..kAAyAak...kAyk...kLLLAAk..',
  '...kAAyAak..kAAk..kLSSSLk...',
  '....kAAyAaakkkkkkkLSSssSk...',
  '...kAAAAyAAaaaaakLSSsssSk...',
  '..kAyyAAkAAyyyykLSSssssSk...',
  '...kAAAk.kkkAAkLSSssssSk....',
  '....kkk....kAykLSssssSk.....',
  '...........kAAkLssssSk......',
  '...........kkkkkkkkkk.......',
];

// GLASS TREE · 30x38: silver-barked trunk + faceted silver-lavender crystal canopy
const PROP_GLASS_TREE = [
  '............kkkkkk............',
  '..........kkzzzzzzkk..........',
  '........kkzzVVVVVVzzkk........',
  '.......kzVVVVzzzzVVVVzk.......',
  '.....kkzVVVzzYYYYzzVVVzkk.....',
  '....kzzVVVzVYzzzzYVzzVVzzk....',
  '...kzVVVVzVVzVVVVzVVzVVVVzk...',
  '..kzVVvvVzVVVVVVVVVVzVvvVVzk..',
  '..kzVvvvVzVVzYYYYzVVzVvvvVzk..',
  '.kzVVvvvVVzzVzzzzVzzVVvvvVVzk.',
  '.kzVVvVVVVVVVVVVVVVVVVVVvVVzk.',
  'kzVVvVVzVVVVvVVVVvVVVVzVVvVVzk',
  'kzVvVVzzVVvvvVVVVvvvVVzzVVvVzk',
  'kzVVVVzVVvvvVVzzVVvvvVVzVVVVzk',
  'kzVVVVVVvvvVVzYYzVVvvvVVVVVVzk',
  '.kzVVVVvvvvVVzVVzVVvvvvVVVVzk.',
  '.kzVvvVVvvvVVVVVVVVvvvVVvvVzk.',
  '..kzVvvVVVVVVvvvvVVVVVVvvVzk..',
  '..kkzVvvvVVVVvvvvVVVVvvvVzkk..',
  '....kkzVvvvVVvvvvVVvvvVzkk....',
  '......kkvvvVvvkkvvVvvvkk......',
  '........kkkkkSLLSkkkkk........',
  '...........kSLzzLSk...........',
  '...........kSLzzLSk...........',
  '............kSLLSk............',
  '............kSLLSk............',
  '............kSlLSk............',
  '............kSLLSk............',
  '............kSLLSk............',
  '............kSLLSk............',
  '...........kSSLSSk............',
  '...........kSSlSSk............',
  '..........kSSLLSSSk...........',
  '.........kSSlSSlSSSk..........',
  '........kSSssSSssSSSk.........',
  '.......kssSSssssSSsssk........',
  '.......kkkkkkkkkkkkkkk........',
  '..............................',
];

// MEMORY FRUIT (Lavender & Golden Auren variants) · 12x18
const PROP_MEMORY_FRUIT = [
  '.....kk.....',
  '.....kz.....',
  '.....kz.....',
  '.....kz.....',
  '....kzzk....',
  '....kVVk....',
  '...kVzzVk...',
  '..kVzYYzVk..',
  '.kVzYVVYzVk.',
  '.kVVVVVVVVk.',
  '.kVVvVVvVVk.',
  '..kVvvvvVk..',
  '...kVvvVk...',
  '....kVVk....',
  '.....kk.....',
  '............',
  '............',
  '............',
];

const PROP_MEMORY_FRUIT_GOLD = [
  '.....kk.....',
  '.....kA.....',
  '.....kA.....',
  '.....kA.....',
  '....kAAk....',
  '....kAyk....',
  '...kAyyAk...',
  '..kAyYYyAk..',
  '.kAyYAAYyAk.',
  '.kAAAAAAAAk.',
  '.kAAaAAaAAk.',
  '..kAaaaaAk..',
  '...kAaaAk...',
  '....kAAk....',
  '.....kk.....',
  '............',
  '............',
  '............',
];

// TALL SILVER MIRROR · 24x34: ornate filigree silver frame, arched crest, gleaming glass
const PROP_MIRROR_TALL = [
  '..........kkkk..........',
  '........kkzzzzkk........',
  '......kkzLLLLLLzkk......',
  '.....kzLLzzzzzzLLzk.....',
  '....kzLzzLLkkLLzzLzk....',
  '...kzLzLkUzzzzUkLzLzk...',
  '..kzLzLkUUzzzzUUkLzLzk..',
  '..kLzLkUUzYYYYzUUkLzLk..',
  '.kLzLkUUzYzzzzYzUUkLzLk.',
  '.kLzLkUUzzzzzzUUUUkLzLk.',
  '.kLzLkUUzzzzUUzUUUkLzLk.',
  '.kLzLkUUUzzUUzzUUUkLzLk.',
  '.kLzLkUUUzUUzzVVUUkLzLk.',
  '.kLzLkUUUUUzzVVVUUkLzLk.',
  '.kLzLkUUUuzzVVVVUUkLzLk.',
  '.kLzLkUUuzzVVVVVUUkLzLk.',
  '.kLzLkUUzzVVzVVVUUkLzLk.',
  '.kLzLkUzzVVzzVVVUUkLzLk.',
  '.kLzLkUzVVVzzVVVUUkLzLk.',
  '.kLzLkUVVVzzVVVVUUkLzLk.',
  '.kLzLkVVVzzVVVVVUUkLzLk.',
  '.kLzLkVVzzVVVVVUUUkLzLk.',
  '.kLzLkVzzVVVVVUUUUkLzLk.',
  '..kLzLkVVVVVVUUUUkLzLk..',
  '..kzLzLkVVVVUUUUkLzLzk..',
  '...kzLzLkkkkkkkkLzLzk...',
  '....kzzLLLLLLLLLLzzk....',
  '.....kkLLLLLLLLLLkk.....',
  '.....kLLk......kLLk.....',
  '....kLSSk......kSSLk....',
  '...kLSSSk......kSSSLk...',
  '..kLLSSk........kSSLLk..',
  '..kkkkk..........kkkkk..',
  '........................',
];

// KEEPER STATUE · 20x34: weathered stone pedestal + robed Keeper holding a stone lantern
const PROP_STATUE = [
  '........kkkk........',
  '.......kLLLLk.......',
  '......kLLSSLLk......',
  '......kLSssSLk......',
  '......kLSSSSSk......',
  '.......kSSSSk.......',
  '......kkLLLLkk......',
  '.....kLLSSSSLLk.....',
  '....kLSSlSSlSSLk....',
  '....kLSslSSlsSLk....',
  '...kLSSslSSlsSSLk...',
  '...kLSSsLAAkSSSLk...',
  '...kLSssLAykssSLk...',
  '...kLSssLAAkssSLk...',
  '...kLSSsllllSSSLk...',
  '...kLSSslSSlsSSLk...',
  '...kLSSslSSlsSSLk...',
  '...kMSSslSSlsSSMk...',
  '...kMSSssssssSSMk...',
  '..kkLLLLLLLLLLLLkk..',
  '.kLLSSSSSSSSSSSSLLk.',
  '.kssssssssssssssssk.',
  '..kLLSSLSSLSSLSSLk..',
  '..kLSSLSSLSSLSSSLk..',
  '..kLSSLSSlSSlSSSLk..',
  '..kLSSLSSLSSLSSSLk..',
  '..kLSSLSSLSSLSSSLk..',
  '..kMSSLSSLSSLSSSMk..',
  '.kkMSSSSSSSSSSSSMkk.',
  'kLLLLLLLLLLLLLLLLLLk',
  'kSSSSSSSSSSSSSSSSSSk',
  'kssssssssssssssssssk',
  'kkkkkkkkkkkkkkkkkkkk',
  '....................',
];

// SIGNPOST · 18x22: gnarled timber post with weathered directional arrow board
const PROP_SIGNPOST = [
  '.......kkkk.......',
  '......kBBBBk......',
  '.kkkkkkbbbbkkkk...',
  'kBBBBBBBBBBBBBBkk.',
  'kBbbWbbbbWWbbbbBBk',
  'kBbbbbWWbbbbWWbbBk',
  'kWbbbbbbbbbbbbbbWk',
  'kWWWWWWWWWWWWWWkk.',
  '.kkkkkkWbbWkkkk...',
  '......kWbbWk......',
  '......kWbbWk......',
  '......kWbbWk......',
  '......kWbbWk......',
  '......kWbbWk......',
  '......kWbbWk......',
  '......kWbbWk......',
  '......kWbbWk......',
  '.....kMWbbWMk.....',
  '....kmmWwwWmmk....',
  '....kkkkkkkkkk....',
  '..................',
  '..................',
];

// TIMBER BENCH · 26x14: weathered cedar planks with curved iron armrests & legs
const PROP_BENCH = [
  '..kkkkkkkkkkkkkkkkkkkkkk..',
  '.kSBBBBBBBBBBBBBBBBBBBBSk.',
  '.kSbbbbbbbbbbbbbbbbbbbbSk.',
  'kSSWWWWWWWWWWWWWWWWWWWWSSk',
  'kSskkkkkkkkkkkkkkkkkkkksSk',
  'kSskBBBBBBBBBBBBBBBBBBksSk',
  'kSskbbbbbbbbbbbbbbbbbbksSk',
  'kSskBBBBBBBBBBBBBBBBBBksSk',
  'kSskWWWWWWWWWWWWWWWWWWksSk',
  'kSSkkkkkkkkkkkkkkkkkkkkSSk',
  '.kSkk................kkSk.',
  '.kSk..................kSk.',
  '.kkk..................kkk.',
  '..........................',
];

// PIP'S CHALK SUN · 26x26: lopsided yellow chalk sun with uneven rays, big smile & brave eyebrows!
const PROP_CHALK_SUN = [
  '............AA............',
  '....A.......AA.......A....',
  '.....AA.....AA......AA....',
  '......AA....A......AA.....',
  '.........AAAAAAA..........',
  '.......AAyyyyyyyAA........',
  '..A...AyyYYYYYYYyyA....A..',
  '...AAAyYYyyyyyyyYYyAAA....',
  '.....AyYyyOOyyOOyyYA......',
  '....AyYyyOyyOOyyOyyYA.....',
  '.AAAyYyyykyyYyykyyyYAA....',
  '...AyYyyykyyYyykyyyYyAAA..',
  '...AyYyyyyyyyyyyyyyYA.....',
  '...AyYyyyyyyyyyyyyyYA.....',
  '....AyYyOyyyyyyyOyyYA.....',
  '..AAyYyyOOyyyyyOOyyYAA....',
  '.....AyYyyOOOOOyyYyA..AA..',
  '......AAyyyyyyyyyAA.......',
  '....AA..AAyyyyyAA...A.....',
  '...AA.....AAAAA......AA...',
  '..A......AA...AA.......A..',
  '........AA.....AA.........',
  '.......AA.......A.........',
  '.......A........AA........',
  '.................A........',
  '..........................',
];

// CRYPT SEAL (Locked & Unlocked) · 24x24 inscribed obsidian & silver/emerald rune circle
const PROP_CRYPT_SEAL_LOCKED = [
  '.......kkkkkkkkkk.......',
  '.....kkVVVVVVVVVVkk.....',
  '....kVVssssssssssVVk....',
  '...kVsVzzzzzzzzzzVsVk...',
  '..kVszVssssssssssVzsVk..',
  '..kVzVsVVssssssVVsVzVk..',
  '.kVszVsVzzsssszzVsVzsVk.',
  '.kVzVssszVssssVzsssVzVk.',
  '.kVzVsssszVssVzssssVzVk.',
  '.kVzVssssszVVzsssssVzVk.',
  '.kVzVsszzssVVsszzssVzVk.',
  '.kVzVsszVVVzzVVVzssVzVk.',
  '.kVzVsszVVVzzVVVzssVzVk.',
  '.kVzVsszzssVVsszzssVzVk.',
  '.kVzVssssszVVzsssssVzVk.',
  '.kVzVsssszVssVzssssVzVk.',
  '.kVzVssszVssssVzsssVzVk.',
  '.kVszVsVzzsssszzVsVzsVk.',
  '..kVzVsVVssssssVVsVzVk..',
  '..kVszVssssssssssVzsVk..',
  '...kVsVzzzzzzzzzzVsVk...',
  '....kVVssssssssssVVk....',
  '.....kkVVVVVVVVVVkk.....',
  '.......kkkkkkkkkk.......',
];

const PROP_CRYPT_SEAL_UNLOCKED = [
  '.......kkkkkkkkkk.......',
  '.....kkxxxxxxxxxxkk.....',
  '....kxxssssssssssxxk....',
  '...kxsxXXXXXXXXXXxsxk...',
  '..kxsXxssssssssssXxsxk..',
  '..kxXxsxxssssssxxsxXxk..',
  '.kxsXxsxXXssssXXxsxXsxk.',
  '.kxXxsssXssssssXsssxXxk.',
  '.kxXxssssXssssXssssxXxk.',
  '.kxXxsssssXYYXsssssxXxk.',
  '.kxXxssXXsYYYYsXXssxXxk.',
  '.kxXxssXYXYYYYXYXssxXxk.',
  '.kxXxssXYXYYYYXYXssxXxk.',
  '.kxXxssXXsYYYYsXXssxXxk.',
  '.kxXxsssssXYYXsssssxXxk.',
  '.kxXxssssXssssXssssxXxk.',
  '.kxXxsssXssssssXsssxXxk.',
  '.kxsXxsxXXssssXXxsxXsxk.',
  '..kxXxsxxssssssxxsxXxk..',
  '..kxsXxssssssssssXxsxk..',
  '...kxsxXXXXXXXXXXxsxk...',
  '....kxxssssssssssxxk....',
  '.....kkxxxxxxxxxxkk.....',
  '.......kkkkkkkkkk.......',
];

// SOUL MURAL · 22x22 luminous starlight & brass Keeper sigil
const PROP_SOUL_MURAL = [
  '.......UUUUUUUU.......',
  '.....UUzzzzzzzzUU.....',
  '....UzUU......UUzU....',
  '...UzU....AA....UzU...',
  '..UzU....AyyA....UzU..',
  '..Uz....AA..AA....zU..',
  '.UzU...AA.zz.AA...UzU.',
  '.Uz...AA..zz..AA...zU.',
  '.Uz..AA..zYYz..AA..zU.',
  '.Uz..A..zYYYYz..A..zU.',
  '.Uz.AA..zYYYYz..AA.zU.',
  '.Uz.A....zYYz....A.zU.',
  '.UzAA.....zz.....AAzU.',
  '.UzA..............AzU.',
  '.UzAAAAAAAAAAAAAAAAzU.',
  '..Uz.yyyyyyyyyyyy.zU..',
  '..UzU............UzU..',
  '...UzU....zz....UzU...',
  '....UzUU......UUzU....',
  '.....UUzzzzzzzzUU.....',
  '.......UUUUUUUU.......',
  '......................',
];

// REED CLUSTER (2 gentle sway frames) · 16x20: marsh reeds + dark-inked cattails
const PROP_REED_1 = [
  '......kk........',
  '.....kbbk...kk..',
  '..kk.kWWk..kbbk.',
  '.kMk.kWWk..kWWk.',
  '.kMk..kMk..kWWk.',
  '..kMk.kMk...kMk.',
  '..kMk.kMk..kMk..',
  '..kMkkMmk..kMk..',
  '...kMkMmk.kMk...',
  '...kMkMmk.kMk...',
  '..kMmkmMkkMmk...',
  '..kMmkmMkkMmk...',
  '..kmmkmMkkmmk...',
  '.kmmMkmMkkMmmk..',
  '.kmmMkmMkkMmmk..',
  '.kmmmkmMkkmmmk..',
  '.kmmmkmMkkmmmk..',
  '..kmmkmmkkmmk...',
  '..kkkkkkkkkkk...',
  '................',
];

const PROP_REED_2 = [
  '.......kk.......',
  '......kbbk...kk.',
  '...kk.kWWk..kbbk',
  '..kMk.kWWk..kWWk',
  '..kMk..kMk..kWWk',
  '..kMk.kMk...kMk.',
  '..kMk.kMk..kMk..',
  '..kMkkMmk..kMk..',
  '...kMkMmk.kMk...',
  '...kMkMmk.kMk...',
  '..kMmkmMkkMmk...',
  '..kMmkmMkkMmk...',
  '..kmmkmMkkmmk...',
  '.kmmMkmMkkMmmk..',
  '.kmmMkmMkkMmmk..',
  '.kmmmkmMkkmmmk..',
  '.kmmmkmMkkmmmk..',
  '..kmmkmmkkmmk...',
  '..kkkkkkkkkkk...',
  '................',
];

// VIADUCT STONE ARCH · 48x24: weathered ashlar stone arch framing the rain-soaked approach
const PROP_ARCH = [
  '..............kkkkkkkkkkkkkkkkkkkk..............',
  '..........kkkkLLLLLLLLLLLLLLLLLLLLkkkk..........',
  '.......kkkLLSSSSSSSSSSSSSSSSSSSSSSSSLLkkk.......',
  '.....kkLLSSssSllllSSssSllllSSssSllllSSSSLkk.....',
  '....kLLSSssSSLLLLLLSSsLLLLLLSSsLLLLLLSSssSLk....',
  '...kLSSssSSLLkkkkkkLLLLkkkkLLLLkkkkkkLLSSssSk...',
  '..kLSSsSSLLkk......kkkk....kkkk......kkLLSSsSk..',
  '.kLSSsSSLkk............................kkLSSsSk.',
  '.kLSsSSLk................................kLSSsSk',
  'kLSSsSLk................................kLSSsSk.',
  'kLSsSLk..................................kLSsSk.',
  'kLSsSk....................................kSsSk.',
  'kLSsSk....................................kSsSk.',
  'kLSsSk....................................kSsSk.',
  'kLSsSk....................................kSsSk.',
  'kLSsSk....................................kSsSk.',
  'kLSsSk....................................kSsSk.',
  'kMSsSk....................................kSsMk.',
  'kMSsSk....................................kSsMk.',
  'kLLSSk....................................kSSLk.',
  'kSSSSk....................................kSSSk.',
  'kssssk....................................ksssk.',
  'kkkkkk....................................kkkkk.',
  '................................................',
];

export class SpriteLibrary {
  private cache = new Map<string, HTMLCanvasElement>();

  private get(key: string, grid: string[], flip = false): HTMLCanvasElement {
    const cached = this.cache.get(key);
    if (cached) return cached;
    const base = compileGrid(grid);
    const out = flip ? flipHorizontal(base) : base;
    this.cache.set(key, out);
    return out;
  }

  public getNio(dir: 'down' | 'up' | 'left' | 'right', frame: number): HTMLCanvasElement {
    const f = frame % 4;
    if (dir === 'down') {
      if (f === 1) return this.get('nio_d1', NIO_DOWN_STEP1);
      if (f === 3) return this.get('nio_d2', NIO_DOWN_STEP2);
      return this.get('nio_d0', NIO_DOWN_IDLE);
    }
    if (dir === 'up') {
      if (f === 1) return this.get('nio_u1', NIO_UP_STEP1);
      if (f === 3) return this.get('nio_u2', NIO_UP_STEP2);
      return this.get('nio_u0', NIO_UP_IDLE);
    }
    if (dir === 'right') {
      if (f === 1) return this.get('nio_r1', NIO_RIGHT_STEP1);
      if (f === 3) return this.get('nio_r2', NIO_RIGHT_STEP2);
      return this.get('nio_r0', NIO_RIGHT_IDLE);
    }
    // left = flipped right (alternates cleanly between IDLE, STEP1, IDLE, STEP2)
    if (f === 1) return this.get('nio_l1', NIO_RIGHT_STEP1, true);
    if (f === 3) return this.get('nio_l2', NIO_RIGHT_STEP2, true);
    return this.get('nio_l0', NIO_RIGHT_IDLE, true);
  }

  public getNpc(appearance: string): HTMLCanvasElement {
    switch (appearance) {
      case 'maren': return this.get('npc_maren', NPC_MAREN);
      case 'pip': return this.get('npc_pip', NPC_PIP);
      case 'talia': return this.get('npc_talia', NPC_TALIA);
      case 'corin': return this.get('npc_corin', NPC_CORIN);
      case 'sable': return this.get('npc_sable', NPC_SABLE);
      case 'auren_form': return this.get('npc_auren', NPC_AUREN_MANIFEST);
      case 'spirit_drift': return this.get('sp_drift', SPIRIT_DRIFT);
      case 'spirit_hearth': return this.get('sp_hearth', SPIRIT_HEARTH);
      case 'spirit_orin': return this.get('sp_orin', SPIRIT_ORIN);
      case 'spirit_mirror': return this.get('sp_mirror', SPIRIT_MIRROR);
      case 'spirit_echo': return this.get('sp_echo', SPIRIT_ECHO);
      default: return this.get('npc_maren', NPC_MAREN);
    }
  }

  public getAurenWisp(animFrame = 0): HTMLCanvasElement {
    return animFrame % 2 === 0
      ? this.get('auren_wisp_1', AUREN_WISP_1)
      : this.get('auren_wisp_2', AUREN_WISP_2);
  }

  public getProp(kind: string, animFrame = 0, variant?: string): HTMLCanvasElement | null {
    switch (kind) {
      case 'crate': return this.get('p_crate', PROP_CRATE);
      case 'tablet': return this.get('p_tablet', PROP_TABLET);
      case 'pillar': return this.get('p_pillar', PROP_PILLAR);
      case 'lantern_post': return this.get('p_lantern', PROP_LANTERN_POST);
      case 'campfire':
        return animFrame % 2 === 0
          ? this.get('p_fire1', PROP_CAMPFIRE_1)
          : this.get('p_fire2', PROP_CAMPFIRE_2);
      case 'shard_pickup': return this.get('p_shard', PROP_SHARD);
      case 'boat':
        return variant === 'finished'
          ? this.get('p_boat_fin', PROP_BOAT_FINISHED)
          : this.get('p_boat', PROP_BOAT);
      case 'boat_finished': return this.get('p_boat_fin', PROP_BOAT_FINISHED);
      case 'auren_wisp': return this.getAurenWisp(animFrame);
      case 'bell_tower':
        return variant === 'rung'
          ? this.get('p_bell_rung', PROP_BELL_TOWER_RUNG)
          : this.get('p_bell_silent', PROP_BELL_TOWER_SILENT);
      case 'great_bell':
        return variant === 'rung'
          ? this.get('p_gbell_rung', PROP_GREAT_BELL_RUNG)
          : this.get('p_gbell_silent', PROP_GREAT_BELL_SILENT);
      case 'chime_bell':
        if (variant === '1') return this.get('p_chime_1', PROP_CHIME_LOW);
        if (variant === '3') return this.get('p_chime_3', PROP_CHIME_HIGH);
        return this.get('p_chime_2', PROP_CHIME_MID);
      case 'well': return this.get('p_well', PROP_WELL);
      case 'banquet_table': return this.get('p_banquet', PROP_BANQUET_TABLE);
      case 'bookshelf': return this.get('p_bookshelf', PROP_BOOKSHELF);
      case 'table_tea':
        return variant === 'epilogue'
          ? this.get('p_tea_epi', PROP_TABLE_TEA_EPILOGUE)
          : this.get('p_tea', PROP_TABLE_TEA);
      case 'clock_gear':
        return variant === 'jammed'
          ? this.get('p_gear_jam', PROP_CLOCK_GEAR_JAMMED)
          : this.get('p_gear', PROP_CLOCK_GEAR);
      case 'glass_tree': return this.get('p_gtree', PROP_GLASS_TREE);
      case 'memory_fruit':
        return variant === 'gold'
          ? this.get('p_fruit_g', PROP_MEMORY_FRUIT_GOLD)
          : this.get('p_fruit', PROP_MEMORY_FRUIT);
      case 'mirror_tall': return this.get('p_mirror', PROP_MIRROR_TALL);
      case 'statue': return this.get('p_statue', PROP_STATUE);
      case 'signpost': return this.get('p_sign', PROP_SIGNPOST);
      case 'bench': return this.get('p_bench', PROP_BENCH);
      case 'chalk_sun': return this.get('p_chalk_sun', PROP_CHALK_SUN);
      case 'crypt_seal':
        return variant === 'unlocked'
          ? this.get('p_cseal_open', PROP_CRYPT_SEAL_UNLOCKED)
          : this.get('p_cseal_lock', PROP_CRYPT_SEAL_LOCKED);
      case 'soul_mural': return this.get('p_mural', PROP_SOUL_MURAL);
      case 'reed_cluster':
        return animFrame % 2 === 0
          ? this.get('p_reed_1', PROP_REED_1)
          : this.get('p_reed_2', PROP_REED_2);
      case 'arch': return this.get('p_arch', PROP_ARCH);
      default: return null;
    }
  }
}
