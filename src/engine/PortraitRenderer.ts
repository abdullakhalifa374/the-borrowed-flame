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
  time = 0
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Moody lantern-lit portrait backdrop matching the unified palette
  const bg = ctx.createRadialGradient(w * 0.52, h * 0.44, 6, w * 0.5, h * 0.5, w * 0.68);
  if (voice === 'auren') {
    bg.addColorStop(0, expression === 'fading' ? 'rgba(130, 186, 240, 0.32)' : 'rgba(236, 192, 110, 0.38)');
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

  // Subtle floating dust / starlight particles inside portrait frame
  for (let i = 0; i < 4; i++) {
    const px = ((i * 29 + time * 8) % w);
    const py = h - ((i * 23 + time * 12) % h);
    ctx.fillStyle = voice === 'auren' || voice === 'spirit' ? 'rgba(204, 234, 255, 0.45)' : 'rgba(236, 192, 110, 0.35)';
    ctx.fillRect(Math.floor(px), Math.floor(py), 2, 2);
  }

  const sprite = getCompiledPortrait(voice);
  const bob = Math.round(Math.sin(time * 2.1) * 1.2);
  const scale = Math.floor(Math.min(w, h) / 24);
  const drawSize = 24 * scale;
  const dx = Math.floor((w - drawSize) / 2);
  const dy = Math.floor((h - drawSize) / 2) + bob + 2;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (expression === 'fading') ctx.globalAlpha = 0.68 + Math.sin(time * 3) * 0.1;
  ctx.drawImage(sprite, dx, dy, drawSize, drawSize);

  // Subtle expression pixel overlays (blink, sad brow, warm blush, surprised eyes)
  const blink = Math.sin(time * 0.85) > 0.965;
  if (blink && voice !== 'narrator' && voice !== 'orin') {
    ctx.fillStyle = voice === 'auren' || voice === 'spirit' ? '#2f3f5c' : '#d6ab8c';
    ctx.fillRect(dx + 8 * scale, dy + 8 * scale, 2 * scale, scale);
    ctx.fillRect(dx + 14 * scale, dy + 8 * scale, 2 * scale, scale);
  } else if (expression === 'warm' && (voice === 'nio' || voice === 'pip' || voice === 'talia' || voice === 'sable')) {
    ctx.fillStyle = 'rgba(218, 122, 108, 0.32)';
    ctx.fillRect(dx + 7 * scale, dy + 10 * scale, 2 * scale, scale);
    ctx.fillRect(dx + 15 * scale, dy + 10 * scale, 2 * scale, scale);
  } else if (expression === 'sad' && voice !== 'narrator') {
    // Soft downcast shadow over upper brow
    ctx.fillStyle = 'rgba(9, 12, 22, 0.35)';
    ctx.fillRect(dx + 7 * scale, dy + 7 * scale, 10 * scale, scale);
  }
  ctx.restore();
}
