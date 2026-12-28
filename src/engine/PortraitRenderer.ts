import { Expression, VoiceId } from '../types';
import { PIXEL_PALETTE } from './SpriteSheet';

// Handcrafted 24x24 pixel-art bust portraits (rendered crisp at 4x -> 96x96!)
// Every character has an unmistakable silhouette, hair, clothing, and warm/cool rim lighting.

const PORTRAIT_NIO = [
  '........................',
  '.......kkkkkkkkkk.......',
  '.....kkKKKKKKKKKKkk.....',
  '....kKKlKKlKKKKKKlKk....',
  '...kKKlKKKKKKKKKKlKKk...',
  '...kKKKKKKKKKKKKKKKKk...',
  '..kKKKffhhhhhhhhffKKKk..',
  '..kKKfhFFFFFFFFFFhfKKk..',
  '..kKKfFFkKFFFFKkFFfKKk..',
  '..kKKfFFkYFFFFYkFFfKKk..',
  '..kKKfFFFFFFFFFFFFfKKk..',
  '...kKffFFFfFFfFFFffKk...',
  '...kKKffFFFFFFFFffKKk...',
  '....kkKKffffffffKKkk....',
  '.....kkkoOOOOOOokkk.....',
  '...kkoOOOOOOOOOOOOokk...',
  '..kOOOoOkkkkkkkkOoOOOk..',
  '..kOoOkiiIIjjIIiikOoOk..',
  '.kOokkiiIIIjjIIIiikkoOk.',
  '.kkk.kiiIIIbbIIIiik.kkk.',
  '.....kiiIIIjjIIIiik.....',
  '....kiiIIIIjjIIIIiik....',
  '....kiiiIIIiiIIIiiik....',
  '....kkkkkkkkkkkkkkkk....',
];

const PORTRAIT_AUREN = [
  '.......kkAAAAAAkk.......',
  '.....kkAAyyyyyyAAkk.....',
  '....kAAykzzzzzzyAAk.....',
  '...kAykzzUUUUUUzzkAk....',
  '...kAkzzUzzzzzzUzzkAk...',
  '..kAykzUzzkkkkzzUzkAyk..',
  '..kAkzUzkssSSsskzUzkAk..',
  '..kAkzUzksYssYskzUzkAk..',
  '..kAkzUzksssssskzUzkAk..',
  '...kkzUzksSssSskzUzkk...',
  '...kzzUzzksssskzzUzzk...',
  '....kzzUUzkkkkzUUzzk....',
  '...kkAAyyzzzzzzyyAAkk...',
  '..kAAyyyyAAyyAAyyyyAAk..',
  '.kAAyUUyyAAyyAAyyUUyAAk.',
  '.kAyUUUzzAAyyAAzzUUUyAk.',
  'kAAyUUUzzAAyyAAzzUUUyAAk',
  'kAyUUUUzzAAyyAAzzUUUUyAk',
  'kAyUUUUzzAAyyAAzzUUUUyAk',
  'kAAyUUUzzAAyyAAzzUUUyAAk',
  '.kAyUUUzzAAyyAAzzUUUyAk.',
  '.kAAyUUyyAAyyAAyyUUyAAk.',
  '..kAAyyyyyyyyyyyyyyAAk..',
  '..kkkkkkkkkkkkkkkkkkkk..',
];

const PORTRAIT_MAREN = [
  '........................',
  '......kkkkkkkkkkkk......',
  '....kkGGgGGGGGGgGGkk....',
  '...kGGssGGGGGGGGssGGk...',
  '..kGGsSSsGGGGGGsSSsGGk..',
  '..kGggGGGGGGGGGGGGggGk..',
  '..kGgfhFFFFFFFFFFhfgGk..',
  '..kGgfFFggFFFFggFFfgGk..',
  '..kGgfFFkKFFFFKkFFfgGk..',
  '..kGgfFFFFFFFFFFFFfgGk..',
  '..kGgfFFFFfFFfFFFFfgGk..',
  '...kGffFFfkkkkfFFffGk...',
  '...kGGffFFFFFFFFffGGk...',
  '....kkkksSSSSSSskkkk....',
  '..kkssSSlSSSSSSlSSsskk..',
  '.ksSSlSSkbbbbbbkSSlSSsk.',
  '.kSSlSSkBBbbbbBBkSSlSSk.',
  'ksSSlSSkBbbwwbbBkSSlSSsk',
  'kSSSlSSkBbbbbbbBkSSlSSSk',
  'kSSSlSSkBbbbbbbBkSSlSSSk',
  'kSSSlSSkBbbAAbbBkSSlSSSk',
  'kSSSsSSkBbbbbbbBkSSsSSSk',
  'kssssssskbbbbbbksssssssk',
  'kkkkkkkkkkkkkkkkkkkkkkkk',
];

