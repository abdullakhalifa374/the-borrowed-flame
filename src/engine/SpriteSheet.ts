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
  // Soul / Starlight / Glass
  'u': '#3566a3', // deep soul blue
  'U': '#6bb2f0', // bright soul blue
  'z': '#cdeaff', // starlight white-blue
  'v': '#5b4d82', // deep glass violet
  'V': '#9888c9', // lavender crystal
  'm': '#264447', // dark moss
  'M': '#44706e', // light moss
  'q': '#c94c4c', // ember red
};

function compileGrid(rows: string[], overrides?: Record<string, string>): HTMLCanvasElement {
  const h = rows.length;
  const w = rows[0].length;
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

// ==================== NIO (PLAYER) — 18x26 UNIQUE COURIER DESIGN ====================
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

// ==================== UNIQUE OVERWORLD SPIRIT / BOSS SPRITES (24x28) ====================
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

const PROP_LANTERN_POST = [
  '......kkkkkkk...',
  '....kkSSSSSSSk..',
  '...kSSk....kSSk.',
  '...kSk....kkAAkk',
  '...kSk...kAAAAAAk',
  '...kSk...kAaYYaAk',
  '...kSk...kAYYYYA',
  '...kSk...kAaYYaAk',
  '...kSk...kAAAAAAk',
  '...kSk....kkAAkk',
  '...kSk......kk..',
  '...kSk..........',
  '...kSk..........',
  '...kSk..........',
  '...kSk..........',
  '...kSk..........',
  '...kSk..........',
  '...kSk..........',
  '...kSk..........',
  '...kSk..........',
  '..kSSSk.........',
  '.kLSSSLk........',
  '.ksssssk........',
  '.kkkkkkk........',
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
      if (f === 3) return this.get('nio_u2', NIO_UP_STEP1, true);
      return this.get('nio_u0', NIO_UP_IDLE);
    }
    if (dir === 'right') {
      if (f === 1 || f === 3) return this.get('nio_r1', NIO_RIGHT_STEP1);
      return this.get('nio_r0', NIO_RIGHT_IDLE);
    }
    // left = flipped right
    if (f === 1 || f === 3) return this.get('nio_l1', NIO_RIGHT_STEP1, true);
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

  public getProp(kind: string, animFrame = 0): HTMLCanvasElement | null {
    switch (kind) {
      case 'crate': return this.get('p_crate', PROP_CRATE);
      case 'tablet': return this.get('p_tablet', PROP_TABLET);
      case 'pillar': return this.get('p_pillar', PROP_PILLAR);
      case 'lantern_post': return this.get('p_lantern', PROP_LANTERN_POST);
      case 'campfire': return animFrame % 2 === 0 ? this.get('p_fire1', PROP_CAMPFIRE_1) : this.get('p_fire2', PROP_CAMPFIRE_2);
      case 'shard_pickup': return this.get('p_shard', PROP_SHARD);
      case 'boat': return this.get('p_boat', PROP_BOAT);
      default: return null;
    }
  }
}
