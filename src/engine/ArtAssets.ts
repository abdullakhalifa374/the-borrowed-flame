import { FloorTheme } from '../types';

// Strictly limited, cohesive "Moonlit Ink & Warm Brass" palette
export const PAL = {
  ink: '#080b14',
  inkSoft: '#101626',
  slateDark: '#192236',
  slateMid: '#25324c',
  slateLight: '#394b6b',
  slateHi: '#53688c',
  mossDark: '#1d323b',
  mossMid: '#2e4e54',
  mossLight: '#497375',
  woodDark: '#2c201e',
  woodMid: '#46332c',
  woodLight: '#684c3e',
  woodHi: '#8a6854',
  brassDark: '#7a4f25',
  brassMid: '#c4863c',
  brassLight: '#ecc06e',
  brassHi: '#fff0c4',
  soulDeep: '#3b6ca8',
  soulMid: '#6eb0ed',
  soulHi: '#d4eeff',
  parchment: '#f2e8d5',
  ashRose: '#5c3c44',
  glassViolet: '#7c6fa8',
  glassLavender: '#bfb5e6',
} as const;

// Deterministic PRNG for consistent handcrafted surface grain
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class ArtAtlas {
  private floorPatterns = new Map<string, CanvasPattern | null>();
  private propSprites = new Map<string, HTMLCanvasElement>();

  public getFloorPattern(ctx: CanvasRenderingContext2D, theme: FloorTheme, epilogue: boolean): CanvasPattern | null {
    const key = `${theme}_${epilogue ? 'dawn' : 'dusk'}`;
    if (this.floorPatterns.has(key)) return this.floorPatterns.get(key) ?? null;

    const tile = this.buildFloorTile(theme, epilogue);
    const pat = ctx.createPattern(tile, 'repeat');
    this.floorPatterns.set(key, pat);
    return pat;
  }

  public getPropSprite(key: string, builder: () => HTMLCanvasElement): HTMLCanvasElement {
    const cached = this.propSprites.get(key);
    if (cached) return cached;
    const built = builder();
    this.propSprites.set(key, built);
    return built;
  }

  private buildFloorTile(theme: FloorTheme, epilogue: boolean): HTMLCanvasElement {
    const c = document.createElement('canvas');
    const size = theme === 'wharf_wood' || theme === 'teahouse_wood' ? 192 : 160;
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;
    const rand = mulberry32(theme.length * 9173 + (epilogue ? 51 : 17));

    if (theme === 'cellar_stone' || theme === 'viaduct_stone' || theme === 'archive_tile') {
      // Hand-hewn damp flagstones with beveled edges, mortar seams, cracks & lichen speckles
      const mortar = theme === 'viaduct_stone' ? '#0e1624' : '#101522';
      const stones =
        theme === 'viaduct_stone'
          ? ['#1a263a', '#1f2d42', '#23334a', '#172235']
          : theme === 'archive_tile'
          ? ['#1e2336', '#242a40', '#293048', '#1b2030']
          : ['#182032', '#1e273c', '#222d44', '#161d2e'];

      ctx.fillStyle = mortar;
      ctx.fillRect(0, 0, size, size);

      const rows = 4;
      const rowH = size / rows;
      for (let r = 0; r < rows; r++) {
        const cols = 2;
        const colW = size / cols;
        const offset = (r % 2) * (colW * 0.5);
        for (let k = -1; k <= cols; k++) {
          const x = k * colW + offset + 2;
          const y = r * rowH + 2;
          const w = colW - 4;
          const h = rowH - 4;
          const base = stones[Math.floor(rand() * stones.length)];

          ctx.fillStyle = base;
          ctx.beginPath();
          ctx.roundRect(x, y, w, h, 3);
          ctx.fill();

          // Subtle top-left bevel highlight & bottom-right shadow
          ctx.strokeStyle = 'rgba(138, 168, 212, 0.11)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(x + 2, y + h - 2);
          ctx.lineTo(x + 2, y + 2);
          ctx.lineTo(x + w - 2, y + 2);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(5, 8, 16, 0.45)';
          ctx.beginPath();
          ctx.moveTo(x + w - 1.5, y + 3);
          ctx.lineTo(x + w - 1.5, y + h - 1.5);
          ctx.lineTo(x + 3, y + h - 1.5);
          ctx.stroke();

          // Occasional fine stone crack or damp moss speck
          if (rand() < 0.35) {
            ctx.strokeStyle = 'rgba(8, 11, 20, 0.52)';
            ctx.lineWidth = 1;
            const cx = x + 12 + rand() * (w - 24);
            const cy = y + 8 + rand() * (h - 16);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + (rand() - 0.5) * 16, cy + (rand() - 0.5) * 10);
            ctx.stroke();
          }
          if (rand() < 0.28 && theme === 'cellar_stone') {
            ctx.fillStyle = 'rgba(52, 92, 96, 0.25)';
            ctx.beginPath();
            ctx.arc(x + rand() * w, y + rand() * h, 2 + rand() * 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    } else if (theme === 'wharf_wood' || theme === 'teahouse_wood') {
      // Handcrafted weathered timber planks with grain streaks, bevels, and iron nail heads
      const isTea = theme === 'teahouse_wood';
      const seam = epilogue ? '#2a201b' : '#10121b';
      const tones = epilogue
        ? ['#6e5746', '#634d3e', '#755e4c', '#5a4638']
        : isTea
        ? ['#3f2b24', '#473128', '#38251f', '#4e372c']
        : ['#252936', '#2b3040', '#232834', '#2e3343'];

      ctx.fillStyle = seam;
      ctx.fillRect(0, 0, size, size);

      const plankH = 24;
      for (let y = 0; y < size; y += plankH) {
        const splitX = Math.floor(rand() * 110) + 36;
        const segments = [
          { x: 0, w: splitX - 2 },
          { x: splitX, w: size - splitX },
        ];
        for (const seg of segments) {
          ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
          ctx.fillRect(seg.x + 1, y + 1, seg.w - 2, plankH - 2);

          // Top lip catchlight
          ctx.fillStyle = epilogue ? 'rgba(255, 232, 190, 0.14)' : 'rgba(180, 204, 238, 0.08)';
          ctx.fillRect(seg.x + 1, y + 1, seg.w - 2, 1.5);

          // Wood grain lines
          ctx.strokeStyle = 'rgba(8, 10, 18, 0.22)';
          ctx.lineWidth = 1;
          for (let g = 0; g < 2; g++) {
            const gy = y + 6 + g * 8 + (rand() - 0.5) * 3;
            ctx.beginPath();
            ctx.moveTo(seg.x + 4, gy);
            ctx.quadraticCurveTo(seg.x + seg.w * 0.5, gy + (rand() - 0.5) * 3, seg.x + seg.w - 4, gy);
            ctx.stroke();
          }

          // Iron nail heads near plank ends
          if (seg.w > 28) {
            ctx.fillStyle = 'rgba(10, 12, 20, 0.65)';
            ctx.beginPath();
            ctx.arc(seg.x + 6, y + 7, 1.4, 0, Math.PI * 2);
            ctx.arc(seg.x + 6, y + plankH - 7, 1.4, 0, Math.PI * 2);
            ctx.arc(seg.x + seg.w - 6, y + 7, 1.4, 0, Math.PI * 2);
            ctx.arc(seg.x + seg.w - 6, y + plankH - 7, 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    } else if (theme === 'village_cobble' || theme === 'hearth_hall') {
      const mortar = epilogue ? '#3b302a' : '#181318';
      const stones = epilogue
        ? ['#756254', '#695649', '#7f6c5d', '#625146']
        : theme === 'hearth_hall'
        ? ['#312124', '#382629', '#2b1c1f']
        : ['#30272c', '#382e33', '#2b2328', '#3e3338'];
      ctx.fillStyle = mortar;
      ctx.fillRect(0, 0, size, size);
      const step = 32;
      for (let r = 0; r < size / step; r++) {
        for (let col = -1; col <= size / step; col++) {
          const x = col * step + (r % 2) * 16 + 2;
          const y = r * step + 2;
          ctx.fillStyle = stones[Math.floor(rand() * stones.length)];
          ctx.beginPath();
          ctx.roundRect(x, y, step - 4, step - 4, 6);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 224, 178, 0.06)';
          ctx.fillRect(x + 4, y + 2, step - 12, 2);
        }
      }
    } else if (theme === 'reed_marsh') {
      ctx.fillStyle = epilogue ? '#2f4a43' : '#15252e';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 48; i++) {
        const x = rand() * size;
        const y = rand() * size;
        ctx.fillStyle = rand() < 0.5 ? 'rgba(54, 92, 92, 0.25)' : 'rgba(12, 24, 34, 0.35)';
        ctx.beginPath();
        ctx.ellipse(x, y, 8 + rand() * 14, 4 + rand() * 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme === 'orchard_glass') {
      ctx.fillStyle = '#1e1d36';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = 'rgba(191, 181, 230, 0.12)';
      ctx.lineWidth = 1;
      for (let x = 0; x < size; x += 40) {
        for (let y = 0; y < size; y += 40) {
          ctx.fillStyle = (x / 40 + y / 40) % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'rgba(110,98,168,0.04)';
          ctx.fillRect(x + 1, y + 1, 38, 38);
          ctx.strokeRect(x, y, 40, 40);
        }
      }
    } else {
      // Cathedral water, crypt obsidian, quiet sea
      ctx.fillStyle = theme === 'crypt_obsidian' ? '#0b1020' : '#0d172e';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = 'rgba(132, 197, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let y = 16; y < size; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.quadraticCurveTo(size * 0.5, y + 4, size, y);
        ctx.stroke();
      }
    }

    // Subtle organic surface grain across every tile so nothing feels flat plastic
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = rand() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(Math.floor(rand() * size), Math.floor(rand() * size), 2, 2);
    }

    return c;
  }
}

// Helper for crisp dark-ink outlined shapes with consistent 2px line weight
export function inkStyle(ctx: CanvasRenderingContext2D, lineWidth = 2): void {
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}