const PORTRAIT_PIP = [
  '........................',
  '........................',
  '.......kkkkkkkkkk.......',
  '.....kkCCcCCCCcCCkk.....',
  '....kCCcCCcCCcCCcCCk....',
  '...kCCcCCCCCCCCCCcCCk...',
  '...kCCfhFFFFFFFFhfCCk...',
  '...kCCfFFkKFFKkFFfCCk...',
  '...kCCfFFkYFFYkFFfCCk...',
  '...kCCfFFFFFFFFFFfCCk...',
  '...kCCffFFfFFfFFffCCk...',
  '....kCffFFkkkkFFffCk....',
  '.....kkfffFFFFfffkk.....',
  '.....kkkAAAAAAAAkkk.....',
  '...kkAAAyyAAAAyyAAAkk...',
  '..kAAyAAkkWWWWkkAAyAAk..',
  '..kAyAAkWWbbbbWWkAAyAk..',
  '..kAAAkWWbbBBbbWWkAAAk..',
  '...kk.kWWbbbbbbWWk.kk...',
  '......kWWbbWWbbWWk......',
  '.....kWWWbbbbbbWWWk.....',
  '.....kWWWWWWWWWWWWk.....',
  '.....kWWWWWWWWWWWWk.....',
  '.....kkkkkkkkkkkkkk.....',
];

const PORTRAIT_TALIA = [
  '........kkkkkkkk........',
  '......kkKKAAAAKKkk......',
  '.....kKKKKKAAKKKKKk.....',
  '....kKKKKKKKKKKKKKKk....',
  '...kKKrKKKKKKKKKKrKKk...',
  '...kKKfhFFFFFFFFhfKKk...',
  '...kKKfFFkKFFKkFFfKKk...',
  '...kKKfFFkYFFYkFFfKKk...',
  '...kKKfFFFFFFFFFFfKKk...',
  '...kKKffFFFFFFFFffKKk...',
  '....kKffFFfkkfFFffKk....',
  '....kKKffFFFFFFffKKk....',
  '.....kkkrRRRRRRrkkk.....',
  '...kkrRRRppRRppRRRrk....',
  '..krRRppRkkYYkkRppRRrk..',
  '..kRRppRkYYYYYYkRppRRk..',
  '.krRRpRkYYyyyyYYkRpRRrk.',
  '.kRRpRRkYyyyyyyYkRRpRRk.',
  '.kRRpRRkYyyyyyyYkRRpRRk.',
  '.kRRrRRkYyyyyyyYkRRrRRk.',
  '.kRRRRRkYYyyyyYYkRRRRRk.',
  '.krrrrrrkYYYYYYkrrrrrrk.',
  '.krrrrrrkYYYYYYkrrrrrrk.',
  '.kkkkkkkkkkkkkkkkkkkkkk.',
];

const PORTRAIT_CORIN = [
  '......kkkkkkkkkkkk......',
  '....kkGGgGGGGGGgGGkk....',
  '...kGGgGGGGGGGGGGgGGk...',
  '...kGggggGGGGGGggggGk...',
  '...kGgfhFFFFFFFFhfgGk...',
  '...kGfAAAzAAAAzAAAfGk...',
  '...kGfAzkzAAAAzkzAfGk...',
  '...kGfAAAzAAAAzAAAfGk...',
  '...kGffFFFFggFFFFffGk...',
  '...kGgfFFGGGGGGFFfgGk...',
  '....kGgGGGGGGGGGGgGk....',
  '.....kkGGGGGGGGGGkk.....',
  '....kkssSllllllSsskk....',
  '..kkssSSllIIIIllSSsskk..',
  '.ksSSSlSsiIIIIisSlSSSk..',
  '.kSSSlSSsiIiiIisSSlSSk..',
  '.kSSSlSSsbAAAAbsSSlSSk..',
  '.kSSSlSSsbWWWWbsSSlSSk..',
  '.kSSSlSSsbAAWWbsSSlSSk..',
  '.kSSSlSSsbWWWWbsSSlSSk..',
  '.kSSSlSSsbbbbbbSSSlSSk..',
  '.kSSSsSSsiiIIiiSSSsSSk..',
  '.ksssssssiiiiiiisssssk..',
  '.kkkkkkkkkkkkkkkkkkkkk..',
];

