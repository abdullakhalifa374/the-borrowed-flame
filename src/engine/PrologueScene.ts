import { PAL } from './ArtAssets';
import { SpriteLibrary } from './SpriteSheet';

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
    text: 'Old stories say five bronze bells once rang across the coast to close each finished day and welcome the morning.\nLong ago, every bell went silent—and the people of the Vale forgot how to let yesterday end.',
    scene: 'five_bells',
  },
  {
    kicker: 'III · THE HARBOR COURIER',
    text: 'At the harbor\'s edge, a quiet young courier named Nio hurried along the fog-bound docks.\nNot a hero, nor a scholar—only an apprentice trying to cross the old south wharf before the evening squall broke.',
    scene: 'nio_wharf',
  },
  {
    kicker: 'IV · BENEATH THE PILINGS',
    text: 'Halfway across the slick cedar planks, the rotted timber gave way beneath Nio\'s boots.\nNio fell into the flooded cellar below—landing beside a cracked brass lantern still burning softly in the dark water...',
    scene: 'the_fall',
  },
];

export class PrologueRenderer {
  private sprites = new SpriteLibrary();
  private time = 0;

  public render(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, slideIndex: number): void {
    this.time += dt;
    const slide = PROLOGUE_SLIDES[slideIndex] ?? PROLOGUE_SLIDES[0];

    // Deep atmospheric letterboxed illustration frame
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, w, h);

    const frameW = Math.min(720, w - 48);
    const frameH = Math.min(340, h * 0.44);
    const fx = Math.round((w - frameW) / 2);
    const fy = Math.round(h * 0.14);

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

    // Subtle painterly inner vignette
    const vig = ctx.createRadialGradient(
      fx + frameW / 2,
      fy + frameH / 2,
      frameH * 0.3,
      fx + frameW / 2,
      fy + frameH / 2,
      frameW * 0.65
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(4,6,13,0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(fx, fy, frameW, frameH);
    ctx.restore();

    // Handcrafted double-bevel brass illustration border
    ctx.strokeStyle = 'rgba(236, 192, 110, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(fx, fy, frameW, frameH);
    ctx.strokeStyle = 'rgba(236, 192, 110, 0.18)';
    ctx.strokeRect(fx + 5, fy + 5, frameW - 10, frameH - 10);
  }

  private drawFrozenSun(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const horizon = y + h * 0.66;
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#090f21');
    sky.addColorStop(0.55, '#252647');
    sky.addColorStop(0.65, '#784e4c');
    sky.addColorStop(0.67, '#121c33');
    sky.addColorStop(1, '#060a14');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Frozen twilight sun disc
    const sx = x + w * 0.5;
    const sy = horizon - 18;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 145);
    glow.addColorStop(0, 'rgba(255, 238, 186, 0.92)');
    glow.addColorStop(0.26, 'rgba(236, 178, 96, 0.42)');
    glow.addColorStop(1, 'rgba(236, 178, 96, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, 145, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(sx, sy, 22, 0, Math.PI * 2);
    ctx.fill();

    // Distant coastal cliffs
    ctx.fillStyle = '#0c1324';
    ctx.beginPath();
    ctx.moveTo(x, horizon);
    ctx.lineTo(x, horizon - 46);
    ctx.quadraticCurveTo(x + w * 0.22, horizon - 62, x + w * 0.36, horizon);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w, horizon);
    ctx.lineTo(x + w, horizon - 52);
    ctx.quadraticCurveTo(x + w * 0.78, horizon - 68, x + w * 0.64, horizon);
    ctx.closePath();
    ctx.fill();

    // Shimmering water reflection
    for (let i = 0; i < 16; i++) {
      const ry = horizon + 8 + i * 7;
      const rw = (96 - i * 4.5) + Math.sin(this.time * 1.4 + i) * 10;
      ctx.fillStyle = `rgba(246, 206, 130, ${0.22 - i * 0.011})`;
      ctx.fillRect(sx - rw / 2, ry, rw, 2);
    }
  }

  private drawFiveBells(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const bg = ctx.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, '#0a1021');
    bg.addColorStop(0.6, '#18223d');
    bg.addColorStop(1, '#090e1c');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Crossbeam
    ctx.fillStyle = '#121829';
    ctx.fillRect(x, y + h * 0.2, w, 12);

    // 5 silent bronze bells hanging across the mist
    for (let i = 0; i < 5; i++) {
      const bx = x + w * (0.16 + i * 0.17);
      const by = y + h * 0.22;
      const isCenter = i === 2;
      const scale = isCenter ? 1.3 : i === 1 || i === 3 ? 1.05 : 0.85;
      const sway = Math.sin(this.time * 0.7 + i * 1.2) * 0.03;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(sway);
      ctx.scale(scale, scale);

      // Rope
      ctx.strokeStyle = '#3b4a69';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 46);
      ctx.stroke();

