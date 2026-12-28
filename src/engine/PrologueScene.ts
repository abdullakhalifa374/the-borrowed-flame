import { PAL } from './ArtAssets';
import { PIXEL_PALETTE, SpriteLibrary } from './SpriteSheet';

export interface PrologueSlide {
  kicker: string;
  text: string;
  scene: 'frozen_sun' | 'five_bells' | 'nio_wharf' | 'the_fall';
}

export const PROLOGUE_SLIDES: PrologueSlide[] = [
  {
    kicker: 'I · THE LONG DUSK',
    text: 'For longer than anyone in the Vale can remember, the sun has hung frozen one hand-width above the western sea.\nNever setting. Never rising. Holding the whole valley inside a single, quiet evening.',
    scene: 'frozen_sun',
  },
  {
    kicker: 'II · THE FIVE SILENT BELLS',
    text: 'Old stories say five bronze bells once rang across the coast to close each finished day and welcome the morning.\nLong ago, every bell went silent, and the people of the Vale forgot how to let yesterday end.',
    scene: 'five_bells',
  },
  {
    kicker: 'III · THE HARBOR COURIER',
    text: 'At the harbor\'s edge, a quiet young courier named Nio hurried along the fog-bound docks.\nNot a hero, nor a scholar, only an apprentice trying to cross the old south wharf before the evening squall broke.',
    scene: 'nio_wharf',
  },
  {
    kicker: 'IV · BENEATH THE PILINGS',
    text: 'Halfway across the slick cedar planks, the rotted timber gave way beneath Nio\'s boots.\nNio fell into the flooded cellar below, landing beside a cracked brass lantern still burning softly in the dark water...',
    scene: 'the_fall',
  },
];

// Dedicated 16x20 handcrafted pixel-art cracked brass lantern with twin flames for Slide 4
const PROLOGUE_LANTERN_GRID = [
  '.....kkkkkk.....',
  '....kAAAAAAk....',
  '...kAAkkkkAAk...',
  '...kAk....kAk...',
  '..kkAAkkkkAAkk..',
  '.kAAAAAAAAAAAAk.',
  'kAAssssssssssAAk',
  'kAAAAAAAAAAAAAAk',
  'kAksAAysszUUskAk',
  'kAksAYYssUzzUkAk',
  'kAksAYYYsUYYUkAk',
  'kAksAYYYkUYYUkAk',
  'kAksAAYykUzzUkAk',
  'kAkssyykkzUUskAk',
  'kAksssksssssskAk',
  'kAAAAAAAAAAAAAAk',
  'kAAssssssssssAAk',
  'kAAAAAAAAAAAAAAk',
  '.kkkkkkkkkkkkkk.',
  '................',
];