const PORTRAIT_SABLE = [
  '.......kkkkkkkkkk.......',
  '....kkkTTTTTTTTTTkkk....',
  '..kkTTTteeeeeeeetTTTkk..',
  '.kTTteeeTTTTTTTTeeetTTk.',
  '..kkkkkKKKKKKKKKKkkkkk..',
  '....kKKfhFFFFFFhfKKk....',
  '....kKKfFkKFFKkFfKKk....',
  '....kKKfFkYFFYkFfKKk....',
  '....kKKfFFFFFFFFfKKk....',
  '.....kKffFFFFFFffKk.....',
  '.....kKKfFkkkkFfKKk.....',
  '......kkkoOOOOokkk......',
  '....kkoOOOOOOOOOOokbYk..',
  '...ktTTOOOOOOOOOOTkbYk..',
  '..ktTTTeeeTTTTeeeTtkk...',
  '.ktTTTeeeeTTTTeeeeTTk...',
  '.kTTTteeeTTTTTTeeetTTk..',
  '.kTTTtTTTTTTTTTTTTtTTk..',
  '.kTTttTTTTTTTTTTTTttTk..',
  '.kTtttTTTTttttTTTTtttTk.',
  '.kttttttttttttttttttttk.',
  '..kttttttttttttttttttk..',
  '..kttttttttttttttttttk..',
  '..kkkkkkkkkkkkkkkkkkkk..',
];

const PORTRAIT_ORIN = [
  '......kkkkkkkkkkkk......',
  '....kkAAyyyyyyyyAAkk....',
  '...kAySSSSSSSSSSSSyAk...',
  '..kAySSsllllllllsSSyAk..',
  '..kAySSsllAAAlllsSSyAk..',
  '..kAySSsllAAAlllsSSyAk..',
  '..kAySSsllAAyAAAsSSyAk..',
  '..kAySSslllAAAAsSSSyAk..',
  '..kAySSsllllllllsSSyAk..',
  '...kAySSSSSSSSSSSSyAk...',
  '....kkAAyyyyyyyyAAkk....',
  '.....kkssiiiiiiisskk....',
  '...kkssiiIIIIIIIIiisskk.',
  '..kssiiIIiiAAAAiiIIiissk',
  '.kssiiIIIiAAyyAAiIIIiisk',
  '.ksiiIIIIiiAAAAiiIIIIisk',
  '.ksiiIIIIiiiAAiiiIIIIisk',
  '.ksiiIIIIiiiAAiiiIIIIisk',
  '.kssiiIIIiiiAAiiiIIIiisk',
  '..kssiiIIiiiAAiiiIIiissk',
  '..ksssiiiAAAAAAAAiiisssk',
  '..kssssssiiiiiiiiisssssk',
  '..kssssssssssssssssssssk',
  '..kkkkkkkkkkkkkkkkkkkkkk',
];

const PORTRAIT_SPIRIT = [
  '.......kkkkkkkkkk.......',
  '.....kkzzzzzzzzzzkk.....',
  '....kzzUUUUUUUUUUzzk....',
  '...kzUUzzzzzzzzzzUUzk...',
  '..kzUUzzsssssssszzUUzk..',
  '..kzUzzskksssskksszUzk..',
  '..kzUzzskYssssYksszUzk..',
  '..kzUzzskksssskksszUzk..',
  '..kzUUzzsssssssszzUUzk..',
  '...kzUUzzssSSsszzUUzk...',
  '...kzzUUzzsssszzUUzzk...',
  '....kzzUUUzzzzUUUzzk....',
  '...kkzUUUUUUUUUUUUzkk...',
  '..kzzUUzUUAAAAUUzUUzzk..',
  '.kzzUUzUUAAyyAAUUzUUzzk.',
  '.kzUUUzUUAAyyAAUUzUUUzk.',
  '.kzUUUzUUUAAAAUUUzUUUzk.',
  '.kzUUUzzUUUUUUUUzzUUUzk.',
  '..kzUUUzzUUUUUUzzUUUzk..',
  '..kzzUUUzzUUUUzzUUUzzk..',
  '...kzzUUUzzzzzzUUUzzk...',
  '....kzzUUUUUUUUUUzzk....',
  '.....kkzzzzzzzzzzkk.....',
  '.......kkkkkkkkkk.......',
];