      // Bell silhouette with subtle moonlit edge
      ctx.fillStyle = '#1b2438';
      ctx.strokeStyle = isCenter ? 'rgba(236, 192, 110, 0.5)' : 'rgba(132, 174, 224, 0.32)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 62, 16, Math.PI, 0);
      ctx.lineTo(22, 92);
      ctx.lineTo(-22, 92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isCenter ? PAL.brassLight : '#4c5f80';
      ctx.beginPath();
      ctx.arc(0, 95, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawNioWharf(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const deckY = y + h * 0.72;
    const bg = ctx.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, '#0a1226');
    bg.addColorStop(0.7, '#192642');
    bg.addColorStop(1, '#080d1a');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Timber wharf bridge
    ctx.fillStyle = '#25212b';
    ctx.fillRect(x, deckY, w, 24);
    ctx.fillStyle = '#15121a';
    for (let px = x + 40; px < x + w; px += 90) {
      ctx.fillRect(px, deckY + 24, 14, h);
    }

    // Harbor lamppost
    const post = this.sprites.getProp('lantern_post', 0);
    if (post) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(post, x + w * 0.72, deckY - post.height * 3.5, post.width * 3.5, post.height * 3.5);
      ctx.imageSmoothingEnabled = true;
      const g = ctx.createRadialGradient(x + w * 0.72 + 42, deckY - 62, 4, x + w * 0.72 + 42, deckY - 62, 120);
      g.addColorStop(0, 'rgba(236, 192, 110, 0.42)');
      g.addColorStop(1, 'rgba(236, 192, 110, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x + w * 0.72 + 42, deckY - 62, 120, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pixel-art Nio walking along the rainy pier
    const frame = Math.floor(this.time * 5.5) % 4;
    const nio = this.sprites.getNio('right', frame);
    const nx = x + w * 0.34 + Math.sin(this.time * 0.6) * 14;
    const nw = nio.width * 3.2;
    const nh = nio.height * 3.2;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(nio, Math.round(nx), Math.round(deckY - nh + 4), nw, nh);
    ctx.imageSmoothingEnabled = true;

    // Slanted storm rain
    ctx.strokeStyle = 'rgba(176, 210, 242, 0.32)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 45; i++) {
      const rx = x + ((i * 61 - this.time * 80) % w + w) % w;
      const ry = y + ((i * 47 + this.time * 260) % h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
  }

  private drawTheFall(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const bg = ctx.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, '#080c19');
    bg.addColorStop(0.6, '#0d182e');
    bg.addColorStop(1, '#050914');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Shaft of cold moonlight from broken planks above
    const shaft = ctx.createLinearGradient(x + w * 0.5, y, x + w * 0.5, y + h * 0.78);
    shaft.addColorStop(0, 'rgba(148, 192, 240, 0.25)');
    shaft.addColorStop(1, 'rgba(148, 192, 240, 0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.42, y);
    ctx.lineTo(x + w * 0.58, y);
    ctx.lineTo(x + w * 0.68, y + h * 0.85);
    ctx.lineTo(x + w * 0.32, y + h * 0.85);
    ctx.closePath();
    ctx.fill();

    // Glowing cracked brass lantern resting in dark cellar water
    const lx = x + w * 0.5;
    const ly = y + h * 0.66;
    const pulse = 1 + Math.sin(this.time * 3) * 0.08;
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 110 * pulse);
    glow.addColorStop(0, 'rgba(255, 244, 210, 0.92)');
    glow.addColorStop(0.32, 'rgba(236, 192, 110, 0.42)');
    glow.addColorStop(0.65, 'rgba(110, 176, 237, 0.22)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 110 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Water rings expanding softly around the lantern
    for (let i = 0; i < 3; i++) {
      const r = 18 + ((this.time * 24 + i * 26) % 76);
      ctx.strokeStyle = `rgba(176, 214, 248, ${0.42 * (1 - r / 94)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(lx, ly + 14, r, r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Tiny detailed lantern silhouette with twin flames
    ctx.fillStyle = PAL.brassMid;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(lx - 13, ly - 16, 26, 30, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAL.brassHi;
    ctx.beginPath();
    ctx.ellipse(lx - 3, ly, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PAL.soulHi;
    ctx.beginPath();
    ctx.ellipse(lx + 4, ly - 1, 3.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