function buildPrologueLantern(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 20;
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < PROLOGUE_LANTERN_GRID.length; y++) {
    const row = PROLOGUE_LANTERN_GRID[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const col = PIXEL_PALETTE[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

export class PrologueRenderer {
  private sprites = new SpriteLibrary();
  private lanternSprite: HTMLCanvasElement | null = null;
  private time = 0;

  private getLantern(): HTMLCanvasElement {
    if (!this.lanternSprite) this.lanternSprite = buildPrologueLantern();
    return this.lanternSprite;
  }

  public render(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, slideIndex: number): void {
    this.time += dt;
    const slide = PROLOGUE_SLIDES[slideIndex] ?? PROLOGUE_SLIDES[0];

    // Deep atmospheric letterboxed backdrop
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, w, h);

    // Responsive DOM-measured framing so illustration NEVER overlaps Skip button or .prologue-panel
    let topMargin = Math.max(48, Math.min(64, h * 0.1));
    let bottomEdge = h - Math.min(280, Math.max(198, h * 0.39));

    if (typeof document !== 'undefined') {
      const skip = document.querySelector('.prologue-skip') as HTMLElement | null;
      const panel = document.querySelector('.prologue-panel') as HTMLElement | null;
      if (skip) {
        const sb = skip.getBoundingClientRect().bottom;
        if (sb > 16 && sb < h * 0.3) topMargin = sb + 10;
      }
      if (panel) {
        const pt = panel.getBoundingClientRect().top;
        if (pt > topMargin + 60 && pt < h) bottomEdge = pt - 12;
      }
    }

    const availH = Math.max(90, bottomEdge - topMargin);
    const frameW = Math.min(720, Math.max(240, w - 28));
    const frameH = Math.min(340, Math.round(availH));
    const fx = Math.round((w - frameW) / 2);
    const fy = Math.round(topMargin + Math.max(0, (availH - frameH) * 0.48));

    ctx.save();
    ctx.beginPath();
    ctx.rect(fx, fy, frameW, frameH);
    ctx.clip();

    if (slide.scene === 'frozen_sun') {
      this.drawFrozenSun(ctx, fx, fy, frameW, frameH);
    } else if (slide.scene === 'five_bells') {
      this.drawFiveBells(ctx, fx, fy, frameW, frameH);
    } else if (slide.scene === 'nio_wharf') {
      this.drawNioWharf(ctx, fx, fy, frameW, frameH);
    } else {
      this.drawTheFall(ctx, fx, fy, frameW, frameH);
    }

    // Painterly inner vignette
    const vig = ctx.createRadialGradient(
      fx + frameW / 2,
      fy + frameH / 2,
      frameH * 0.28,
      fx + frameW / 2,
      fy + frameH / 2,
      frameW * 0.68
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(4,6,13,0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(fx, fy, frameW, frameH);
    ctx.restore();

    // Handcrafted double-bevel brass illustration border with corner pips
    ctx.strokeStyle = 'rgba(236, 192, 110, 0.58)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(fx, fy, frameW, frameH);
    ctx.strokeStyle = 'rgba(236, 192, 110, 0.18)';
    ctx.strokeRect(fx + 5, fy + 5, frameW - 10, frameH - 10);
    ctx.fillStyle = PAL.brassLight;
    ctx.fillRect(fx + 3, fy + 3, 4, 4);
    ctx.fillRect(fx + frameW - 7, fy + 3, 4, 4);
    ctx.fillRect(fx + 3, fy + frameH - 7, 4, 4);
    ctx.fillRect(fx + frameW - 7, fy + frameH - 7, 4, 4);
  }

  private drawFrozenSun(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const px = 4; // Crisp 4px HD-2D pixel grid alignment
    const horizon = Math.round((y + h * 0.66) / px) * px;

    // Stepped pixel-art twilight sky bands (Moonlit Ink & Warm Brass)
    const skyBands = ['#070b18', '#0d152a', '#16203d', '#242648', '#423149', '#6e4547', '#9c624b'];
    const skyH = horizon - y;
    const bandH = Math.ceil(skyH / skyBands.length);
    for (let i = 0; i < skyBands.length; i++) {
      ctx.fillStyle = skyBands[i];
      ctx.fillRect(x, y + i * bandH, w, bandH + 1);
      // Subtle 1-row pixel dither seam between sky bands
      if (i > 0) {
        ctx.fillStyle = skyBands[i - 1];
        for (let dx = x + ((i * px) % (px * 2)); dx < x + w; dx += px * 2) {
          ctx.fillRect(dx, y + i * bandH, px, px);
        }
      }
    }

    // Sea backdrop below horizon
    const seaGrad = ctx.createLinearGradient(0, horizon, 0, y + h);
    seaGrad.addColorStop(0, '#131d36');
    seaGrad.addColorStop(0.55, '#0b1224');
    seaGrad.addColorStop(1, '#050812');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(x, horizon, w, y + h - horizon);

    // Crisp pixel stars in upper twilight sky
    for (let i = 0; i < 34; i++) {
      const sx = x + Math.floor((((i * 173.1) % 1) * w) / px) * px;
      const sy = y + Math.floor((((i * 71.7) % 1) * (skyH * 0.62)) / px) * px;
      const tw = 0.3 + 0.7 * Math.sin(this.time * (1.2 + (i % 4) * 0.3) + i * 2.1);
      ctx.fillStyle = i % 5 === 0 ? `rgba(236, 192, 110, ${tw * 0.75})` : `rgba(205, 234, 255, ${tw * 0.72})`;
      ctx.fillRect(sx, sy, px * 0.75, px * 0.75);
    }

    // Frozen twilight sun glow + crisp stepped pixel sun disc
    const sx = Math.round((x + w * 0.5) / px) * px;
    const sy = horizon - 20;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 140);
    glow.addColorStop(0, 'rgba(255, 240, 192, 0.92)');
    glow.addColorStop(0.28, 'rgba(236, 178, 96, 0.42)');
    glow.addColorStop(0.65, 'rgba(138, 86, 78, 0.12)');
    glow.addColorStop(1, 'rgba(236, 178, 96, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, 140, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pixel-stepped sun disc
    const sunR = 20;
    for (let dy = -sunR; dy <= sunR; dy += px) {
      const span = Math.round(Math.sqrt(Math.max(0, sunR * sunR - dy * dy)) / px) * px;
      ctx.fillStyle = dy < -4 ? '#fff9e6' : dy < 8 ? '#fff1bd' : '#ecc06e';
      ctx.fillRect(sx - span, sy + dy, span * 2, px);
    }

    // Pixel-stepped coastal headlands & distant silent belfry silhouette on right cliff
    ctx.fillStyle = '#090e1c';
    for (let cx = x; cx < x + w * 0.38; cx += px) {
      const t = (cx - x) / (w * 0.38);
      const ch = Math.round((Math.sin(t * Math.PI * 0.85) * 44 + (1 - t) * 20) / px) * px;
      ctx.fillRect(cx, horizon - ch, px, ch);
    }
    for (let cx = Math.floor((x + w * 0.62) / px) * px; cx < x + w; cx += px) {
      const t = (cx - (x + w * 0.62)) / (w * 0.38);
      const ch = Math.round((Math.sin(t * Math.PI * 0.85) * 50 + t * 24) / px) * px;
      ctx.fillRect(cx, horizon - ch, px, ch);
    }
    // Tiny distant silent belfry silhouette perched on the right headland
    const towerX = Math.round((x + w * 0.8) / px) * px;
    const towerBase = horizon - 44;
    ctx.fillStyle = '#090e1c';
    ctx.fillRect(towerX - 12, towerBase - 28, 24, 32);
    ctx.fillRect(towerX - 16, towerBase - 32, 32, 4);
    ctx.fillStyle = 'rgba(236, 192, 110, 0.5)';
    ctx.fillRect(towerX - 4, towerBase - 20, 8, 8);

    // Pixel-stepped shimmering sun reflection across the western sea
    for (let i = 0; i < 14; i++) {
      const ry = horizon + 6 + i * 7;
      if (ry > y + h - 4) break;
      const drift = Math.round((Math.sin(this.time * 1.4 + i * 0.9) * 10) / px) * px;
      const rw = Math.max(px * 2, Math.round((96 - i * 5) / px) * px);
      ctx.fillStyle = `rgba(246, 206, 130, ${0.28 - i * 0.015})`;
      ctx.fillRect(sx - rw / 2 + drift, ry, rw, 3);
    }
  }

  private drawFiveBells(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const px = 4;
    // Layered nocturnal mist sky
    const bg = ctx.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, '#070c1a');
    bg.addColorStop(0.55, '#152038');
    bg.addColorStop(1, '#080c17');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Subtle pixel stars peeking above the belfry timber
    for (let i = 0; i < 20; i++) {
      const sx = x + Math.floor((((i * 139.3) % 1) * w) / px) * px;
      const sy = y + Math.floor((((i * 53.7) % 1) * (h * 0.35)) / px) * px;
      ctx.fillStyle = 'rgba(205, 234, 255, 0.38)';
      ctx.fillRect(sx, sy, 3, 3);
    }

    // Heavy timber crossbeam with pixel-ink bevel & iron brackets
    const beamY = Math.round(y + h * 0.16);
    ctx.fillStyle = '#090c16';
    ctx.fillRect(x, beamY - 2, w, 18);
    ctx.fillStyle = '#2b1e1b';
    ctx.fillRect(x, beamY, w, 14);
    ctx.fillStyle = '#4a342c';
    ctx.fillRect(x, beamY, w, 4);

    // 5 pixel-art bronze bells rendered from our SpriteLibrary!
    const bellSilent = this.sprites.getProp('bell_tower', 0, 'silent');
    const greatSilent = this.sprites.getProp('great_bell', 0, 'silent');

    for (let i = 0; i < 5; i++) {
      const bx = x + w * (0.14 + i * 0.18);
      const isCenter = i === 2;
      const spr = isCenter ? greatSilent : bellSilent;
      const scale = isCenter ? Math.min(3.2, h / 82) : i === 1 || i === 3 ? Math.min(2.7, h / 88) : Math.min(2.2, h / 96);
      const sway = Math.sin(this.time * 0.75 + i * 1.15) * 0.032;

      // Iron bracket on beam
      ctx.fillStyle = '#495f82';
      ctx.fillRect(Math.round(bx - 5), beamY - 2, 10, 18);

      // Hanging rope
      ctx.strokeStyle = '#6e4d3c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, beamY + 14);
      ctx.lineTo(bx + Math.sin(sway) * 28, beamY + 34);
      ctx.stroke();

      if (spr) {
        // Clip only the upper roof + bell portion of the sprite so it hangs gracefully in the mist!
        const cropH = isCenter ? 28 : 20;
        const dw = Math.round(spr.width * scale);
        const dh = Math.round(cropH * scale);
        ctx.save();
        ctx.translate(Math.round(bx), Math.round(beamY + 26));
        ctx.rotate(sway);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(spr, 0, 0, spr.width, cropH, Math.round(-dw / 2), 0, dw, dh);
        ctx.imageSmoothingEnabled = true;

        // Subtle dormant starlight glint on center bell
        if (isCenter) {
          const pulse = 0.28 + 0.18 * Math.sin(this.time * 2.2);
          const g = ctx.createRadialGradient(0, dh * 0.6, 2, 0, dh * 0.6, 48);
          g.addColorStop(0, `rgba(236, 192, 110, ${pulse})`);
          g.addColorStop(1, 'rgba(236, 192, 110, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, dh * 0.6, 48, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Layered drifting valley mist at bottom of frame
    for (let m = 0; m < 3; m++) {
      const my = y + h * (0.74 + m * 0.09);
      const drift = Math.sin(this.time * (0.4 + m * 0.15) + m) * 28;
      const mg = ctx.createLinearGradient(0, my - 16, 0, my + 24);
      mg.addColorStop(0, 'rgba(148, 184, 224, 0)');
      mg.addColorStop(0.5, `rgba(148, 184, 224, ${0.09 + m * 0.03})`);
      mg.addColorStop(1, 'rgba(8, 12, 23, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(x - 30 + drift, my - 16, w + 60, 40);
    }
  }

  private drawNioWharf(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const deckY = Math.round(y + h * 0.72);
    const bg = ctx.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, '#080f22');
    bg.addColorStop(0.58, '#172540');
    bg.addColorStop(0.73, '#0b1428');
    bg.addColorStop(1, '#050914');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Distant harbor ridge silhouette
    ctx.fillStyle = '#0c1528';
    ctx.beginPath();
    ctx.moveTo(x, deckY);
    ctx.lineTo(x, deckY - 34);
    ctx.quadraticCurveTo(x + w * 0.28, deckY - 58, x + w * 0.56, deckY - 22);
    ctx.quadraticCurveTo(x + w * 0.82, deckY - 46, x + w, deckY - 26);
    ctx.lineTo(x + w, deckY);
    ctx.closePath();
    ctx.fill();

    // Background timber harbor railing & posts
    ctx.fillStyle = '#1d1924';
    ctx.fillRect(x, deckY - 24, w, 5);
    for (let rx = x + 28; rx < x + w; rx += 76) {
      ctx.fillRect(rx, deckY - 30, 8, 32);
    }

    // Handcrafted pixel-art weathered cedar pier deck & submerged pilings
    ctx.fillStyle = '#090c16';
    ctx.fillRect(x, deckY - 2, w, 26);
    ctx.fillStyle = '#332828';
    ctx.fillRect(x, deckY, w, 20);
    ctx.fillStyle = '#4f3d38';
    ctx.fillRect(x, deckY, w, 4);
    // Plank seams
    ctx.fillStyle = '#18141c';
    for (let sx = x + 16; sx < x + w; sx += 36) {
      ctx.fillRect(sx, deckY, 2, 20);
    }
    // Pilings extending into dark harbor water
    for (let px = x + 44; px < x + w; px += 96) {
      ctx.fillStyle = '#090c16';
      ctx.fillRect(px - 2, deckY + 20, 18, y + h - deckY);
      ctx.fillStyle = '#221c22';
      ctx.fillRect(px, deckY + 20, 14, y + h - deckY);
      ctx.fillStyle = '#362d32';
      ctx.fillRect(px + 2, deckY + 20, 3, y + h - deckY);
      // Water foam line around piling
      ctx.fillStyle = 'rgba(162, 206, 240, 0.24)';
      ctx.fillRect(px - 6, deckY + 42, 26, 2);
    }

    // Mooring bollard + coiled rope on left pier edge
    const bx = x + Math.round(w * 0.16);
    ctx.fillStyle = '#090c16';
    ctx.fillRect(bx - 6, deckY - 16, 16, 18);
    ctx.fillStyle = '#2f3f5c';
    ctx.fillRect(bx - 4, deckY - 14, 12, 14);
    ctx.fillStyle = '#495f82';
    ctx.fillRect(bx - 6, deckY - 17, 16, 4);
    ctx.fillStyle = '#b57431';
    ctx.fillRect(bx + 12, deckY - 5, 14, 5);
    ctx.fillStyle = '#e6ae54';
    ctx.fillRect(bx + 14, deckY - 6, 10, 2);

    // Harbor lamppost (our fixed crisp pixel-art sprite!) + additive warm glow
    const post = this.sprites.getProp('lantern_post', 0);
    const postX = Math.round(x + w * 0.72);
    if (post) {
      const pScale = 3.2;
      const pw = Math.round(post.width * pScale);
      const ph = Math.round(post.height * pScale);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(post, postX, Math.round(deckY - ph + 4), pw, ph);
      ctx.imageSmoothingEnabled = true;

      const glowX = postX + Math.round(pw * 0.72);
      const glowY = deckY - Math.round(ph * 0.7);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(glowX, glowY, 4, glowX, glowY, 125);
      g.addColorStop(0, 'rgba(255, 240, 192, 0.55)');
      g.addColorStop(0.4, 'rgba(236, 192, 110, 0.25)');
      g.addColorStop(1, 'rgba(236, 192, 110, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(glowX, glowY, 125, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Pixel-art Nio walking smoothly forward left-to-right (never moonwalking!)
    const frame = Math.floor(this.time * 6.0) % 4;
    const nio = this.sprites.getNio('right', frame);
    const nScale = 3.0;
    const nw = Math.round(nio.width * nScale);
    const nh = Math.round(nio.height * nScale);
    const span = w + nw + 36;
    const nx = x - nw - 12 + ((this.time * 46 + w * 0.34) % span);
    const ny = Math.round(deckY - nh + 4);

    // Subtle lantern spill around Nio as Nio walks
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ng = ctx.createRadialGradient(nx + nw * 0.82, ny + nh * 0.62, 2, nx + nw * 0.82, ny + nh * 0.62, 68);
    ng.addColorStop(0, 'rgba(255, 238, 186, 0.35)');
    ng.addColorStop(1, 'rgba(236, 192, 110, 0)');
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.arc(nx + nw * 0.82, ny + nh * 0.62, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(nio, Math.round(nx), ny, nw, nh);
    ctx.imageSmoothingEnabled = true;

    // Slanted evening storm rain
    ctx.strokeStyle = 'rgba(176, 210, 242, 0.36)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 48; i++) {
      const rx = x + (((i * 61 - this.time * 95) % w) + w) % w;
      const ry = y + ((i * 47 + this.time * 280) % h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
  }

  private drawTheFall(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const bg = ctx.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, '#070b17');
    bg.addColorStop(0.55, '#0d182e');
    bg.addColorStop(1, '#050914');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Flooded cellar stone pillars in misty silhouette on left & right
    const pillar = this.sprites.getProp('pillar', 0);
    if (pillar) {
      const ps = 3.2;
      const pw = Math.round(pillar.width * ps);
      const ph = Math.round(pillar.height * ps);
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pillar, Math.round(x + w * 0.14), Math.round(y + h * 0.42), pw, ph);
      ctx.drawImage(pillar, Math.round(x + w * 0.86 - pw), Math.round(y + h * 0.42), pw, ph);
      ctx.imageSmoothingEnabled = true;
      ctx.restore();
    }

    // Broken cedar planks overhead framing the fall gap
    ctx.fillStyle = '#090c16';
    ctx.fillRect(x, y, Math.round(w * 0.39), 18);
    ctx.fillRect(Math.round(x + w * 0.61), y, Math.round(w * 0.39), 18);
    ctx.fillStyle = '#4a342c';
    ctx.fillRect(x, y, Math.round(w * 0.38), 12);
    ctx.fillRect(Math.round(x + w * 0.62), y, Math.round(w * 0.38), 12);
    // Splintered plank teeth hanging down
    ctx.fillStyle = '#6e4d3c';
    ctx.fillRect(Math.round(x + w * 0.37), y + 8, 12, 10);
    ctx.fillRect(Math.round(x + w * 0.60), y + 8, 14, 12);

    // Shaft of cold moonlight pouring down from the broken wharf planks
    const shaft = ctx.createLinearGradient(x + w * 0.5, y, x + w * 0.5, y + h * 0.85);
    shaft.addColorStop(0, 'rgba(164, 206, 248, 0.28)');
    shaft.addColorStop(0.7, 'rgba(130, 178, 232, 0.1)');
    shaft.addColorStop(1, 'rgba(130, 178, 232, 0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.39, y);
    ctx.lineTo(x + w * 0.61, y);
    ctx.lineTo(x + w * 0.72, y + h * 0.88);
    ctx.lineTo(x + w * 0.28, y + h * 0.88);
    ctx.closePath();
    ctx.fill();

    // Glowing cracked brass lantern resting in dark cellar water
    const lx = Math.round(x + w * 0.5);
    const ly = Math.round(y + h * 0.66);
    const pulse = 1 + Math.sin(this.time * 3) * 0.08;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 118 * pulse);
    glow.addColorStop(0, 'rgba(255, 244, 210, 0.88)');
    glow.addColorStop(0.3, 'rgba(236, 192, 110, 0.4)');
    glow.addColorStop(0.62, 'rgba(110, 176, 237, 0.24)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 118 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Water rings expanding softly around the lantern
    for (let i = 0; i < 3; i++) {
      const r = 18 + ((this.time * 24 + i * 26) % 76);
      ctx.strokeStyle = `rgba(176, 214, 248, ${0.44 * (1 - r / 94)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(lx, ly + 18, r, r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crisp pixel-art cracked lantern with twin amber & starlight flames + soft water reflection
    const lantern = this.getLantern();
    const lScale = 2.6;
    const lw = Math.round(lantern.width * lScale);
    const lh = Math.round(lantern.height * lScale);

    // Inverted reflection in dark cellar water
    ctx.save();
    ctx.translate(lx, ly + 18);
    ctx.scale(1, -0.55);
    ctx.globalAlpha = 0.26;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(lantern, Math.round(-lw / 2), -lh, lw, lh);
    ctx.imageSmoothingEnabled = true;
    ctx.restore();

    // Main pixel-art lantern
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(lantern, Math.round(lx - lw / 2), Math.round(ly - lh * 0.62), lw, lh);
    ctx.imageSmoothingEnabled = true;

    // Gentle floating starlight dust motes drifting up the moonbeam
    for (let i = 0; i < 10; i++) {
      const mx = lx + Math.sin(this.time * 0.9 + i * 1.7) * 44;
      const my = ly - ((this.time * 16 + i * 24) % Math.max(40, h * 0.6));
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 241, 189, 0.55)' : 'rgba(205, 234, 255, 0.55)';
      ctx.fillRect(Math.round(mx), Math.round(my), 3, 3);
    }
  }
}