const PORTRAIT_LANTERN = [
  '........................',
  '.........kkkkkk.........',
  '........kAAAAAAk........',
  '.......kAAkkkkAAk.......',
  '.......kAk....kAk.......',
  '......kkAAkkkkAAkk......',
  '....kkAAAAAAAAAAAAkk....',
  '...kAAssssssssssssAAk...',
  '..kAAAAAAAAAAAAAAAAAAk..',
  '..kAksssyyskksszzsskAk..',
  '..kAkssyYYyssszUUzskAk..',
  '..kAksAAYYysszUzzUskAk..',
  '..kAksAAYYYsszUYYUskAk..',
  '..kAksAAYYYsszUYYUskAk..',
  '..kAksAAYYysszUzzUskAk..',
  '..kAkssyYYyssszUUzskAk..',
  '..kAksssyyskksszzsskAk..',
  '..kAksssssssssssssskAk..',
  '..kAAAAAAAAAAAAAAAAAAk..',
  '.kAAssssssssssssssssAAk.',
  '.kAAAAAAAAAAAAAAAAAAAAk.',
  '..kkkkkkkkkkkkkkkkkkkk..',
  '........................',
  '........................',
];

interface EyeBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface PortraitLandmarks {
  leftEye?: EyeBox;
  rightEye?: EyeBox;
  browY?: number;
  leftCheek?: { x: number; y: number; w: number };
  rightCheek?: { x: number; y: number; w: number };
  mouth?: { x: number; y: number; w: number };
  lidColor: string;
  lashColor: string;
  isSpirit?: boolean;
}

// Exact per-character pixel landmarks verified against each 24x24 portrait grid
const FACE_LANDMARKS: Record<VoiceId, PortraitLandmarks> = {
  nio: {
    leftEye: { x: 8, y: 8, w: 2, h: 2 },
    rightEye: { x: 14, y: 8, w: 2, h: 2 },
    browY: 7,
    leftCheek: { x: 6, y: 10, w: 2 },
    rightCheek: { x: 16, y: 10, w: 2 },
    mouth: { x: 11, y: 12, w: 2 },
    lidColor: '#e8c1a4',
    lashColor: '#131829',
  },
  auren: {
    leftEye: { x: 10, y: 7, w: 1, h: 1 },
    rightEye: { x: 13, y: 7, w: 1, h: 1 },
    browY: 6,
    lidColor: '#1e283d',
    lashColor: '#090c16',
    isSpirit: true,
  },
  maren: {
    leftEye: { x: 8, y: 8, w: 2, h: 1 },
    rightEye: { x: 14, y: 8, w: 2, h: 1 },
    browY: 7,
    leftCheek: { x: 6, y: 9, w: 2 },
    rightCheek: { x: 16, y: 9, w: 2 },
    mouth: { x: 11, y: 11, w: 2 },
    lidColor: '#d6ab8c',
    lashColor: '#131829',
  },
  pip: {
    leftEye: { x: 9, y: 7, w: 2, h: 2 },
    rightEye: { x: 13, y: 7, w: 2, h: 2 },
    browY: 6,
    leftCheek: { x: 7, y: 9, w: 2 },
    rightCheek: { x: 15, y: 9, w: 2 },
    mouth: { x: 11, y: 11, w: 2 },
    lidColor: '#e8c1a4',
    lashColor: '#4f2c1f',
  },
  talia: {
    leftEye: { x: 9, y: 6, w: 2, h: 2 },
    rightEye: { x: 13, y: 6, w: 2, h: 2 },
    browY: 5,
    leftCheek: { x: 7, y: 8, w: 2 },
    rightCheek: { x: 15, y: 8, w: 2 },
    mouth: { x: 11, y: 10, w: 2 },
    lidColor: '#e8c1a4',
    lashColor: '#131829',
  },
  corin: {
    leftEye: { x: 8, y: 6, w: 1, h: 1 },
    rightEye: { x: 15, y: 6, w: 1, h: 1 },
    browY: 4,
    leftCheek: { x: 6, y: 8, w: 2 },
    rightCheek: { x: 16, y: 8, w: 2 },
    mouth: { x: 11, y: 10, w: 2 },
    lidColor: '#c4967a',
    lashColor: '#4a342c',
  },
  sable: {
    leftEye: { x: 9, y: 6, w: 2, h: 2 },
    rightEye: { x: 13, y: 6, w: 2, h: 2 },
    browY: 5,
    leftCheek: { x: 7, y: 8, w: 2 },
    rightCheek: { x: 15, y: 8, w: 2 },
    mouth: { x: 11, y: 10, w: 2 },
    lidColor: '#e8c1a4',
    lashColor: '#131829',
  },
  spirit: {
    leftEye: { x: 8, y: 6, w: 2, h: 1 },
    rightEye: { x: 14, y: 6, w: 2, h: 1 },
    browY: 5,
    lidColor: '#1e283d',
    lashColor: '#090c16',
    isSpirit: true,
  },
  orin: {
    lidColor: '#2f3f5c',
    lashColor: '#090c16',
    isSpirit: true,
  },
  narrator: {
    lidColor: '#1e283d',
    lashColor: '#090c16',
  },
};

const PORTRAIT_CACHE = new Map<string, HTMLCanvasElement>();

function getCompiledPortrait(voice: VoiceId): HTMLCanvasElement {
  const cached = PORTRAIT_CACHE.get(voice);
  if (cached) return cached;

  const map: Record<VoiceId, string[]> = {
    nio: PORTRAIT_NIO,
    auren: PORTRAIT_AUREN,
    maren: PORTRAIT_MAREN,
    pip: PORTRAIT_PIP,
    talia: PORTRAIT_TALIA,
    corin: PORTRAIT_CORIN,
    sable: PORTRAIT_SABLE,
    orin: PORTRAIT_ORIN,
    spirit: PORTRAIT_SPIRIT,
    narrator: PORTRAIT_LANTERN,
  };
  const rows = map[voice] ?? PORTRAIT_LANTERN;
  const c = document.createElement('canvas');
  c.width = 24;
  c.height = 24;
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y];
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      if (ch === '.' || ch === ' ') continue;
      const col = PIXEL_PALETTE[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  PORTRAIT_CACHE.set(voice, c);
  return c;
}

export function drawPortrait(
  canvas: HTMLCanvasElement,
  voice: VoiceId,
  expression: Expression = 'neutral',
  time = 0,
  isTalking = false
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const lm = FACE_LANDMARKS[voice] ?? FACE_LANDMARKS.narrator;

  // 1. Expression-reactive atmospheric backdrop
  const bg = ctx.createRadialGradient(w * 0.52, h * 0.44, 4, w * 0.5, h * 0.5, w * 0.7);
  if (expression === 'radiant') {
    bg.addColorStop(0, 'rgba(255, 244, 198, 0.55)');
    bg.addColorStop(0.42, 'rgba(236, 192, 110, 0.35)');
    bg.addColorStop(0.75, 'rgba(84, 132, 196, 0.22)');
    bg.addColorStop(1, '#090e1c');
  } else if (expression === 'fading') {
    bg.addColorStop(0, 'rgba(130, 172, 224, 0.24)');
    bg.addColorStop(0.55, 'rgba(42, 54, 88, 0.25)');
    bg.addColorStop(1, '#050811');
  } else if (expression === 'sad') {
    bg.addColorStop(0, 'rgba(92, 134, 192, 0.26)');
    bg.addColorStop(0.55, 'rgba(20, 30, 54, 0.48)');
    bg.addColorStop(1, '#060912');
  } else if (expression === 'determined') {
    bg.addColorStop(0, 'rgba(236, 152, 74, 0.34)');
    bg.addColorStop(0.5, 'rgba(44, 34, 58, 0.45)');
    bg.addColorStop(1, '#080b14');
  } else if (expression === 'warm') {
    bg.addColorStop(0, 'rgba(246, 198, 122, 0.34)');
    bg.addColorStop(0.55, 'rgba(54, 44, 62, 0.4)');
    bg.addColorStop(1, '#080c17');
  } else if (voice === 'auren') {
    bg.addColorStop(0, 'rgba(236, 192, 110, 0.38)');
    bg.addColorStop(0.55, 'rgba(54, 96, 152, 0.24)');
    bg.addColorStop(1, '#080c17');
  } else if (voice === 'spirit' || voice === 'orin') {
    bg.addColorStop(0, 'rgba(110, 176, 237, 0.3)');
    bg.addColorStop(1, '#080c17');
  } else {
    bg.addColorStop(0, 'rgba(218, 158, 86, 0.25)');
    bg.addColorStop(0.55, 'rgba(28, 39, 64, 0.45)');
    bg.addColorStop(1, '#080c17');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 2. Ambient particles tuned by expression
  const pCount = expression === 'radiant' ? 8 : expression === 'determined' ? 6 : 4;
  for (let i = 0; i < pCount; i++) {
    const speed = expression === 'determined' ? 22 : expression === 'radiant' ? 16 : 11;
    const px = (i * 29 + time * (expression === 'fading' ? 4 : 8)) % w;
    const py = h - ((i * 23 + time * speed) % h);
    if (expression === 'radiant') {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 248, 214, 0.85)' : 'rgba(204, 234, 255, 0.72)';
      const sx = Math.floor(px);
      const sy = Math.floor(py);
      ctx.fillRect(sx, sy, 2, 2);
      if (i % 3 === 0) {
        ctx.fillRect(sx - 2, sy, 6, 1);
        ctx.fillRect(sx, sy - 2, 1, 6);
      }
    } else if (expression === 'determined') {
      ctx.fillStyle = 'rgba(246, 176, 86, 0.58)';
      ctx.fillRect(Math.floor(px), Math.floor(py), 2, 3);
    } else if (expression === 'fading') {
      ctx.fillStyle = 'rgba(182, 218, 255, 0.42)';
      ctx.fillRect(Math.floor(px), Math.floor(py), 2, 2);
    } else {
      ctx.fillStyle =
        voice === 'auren' || voice === 'spirit'
          ? 'rgba(204, 234, 255, 0.45)'
          : 'rgba(236, 192, 110, 0.35)';
      ctx.fillRect(Math.floor(px), Math.floor(py), 2, 2);
    }
  }

  const sprite = getCompiledPortrait(voice);
  const bob = Math.round(Math.sin(time * (expression === 'surprised' ? 3.5 : 2.1)) * (expression === 'fading' ? 1.8 : 1.2));
  const scale = Math.max(1, Math.floor(Math.min(w, h) / 24));
  const drawSize = 24 * scale;
  const dx = Math.floor((w - drawSize) / 2);
  const dy = Math.floor((h - drawSize) / 2) + bob + 2;

  const pxRect = (gx: number, gy: number, gw: number, gh: number) => {
    ctx.fillRect(dx + gx * scale, dy + gy * scale, gw * scale, gh * scale);
  };

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Radiant halo bloom behind portrait
  if (expression === 'radiant') {
    const halo = ctx.createRadialGradient(w * 0.5, h * 0.42, 4, w * 0.5, h * 0.42, w * 0.46);
    halo.addColorStop(0, 'rgba(255, 248, 214, 0.52)');
    halo.addColorStop(0.55, 'rgba(236, 192, 110, 0.18)');
    halo.addColorStop(1, 'rgba(236, 192, 110, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.42, w * 0.46, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fading translucency & subtle memory-dissolve drift
  if (expression === 'fading') {
    ctx.globalAlpha = 0.56 + Math.sin(time * 3.2) * 0.14;
  }

  ctx.drawImage(sprite, dx, dy, drawSize, drawSize);

  // 3. Accurate per-character periodic blink (disabled during surprised wide-eye reaction)
  const blink =
    expression !== 'surprised' &&
    lm.leftEye !== undefined &&
    lm.rightEye !== undefined &&
    Math.sin(time * 0.85) > 0.962;

  if (blink && lm.leftEye && lm.rightEye) {
    const drawLid = (eye: EyeBox) => {
      ctx.fillStyle = lm.lidColor;
      pxRect(eye.x, eye.y, eye.w, eye.h);
      ctx.fillStyle = lm.lashColor;
      pxRect(eye.x, eye.y + eye.h - 1, eye.w, 1);
    };
    drawLid(lm.leftEye);
    drawLid(lm.rightEye);
  }

  // 4. Distinct expression overlays mapped precisely onto each character's facial landmarks
  if (expression === 'warm') {
    // Rosy cheek blush + gentle warm eye smile sheen
    if (lm.leftCheek && lm.rightCheek) {
      ctx.fillStyle = 'rgba(228, 122, 110, 0.42)';
      pxRect(lm.leftCheek.x, lm.leftCheek.y, lm.leftCheek.w, 1);
      pxRect(lm.rightCheek.x, lm.rightCheek.y, lm.rightCheek.w, 1);
    }
    if (!blink && lm.leftEye && lm.rightEye && !lm.isSpirit) {
      // Soft upturned happy cheek-lift under eye corner
      ctx.fillStyle = 'rgba(255, 241, 189, 0.65)';
      pxRect(lm.leftEye.x, lm.leftEye.y + lm.leftEye.h - 1, 1, 1);
      pxRect(lm.rightEye.x + lm.rightEye.w - 1, lm.rightEye.y + lm.rightEye.h - 1, 1, 1);
    }
    if (lm.mouth) {
      ctx.fillStyle = 'rgba(138, 76, 68, 0.55)';
      pxRect(lm.mouth.x, lm.mouth.y, lm.mouth.w, 1);
    }
    // Warm golden rim wash
    ctx.fillStyle = 'rgba(246, 206, 130, 0.1)';
    ctx.fillRect(0, 0, w, h);
  } else if (expression === 'sad') {
    // Cool downcast brow + inner-raised melancholy brows + glistening teardrop!
    if (lm.leftEye && lm.rightEye && lm.browY !== undefined) {
      ctx.fillStyle = 'rgba(15, 22, 42, 0.55)';
      // Slanted sad brows (outer edge lower, inner edge lifted)
      pxRect(lm.leftEye.x, lm.browY + 1, 1, 1);
      pxRect(lm.leftEye.x + Math.max(0, lm.leftEye.w - 1), lm.browY, 1, 1);
      pxRect(lm.rightEye.x, lm.browY, 1, 1);
      pxRect(lm.rightEye.x + Math.max(0, lm.rightEye.w - 1), lm.browY + 1, 1, 1);

      // Tiny glistening pixel tear at outer corner of left eye
      const tearY = lm.leftEye.y + lm.leftEye.h + (Math.sin(time * 2.5) > 0.35 ? 1 : 0);
      ctx.fillStyle = 'rgba(196, 232, 255, 0.85)';
      pxRect(lm.leftEye.x, Math.min(22, tearY), 1, 1);
    }
    ctx.fillStyle = 'rgba(16, 28, 56, 0.18)';
    ctx.fillRect(0, 0, w, h);
  } else if (expression === 'surprised') {
    // Wide bright eyes + lifted brows + subtle gasp mouth (or shock sparkles for spirits/Orin)
    if (lm.leftEye && lm.rightEye) {
      ctx.fillStyle = '#fff9e6';
      pxRect(lm.leftEye.x, lm.leftEye.y, lm.leftEye.w, lm.leftEye.h);
      pxRect(lm.rightEye.x, lm.rightEye.y, lm.rightEye.w, lm.rightEye.h);
      // Focused dark pupil center
      ctx.fillStyle = lm.isSpirit ? '#6bb2f0' : '#090c16';
      pxRect(lm.leftEye.x + (lm.leftEye.w > 1 ? 1 : 0), lm.leftEye.y, 1, 1);
      pxRect(lm.rightEye.x, lm.rightEye.y, 1, 1);
      if (lm.browY !== undefined && lm.browY > 1) {
        ctx.fillStyle = lm.isSpirit ? '#cdeaff' : lm.lashColor;
        pxRect(lm.leftEye.x, lm.browY - 1, lm.leftEye.w, 1);
        pxRect(lm.rightEye.x, lm.browY - 1, lm.rightEye.w, 1);
      }
    }
    if (lm.mouth) {
      ctx.fillStyle = '#45242d';
      pxRect(lm.mouth.x, lm.mouth.y, Math.min(2, lm.mouth.w), 2);
      ctx.fillStyle = '#090c16';
      pxRect(lm.mouth.x, lm.mouth.y, 1, 1);
    }
    // Crisp surprise exclamation accent ticks near top corners
    ctx.fillStyle = 'rgba(255, 241, 189, 0.72)';
    pxRect(2, 2, 1, 2);
    pxRect(4, 1, 1, 1);
    pxRect(21, 2, 1, 2);
    pxRect(19, 1, 1, 1);
  } else if (expression === 'determined') {
    // Focused furrowed inward-slanted brows + intense eye glint + brass rim resolve
    if (lm.leftEye && lm.rightEye && lm.browY !== undefined) {
      ctx.fillStyle = lm.isSpirit ? '#e6ae54' : lm.lashColor;
      pxRect(lm.leftEye.x, lm.browY, 1, 1);
      pxRect(lm.leftEye.x + Math.max(0, lm.leftEye.w - 1), lm.browY + 1, 1, 1);
      pxRect(lm.rightEye.x, lm.browY + 1, 1, 1);
      pxRect(lm.rightEye.x + Math.max(0, lm.rightEye.w - 1), lm.browY, 1, 1);
      if (!blink) {
        ctx.fillStyle = 'rgba(255, 241, 189, 0.9)';
        pxRect(lm.leftEye.x + (lm.leftEye.w > 1 ? 1 : 0), lm.leftEye.y + lm.leftEye.h - 1, 1, 1);
        pxRect(lm.rightEye.x, lm.rightEye.y + lm.rightEye.h - 1, 1, 1);
      }
    }
    // Subtle warm brass edge-glow border along bottom/sides
    const edge = ctx.createLinearGradient(0, h, 0, h * 0.45);
    edge.addColorStop(0, 'rgba(236, 166, 76, 0.28)');
    edge.addColorStop(1, 'rgba(236, 166, 76, 0)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, w, h);
  } else if (expression === 'radiant') {
    // Sparkling eye catchlights + sunlit warm-gold bloom + drifting star glints
    if (!blink && lm.leftEye && lm.rightEye) {
      ctx.fillStyle = '#fff9e6';
      pxRect(lm.leftEye.x, lm.leftEye.y, 1, 1);
      pxRect(lm.rightEye.x + lm.rightEye.w - 1, lm.rightEye.y, 1, 1);
    }
    if (lm.leftCheek && lm.rightCheek) {
      ctx.fillStyle = 'rgba(246, 178, 128, 0.34)';
      pxRect(lm.leftCheek.x, lm.leftCheek.y, lm.leftCheek.w, 1);
      pxRect(lm.rightCheek.x, lm.rightCheek.y, lm.rightCheek.w, 1);
    }
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.16 + Math.sin(time * 3.4) * 0.06;
    ctx.fillStyle = `rgba(255, 236, 176, ${pulse})`;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  } else if (expression === 'fading') {
    // Ethereal cool dissolve bands + drifting translucent memory pixels rising off silhouette
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(104, 158, 224, 0.18)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const mx = 4 + ((i * 5 + Math.floor(time * 2)) % 16);
      const my = 20 - Math.floor((time * 4 + i * 4) % 18);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(205, 234, 255, 0.55)' : 'rgba(110, 176, 237, 0.42)';
      pxRect(mx, my, 1, 1);
    }
    // Subtle dark scanline fade at the base of the bust
    const fadeBase = ctx.createLinearGradient(0, h * 0.65, 0, h);
    fadeBase.addColorStop(0, 'rgba(6, 10, 22, 0)');
    fadeBase.addColorStop(1, 'rgba(6, 10, 22, 0.65)');
    ctx.fillStyle = fadeBase;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);
  }

  // 5. Dialogue speaking animation (stops cleanly when isTalking is false)
  if (isTalking) {
    if (lm.isSpirit) {
      // Softly pulse Auren / Spirit / Orin inner eye and halo luminance while speaking
      const speakPulse = 0.5 + 0.5 * Math.sin(time * Math.PI * 5.2);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const haloR = w * (0.34 + speakPulse * 0.08);
      const hg = ctx.createRadialGradient(w * 0.5, h * 0.34, 2, w * 0.5, h * 0.34, haloR);
      if (voice === 'auren') {
        hg.addColorStop(0, `rgba(255, 246, 206, ${0.26 + speakPulse * 0.22})`);
        hg.addColorStop(0.55, `rgba(110, 176, 237, ${0.12 + speakPulse * 0.1})`);
        hg.addColorStop(1, 'rgba(110, 176, 237, 0)');
      } else if (voice === 'orin') {
        hg.addColorStop(0, `rgba(236, 192, 110, ${0.24 + speakPulse * 0.2})`);
        hg.addColorStop(1, 'rgba(236, 192, 110, 0)');
      } else {
        hg.addColorStop(0, `rgba(205, 234, 255, ${0.26 + speakPulse * 0.22})`);
        hg.addColorStop(1, 'rgba(110, 176, 237, 0)');
      }
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.34, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Inner eye / clock-center luminance glint
      if (!blink && lm.leftEye && lm.rightEye) {
        ctx.fillStyle = `rgba(255, 252, 232, ${0.45 + speakPulse * 0.5})`;
        pxRect(lm.leftEye.x, lm.leftEye.y, lm.leftEye.w, lm.leftEye.h);
        pxRect(lm.rightEye.x, lm.rightEye.y, lm.rightEye.w, lm.rightEye.h);
      } else if (voice === 'orin') {
        ctx.fillStyle = `rgba(255, 244, 198, ${0.4 + speakPulse * 0.45})`;
        pxRect(11, 5, 2, 2);
      }
      ctx.restore();
    } else if (lm.mouth && expression !== 'surprised') {
      // Crisp 5.4 Hz stepped pixel mouth open/closed toggle for human speakers
      const step = Math.floor(time * 5.4) % 3;
      if (step === 1) {
        // Half-open speaking mouth
        ctx.fillStyle = '#45242d';
        pxRect(lm.mouth.x, lm.mouth.y, lm.mouth.w, 1);
      } else if (step === 2) {
        // Open speaking mouth with warm lower-lip highlight
        ctx.fillStyle = '#2b141b';
        pxRect(lm.mouth.x, lm.mouth.y, lm.mouth.w, 2);
        ctx.fillStyle = '#8f525e';
        pxRect(lm.mouth.x, lm.mouth.y + 1, lm.mouth.w, 1);
      }
    }
  }

  ctx.restore();
}
