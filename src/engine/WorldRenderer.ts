import { Direction, GameState, NpcDef, RoomDef, RoomExit, RoomProp, WeatherType } from '../types';
import { ArtAtlas, PAL } from './ArtAssets';
import { SpriteLibrary } from './SpriteSheet';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

interface WaterRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface BellWave {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

interface FootstepEffect {
  kind: 'ripple' | 'ash' | 'glint' | 'puff';
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return `rgba(236, 192, 110, ${alpha})`;
}

export class WorldRenderer {
  private atlas = new ArtAtlas();
  private sprites = new SpriteLibrary();
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private ripples: WaterRipple[] = [];
  private bellWaves: BellWave[] = [];
  private footsteps: FootstepEffect[] = [];
  private footstepTimer = 0;
  private time = 0;

  private aurenX = 480;
  private aurenY = 420;
  private aurenTrail: Array<{ x: number; y: number }> = [];

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = 960;
    this.lightCanvas.height = 540;
    this.lightCtx = this.lightCanvas.getContext('2d')!;
  }

  public triggerBellWave(x: number, y: number): void {
    this.bellWaves.push({ x, y, r: 12, alpha: 0.95 });
    this.bellWaves.push({ x, y, r: 4, alpha: 0.65 });
  }

  public snapCompanion(x: number, y: number): void {
    this.aurenX = x - 26;
    this.aurenY = y - 18;
    this.aurenTrail = [];
    this.footsteps = [];
    this.footstepTimer = 0;
  }

  // ==================== HANDCRAFTED TITLE SCENE ====================
  public renderTitleScene(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number): void {
    this.time += dt;
    const horizonY = Math.round(h * 0.72);

    // 1. Rich twilight sky gradient (locked Moonlit Ink & Brass palette)
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#060913');
    sky.addColorStop(0.38, '#101930');
    sky.addColorStop(0.64, '#242340');
    sky.addColorStop(0.71, '#614348');
    sky.addColorStop(0.725, '#8a5d4b');
    sky.addColorStop(0.735, '#111a30');
    sky.addColorStop(1, '#050812');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle constellation lines & twinkling stars in upper sky
    ctx.save();
    for (let i = 0; i < 72; i++) {
      const sx = ((i * 197.31) % 1) * w;
      const sy = ((i * 83.73) % 1) * (horizonY * 0.84);
      const twinkle = 0.32 + 0.68 * Math.sin(this.time * (0.9 + (i % 5) * 0.25) + i * 1.7);
      ctx.fillStyle = i % 7 === 0 ? `rgba(236, 192, 110, ${twinkle * 0.6})` : `rgba(212, 232, 255, ${twinkle * 0.65})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 5 === 0 ? 1.7 : 1.05, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Low twilight sun glow resting on the horizon
    const sunGrad = ctx.createRadialGradient(w * 0.5, horizonY, 6, w * 0.5, horizonY, w * 0.32);
    sunGrad.addColorStop(0, 'rgba(255, 224, 158, 0.52)');
    sunGrad.addColorStop(0.28, 'rgba(224, 150, 92, 0.22)');
    sunGrad.addColorStop(0.6, 'rgba(104, 72, 92, 0.08)');
    sunGrad.addColorStop(1, 'rgba(16, 25, 48, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, horizonY - h * 0.4, w, h * 0.55);

    // 4. Far mountain & cathedral headland silhouette
    ctx.fillStyle = '#0d1427';
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(0, horizonY - 38);
    ctx.quadraticCurveTo(w * 0.14, horizonY - 72, w * 0.28, horizonY - 26);
    ctx.quadraticCurveTo(w * 0.4, horizonY - 12, w * 0.48, horizonY - 4);
    ctx.lineTo(w * 0.58, horizonY - 4);
    ctx.quadraticCurveTo(w * 0.72, horizonY - 30, w * 0.86, horizonY - 56);
    ctx.lineTo(w, horizonY - 28);
    ctx.lineTo(w, horizonY);
    ctx.closePath();
    ctx.fill();

    // 5. Midground Viaduct Arches silhouette (Left, clamped to left headland so it never hits Nio/Bell on mobile)
    ctx.save();
    ctx.fillStyle = '#090e1c';
    const maxBridgeW = Math.min(w * 0.32, 300);
    const archSpan = Math.max(44, Math.min(82, maxBridgeW / 4.2));
    const archCount = Math.max(2, Math.min(4, Math.floor((maxBridgeW - 16) / archSpan)));
    const archTop = horizonY - 78;
    ctx.fillRect(0, archTop, archSpan * archCount + 22, 11);
    for (let a = 0; a <= archCount; a++) {
      const px = a * archSpan + 12;
      ctx.fillRect(px, archTop + 8, 11, 72);
      if (a < archCount) {
        ctx.beginPath();
        ctx.arc(px + 5.5 + archSpan * 0.5, archTop + 36, archSpan * 0.42, Math.PI, 0);
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#090e1c';
        ctx.stroke();
      }
    }
    ctx.restore();

    // 6. Midground Great Dusk-Bell silhouette (Right)
    const bellX = w * 0.81;
    ctx.fillStyle = '#090e1c';
    ctx.fillRect(bellX - 3, horizonY - 104, 7, 104);
    ctx.fillRect(bellX + 48, horizonY - 104, 7, 104);
    ctx.fillRect(bellX - 13, horizonY - 110, 78, 10);
    const sway = Math.sin(this.time * 0.75) * 0.055;
    ctx.save();
    ctx.translate(bellX + 26, horizonY - 100);
    ctx.rotate(sway);
    ctx.beginPath();
    ctx.arc(0, 18, 15, Math.PI, 0);
    ctx.lineTo(20, 42);
    ctx.lineTo(-20, 42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(236, 192, 110, 0.75)';
    ctx.beginPath();
    ctx.arc(0, 45, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 7. Drifting horizon mist band
    const mistGrad = ctx.createLinearGradient(0, horizonY - 30, 0, horizonY + 26);
    mistGrad.addColorStop(0, 'rgba(130, 162, 206, 0)');
    mistGrad.addColorStop(0.5, 'rgba(182, 196, 224, 0.08)');
    mistGrad.addColorStop(1, 'rgba(16, 25, 48, 0)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, horizonY - 30, w, 56);

    // 8. Painterly organic sea reflections
    ctx.save();
    for (let i = 0; i < 28; i++) {
      const t = i / 28;
      const ry = horizonY + 8 + t * (h - horizonY - 12);
      const drift = Math.sin(this.time * 1.1 + i * 0.9) * (14 + t * 24);
      const rw = (150 * (1 - t * 0.65)) + Math.cos(this.time * 0.8 + i * 1.3) * 24;
      ctx.fillStyle = `rgba(242, 196, 118, ${(0.16 - t * 0.11) * (0.7 + 0.3 * Math.sin(this.time * 1.6 + i))})`;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - rw / 2 + drift * 0.4, ry, rw, 2.2, 2);
      ctx.fill();
    }
    ctx.restore();

    // 9. Handcrafted Foreground Stone & Timber Pier with pilings & bollards
    const pierY = Math.round(h * 0.78);
    const topHalf = Math.min(96, w * 0.085);
    const botHalf = Math.min(220, w * 0.19);
    const cx = w * 0.5;

    ctx.fillStyle = '#060912';
    ctx.fillRect(cx - topHalf - 10, pierY + 4, 10, 44);
    ctx.fillRect(cx + topHalf, pierY + 4, 10, 44);
    ctx.fillRect(cx - topHalf * 1.45, pierY + 44, 12, 55);
    ctx.fillRect(cx + topHalf * 1.45 - 12, pierY + 44, 12, 55);

    const deckGrad = ctx.createLinearGradient(0, pierY, 0, h);
    deckGrad.addColorStop(0, '#182033');
    deckGrad.addColorStop(0.28, '#101624');
    deckGrad.addColorStop(1, '#070a13');
    ctx.fillStyle = deckGrad;
    ctx.beginPath();
    ctx.moveTo(cx - botHalf, h);
    ctx.lineTo(cx - topHalf, pierY);
    ctx.lineTo(cx + topHalf, pierY);
    ctx.lineTo(cx + botHalf, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(6, 8, 16, 0.75)';
    ctx.lineWidth = 1.5;
    for (let p = 1; p < 10; p++) {
      const f = p / 10;
      const py = pierY + f * (h - pierY);
      const hw = topHalf + (botHalf - topHalf) * f;
      ctx.beginPath();
      ctx.moveTo(cx - hw, py);
      ctx.lineTo(cx + hw, py);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(236, 192, 110, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - topHalf, pierY);
    ctx.lineTo(cx + topHalf, pierY);
    ctx.stroke();

    ctx.fillStyle = '#0d1220';
    ctx.fillRect(cx - topHalf + 12, pierY - 14, 10, 18);
    ctx.fillRect(cx - topHalf + 9, pierY - 17, 16, 5);

    // 10. Traveler Nio + Swinging Brass Lantern + Curling Second Flame
    const tx = cx;
    const ty = pierY - 4;
    const lx = tx + 19;
    const ly = ty - 20 + Math.sin(this.time * 2.2) * 1.2;

    const pulse = 1 + Math.sin(this.time * 3.1) * 0.05;
    const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 150 * pulse);
    lg.addColorStop(0, 'rgba(255, 240, 190, 0.9)');
    lg.addColorStop(0.22, 'rgba(236, 186, 98, 0.36)');
    lg.addColorStop(0.55, 'rgba(110, 176, 237, 0.12)');
    lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly, 150 * pulse, 0, Math.PI * 2);
    ctx.fill();

    const flutter = Math.sin(this.time * 3.4) * 5;
    ctx.fillStyle = '#9e5c32';
    ctx.beginPath();
    ctx.moveTo(tx - 4, ty - 34);
    ctx.quadraticCurveTo(tx - 18, ty - 36 + flutter * 0.5, tx - 30, ty - 28 + flutter);
    ctx.quadraticCurveTo(tx - 18, ty - 26 + flutter * 0.4, tx - 4, ty - 28);
    ctx.fill();

    ctx.fillStyle = '#0c1222';
    ctx.beginPath();
    ctx.moveTo(tx, ty - 42);
    ctx.quadraticCurveTo(tx + 14, ty - 20, tx + 16, ty + 3);
    ctx.lineTo(tx - 15, ty + 3);
    ctx.quadraticCurveTo(tx - 13, ty - 20, tx, ty - 42);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 206, 128, 0.52)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tx + 3, ty - 40);
    ctx.quadraticCurveTo(tx + 13, ty - 20, tx + 15, ty + 1);
    ctx.stroke();

    ctx.fillStyle = '#0c1222';
    ctx.beginPath();
    ctx.arc(tx, ty - 46, 9.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = PAL.brassMid;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tx + 11, ty - 26);
    ctx.lineTo(lx, ly - 6);
    ctx.stroke();
    ctx.fillStyle = PAL.brassLight;
    ctx.fillRect(lx - 4, ly - 5, 8, 11);
    ctx.fillStyle = PAL.brassHi;
    ctx.beginPath();
    ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
    ctx.fill();

    const wx = tx - 30 + Math.sin(this.time * 1.4) * 6;
    const wy = ty - 44 + Math.cos(this.time * 1.9) * 6;
    const wg = ctx.createRadialGradient(wx, wy, 2, wx, wy, 36);
    wg.addColorStop(0, 'rgba(218, 242, 255, 0.95)');
    wg.addColorStop(0.42, 'rgba(110, 176, 237, 0.38)');
    wg.addColorStop(1, 'rgba(110, 176, 237, 0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(wx, wy, 36, 0, Math.PI * 2);
    ctx.fill();
    const wisp = this.sprites.getAurenWisp(Math.floor(this.time * 5));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(wisp, Math.round(wx - 12), Math.round(wy - 16), 24, 32);
    ctx.imageSmoothingEnabled = true;

    // 11. Floating golden & starlight motes
    ctx.save();
    for (let i = 0; i < 28; i++) {
      const px = ((i * 107 + this.time * (10 + (i % 4) * 4)) % (w + 60)) - 30;
      const py = h - ((i * 79 + this.time * (18 + (i % 5) * 5)) % (h + 40));
      ctx.fillStyle = i % 3 === 0 ? 'rgba(162, 214, 255, 0.42)' : 'rgba(246, 206, 130, 0.42)';
      ctx.beginPath();
      ctx.arc(px, py, i % 4 === 0 ? 2 : 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ==================== LUMINOUS FIRST MORNING SUNRISE (DAWN & TRUE ECHO ENDINGS) ====================
  public renderEndingDawnScene(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number): void {
    this.time += dt;
    const horizonY = Math.round(h * 0.68);
    const sunX = w * 0.5;
    const sunY = horizonY - 28;

    // 1. Luminous Golden-Rose Morning Sky & Sunlit Sea
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#2a3d66');
    sky.addColorStop(0.26, '#5c557c');
    sky.addColorStop(0.48, '#b8767d');
    sky.addColorStop(0.62, '#e8a87c');
    sky.addColorStop(0.675, '#fbe0a2');
    sky.addColorStop(0.69, '#486082');
    sky.addColorStop(0.84, '#2a3e5e');
    sky.addColorStop(1, '#162138');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 2. Last fading morning stars near zenith
    for (let i = 0; i < 22; i++) {
      const sx = ((i * 193.7) % 1) * w;
      const sy = ((i * 61.3) % 1) * (horizonY * 0.34);
      const tw = 0.2 + 0.4 * Math.sin(this.time * 1.1 + i);
      ctx.fillStyle = `rgba(255, 246, 224, ${tw})`;
      ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
    }

    // 3. Crepuscular golden dawn sunbeams fanning gently from the rising sun
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const angle = -Math.PI * 0.92 + (i / 6) * Math.PI * 0.84 + Math.sin(this.time * 0.25 + i) * 0.03;
      const rayLen = Math.max(w, h) * 0.65;
      const spread = 0.065;
      const rg = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, rayLen);
      rg.addColorStop(0, 'rgba(255, 244, 200, 0.18)');
      rg.addColorStop(0.45, 'rgba(246, 198, 132, 0.07)');
      rg.addColorStop(1, 'rgba(246, 198, 132, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(sunX + Math.cos(angle - spread) * rayLen, sunY + Math.sin(angle - spread) * rayLen);
      ctx.lineTo(sunX + Math.cos(angle + spread) * rayLen, sunY + Math.sin(angle + spread) * rayLen);
      ctx.closePath();
      ctx.fill();
    }

    // 4. Radiant rising First Morning Sun
    const pulse = 1 + Math.sin(this.time * 1.4) * 0.035;
    const sunHalo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, w * 0.38 * pulse);
    sunHalo.addColorStop(0, 'rgba(255, 252, 232, 0.96)');
    sunHalo.addColorStop(0.18, 'rgba(255, 226, 152, 0.62)');
    sunHalo.addColorStop(0.46, 'rgba(238, 158, 118, 0.24)');
    sunHalo.addColorStop(1, 'rgba(238, 158, 118, 0)');
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, w * 0.38 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#fff9e6';
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.min(44, w * 0.042), 0, Math.PI * 2);
    ctx.fill();

    // 5. Soft rose-gold sunlit coastal clouds
    for (let c = 0; c < 5; c++) {
      const cx = (((c * 290 + this.time * (5 + c * 1.4)) % (w + 260)) - 130);
      const cy = horizonY * (0.28 + (c % 3) * 0.16);
      const cw = 110 + (c % 3) * 45;
      ctx.fillStyle = 'rgba(255, 222, 186, 0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 245, 214, 0.26)';
      ctx.beginPath();
      ctx.ellipse(cx + 8, cy - 3, cw * 0.65, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Sun-bathed coastal headlands (warm slate-violet silhouette with golden ridge rim)
    ctx.fillStyle = '#2d2d45';
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(0, horizonY - 46);
    ctx.quadraticCurveTo(w * 0.16, horizonY - 76, w * 0.32, horizonY - 22);
    ctx.quadraticCurveTo(w * 0.42, horizonY - 8, w * 0.47, horizonY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, horizonY);
    ctx.lineTo(w, horizonY - 38);
    ctx.quadraticCurveTo(w * 0.84, horizonY - 64, w * 0.68, horizonY - 24);
    ctx.quadraticCurveTo(w * 0.59, horizonY - 8, w * 0.54, horizonY);
    ctx.closePath();
    ctx.fill();

    // Warm golden rim along Viaduct arches (Left, clamped to left headland on mobile) & Great Bell Tower (Right)
    ctx.fillStyle = '#24253a';
    const maxBridgeW = Math.min(w * 0.32, 280);
    const archSpan = Math.max(42, Math.min(78, maxBridgeW / 4.0));
    const archCount = Math.max(2, Math.min(3, Math.floor((maxBridgeW - 14) / archSpan)));
    const archTop = horizonY - 72;
    ctx.fillRect(0, archTop, archSpan * archCount + 20, 10);
    for (let a = 0; a <= archCount; a++) {
      const px = a * archSpan + 12;
      ctx.fillRect(px, archTop + 8, 10, 66);
      if (a < archCount) {
        ctx.beginPath();
        ctx.arc(px + 5 + archSpan * 0.5, archTop + 34, archSpan * 0.42, Math.PI, 0);
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#24253a';
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(255, 224, 158, 0.42)';
    ctx.fillRect(0, archTop, archSpan * archCount + 20, 2);

    // Great Bell glinting in dawn light on right headland
    const bellX = w * 0.8;
    ctx.fillStyle = '#24253a';
    ctx.fillRect(bellX - 3, horizonY - 96, 7, 96);
    ctx.fillRect(bellX + 44, horizonY - 96, 7, 96);
    ctx.fillRect(bellX - 12, horizonY - 102, 72, 10);
    const bellSway = Math.sin(this.time * 1.1) * 0.06;
    ctx.save();
    ctx.translate(bellX + 24, horizonY - 92);
    ctx.rotate(bellSway);
    ctx.fillStyle = '#c4863c';
    ctx.beginPath();
    ctx.arc(0, 16, 14, Math.PI, 0);
    ctx.lineTo(19, 39);
    ctx.lineTo(-19, 39);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff0c4';
    ctx.beginPath();
    ctx.arc(0, 42, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 7. Sparkling morning sea reflection path
    for (let i = 0; i < 32; i++) {
      const t = i / 32;
      const ry = horizonY + 5 + t * (h - horizonY - 8);
      const drift = Math.sin(this.time * 1.4 + i * 0.8) * (10 + t * 22);
      const rw = (190 * (1 - t * 0.58)) + Math.cos(this.time * 1.1 + i) * 24;
      ctx.fillStyle = `rgba(255, 232, 168, ${(0.42 - t * 0.28) * (0.75 + 0.25 * Math.sin(this.time * 2 + i))})`;
      ctx.beginPath();
      ctx.roundRect(sunX - rw / 2 + drift * 0.35, ry, rw, 2.5, 2);
      ctx.fill();
    }

    // 8. Maren's finished rigged cedar sailboat gliding peacefully across the morning bay!
    const boatSpr = this.sprites.getProp('boat_finished', 0);
    if (boatSpr) {
      const sailX = w * 0.62 + ((this.time * 9) % (w * 0.34));
      const sailY = horizonY + 26 + Math.sin(this.time * 1.6) * 2.5;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(boatSpr, Math.round(sailX), Math.round(sailY - boatSpr.height * 1.5), Math.round(boatSpr.width * 1.6), Math.round(boatSpr.height * 1.6));
      ctx.imageSmoothingEnabled = true;
    }

    // 9. Distant dawn seabirds soaring across the warm sky
    ctx.strokeStyle = 'rgba(54, 46, 68, 0.72)';
    ctx.lineWidth = 1.6;
    for (let b = 0; b < 5; b++) {
      const bx = ((w * 0.24 + b * 68 + this.time * (18 + b * 2)) % (w + 80)) - 40;
      const by = horizonY * (0.24 + (b % 3) * 0.08) + Math.sin(this.time * 2.2 + b) * 6;
      const wing = Math.sin(this.time * 5.2 + b * 1.3) * 4;
      ctx.beginPath();
      ctx.moveTo(bx - 7, by + wing);
      ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 3, bx + 7, by + wing);
      ctx.stroke();
    }

    // 10. Foreground sunlit timber pier with Nio watching the First Morning
    const pierY = Math.round(h * 0.8);
    const topHalf = Math.min(92, w * 0.082);
    const botHalf = Math.min(210, w * 0.18);
    const cx = w * 0.5;

    const deckGrad = ctx.createLinearGradient(0, pierY, 0, h);
    deckGrad.addColorStop(0, '#5a443c');
    deckGrad.addColorStop(0.35, '#3b2c2a');
    deckGrad.addColorStop(1, '#1d161b');
    ctx.fillStyle = deckGrad;
    ctx.beginPath();
    ctx.moveTo(cx - botHalf, h);
    ctx.lineTo(cx - topHalf, pierY);
    ctx.lineTo(cx + topHalf, pierY);
    ctx.lineTo(cx + botHalf, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 232, 182, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - topHalf, pierY);
    ctx.lineTo(cx + topHalf, pierY);
    ctx.stroke();

    // Crisp pixel-art Nio standing facing the sunrise
    const nioUp = this.sprites.getNio('up', 0);
    const nw = Math.round(nioUp.width * 2.6);
    const nh = Math.round(nioUp.height * 2.6);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(nioUp, Math.round(cx - nw / 2), Math.round(pierY - nh + 8), nw, nh);
    ctx.imageSmoothingEnabled = true;

    // 11. Floating warm golden sunrise pollen & light motes
    for (let i = 0; i < 30; i++) {
      const px = ((i * 113 + this.time * (8 + (i % 4) * 3)) % (w + 40)) - 20;
      const py = h - ((i * 71 + this.time * (14 + (i % 5) * 4)) % (h + 30));
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 248, 214, 0.62)' : 'rgba(255, 214, 146, 0.46)';
      ctx.beginPath();
      ctx.arc(px, py, i % 4 === 0 ? 2.2 : 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ==================== HANDCRAFTED EXPLORATION WORLD ====================
  public renderWorld(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    dt: number,
    room: RoomDef,
    state: GameState,
    soulSight: boolean,
    camera: { x: number; y: number; shakeX: number; shakeY: number },
    isMoving: boolean
  ): void {
    this.time += dt;

    // Smooth companion wisp follow + ribbon trail
    const targetAx = state.playerX + (state.playerDir === 'right' ? -30 : state.playerDir === 'left' ? 30 : -24);
    const targetAy = state.playerY - 26 + Math.sin(this.time * 2.4) * 4.5;
    this.aurenX += (targetAx - this.aurenX) * Math.min(1, dt * 4.8);
    this.aurenY += (targetAy - this.aurenY) * Math.min(1, dt * 4.8);
    this.aurenTrail.unshift({ x: this.aurenX, y: this.aurenY });
    if (this.aurenTrail.length > 10) this.aurenTrail.pop();

    this.updateWeather(dt, room, state.epilogueMode ? 'dawn' : room.weather);
    this.updateRipples(dt, room);
    this.updateBellWaves(dt);
    this.updateFootsteps(dt, room, state, isMoving);

    ctx.fillStyle = state.epilogueMode ? '#293b59' : '#050811';
    ctx.fillRect(0, 0, w, h);

    const camX = Math.round(camera.x - camera.shakeX);
    const camY = Math.round(camera.y - camera.shakeY);

    ctx.save();
    ctx.translate(-camX, -camY);

    // 1. Textured Handcrafted Floor + Setpiece Floor Storytelling
    this.drawFloor(ctx, room, state);

    // 2. Architectural Exit Stairs / Arch Thresholds & Locked Gate Barriers
    this.drawExits(ctx, room, state);

    // 3. Soul Sight Bridges / Epilogue Sunlit Rebuilt Bridges / Atmospheric Chasms
    if (room.soulBridges) {
      for (const b of room.soulBridges) {
        this.drawBridgeSpan(ctx, b, state.epilogueMode, soulSight);
      }
    }

    // 4. Biome-Specific 2.5D Architectural Walls & Setpiece Facades
    this.drawWalls(ctx, room, state);

    // 4b. Crypt north-wall vigil candles & world-space footstep effects
    if (room.id === 'cathedral_crypt') {
      this.drawCryptVigilCandles(ctx);
    }
    this.drawFootsteps(ctx);

    // 5. Y-sorted Props, NPCs, Player, Companion
    type DrawItem = { y: number; draw: () => void };
    const drawList: DrawItem[] = [];

    for (const prop of room.props) {
      if (prop.kind === 'phantom_bridge') continue;
      if (prop.soulOnly && !soulSight) continue;
      if (prop.flagRequired && !state.flags[prop.flagRequired]) continue;
      if (prop.flagHidden && state.flags[prop.flagHidden]) continue;
      if (prop.shardId && state.shardsFound.includes(prop.shardId)) continue;
      const sortY =
        prop.kind === 'puddle' || prop.kind === 'chalk_sun' || prop.kind === 'crypt_seal' || prop.kind === 'soul_mural'
          ? -100
          : prop.kind === 'arch'
          ? prop.y - 40
          : prop.y;
      drawList.push({
        y: sortY,
        draw: () => this.drawProp(ctx, prop, state, soulSight),
      });
    }

    for (const npc of room.npcs) {
      if (npc.soulOnly && !soulSight) continue;
      if (npc.flagRequired && !state.flags[npc.flagRequired]) continue;
      if (npc.flagHidden && state.flags[npc.flagHidden]) continue;
      drawList.push({
        y: npc.y,
        draw: () => this.drawNpc(ctx, npc, room.fullReflection),
      });
    }

    drawList.push({
      y: state.playerY,
      draw: () => this.drawPlayer(ctx, state, isMoving, room.fullReflection),
    });

    if (!state.epilogueMode && room.id !== 'quiet_sea' && state.flags['seen_intro']) {
      drawList.push({
        y: this.aurenY + 12,
        draw: () => this.drawAurenWisp(ctx, state, soulSight),
      });
    }

    // Quiet Sea: 6 tiny floating starlight spirit-lanterns flanking the reflection path
    if (room.id === 'quiet_sea') {
      const lanterns = [
        { x: 310, y: 274, phase: 0.2 },
        { x: 545, y: 258, phase: 1.4 },
        { x: 785, y: 268, phase: 2.6 },
        { x: 345, y: 452, phase: 0.9 },
        { x: 585, y: 468, phase: 2.1 },
        { x: 820, y: 456, phase: 3.3 },
      ];
      for (const fl of lanterns) {
        drawList.push({
          y: fl.y,
          draw: () => this.drawFloatingSpiritLantern(ctx, fl.x, fl.y, fl.phase),
        });
      }
    }

    // Dusk Overlook: two tiny steaming tin cups beside the farewell campfire (x: 600, y: 310)
    if (room.id === 'cathedral_pier') {
      drawList.push({
        y: 332,
        draw: () => this.drawFarewellTinCups(ctx, 566, 329),
      });
    }

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // 5b. Cathedral Nave stained-glass moonlight beams sweeping over the mirror water
    if (room.id === 'cathedral_nave') {
      this.drawCathedralStainedGlassBeams(ctx, room.width, room.height);
    }

    // 6. Bell resonance waves
    for (const bw of this.bellWaves) {
      ctx.strokeStyle = `rgba(236, 192, 110, ${bw.alpha})`;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(bw.x, bw.y, bw.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 7. World weather particles
    this.drawWeather(ctx, state.epilogueMode ? 'dawn' : room.weather);

    ctx.restore();

    // 8. High-contrast Colored Additive Lighting Pass + Subtle Framing Vignette (exact rounded camera coords)
    this.drawLighting(ctx, w, h, room, state, soulSight, { x: camX, y: camY, shakeX: 0, shakeY: 0 });
  }

  private drawBridgeSpan(
    ctx: CanvasRenderingContext2D,
    b: { x: number; y: number; w: number; h: number },
    epilogue: boolean,
    soulSight: boolean
  ): void {
    if (epilogue) {
      // Warm sunlit repaired wooden bridge!
      ctx.save();
      // Shadow beneath bridge into sunlit valley mist
      ctx.fillStyle = 'rgba(18, 28, 44, 0.42)';
      ctx.fillRect(b.x, b.y + 8, b.w, b.h);

      // Base deck cedar planks
      ctx.fillStyle = '#5e4436';
      ctx.fillRect(b.x - 4, b.y + 4, b.w + 8, b.h - 8);
      for (let px = b.x; px < b.x + b.w; px += 18) {
        ctx.fillStyle = ((px / 18) | 0) % 2 === 0 ? '#785946' : '#694d3d';
        ctx.fillRect(px + 1, b.y + 6, 15, b.h - 12);
        // Sunlit top bevel on each plank
        ctx.fillStyle = 'rgba(255, 236, 192, 0.24)';
        ctx.fillRect(px + 1, b.y + 6, 15, 2);
        // Iron bolt heads
        ctx.fillStyle = '#2b1e1b';
        ctx.fillRect(px + 7, b.y + 11, 2, 2);
        ctx.fillRect(px + 7, b.y + b.h - 13, 2, 2);
      }

      // Top & bottom timber side rails + sturdy bridge posts + brass studs
      ctx.fillStyle = '#3f2c23';
      ctx.fillRect(b.x - 6, b.y, b.w + 12, 8);
      ctx.fillRect(b.x - 6, b.y + b.h - 8, b.w + 12, 8);
      ctx.fillStyle = '#a88164';
      ctx.fillRect(b.x - 6, b.y + 1, b.w + 12, 2);
      ctx.fillRect(b.x - 6, b.y + b.h - 7, b.w + 12, 2);

      for (let postX = b.x; postX <= b.x + b.w; postX += Math.max(40, Math.floor(b.w / 3))) {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(postX - 5, b.y - 4, 10, 13);
        ctx.fillRect(postX - 5, b.y + b.h - 9, 10, 13);
        ctx.fillStyle = '#8a6854';
        ctx.fillRect(postX - 3, b.y - 2, 6, 9);
        ctx.fillRect(postX - 3, b.y + b.h - 7, 6, 9);
        ctx.fillStyle = PAL.brassLight;
        ctx.fillRect(postX - 1, b.y, 2, 2);
        ctx.fillRect(postX - 1, b.y + b.h - 5, 2, 2);
      }

      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x - 4, b.y, b.w + 8, b.h);
      ctx.restore();
      return;
    }

    if (soulSight) {
      const g = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y);
      g.addColorStop(0, 'rgba(110, 176, 237, 0.3)');
      g.addColorStop(0.5, 'rgba(236, 192, 110, 0.48)');
      g.addColorStop(1, 'rgba(110, 176, 237, 0.3)');
      ctx.fillStyle = g;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = 'rgba(212, 238, 255, 0.9)';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = 'rgba(255, 240, 196, 0.42)';
      for (let px = b.x + 22; px < b.x + b.w; px += 22) {
        ctx.beginPath();
        ctx.moveTo(px, b.y + 4);
        ctx.lineTo(px, b.y + b.h - 4);
        ctx.stroke();
      }
      // Subtle floating starlight rails
      for (let i = 0; i < 6; i++) {
        const mx = b.x + ((i * 31 + this.time * 18) % b.w);
        const my = b.y + (i % 2 === 0 ? 5 : b.h - 5) + Math.sin(this.time * 3 + i) * 2;
        ctx.fillStyle = 'rgba(255, 246, 214, 0.8)';
        ctx.fillRect(Math.round(mx), Math.round(my), 3, 3);
      }
      return;
    }

    // Misty atmospheric chasm with depth (never a flat black box!)
    ctx.save();
    const depthGrad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
    depthGrad.addColorStop(0, '#070e1d');
    depthGrad.addColorStop(0.5, '#0b182e');
    depthGrad.addColorStop(1, '#060c18');
    ctx.fillStyle = depthGrad;
    ctx.fillRect(b.x, b.y, b.w, b.h);

    // Recessed rocky cliff lips on left and right chasm walls
    const leftLip = ctx.createLinearGradient(b.x, 0, b.x + 26, 0);
    leftLip.addColorStop(0, '#1e2c44');
    leftLip.addColorStop(0.45, '#111b2e');
    leftLip.addColorStop(1, 'rgba(7, 14, 29, 0)');
    ctx.fillStyle = leftLip;
    ctx.fillRect(b.x, b.y, 26, b.h);

    const rightLip = ctx.createLinearGradient(b.x + b.w, 0, b.x + b.w - 26, 0);
    rightLip.addColorStop(0, '#1e2c44');
    rightLip.addColorStop(0.45, '#111b2e');
    rightLip.addColorStop(1, 'rgba(7, 14, 29, 0)');
    ctx.fillStyle = rightLip;
    ctx.fillRect(b.x + b.w - 26, b.y, 26, b.h);

    // Drifting multi-layer chasm mist ribbons
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    for (let m = 0; m < 4; m++) {
      const my = b.y + 18 + m * ((b.h - 32) / 3);
      const drift = Math.sin(this.time * (0.55 + m * 0.14) + m * 1.9) * 24;
      const mg = ctx.createRadialGradient(
        b.x + b.w * 0.5 + drift,
        my,
        6,
        b.x + b.w * 0.5 + drift,
        my,
        b.w * 0.52
      );
      mg.addColorStop(0, 'rgba(130, 174, 218, 0.22)');
      mg.addColorStop(1, 'rgba(130, 174, 218, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(b.x, my - 22, b.w, 44);
    }

    // Subtle pulsing Soul Sight hint motes floating in the mist
    for (let i = 0; i < 5; i++) {
      const mx = b.x + 22 + ((i * 37 + this.time * 8) % Math.max(20, b.w - 44));
      const my = b.y + 18 + ((i * 23) % Math.max(20, b.h - 36)) + Math.sin(this.time * 2.2 + i) * 4;
      const a = 0.24 + 0.22 * Math.sin(this.time * 2.5 + i * 1.3);
      ctx.fillStyle = `rgba(148, 206, 255, ${a})`;
      ctx.fillRect(Math.round(mx), Math.round(my), 3, 3);
    }
    ctx.restore();

    // Splintered broken timber bridge stubs on each bank
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(b.x - 4, b.y + 16, 18, 16);
    ctx.fillRect(b.x - 4, b.y + b.h - 34, 22, 16);
    ctx.fillRect(b.x + b.w - 18, b.y + 20, 22, 16);
    ctx.fillRect(b.x + b.w - 14, b.y + b.h - 38, 18, 16);
    ctx.fillStyle = PAL.woodMid;
    ctx.fillRect(b.x - 2, b.y + 18, 14, 12);
    ctx.fillRect(b.x - 2, b.y + b.h - 32, 18, 12);
    ctx.fillRect(b.x + b.w - 16, b.y + 22, 18, 12);
    ctx.fillRect(b.x + b.w - 12, b.y + b.h - 36, 14, 12);
    ctx.fillStyle = PAL.woodLight;
    ctx.fillRect(b.x - 2, b.y + 18, 12, 3);
    ctx.fillRect(b.x - 2, b.y + b.h - 32, 16, 3);
    ctx.fillRect(b.x + b.w - 14, b.y + 22, 16, 3);
    ctx.fillRect(b.x + b.w - 10, b.y + b.h - 36, 12, 3);

    // Faint dotted starlight outline hinting at Soul Sight bridge
    ctx.strokeStyle = 'rgba(110, 176, 237, 0.24)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 7]);
    ctx.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
    ctx.setLineDash([]);
  }

  private drawFloor(ctx: CanvasRenderingContext2D, room: RoomDef, state: GameState): void {
    const { width: W, height: H, floorTheme } = room;
    const epilogue = state.epilogueMode;
    const pat = this.atlas.getFloorPattern(ctx, floorTheme, epilogue);
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = PAL.slateDark;
      ctx.fillRect(0, 0, W, H);
    }

    // Starlight & shimmer on full water floors (Cathedral Nave, Quiet Sea)
    if (floorTheme === 'cathedral_water' || floorTheme === 'quiet_sea') {
      ctx.save();
      for (let i = 0; i < 84; i++) {
        const sx = ((i * 157.7) % 1) * W;
        const sy = ((i * 93.1) % 1) * H;
        const tw = 0.25 + 0.55 * Math.sin(this.time * 1.4 + i);
        ctx.fillStyle = i % 6 === 0 ? `rgba(246, 210, 138, ${tw * 0.45})` : `rgba(190, 222, 255, ${tw * 0.5})`;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 4 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // ---- SETPIECE STORYTELLING DETAILS ON ROOM FLOORS ----

    // 1. Quiet Sea: glowing starlit reflection path + horizon twilight sun shimmer!
    if (room.id === 'quiet_sea') {
      ctx.save();
      // Distant twilight sun shimmer along the eastern & upper horizon
      const horGrad = ctx.createRadialGradient(W * 0.88, H * 0.5, 16, W * 0.88, H * 0.5, W * 0.46);
      horGrad.addColorStop(0, epilogue ? 'rgba(255, 240, 186, 0.48)' : 'rgba(246, 198, 126, 0.34)');
      horGrad.addColorStop(0.4, epilogue ? 'rgba(238, 168, 118, 0.22)' : 'rgba(132, 88, 108, 0.14)');
      horGrad.addColorStop(1, 'rgba(14, 22, 46, 0)');
      ctx.fillStyle = horGrad;
      ctx.fillRect(0, 0, W, H);

      // Glowing starlit reflection path from west pier entrance toward Auren & Great Dusk-Bell
      const pathGrad = ctx.createLinearGradient(80, H * 0.5, 1220, H * 0.5);
      pathGrad.addColorStop(0, 'rgba(162, 212, 255, 0.04)');
      pathGrad.addColorStop(0.35, 'rgba(162, 212, 255, 0.16)');
      pathGrad.addColorStop(0.75, 'rgba(246, 210, 138, 0.24)');
      pathGrad.addColorStop(1, 'rgba(246, 210, 138, 0.05)');
      ctx.fillStyle = pathGrad;
      ctx.beginPath();
      ctx.ellipse(660, H * 0.5, 580, 74, 0, 0, Math.PI * 2);
      ctx.fill();

      // Animated shimmering reflection ripples along the starlit path
      for (let i = 0; i < 24; i++) {
        const rx = 120 + i * 46 + Math.sin(this.time * 1.1 + i) * 8;
        const ry = H * 0.5 + Math.sin(i * 1.9 + this.time * 0.8) * 34;
        const rw = 26 + Math.cos(this.time * 1.5 + i) * 10;
        ctx.fillStyle = i > 14 ? 'rgba(255, 236, 182, 0.24)' : 'rgba(192, 228, 255, 0.2)';
        ctx.fillRect(rx - rw / 2, ry, rw, 2);
      }

      // Subtle northern horizon twilight shimmer band
      const northShimmer = ctx.createLinearGradient(0, 60, 0, 185);
      northShimmer.addColorStop(0, 'rgba(236, 178, 114, 0.22)');
      northShimmer.addColorStop(1, 'rgba(236, 178, 114, 0)');
      ctx.fillStyle = northShimmer;
      ctx.fillRect(0, 60, W, 125);
      ctx.restore();
    }

    // 2. Viaduct Belfry: large subtle inlaid bronze 11:55 clockface on the stone floor!
    if (room.id === 'viaduct_belfry') {
      ctx.save();
      const cx = 580;
      const cy = 360;
      const r = 205;
      const freed = !!state.flags['boss_orin_done'];

      // Outer inlaid bronze rings
      ctx.strokeStyle = 'rgba(196, 134, 60, 0.28)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(236, 192, 110, 0.2)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(196, 134, 60, 0.16)';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
      ctx.stroke();

      // 12 engraved bronze hour markers
      for (let h = 0; h < 12; h++) {
        const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
        const isCardinal = h % 3 === 0;
        const rIn = isCardinal ? r - 28 : r - 18;
        ctx.strokeStyle = isCardinal ? 'rgba(236, 192, 110, 0.36)' : 'rgba(196, 134, 60, 0.24)';
        ctx.lineWidth = isCardinal ? 3.5 : 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        ctx.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
        ctx.stroke();
      }

      // Hands frozen at 11:55 (and gently resuming motion once Orin is soothed/defeated!)
      const extraMin = freed ? (this.time * 0.35) % 60 : 0;
      const minuteAngle = ((55 + extraMin) / 60) * Math.PI * 2 - Math.PI / 2;
      const hourAngle = ((11 + (55 + extraMin) / 60) / 12) * Math.PI * 2 - Math.PI / 2;

      // Hour hand (short, broad bronze needle)
      ctx.strokeStyle = 'rgba(236, 192, 110, 0.34)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(hourAngle) * (r * 0.56), cy + Math.sin(hourAngle) * (r * 0.56));
      ctx.stroke();

      // Minute hand (long bronze needle pointing at 11 -> 11:55!)
      ctx.strokeStyle = 'rgba(255, 224, 152, 0.36)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(minuteAngle) * (r * 0.82), cy + Math.sin(minuteAngle) * (r * 0.82));
      ctx.stroke();

      // Central bronze boss hub
      ctx.fillStyle = 'rgba(196, 134, 60, 0.36)';
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 196, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // 2b. Cathedral Nave: faint submerged stone pew lines beneath the mirror water
    if (room.id === 'cathedral_nave') {
      ctx.save();
      const pewXs = [230, 330, 990, 1090];
      for (const px of pewXs) {
        for (let row = 0; row < 4; row++) {
          const py = 240 + row * 82;
          ctx.fillStyle = 'rgba(24, 38, 66, 0.36)';
          ctx.fillRect(px, py, 74, 16);
          ctx.strokeStyle = 'rgba(128, 172, 224, 0.14)';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(px + 1, py + 1, 72, 14);
          // Subtle submerged stone bench highlight
          ctx.fillStyle = 'rgba(164, 206, 248, 0.08)';
          ctx.fillRect(px + 4, py + 2, 66, 3);
        }
      }
      ctx.restore();
    }

    // Detailed Water Margin / Bulkhead Edge (Cellar floodwater & Wharf harbor sea)
    if (room.waterY) {
      const wy = room.waterY;
      ctx.fillStyle = room.floorTheme === 'wharf_wood' ? PAL.woodDark : '#101726';
      ctx.fillRect(0, wy - 6, W, 12);
      ctx.fillStyle = 'rgba(180, 206, 238, 0.14)';
      ctx.fillRect(0, wy - 6, W, 2);

      // Deep water gradient
      const wg = ctx.createLinearGradient(0, wy + 4, 0, H);
      wg.addColorStop(0, epilogue ? '#33658a' : '#0a162b');
      wg.addColorStop(0.22, epilogue ? '#264e70' : '#081224');
      wg.addColorStop(1, epilogue ? '#193752' : '#040914');
      ctx.fillStyle = wg;
      ctx.fillRect(0, wy + 4, W, H - wy);

      // Subtle vertical pier pilings along the edge
      if (room.floorTheme === 'wharf_wood') {
        for (let px = 110; px < W - 80; px += 160) {
          ctx.fillStyle = '#1b161a';
          ctx.fillRect(px - 7, wy - 4, 14, 38);
          ctx.fillStyle = '#332829';
          ctx.fillRect(px - 5, wy - 4, 4, 38);
          ctx.strokeStyle = 'rgba(162, 206, 240, 0.24)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(px, wy + 28, 14, 4, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Soft shoreline foam line + animated water ripples
      ctx.strokeStyle = epilogue ? 'rgba(255, 236, 198, 0.24)' : 'rgba(160, 204, 242, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 32) {
        const yOff = Math.sin(this.time * 1.8 + x * 0.03) * 1.8;
        if (x === 0) ctx.moveTo(x, wy + 7 + yOff);
        else ctx.lineTo(x, wy + 7 + yOff);
      }
      ctx.stroke();

      // Vertical lantern reflections shimmering in harbor water
      for (const l of room.lights) {
        if (l.soulOnly) continue;
        for (let k = 0; k < 5; k++) {
          const ry = wy + 18 + k * 14;
          if (ry > H - 10) break;
          const rw = 26 - k * 3 + Math.sin(this.time * 2.4 + k + l.x) * 6;
          ctx.fillStyle = hexToRgba(l.color, Math.max(0.02, 0.16 - k * 0.026));
          ctx.fillRect(l.x - rw / 2, ry, rw, 2);
        }
      }
    }

    // 3. Wharf Pier storytelling details: coiled mooring ropes & stout mooring bollards along pier edge!
    if (room.id === 'wharf_pier') {
      const bollardXs = [150, 440, 740, 1080];
      const by = (room.waterY ?? 540) - 18;
      for (let i = 0; i < bollardXs.length; i++) {
        const bx = bollardXs[i];
        // Contact shadow
        ctx.fillStyle = 'rgba(4, 6, 14, 0.48)';
        ctx.beginPath();
        ctx.ellipse(bx + 2, by + 7, 13, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Stout dark-iron/timber mooring bollard
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(bx - 8, by - 14, 16, 20);
        ctx.fillStyle = '#33415c';
        ctx.fillRect(bx - 6, by - 12, 12, 16);
        ctx.fillStyle = '#53688c';
        ctx.fillRect(bx - 8, by - 15, 16, 5);
        ctx.fillStyle = PAL.ink;
        ctx.strokeStyle = PAL.ink;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx - 8, by - 15, 16, 5);

        // Coiled hemp mooring rope beside alternating bollards
        if (i === 0 || i === 2 || i === 3) {
          const rx = bx + 20;
          const ry = by + 2;
          ctx.fillStyle = PAL.ink;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 13, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#9e7246';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 10, 5.8, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#c99762';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 6, 3.4, 0, 0, Math.PI * 2);
          ctx.stroke();
          // Connecting rope line to bollard
          ctx.strokeStyle = '#8a623c';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx + 5, by - 2);
          ctx.quadraticCurveTo(bx + 12, by + 5, rx - 8, ry);
          ctx.stroke();
        }
      }
    }

    // Rain/water surface ripples
    for (const rp of this.ripples) {
      ctx.strokeStyle = `rgba(180, 214, 246, ${rp.alpha})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // ==================== BIOME-SPECIFIC WALLS & ARCHITECTURAL FACADES ====================
  private drawWalls(ctx: CanvasRenderingContext2D, room: RoomDef, state: GameState): void {
    const epilogue = state.epilogueMode;
    const theme = room.floorTheme;
    const facadeH = 28;

    // Quiet Sea: starry misty ethereal boundary (never dungeon bricks!)
    if (theme === 'quiet_sea') {
      ctx.save();
      const topMist = ctx.createLinearGradient(0, 0, 0, 108);
      topMist.addColorStop(0, epilogue ? 'rgba(62, 82, 122, 0.85)' : 'rgba(8, 14, 32, 0.92)');
      topMist.addColorStop(0.6, epilogue ? 'rgba(196, 152, 132, 0.25)' : 'rgba(54, 88, 142, 0.22)');
      topMist.addColorStop(1, 'rgba(14, 22, 46, 0)');
      ctx.fillStyle = topMist;
      ctx.fillRect(0, 0, room.width, 108);

      const botMist = ctx.createLinearGradient(0, room.height, 0, room.height - 108);
      botMist.addColorStop(0, epilogue ? 'rgba(32, 48, 82, 0.9)' : 'rgba(6, 10, 24, 0.94)');
      botMist.addColorStop(0.6, 'rgba(54, 88, 142, 0.22)');
      botMist.addColorStop(1, 'rgba(14, 22, 46, 0)');
      ctx.fillStyle = botMist;
      ctx.fillRect(0, room.height - 108, room.width, 108);

      const rightMist = ctx.createLinearGradient(room.width, 0, room.width - 96, 0);
      rightMist.addColorStop(0, epilogue ? 'rgba(255, 226, 168, 0.42)' : 'rgba(236, 192, 110, 0.22)');
      rightMist.addColorStop(1, 'rgba(236, 192, 110, 0)');
      ctx.fillStyle = rightMist;
      ctx.fillRect(room.width - 96, 0, 96, room.height);

      // Gentle glowing starlight boundary wisps along the sea margins
      for (let i = 0; i < 28; i++) {
        const mx = ((i * 64 + this.time * 12) % room.width);
        const myTop = 76 + Math.sin(this.time * 0.9 + i) * 6;
        const myBot = room.height - 76 + Math.cos(this.time * 0.9 + i) * 6;
        ctx.fillStyle = 'rgba(196, 228, 255, 0.22)';
        ctx.fillRect(Math.round(mx), Math.round(myTop), 18, 2);
        ctx.fillRect(Math.round(mx), Math.round(myBot), 18, 2);
      }
      ctx.restore();
      return;
    }

    for (const w of room.walls) {
      // Special Waterfront Timber Railings for Wharf Pier & Dusk Overlook!
      if (theme === 'wharf_wood') {
        // If wall sits over the harbor water (south edge), draw ONLY a weathered waterfront railing
        // so the shimmering harbor sea and pier pilings stay completely visible!
        if (room.waterY && w.y >= room.waterY - 18) {
          this.drawTimberRailingHorizontal(ctx, w.x, w.y - 6, w.w, epilogue);
          continue;
        }
        // North bulkhead wall: weathered timber dock fence + harbor balustrade
        if (w.h >= 60 && w.w > 200 && w.y === 0) {
          ctx.fillStyle = epilogue ? '#2d3f59' : '#081020';
          ctx.fillRect(w.x, w.y, w.w, w.h - 24);
          // Timber sea-wall planks & top railing
          ctx.fillStyle = epilogue ? '#5e463a' : '#2b2224';
          ctx.fillRect(w.x, w.y + w.h - 28, w.w, 28);
          ctx.fillStyle = epilogue ? '#8a6854' : '#4a3a37';
          ctx.fillRect(w.x, w.y + w.h - 28, w.w, 5);
          // Cast shadow onto deck
          const sh = ctx.createLinearGradient(0, w.y + w.h, 0, w.y + w.h + 18);
          sh.addColorStop(0, 'rgba(4, 6, 14, 0.52)');
          sh.addColorStop(1, 'rgba(4, 6, 14, 0)');
          ctx.fillStyle = sh;
          ctx.fillRect(w.x, w.y + w.h, w.w, 18);
          this.drawTimberRailingHorizontal(ctx, w.x, w.y + w.h - 24, w.w, epilogue);
          continue;
        }
        // West/East pier edge timber railings
        ctx.fillStyle = epilogue ? '#382c26' : '#18141a';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        const railX = w.x === 0 ? w.x + w.w - 14 : w.x + 2;
        ctx.fillStyle = epilogue ? '#785a46' : '#463530';
        ctx.fillRect(railX, w.y, 12, w.h);
        ctx.strokeStyle = PAL.ink;
        ctx.lineWidth = 2;
        ctx.strokeRect(railX, w.y, 12, w.h);
        for (let py = w.y + 24; py < w.y + w.h - 10; py += 56) {
          ctx.fillStyle = PAL.ink;
          ctx.fillRect(railX - 2, py - 6, 16, 14);
          ctx.fillStyle = epilogue ? '#946c54' : '#5e473e';
          ctx.fillRect(railX, py - 4, 12, 10);
        }
        continue;
      }

      // Grounded cast shadow onto floor below horizontal walls
      if (w.y + w.h < room.height - 20) {
        const sh = ctx.createLinearGradient(0, w.y + w.h, 0, w.y + w.h + 22);
        sh.addColorStop(0, 'rgba(4, 6, 14, 0.56)');
        sh.addColorStop(1, 'rgba(4, 6, 14, 0)');
        ctx.fillStyle = sh;
        ctx.fillRect(w.x, w.y + w.h, w.w, 22);
      }

      // Glass Orchard: faceted silver-lavender crystal hedges!
      if (theme === 'orchard_glass') {
        ctx.fillStyle = '#141328';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        // Crystal curbing & faceted lavender hedge clusters along interior edges
        const isHoriz = w.w >= w.h;
        if (isHoriz) {
          const edgeY = w.y === 0 ? w.y + w.h - 28 : w.y;
          ctx.fillStyle = '#2a264a';
          ctx.fillRect(w.x, edgeY, w.w, 28);
          for (let cx = w.x + 14; cx < w.x + w.w - 10; cx += 28) {
            // Faceted crystal cluster
            ctx.fillStyle = PAL.ink;
            ctx.beginPath();
            ctx.moveTo(cx - 12, edgeY + 26);
            ctx.lineTo(cx - 6, edgeY + 4);
            ctx.lineTo(cx + 2, edgeY + 10);
            ctx.lineTo(cx + 8, edgeY + 2);
            ctx.lineTo(cx + 14, edgeY + 26);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#5b4d82';
            ctx.beginPath();
            ctx.moveTo(cx - 10, edgeY + 24);
            ctx.lineTo(cx - 5, edgeY + 6);
            ctx.lineTo(cx + 1, edgeY + 24);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#9888c9';
            ctx.beginPath();
            ctx.moveTo(cx, edgeY + 24);
            ctx.lineTo(cx + 7, edgeY + 4);
            ctx.lineTo(cx + 12, edgeY + 24);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = 'rgba(205, 234, 255, 0.7)';
            ctx.fillRect(cx + 5, edgeY + 7, 2, 7);
          }
          ctx.fillStyle = 'rgba(205, 234, 255, 0.25)';
          ctx.fillRect(w.x, edgeY, w.w, 2);
        } else {
          const edgeX = w.x === 0 ? w.x + w.w - 22 : w.x;
          ctx.fillStyle = '#2a264a';
          ctx.fillRect(edgeX, w.y, 22, w.h);
          for (let cy = w.y + 18; cy < w.y + w.h - 14; cy += 30) {
            ctx.fillStyle = '#6c5d99';
            ctx.beginPath();
            ctx.moveTo(edgeX + 2, cy);
            ctx.lineTo(edgeX + 12, cy - 10);
            ctx.lineTo(edgeX + 20, cy + 4);
            ctx.lineTo(edgeX + 10, cy + 12);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = 'rgba(205, 234, 255, 0.55)';
            ctx.fillRect(edgeX + 10, cy - 5, 3, 5);
          }
        }
        ctx.strokeStyle = PAL.ink;
        ctx.lineWidth = 2;
        ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
        continue;
      }

      // Teahouse: warm cedar timber wainscoting with vertical wood paneling & brass trim!
      if (theme === 'teahouse_wood') {
        ctx.fillStyle = '#1b1210';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        const showWainscot = w.h >= 50 && w.y + w.h < room.height - 40 && w.w > 90;
        if (showWainscot) {
          // Warm plaster upper wall strip
          const upperH = Math.min(26, w.h - 32);
          ctx.fillStyle = epilogue ? '#786250' : '#4a352c';
          ctx.fillRect(w.x, w.y + w.h - 32 - upperH, w.w, upperH);
          // Warm cedar wainscoting panels
          const wy = w.y + w.h - 32;
          const wg = ctx.createLinearGradient(0, wy, 0, w.y + w.h);
          wg.addColorStop(0, epilogue ? '#8a654b' : '#5e3f30');
          wg.addColorStop(1, epilogue ? '#634634' : '#3b261d');
          ctx.fillStyle = wg;
          ctx.fillRect(w.x, wy, w.w, 32);

          // Recessed wainscot panel boxes
          for (let px = w.x + 14; px < w.x + w.w - 30; px += 46) {
            ctx.strokeStyle = 'rgba(20, 11, 8, 0.65)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px, wy + 7, 34, 18);
            ctx.strokeStyle = 'rgba(236, 192, 110, 0.2)';
            ctx.lineWidth = 1;
            ctx.strokeRect(px + 2, wy + 9, 30, 14);
          }
          // Dado rail + brass trim line
          ctx.fillStyle = '#946c54';
          ctx.fillRect(w.x, wy, w.w, 4);
          ctx.fillStyle = 'rgba(236, 192, 110, 0.45)';
          ctx.fillRect(w.x, wy + 1, w.w, 1.5);
        } else {
          // Side/south cedar paneling trim
          ctx.fillStyle = '#38251d';
          ctx.fillRect(w.x + 4, w.y + 4, w.w - 8, w.h - 8);
        }
        ctx.strokeStyle = PAL.ink;
        ctx.lineWidth = 2;
        ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
        continue;
      }

      // Reedmere Marsh: mossy earthen marsh embankments (not cold dungeon walls!)
      if (theme === 'reed_marsh') {
        ctx.fillStyle = epilogue ? '#223834' : '#0b171f';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        const showBank = w.h >= 50 && w.y + w.h < room.height - 40 && w.w > 90;
        if (showBank) {
          const fy = w.y + w.h - 24;
          const bg = ctx.createLinearGradient(0, fy, 0, w.y + w.h);
          bg.addColorStop(0, epilogue ? '#486e60' : '#264447');
          bg.addColorStop(1, epilogue ? '#2c4740' : '#15272e');
          ctx.fillStyle = bg;
          ctx.fillRect(w.x, fy, w.w, 24);
          // Mossy boulders & tufts along bank
          for (let bx = w.x + 22; bx < w.x + w.w - 16; bx += 42) {
            ctx.fillStyle = '#335959';
            ctx.beginPath();
            ctx.ellipse(bx, fy + 10, 14, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#497375';
            ctx.fillRect(bx - 6, fy + 2, 10, 3);
          }
        }
        ctx.strokeStyle = PAL.ink;
        ctx.lineWidth = 2;
        ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
        continue;
      }

      // Default: Hand-hewn Architectural Masonry Stone Walls (Cellar, Archive, Viaduct, Cathedral, Crypt, Village)
      ctx.fillStyle = epilogue ? '#2a2a36' : '#0a0f1c';
      ctx.fillRect(w.x, w.y, w.w, w.h);

      const showFacade = w.h >= 50 && w.y + w.h < room.height - 40 && w.w > 90;
      if (showFacade) {
        const fy = w.y + w.h - facadeH;
        const fGrad = ctx.createLinearGradient(0, fy, 0, w.y + w.h);
        if (theme === 'village_cobble' || theme === 'hearth_hall') {
          fGrad.addColorStop(0, epilogue ? '#6b5a52' : '#3a2d30');
          fGrad.addColorStop(1, epilogue ? '#4c3f3a' : '#241b1e');
        } else if (theme === 'archive_tile') {
          fGrad.addColorStop(0, '#323a56');
          fGrad.addColorStop(1, '#1e2438');
        } else if (theme === 'crypt_obsidian') {
          fGrad.addColorStop(0, '#232842');
          fGrad.addColorStop(1, '#121526');
        } else {
          fGrad.addColorStop(0, epilogue ? '#524b52' : '#25324a');
          fGrad.addColorStop(1, epilogue ? '#38333a' : '#172033');
        }
        ctx.fillStyle = fGrad;
        ctx.fillRect(w.x, fy, w.w, facadeH);

        // Masonry block joints
        ctx.strokeStyle = 'rgba(6, 9, 18, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(w.x, fy + facadeH * 0.5);
        ctx.lineTo(w.x + w.w, fy + facadeH * 0.5);
        for (let bx = w.x + 36; bx < w.x + w.w; bx += 48) {
          ctx.moveTo(bx, fy);
          ctx.lineTo(bx, fy + facadeH * 0.5);
          ctx.moveTo(bx - 24, fy + facadeH * 0.5);
          ctx.lineTo(bx - 24, w.y + w.h);
        }
        ctx.stroke();

        // Top ledge highlight trim
        ctx.fillStyle = epilogue ? 'rgba(255, 232, 186, 0.26)' : 'rgba(136, 170, 214, 0.24)';
        ctx.fillRect(w.x, fy, w.w, 2);

        // Damp moss base accent in Cellar & Viaduct
        if (theme === 'cellar_stone' || theme === 'viaduct_stone') {
          ctx.fillStyle = 'rgba(42, 78, 82, 0.36)';
          ctx.fillRect(w.x, w.y + w.h - 4, w.w, 4);
        }
      }

      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
    }

    // ---- SETPIECE STORYTELLING: Lyr Square warm lit village cottage windows & awnings! ----
    if (room.id === 'lyr_square') {
      this.drawLyrVillageFacades(ctx, epilogue);
    }
  }

  private drawTimberRailingHorizontal(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    epilogue: boolean
  ): void {
    // Upper & lower weathered timber railing bars
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(x, y - 10, w, 7);
    ctx.fillRect(x, y + 1, w, 6);
    ctx.fillStyle = epilogue ? '#8a6854' : '#4f3b32';
    ctx.fillRect(x, y - 9, w, 5);
    ctx.fillStyle = epilogue ? '#a6826a' : '#684c3e';
    ctx.fillRect(x, y - 9, w, 2);
    ctx.fillStyle = epilogue ? '#6e503f' : '#3a2b25';
    ctx.fillRect(x, y + 2, w, 4);

    // Sturdy upright timber posts spaced cleanly along the wharf
    for (let px = x + 32; px < x + w - 20; px += 84) {
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(px - 6, y - 14, 12, 24);
      ctx.fillStyle = epilogue ? '#785a46' : '#42312a';
      ctx.fillRect(px - 4, y - 12, 8, 20);
      ctx.fillStyle = epilogue ? '#a88368' : '#684c3e';
      ctx.fillRect(px - 4, y - 12, 8, 3);
    }
  }

  private drawLyrVillageFacades(ctx: CanvasRenderingContext2D, epilogue: boolean): void {
    ctx.save();
    const glowPulse = 0.85 + Math.sin(this.time * 2.2) * 0.1;

    // Helper for a warm lit mullioned cottage window on the north wall
    const drawNorthWindow = (wx: number, wy: number, ww: number, wh: number, tint: string) => {
      // Soft exterior light spill onto cobbles
      const spill = ctx.createRadialGradient(wx + ww / 2, wy + wh + 14, 4, wx + ww / 2, wy + wh + 14, 54);
      spill.addColorStop(0, hexToRgba(tint, 0.24 * glowPulse));
      spill.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spill;
      ctx.fillRect(wx - 40, wy + wh - 10, ww + 80, 74);

      // Timber shutter frame
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
      ctx.fillStyle = '#4a342c';
      ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
      // Warm glowing glass panes
      ctx.fillStyle = tint;
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = 'rgba(255, 249, 230, 0.55)';
      ctx.fillRect(wx + 2, wy + 2, ww - 4, Math.floor(wh * 0.4));
      // Window mullions (crossbar)
      ctx.fillStyle = '#2b1e1b';
      ctx.fillRect(wx + Math.floor(ww / 2) - 1, wy, 2, wh);
      ctx.fillRect(wx, wy + Math.floor(wh / 2) - 1, ww, 2);
      // Window sill
      ctx.fillStyle = '#6e4d3c';
      ctx.fillRect(wx - 5, wy + wh + 1, ww + 10, 4);
    };

    // 1. North wall: Corin's Archive framing (slate-blue canopy awning + arched library windows)
    // Striped slate-and-cream awning flanking the Archive entrance (x=280..480)
    const drawAwning = (ax: number, ay: number, aw: number, ah: number, c1: string, c2: string) => {
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(ax - 2, ay - 2, aw + 4, ah + 4);
      const stripes = Math.max(4, Math.floor(aw / 14));
      const sw = aw / stripes;
      for (let s = 0; s < stripes; s++) {
        ctx.fillStyle = s % 2 === 0 ? c1 : c2;
        ctx.fillRect(ax + s * sw, ay, Math.ceil(sw), ah);
      }
      ctx.fillStyle = 'rgba(255, 240, 196, 0.25)';
      ctx.fillRect(ax, ay, aw, 2);
    };

    // Archive windows & awning on north wall
    drawNorthWindow(108, 34, 34, 34, epilogue ? '#ffe9b8' : '#f2c172');
    drawNorthWindow(184, 34, 34, 34, epilogue ? '#ffe9b8' : '#e8b366');
    drawAwning(276, 62, 208, 16, '#30476e', '#cfc4b2');

    // Village cottages along north-east wall (x=480..1220)
    drawNorthWindow(560, 36, 36, 32, '#f5ba64');
    drawNorthWindow(636, 36, 36, 32, '#f5ba64');
    drawAwning(548, 70, 136, 13, '#6b3844', '#cfc4b2');

    drawNorthWindow(840, 36, 36, 32, '#f2be6b');
    drawNorthWindow(996, 36, 36, 32, '#f7a654');
    drawAwning(828, 70, 180, 13, '#316066', '#cfc4b2');

    // 2. West wall: Talia's Teahouse burgundy-striped awning & warm glowing teahouse windows (exit y=270..450)
    // Vertical striped burgundy awning projecting gently east from west wall
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(46, 266, 20, 188);
    for (let s = 0; s < 12; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#783644' : '#e8decb';
      ctx.fillRect(48, 268 + s * 15.3, 16, 15.5);
    }
    // Warm lit teahouse side windows above & below doorway
    for (const wy of [150, 505]) {
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(46, wy, 14, 46);
      ctx.fillStyle = '#f5ba64';
      ctx.fillRect(48, wy + 2, 10, 42);
      ctx.fillStyle = '#2b1e1b';
      ctx.fillRect(48, wy + 22, 10, 2);
      const sg = ctx.createRadialGradient(64, wy + 23, 2, 64, wy + 23, 44);
      sg.addColorStop(0, `rgba(245, 186, 100, ${0.26 * glowPulse})`);
      sg.addColorStop(1, 'rgba(245, 186, 100, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(48, wy - 20, 60, 86);
    }

    // 3. East wall: Banquet Hall golden hearth awning & tall glowing hearth windows (exit y=400..550)
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(1214, 396, 20, 158);
    for (let s = 0; s < 10; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#995329' : '#e6ae54';
      ctx.fillRect(1216, 398 + s * 15.4, 16, 15.6);
    }
    for (const wy of [318, 580]) {
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(1220, wy, 14, 44);
      ctx.fillStyle = '#f7a654';
      ctx.fillRect(1222, wy + 2, 10, 40);
      ctx.fillStyle = '#2b1e1b';
      ctx.fillRect(1222, wy + 21, 10, 2);
      const sg = ctx.createRadialGradient(1216, wy + 22, 2, 1216, wy + 22, 44);
      sg.addColorStop(0, `rgba(247, 166, 84, ${0.26 * glowPulse})`);
      sg.addColorStop(1, 'rgba(247, 166, 84, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(1172, wy - 20, 60, 84);
    }

    ctx.restore();
  }

  // ==================== EXITS & UNMISTAKABLE LOCKED GATE BARRIERS ====================
  private drawExits(ctx: CanvasRenderingContext2D, room: RoomDef, state: GameState): void {
    for (const ex of room.exits) {
      const unlocked = !ex.flagRequired || !!state.flags[ex.flagRequired];
      const cx = ex.x + ex.w / 2;
      const cy = ex.y + ex.h / 2;

      // Draw actual stone stairs on north vertical exits (e.g. Cellar stairs up to Wharf!)
      if (ex.y <= 30 && ex.w >= 100 && unlocked) {
        ctx.save();
        for (let s = 0; s < 5; s++) {
          const sy = ex.y + s * 13;
          ctx.fillStyle = s % 2 === 0 ? '#27354f' : '#202c42';
          ctx.fillRect(ex.x + 8, sy, ex.w - 16, 13);
          ctx.fillStyle = 'rgba(164, 198, 238, 0.16)';
          ctx.fillRect(ex.x + 8, sy, ex.w - 16, 2);
          ctx.strokeStyle = PAL.ink;
          ctx.lineWidth = 1.2;
          ctx.strokeRect(ex.x + 8, sy, ex.w - 16, 13);
        }
        ctx.restore();
      }

      if (!unlocked) {
        this.drawLockedBarrier(ctx, ex);
        continue;
      }

      const pulse = 0.55 + Math.sin(this.time * 2.2) * 0.22;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(ex.w, ex.h) * 0.62);
      g.addColorStop(0, `rgba(236, 192, 110, ${0.26 * pulse})`);
      g.addColorStop(1, 'rgba(236, 192, 110, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(ex.x - 24, ex.y - 24, ex.w + 48, ex.h + 48);

      // Subtle directional floor chevron
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = `rgba(242, 206, 134, ${0.42 * pulse})`;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (ex.targetDir === 'up') {
        ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(0, -4); ctx.lineTo(8, 4); ctx.stroke();
      } else if (ex.targetDir === 'down') {
        ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(0, 4); ctx.lineTo(8, -4); ctx.stroke();
      } else if (ex.targetDir === 'right') {
        ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(4, 0); ctx.lineTo(-4, 8); ctx.stroke();
      } else if (ex.targetDir === 'left') {
        ctx.beginPath(); ctx.moveTo(4, -8); ctx.lineTo(-4, 0); ctx.lineTo(4, 8); ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawLockedBarrier(ctx: CanvasRenderingContext2D, ex: RoomExit): void {
    const flag = ex.flagRequired ?? '';
    const isHoriz = ex.w >= ex.h;
    const cx = ex.x + ex.w / 2;
    const cy = ex.y + ex.h / 2;
    const pulse = 0.65 + 0.35 * Math.sin(this.time * 2.6);

    ctx.save();

    if (flag === 'bell_1_rung') {
      // Reedmere: swirling silver-blue mist wall + marsh seal runes!
      const mg = ctx.createLinearGradient(ex.x, ex.y, ex.x, ex.y + ex.h);
      mg.addColorStop(0, 'rgba(34, 58, 92, 0.85)');
      mg.addColorStop(0.55, 'rgba(110, 176, 237, 0.42)');
      mg.addColorStop(1, 'rgba(110, 176, 237, 0.08)');
      ctx.fillStyle = mg;
      ctx.fillRect(ex.x, ex.y, ex.w, ex.h);

      // Swirling horizontal mist ribbons
      for (let i = 0; i < 4; i++) {
        const wy = ex.y + 16 + i * 14;
        ctx.strokeStyle = `rgba(205, 234, 255, ${(0.35 + i * 0.1) * pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let px = ex.x + 4; px <= ex.x + ex.w - 4; px += 12) {
          const dy = Math.sin(this.time * 2.2 + px * 0.05 + i) * 4;
          if (px === ex.x + 4) ctx.moveTo(px, wy + dy);
          else ctx.lineTo(px, wy + dy);
        }
        ctx.stroke();
      }

      // Floating mist-bell rune emblem in center
      ctx.strokeStyle = `rgba(236, 192, 110, ${0.78 * pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 241, 189, ${0.85 * pulse})`;
      ctx.fillRect(cx - 4, cy - 6, 8, 9);
      ctx.fillRect(cx - 6, cy + 3, 12, 3);
    } else if (flag === 'bell_2_rung') {
      // Lyr Square -> Viaduct: heavy dark forged-iron portcullis!
      ctx.fillStyle = 'rgba(8, 11, 20, 0.72)';
      ctx.fillRect(ex.x + 6, ex.y, ex.w - 12, ex.h);

      // Horizontal cross-bars
      ctx.fillStyle = '#25324c';
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.fillRect(ex.x + 6, ex.y + 18, ex.w - 12, 10);
      ctx.strokeRect(ex.x + 6, ex.y + 18, ex.w - 12, 10);
      ctx.fillRect(ex.x + 6, ex.y + ex.h - 28, ex.w - 12, 10);
      ctx.strokeRect(ex.x + 6, ex.y + ex.h - 28, ex.w - 12, 10);

      // Heavy forged iron bars spanning the exit opening
      for (let by = ex.y + 10; by < ex.y + ex.h - 6; by += 18) {
        ctx.fillStyle = '#394b6b';
        ctx.fillRect(ex.x + 4, by, ex.w - 8, 7);
        ctx.fillStyle = '#748db5';
        ctx.fillRect(ex.x + 4, by, ex.w - 8, 2);
        ctx.strokeStyle = PAL.ink;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(ex.x + 4, by, ex.w - 8, 7);
      }

      // Warm brass lock crest in center
      ctx.fillStyle = PAL.ink;
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PAL.brassMid;
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(cx - 2, cy - 3, 4, 8);
    } else if (flag === 'chime_puzzle_solved') {
      // Gallery of Three Chimes: ornate bronze chime seal gate with three tuning discs!
      ctx.fillStyle = 'rgba(28, 20, 16, 0.74)';
      ctx.fillRect(ex.x + 6, ex.y, ex.w - 12, ex.h);

      // Bronze lattice bars
      for (let by = ex.y + 14; by < ex.y + ex.h - 10; by += 22) {
        ctx.fillStyle = '#7a4f25';
        ctx.fillRect(ex.x + 8, by, ex.w - 16, 6);
        ctx.fillStyle = '#e6ae54';
        ctx.fillRect(ex.x + 8, by, ex.w - 16, 2);
        ctx.strokeStyle = PAL.ink;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(ex.x + 8, by, ex.w - 16, 6);
      }

      // Three resonating chime seal discs vertically centered
      const offsets = [-36, 0, 36];
      for (let i = 0; i < 3; i++) {
        const dy = cy + offsets[i];
        ctx.fillStyle = PAL.ink;
        ctx.beginPath();
        ctx.arc(cx, dy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = i === 1 ? PAL.brassLight : '#8ebde8';
        ctx.beginPath();
        ctx.arc(cx, dy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 241, 189, ${0.65 * pulse})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, dy, 13, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (flag === 'had_campfire_talk') {
      // Dusk Overlook -> Quiet Sea: shimmering twilight veil beckoning to the campfire first
      const vg = ctx.createLinearGradient(ex.x, ex.y, ex.x + ex.w, ex.y);
      vg.addColorStop(0, 'rgba(110, 176, 237, 0.12)');
      vg.addColorStop(0.5, `rgba(190, 224, 255, ${0.42 * pulse})`);
      vg.addColorStop(1, 'rgba(236, 192, 110, 0.2)');
      ctx.fillStyle = vg;
      ctx.fillRect(ex.x, ex.y, ex.w, ex.h);

      for (let i = 0; i < 6; i++) {
        const vy = ex.y + 16 + i * ((ex.h - 32) / 5);
        const shift = Math.sin(this.time * 2 + i) * 6;
        ctx.strokeStyle = `rgba(255, 236, 184, ${0.55 * pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + shift, vy - 10);
        ctx.lineTo(cx - shift, vy + 10);
        ctx.stroke();
      }
    } else {
      // Silver Seal (Belfry -> Orchard, Mirror -> Cathedral, Cathedral -> Crypt)!
      ctx.fillStyle = 'rgba(18, 22, 42, 0.78)';
      ctx.fillRect(ex.x + 4, ex.y + 4, ex.w - 8, ex.h - 8);

      // Ornate silver filigree bars
      ctx.strokeStyle = `rgba(205, 234, 255, ${0.72 * pulse})`;
      ctx.lineWidth = 2.4;
      if (isHoriz) {
        for (let bx = ex.x + 18; bx < ex.x + ex.w - 14; bx += 22) {
          ctx.beginPath();
          ctx.moveTo(bx, ex.y + 6);
          ctx.lineTo(bx, ex.y + ex.h - 6);
          ctx.stroke();
        }
      } else {
        for (let by = ex.y + 18; by < ex.y + ex.h - 14; by += 22) {
          ctx.beginPath();
          ctx.moveTo(ex.x + 6, by);
          ctx.lineTo(ex.x + ex.w - 6, by);
          ctx.stroke();
        }
      }

      // Luminous silver-violet Keeper seal medallion in center
      ctx.fillStyle = '#131829';
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(191, 181, 230, ${0.9 * pulse})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.strokeStyle = `rgba(205, 234, 255, ${0.85 * pulse})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 10);
      ctx.lineTo(cx + 9, cy);
      ctx.lineTo(cx, cy + 10);
      ctx.lineTo(cx - 9, cy);
      ctx.closePath();
      ctx.stroke();
    }

    ctx.restore();
  }

  // ==================== HANDCRAFTED PIXEL-ART PROPS ====================
  private drawProp(ctx: CanvasRenderingContext2D, p: RoomProp, state: GameState, soulSight: boolean): void {
    ctx.save();
    ctx.translate(p.x, p.y);

    if (p.kind === 'puddle') {
      // Organic wet-stone reflection pool
      const pw = (p.w ?? 200) * 0.5;
      const ph = (p.h ?? 75) * 0.5;
      ctx.fillStyle = 'rgba(8, 15, 30, 0.42)';
      ctx.beginPath();
      ctx.ellipse(0, 0, pw, ph, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(92, 138, 192, 0.11)';
      ctx.beginPath();
      ctx.ellipse(-pw * 0.18, -ph * 0.1, pw * 0.68, ph * 0.58, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(154, 194, 236, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, pw - 2, ph - 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const animFrame = Math.floor(this.time * (p.kind === 'reed_cluster' ? 2.4 : 6));

    // Select variant & sprite from SpriteLibrary
    let variant: string | undefined;
    if (p.kind === 'bell_tower' || p.kind === 'great_bell') {
      const rung = p.bellIndex ? state.bellsRung.includes(p.bellIndex) : false;
      variant = rung ? 'rung' : 'silent';
    } else if (p.kind === 'chime_bell') {
      variant = String(p.chimeIndex ?? 2);
    } else if (p.kind === 'boat') {
      variant = state.epilogueMode && p.id === 'pier_boat' ? 'finished' : undefined;
    } else if (p.kind === 'table_tea') {
      variant = state.epilogueMode ? 'epilogue' : undefined;
    } else if (p.kind === 'clock_gear') {
      variant = state.flags['boss_orin_done'] ? undefined : 'jammed';
    } else if (p.kind === 'memory_fruit') {
      variant = p.id.includes('auren') ? 'gold' : undefined;
    } else if (p.kind === 'crypt_seal') {
      variant = state.flags['crypt_unlocked'] ? 'unlocked' : undefined;
    }

    const spr = this.sprites.getProp(p.kind, animFrame, variant);
    if (spr) {
      let scale = 2.6;
      let offsetY = 10;
      let drawShadow = true;
      let shadowRx = 0.42;
      let shadowRy = 0.15;

      switch (p.kind) {
        case 'boat':
          scale = variant === 'finished' ? 3.2 : 3.2;
          offsetY = variant === 'finished' ? 18 : 22;
          shadowRx = 0.46;
          break;
        case 'lantern_post':
          scale = 3.0;
          break;
        case 'pillar':
          scale = 3.2;
          break;
        case 'bell_tower':
          scale = 3.3;
          offsetY = 12;
          shadowRx = 0.48;
          break;
        case 'great_bell':
          scale = 3.8;
          offsetY = 18;
          shadowRx = 0.48;
          break;
        case 'chime_bell':
          scale = 2.9;
          offsetY = 10;
          break;
        case 'well':
          scale = 2.9;
          offsetY = 18;
          shadowRx = 0.45;
          shadowRy = 0.24;
          break;
        case 'banquet_table':
          scale = 4.1;
          offsetY = 42;
          shadowRx = 0.48;
          shadowRy = 0.22;
          break;
        case 'bookshelf':
          scale = 3.1;
          offsetY = 10;
          break;
        case 'table_tea':
          scale = 3.0;
          offsetY = 20;
          shadowRx = 0.44;
          shadowRy = 0.22;
          break;
        case 'clock_gear':
          scale = 2.7;
          offsetY = 38;
          shadowRx = 0.4;
          break;
        case 'glass_tree':
          scale = 3.3;
          offsetY = 12;
          shadowRx = 0.36;
          break;
        case 'memory_fruit':
          scale = 2.6;
          offsetY = 10;
          drawShadow = false;
          break;
        case 'mirror_tall':
          scale = 3.1;
          offsetY = 14;
          break;
        case 'statue':
          scale = 3.0;
          offsetY = 12;
          break;
        case 'signpost':
          scale = 2.6;
          offsetY = 8;
          break;
        case 'bench':
          scale = 2.8;
          offsetY = 12;
          break;
        case 'chalk_sun':
          scale = 2.6;
          offsetY = Math.round(spr.height * 1.3);
          drawShadow = false;
          break;
        case 'crypt_seal':
          scale = 2.8;
          offsetY = Math.round(spr.height * 1.4);
          drawShadow = false;
          break;
        case 'soul_mural':
          scale = 2.4;
          offsetY = Math.round(spr.height * 1.2);
          drawShadow = false;
          break;
        case 'reed_cluster':
          scale = 2.4;
          offsetY = 8;
          shadowRx = 0.35;
          break;
        case 'arch':
          scale = 3.6;
          offsetY = 44;
          drawShadow = false;
          break;
      }

      const dw = Math.round(spr.width * scale);
      const dh = Math.round(spr.height * scale);
      const bob = p.kind === 'shard_pickup' ? Math.round(Math.sin(this.time * 3.0 + p.x) * 4) : 0;
      const swayX = p.kind === 'memory_fruit' ? Math.round(Math.sin(this.time * 2.2 + p.x) * 3) : 0;

      // Grounded shadow
      if (drawShadow) {
        ctx.fillStyle = 'rgba(4, 6, 14, 0.5)';
        ctx.beginPath();
        ctx.ellipse(2, p.kind === 'boat' ? 12 : 7, dw * shadowRx, Math.max(6, dw * shadowRy), 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft prop-specific luminous halos behind sprite
      if (p.kind === 'shard_pickup') {
        const sg = ctx.createRadialGradient(0, -14 + bob, 2, 0, -14 + bob, 26);
        sg.addColorStop(0, 'rgba(255, 245, 214, 0.72)');
        sg.addColorStop(0.5, 'rgba(110, 176, 237, 0.35)');
        sg.addColorStop(1, 'rgba(110, 176, 237, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(0, -14 + bob, 26, 0, Math.PI * 2);
        ctx.fill();
      } else if ((p.kind === 'bell_tower' || p.kind === 'great_bell') && variant === 'rung') {
        const rad = p.kind === 'great_bell' ? 88 : 54;
        const bg = ctx.createRadialGradient(0, -dh * 0.52, 6, 0, -dh * 0.52, rad);
        bg.addColorStop(0, 'rgba(255, 240, 186, 0.42)');
        bg.addColorStop(0.55, 'rgba(236, 192, 110, 0.16)');
        bg.addColorStop(1, 'rgba(236, 192, 110, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, -dh * 0.52, rad, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'glass_tree') {
        const tg = ctx.createRadialGradient(0, -dh * 0.65, 8, 0, -dh * 0.65, 62);
        tg.addColorStop(0, 'rgba(218, 226, 255, 0.32)');
        tg.addColorStop(0.55, 'rgba(152, 136, 201, 0.16)');
        tg.addColorStop(1, 'rgba(152, 136, 201, 0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(0, -dh * 0.65, 62, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'memory_fruit') {
        const fg = ctx.createRadialGradient(swayX, -14, 2, swayX, -14, 24);
        fg.addColorStop(0, variant === 'gold' ? 'rgba(255, 240, 186, 0.62)' : 'rgba(191, 181, 230, 0.55)');
        fg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(swayX, -14, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw crisp pixel-art prop sprite (with rotation for freed clock_gear, pulse for soul_mural)
      ctx.save();
      if (p.kind === 'clock_gear') {
        const tick = state.flags['boss_orin_done'] ? this.time * 0.55 : 0;
        ctx.translate(0, -10);
        ctx.rotate(tick);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(spr, Math.round(-dw / 2), Math.round(-dh / 2), dw, dh);
        ctx.imageSmoothingEnabled = true;
      } else {
        if (p.kind === 'soul_mural') {
          ctx.globalAlpha = 0.72 + Math.sin(this.time * 3.2) * 0.24;
        }
        ctx.imageSmoothingEnabled = false;
        const oy = p.kind === 'boat' && variant !== 'finished' ? -dh * 0.52 : -dh + offsetY + bob;
        ctx.drawImage(spr, Math.round(-dw / 2 + swayX), Math.round(oy), dw, dh);
        ctx.imageSmoothingEnabled = true;
      }
      ctx.restore();

      // Atmospheric micro-life accents on key props
      if (p.kind === 'lantern_post') {
        const mx = 14 + Math.cos(this.time * 3.1 + p.x) * 14;
        const my = -48 + Math.sin(this.time * 4.5 + p.x) * 6;
        ctx.fillStyle = 'rgba(255, 240, 196, 0.78)';
        ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
      } else if (p.kind === 'table_tea') {
        // Gentle rising porcelain tea steam wisps!
        const cupXs = state.epilogueMode ? [-16] : [-16, 16];
        for (const cx of cupXs) {
          for (let s = 0; s < 2; s++) {
            const sy = -28 - ((this.time * 12 + s * 10) % 18);
            const sx = cx + Math.sin(this.time * 2.5 + s + cx) * 2.5;
            const alpha = 0.42 * (1 - (-28 - sy) / 18);
            ctx.fillStyle = `rgba(242, 232, 213, ${alpha})`;
            ctx.fillRect(Math.round(sx), Math.round(sy), 2, 3);
          }
        }
      } else if (p.kind === 'banquet_table') {
        // Subtle flickering candle glows along the four candelabra
        const cXs = [-74, -22, 30, 82];
        for (let i = 0; i < cXs.length; i++) {
          const fl = 0.65 + 0.35 * Math.sin(this.time * 7 + i * 2.1);
          ctx.fillStyle = `rgba(255, 232, 166, ${0.32 * fl})`;
          ctx.beginPath();
          ctx.arc(cXs[i], -22, 10, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Quiet, intentional brass diamond glint on interactables
    if (p.interactId && (soulSight || p.kind === 'memory_fruit' || p.kind === 'tablet' || p.kind === 'crypt_seal')) {
      const a = 0.45 + 0.45 * Math.sin(this.time * 2.8 + p.x);
      ctx.fillStyle = `rgba(236, 192, 110, ${a})`;
      ctx.beginPath();
      ctx.moveTo(0, -24); ctx.lineTo(3, -20); ctx.lineTo(0, -16); ctx.lineTo(-3, -20); ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  // ==================== HAND-INKED CHARACTER SPRITES ====================
  private drawNpc(ctx: CanvasRenderingContext2D, npc: NpcDef, reflect?: boolean): void {
    const bob = Math.sin(this.time * (npc.bobSpeed ?? 2.1) + npc.x) * 1.8;
    ctx.save();
    ctx.translate(npc.x, npc.y);

    if (reflect) {
      ctx.save();
      ctx.scale(1, -0.62);
      ctx.globalAlpha = 0.24;
      this.drawNpcBody(ctx, npc, bob, true);
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(4, 6, 14, 0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 16, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    this.drawNpcBody(ctx, npc, bob, false);
    ctx.restore();
  }

  private drawNpcBody(ctx: CanvasRenderingContext2D, npc: NpcDef, bob: number, isReflection = false): void {
    const spr = this.sprites.getNpc(npc.appearance);
    const isSpirit = npc.appearance.startsWith('spirit_') || npc.appearance === 'auren_form';
    const scale = isSpirit ? 2.7 : 2.5;
    const dw = Math.round(spr.width * scale);
    const dh = Math.round(spr.height * scale);

    if (isSpirit) {
      const col =
        npc.appearance === 'auren_form'
          ? 'rgba(236, 192, 110, 0.42)'
          : npc.appearance === 'spirit_hearth'
          ? 'rgba(230, 140, 76, 0.36)'
          : npc.appearance === 'spirit_mirror'
          ? 'rgba(152, 136, 201, 0.36)'
          : 'rgba(110, 176, 237, 0.36)';
      const g = ctx.createRadialGradient(0, -dh * 0.45 + bob, 4, 0, -dh * 0.45 + bob, 46);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -dh * 0.45 + bob, 46, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(spr, Math.round(-dw / 2), Math.round(-dh + 6 + bob), dw, dh);
    ctx.imageSmoothingEnabled = true;

    // Subtle NPC idle micro-life accents
    if (!isReflection) {
      if (npc.appearance === 'talia') {
        // Tiny rising porcelain tea steam wisps above Talia's teacup
        for (let s = 0; s < 2; s++) {
          const prog = ((this.time * 0.72 + s * 0.5) % 1);
          const sx = -16 + Math.sin(this.time * 2.6 + s * 2.1) * 2.2;
          const sy = -22 + bob - prog * 15;
          const alpha = 0.48 * Math.sin(prog * Math.PI);
          ctx.fillStyle = `rgba(242, 232, 213, ${alpha})`;
          ctx.fillRect(Math.round(sx), Math.round(sy), 2, 3);
        }
      } else if (npc.appearance === 'pip') {
        // Soft drifting yellow chalk dust motes near Pip's chalk-dusted hands
        for (let c = 0; c < 3; c++) {
          const prog = ((this.time * 0.55 + c * 0.34) % 1);
          const cx = -13 + Math.sin(this.time * 2.1 + c * 2.3) * 6;
          const cy = -14 + bob - prog * 12;
          const alpha = 0.62 * Math.sin(prog * Math.PI);
          ctx.fillStyle = `rgba(255, 241, 189, ${alpha})`;
          ctx.fillRect(Math.round(cx), Math.round(cy), 2, 2);
        }
      } else if (npc.appearance === 'auren_form') {
        // Rising golden & starlight motes ascending softly around Auren's manifest form
        for (let m = 0; m < 6; m++) {
          const prog = ((this.time * 0.42 + m * 0.17) % 1);
          const mx = Math.sin(this.time * 1.3 + m * 1.45) * 24;
          const my = -4 + bob - prog * (dh + 14);
          const alpha = 0.72 * Math.sin(prog * Math.PI);
          ctx.fillStyle = m % 2 === 0 ? `rgba(255, 241, 189, ${alpha})` : `rgba(205, 234, 255, ${alpha})`;
          ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
        }
      }
    }
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, state: GameState, isMoving: boolean, reflect?: boolean): void {
    const walkFrame = isMoving ? Math.floor(this.time * 7.5) % 4 : 0;
    const idleBob = isMoving ? 0 : Math.round(Math.sin(this.time * 2.2));

    ctx.save();
    ctx.translate(Math.round(state.playerX), Math.round(state.playerY));

    if (reflect) {
      ctx.save();
      ctx.scale(1, -0.62);
      ctx.globalAlpha = 0.24;
      this.drawPlayerBody(ctx, state.playerDir, walkFrame, idleBob);
      ctx.restore();
    }

    if (reflect && isMoving) {
      const r = 12 + ((this.time * 28) % 24);
      ctx.strokeStyle = `rgba(186, 222, 255, ${0.42 * (1 - r / 36)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 4, r, r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(4, 6, 14, 0.54)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    this.drawPlayerBody(ctx, state.playerDir, walkFrame, idleBob);
    ctx.restore();
  }

  private drawPlayerBody(
    ctx: CanvasRenderingContext2D,
    dir: Direction,
    walkFrame: number,
    idleBob: number
  ): void {
    const spr = this.sprites.getNio(dir, walkFrame);
    const scale = 2.5;
    const dw = Math.round(spr.width * scale);
    const dh = Math.round(spr.height * scale);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(spr, Math.round(-dw / 2), Math.round(-dh + 6 + idleBob), dw, dh);
    ctx.imageSmoothingEnabled = true;
  }

  private drawAurenWisp(ctx: CanvasRenderingContext2D, state: GameState, soulSight: boolean): void {
    const dim = Math.max(0.45, 1 - state.invokeCount * 0.08);

    // Delicate trailing celestial ember ribbon
    ctx.save();
    for (let i = 1; i < this.aurenTrail.length; i++) {
      const pt = this.aurenTrail[i];
      const f = 1 - i / this.aurenTrail.length;
      ctx.fillStyle = `rgba(110, 176, 237, ${0.3 * f * dim})`;
      ctx.fillRect(Math.round(pt.x - 2 * f), Math.round(pt.y - 2 * f), Math.max(2, Math.round(4 * f)), Math.max(2, Math.round(4 * f)));
    }

    ctx.translate(Math.round(this.aurenX), Math.round(this.aurenY));
    const radius = soulSight ? 30 : 22;
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, radius);
    g.addColorStop(0, `rgba(255, 246, 214, ${0.9 * dim})`);
    g.addColorStop(0.45, `rgba(110, 176, 237, ${0.52 * dim})`);
    g.addColorStop(1, 'rgba(110, 176, 237, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Handcrafted pixel-art Auren wisp sprite!
    const wisp = this.sprites.getAurenWisp(Math.floor(this.time * 5.5));
    const ws = 1.9;
    const dw = Math.round(wisp.width * ws);
    const dh = Math.round(wisp.height * ws);
    ctx.globalAlpha = dim;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(wisp, Math.round(-dw / 2), Math.round(-dh / 2), dw, dh);
    ctx.imageSmoothingEnabled = true;
    ctx.restore();
  }

  // ==================== HIGH-CONTRAST COLORED ADDITIVE LIGHTING ====================
  private drawLighting(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    room: RoomDef,
    state: GameState,
    soulSight: boolean,
    camera: { x: number; y: number; shakeX: number; shakeY: number }
  ): void {
    if (state.epilogueMode) {
      const dawnGrad = ctx.createLinearGradient(0, 0, w, h);
      dawnGrad.addColorStop(0, 'rgba(255, 222, 158, 0.24)');
      dawnGrad.addColorStop(0.5, 'rgba(255, 240, 200, 0.08)');
      dawnGrad.addColorStop(1, 'rgba(120, 175, 230, 0.06)');
      ctx.fillStyle = dawnGrad;
      ctx.fillRect(0, 0, w, h);
      return;
    }

    const lw = Math.max(1, Math.floor(w));
    const lh = Math.max(1, Math.floor(h));
    if (this.lightCanvas.width !== lw || this.lightCanvas.height !== lh) {
      this.lightCanvas.width = lw;
      this.lightCanvas.height = lh;
    }
    const lctx = this.lightCtx;
    lctx.clearRect(0, 0, lw, lh);

    const darkness = soulSight ? Math.min(0.66, room.darkness + 0.04) : Math.min(0.68, room.darkness);
    lctx.globalCompositeOperation = 'source-over';
    lctx.fillStyle = soulSight ? `rgba(11, 10, 32, ${darkness})` : `rgba(5, 8, 18, ${darkness})`;
    lctx.fillRect(0, 0, lw, lh);

    lctx.globalCompositeOperation = 'destination-out';
    const punch = (wx: number, wy: number, radius: number, strength = 1) => {
      const sx = Math.round(wx - camera.x + camera.shakeX);
      const sy = Math.round(wy - camera.y + camera.shakeY);
      if (sx < -radius || sx > lw + radius || sy < -radius || sy > lh + radius) return;
      const g = lctx.createRadialGradient(sx, sy, radius * 0.1, sx, sy, radius);
      g.addColorStop(0, `rgba(0,0,0,${strength})`);
      g.addColorStop(0.58, `rgba(0,0,0,${strength * 0.62})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = g;
      lctx.beginPath();
      lctx.arc(sx, sy, radius, 0, Math.PI * 2);
      lctx.fill();
    };

    const playerRadius = (soulSight ? 330 : 265) + Math.sin(this.time * 4.5) * 5;
    punch(state.playerX, state.playerY - 16, playerRadius, 0.98);

    const activeLights: Array<{ sx: number; sy: number; r: number; color: string; intensity: number }> = [];
    for (const light of room.lights) {
      if (light.soulOnly && !soulSight) continue;
      if (light.flagRequired && !state.flags[light.flagRequired]) continue;
      const flick = light.flicker ? 1 + Math.sin(this.time * 6.5 + light.x) * light.flicker : 1;
      const r = light.radius * flick;
      punch(light.x, light.y, r, light.intensity);
      const sx = Math.round(light.x - camera.x + camera.shakeX);
      const sy = Math.round(light.y - camera.y + camera.shakeY);
      if (sx >= -r && sx <= lw + r && sy >= -r && sy <= lh + r) {
        activeLights.push({ sx, sy, r, color: light.color, intensity: light.intensity });
      }
    }

    ctx.drawImage(this.lightCanvas, 0, 0);

    // Colored Additive Light Pools for Player Lantern + EVERY Active room.lights Entry!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. Player lantern spill
    const px = Math.round(state.playerX - camera.x + camera.shakeX);
    const py = Math.round(state.playerY - 16 - camera.y + camera.shakeY);
    const pg = ctx.createRadialGradient(px, py, 2, px, py, soulSight ? 210 : 165);
    if (soulSight) {
      pg.addColorStop(0, 'rgba(110, 176, 237, 0.24)');
      pg.addColorStop(0.5, 'rgba(148, 124, 224, 0.1)');
      pg.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      pg.addColorStop(0, 'rgba(236, 186, 98, 0.22)');
      pg.addColorStop(0.55, 'rgba(214, 140, 68, 0.07)');
      pg.addColorStop(1, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, py, soulSight ? 210 : 165, 0, Math.PI * 2);
    ctx.fill();

    // 2. Actual light.color colored additive pools for every active light source in the room!
    for (const al of activeLights) {
      const poolR = al.r * 0.85;
      const lg = ctx.createRadialGradient(al.sx, al.sy, 4, al.sx, al.sy, poolR);
      lg.addColorStop(0, hexToRgba(al.color, Math.min(0.32, al.intensity * 0.28)));
      lg.addColorStop(0.45, hexToRgba(al.color, Math.min(0.14, al.intensity * 0.12)));
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(al.sx, al.sy, poolR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Subtle cinematic vignette around viewport edges
    const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.74);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, soulSight ? 'rgba(84, 72, 184, 0.28)' : 'rgba(3, 5, 12, 0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  // ==================== FINAL POLISH SETPIECE & MICRO-LIFE HELPERS ====================
  private drawCathedralStainedGlassBeams(ctx: CanvasRenderingContext2D, _w: number, h: number): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const beams = [
      { x: 320, color: 'rgba(246, 214, 146,', width: 120, slant: 135, phase: 0.0 }, // Pale gold
      { x: 660, color: 'rgba(116, 178, 242,', width: 136, slant: 145, phase: 1.4 }, // Sapphire
      { x: 1000, color: 'rgba(176, 152, 236,', width: 120, slant: 135, phase: 2.7 }, // Soft violet
    ];
    for (const b of beams) {
      const shimmer = 0.85 + 0.15 * Math.sin(this.time * 0.9 + b.phase);
      const topY = 92;
      const botY = Math.min(h - 90, 565);
      const grad = ctx.createLinearGradient(b.x, topY, b.x + b.slant, botY);
      grad.addColorStop(0, `${b.color} ${0.19 * shimmer})`);
      grad.addColorStop(0.55, `${b.color} ${0.1 * shimmer})`);
      grad.addColorStop(1, `${b.color} 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(b.x - b.width * 0.36, topY);
      ctx.lineTo(b.x + b.width * 0.36, topY);
      ctx.lineTo(b.x + b.slant + b.width * 0.56, botY);
      ctx.lineTo(b.x + b.slant - b.width * 0.44, botY);
      ctx.closePath();
      ctx.fill();

      // Soft oval stained-glass reflection pool on the mirror water where the shaft lands
      const poolX = b.x + b.slant * 0.78;
      const poolY = botY - 58;
      const pg = ctx.createRadialGradient(poolX, poolY, 6, poolX, poolY, b.width * 0.65);
      pg.addColorStop(0, `${b.color} ${0.15 * shimmer})`);
      pg.addColorStop(1, `${b.color} 0)`);
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(poolX, poolY, b.width * 0.65, 36, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawCryptVigilCandles(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    // 8 flickering silver vigil candles tucked along the north masonry wall behind Lyra's tomb
    const candles = [
      { x: 290, y: 95, h: 10 },
      { x: 356, y: 96, h: 12 },
      { x: 424, y: 94, h: 11 },
      { x: 486, y: 95, h: 13 },
      { x: 594, y: 95, h: 13 },
      { x: 656, y: 94, h: 11 },
      { x: 724, y: 96, h: 12 },
      { x: 790, y: 95, h: 10 },
    ];
    for (let i = 0; i < candles.length; i++) {
      const c = candles[i];
      const flick = 0.75 + 0.25 * Math.sin(this.time * (5.2 + (i % 3) * 1.1) + i * 1.9);

      // Soft silver vigil glow on the obsidian stone behind the taper
      const g = ctx.createRadialGradient(c.x, c.y - c.h - 2, 1, c.x, c.y - c.h - 2, 24 * flick);
      g.addColorStop(0, `rgba(218, 238, 255, ${0.44 * flick})`);
      g.addColorStop(0.5, `rgba(148, 192, 242, ${0.16 * flick})`);
      g.addColorStop(1, 'rgba(148, 192, 242, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c.x, c.y - c.h - 2, 24 * flick, 0, Math.PI * 2);
      ctx.fill();

      // Tiny dark-inked pale silver wax candle
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(c.x - 3, c.y - c.h, 6, c.h + 2);
      ctx.fillStyle = '#c9d2e0';
      ctx.fillRect(c.x - 2, c.y - c.h + 1, 4, c.h);
      ctx.fillStyle = '#8a95a8';
      ctx.fillRect(c.x + 1, c.y - c.h + 1, 1, c.h);

      // Flickering silver-white candle flame pixel
      const sway = Math.round(Math.sin(this.time * 7 + i * 2.3) * 0.7);
      ctx.fillStyle = '#cdeaff';
      ctx.fillRect(c.x - 1 + sway, c.y - c.h - 4, 3, 4);
      ctx.fillStyle = '#fff9e6';
      ctx.fillRect(c.x + sway, c.y - c.h - 3, 1, 2);
    }
    ctx.restore();
  }

  private drawFloatingSpiritLantern(ctx: CanvasRenderingContext2D, x: number, y: number, phase: number): void {
    const bob = Math.sin(this.time * 1.6 + phase) * 2.6;
    const pulse = 0.8 + 0.2 * Math.sin(this.time * 2.8 + phase);
    const ly = Math.round(y + bob);

    ctx.save();
    // Delicate water ring around the floating skiff
    const ringR = 11 + ((this.time * 7 + phase * 6) % 10);
    ctx.strokeStyle = `rgba(196, 228, 255, ${0.28 * (1 - (ringR - 11) / 10)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, ringR, ringR * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Soft starlight-gold halo
    const g = ctx.createRadialGradient(x, ly - 5, 2, x, ly - 5, 32 * pulse);
    g.addColorStop(0, `rgba(255, 246, 212, ${0.65 * pulse})`);
    g.addColorStop(0.45, `rgba(154, 206, 255, ${0.24 * pulse})`);
    g.addColorStop(1, 'rgba(154, 206, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, ly - 5, 32 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Inverted reflection shimmer on the mirror sea
    ctx.fillStyle = `rgba(255, 236, 186, ${0.2 * pulse})`;
    ctx.fillRect(x - 4, y + 7, 8, 6);

    // Crisp pixel-art miniature floating paper & brass spirit lantern
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(x - 7, ly + 1, 14, 5);
    ctx.fillRect(x - 5, ly - 10, 10, 12);
    // Cedar floating base tray
    ctx.fillStyle = '#6e4d3c';
    ctx.fillRect(x - 6, ly + 2, 12, 3);
    // Translucent luminous lantern body
    ctx.fillStyle = '#e6ae54';
    ctx.fillRect(x - 4, ly - 9, 8, 10);
    ctx.fillStyle = '#fff9e6';
    ctx.fillRect(x - 2, ly - 7, 4, 6);
    // Tiny starlight crown rim
    ctx.fillStyle = '#cdeaff';
    ctx.fillRect(x - 4, ly - 9, 8, 2);
    ctx.restore();
  }

  private drawFarewellTinCups(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.save();
    // Small weathered cedar plank coaster resting beside the campfire
    ctx.fillStyle = 'rgba(4, 6, 14, 0.48)';
    ctx.beginPath();
    ctx.ellipse(x + 8, y + 6, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PAL.ink;
    ctx.fillRect(x - 8, y - 2, 32, 11);
    ctx.fillStyle = '#4a342c';
    ctx.fillRect(x - 7, y - 1, 30, 9);
    ctx.fillStyle = '#6e4d3c';
    ctx.fillRect(x - 7, y - 1, 30, 2);

    const cups = [
      { cx: x, cy: y + 1, phase: 0 },
      { cx: x + 15, cy: y + 3, phase: 1.7 },
    ];
    for (const cup of cups) {
      // Crisp dark-inked pixel tin cup with handle & warm tea
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(cup.cx - 4, cup.cy - 8, 9, 9);
      ctx.fillRect(cup.cx + 4, cup.cy - 6, 3, 5);
      // Tin metal body (3-tone slate-silver shading)
      ctx.fillStyle = '#748db5';
      ctx.fillRect(cup.cx - 3, cup.cy - 7, 7, 7);
      ctx.fillStyle = '#c9d2e0';
      ctx.fillRect(cup.cx - 3, cup.cy - 7, 3, 6);
      ctx.fillStyle = '#394b6b';
      ctx.fillRect(cup.cx + 2, cup.cy - 7, 2, 7);
      // Warm amber tea rim
      ctx.fillStyle = '#c4863c';
      ctx.fillRect(cup.cx - 2, cup.cy - 7, 5, 2);

      // Gentle rising steam wisps
      for (let s = 0; s < 2; s++) {
        const prog = ((this.time * 0.7 + s * 0.5 + cup.phase * 0.2) % 1);
        const sx = cup.cx + Math.sin(this.time * 2.4 + s * 2 + cup.phase) * 2.2;
        const sy = cup.cy - 9 - prog * 15;
        const alpha = 0.5 * Math.sin(prog * Math.PI);
        ctx.fillStyle = `rgba(242, 232, 213, ${alpha})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 3);
      }
    }
    ctx.restore();
  }

  private updateFootsteps(dt: number, room: RoomDef, state: GameState, isMoving: boolean): void {
    for (let i = this.footsteps.length - 1; i >= 0; i--) {
      const f = this.footsteps[i];
      f.life += dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.kind === 'ripple') {
        f.r += dt * 30;
      } else {
        f.r += dt * 4;
      }
      if (f.life >= f.maxLife) {
        this.footsteps.splice(i, 1);
      }
    }

    if (!isMoving) {
      this.footstepTimer = Math.min(this.footstepTimer, 0.08);
      return;
    }

    this.footstepTimer -= dt;
    if (this.footstepTimer > 0) return;
    this.footstepTimer = 0.17;

    const fx = state.playerX + (Math.random() - 0.5) * 8;
    const fy = state.playerY + 3;
    const theme = room.floorTheme;

    if (theme === 'cathedral_water' || theme === 'quiet_sea' || room.fullReflection) {
      this.footsteps.push({
        kind: 'ripple',
        x: fx,
        y: fy,
        vx: 0,
        vy: 0,
        r: 4,
        maxR: 22,
        life: 0,
        maxLife: 0.6,
        color: '#b8e0ff',
      });
      // Tiny water splash droplets
      for (let k = 0; k < 2; k++) {
        this.footsteps.push({
          kind: 'glint',
          x: fx + (k === 0 ? -4 : 4),
          y: fy - 1,
          vx: (k === 0 ? -14 : 14) + (Math.random() - 0.5) * 6,
          vy: -16 - Math.random() * 10,
          r: 1.8,
          maxR: 2,
          life: 0,
          maxLife: 0.34,
          color: '#d4eeff',
        });
      }
    } else if (theme === 'village_cobble' || theme === 'hearth_hall') {
      for (let k = 0; k < 2; k++) {
        this.footsteps.push({
          kind: 'ash',
          x: fx + (Math.random() - 0.5) * 8,
          y: fy,
          vx: (Math.random() - 0.5) * 14,
          vy: -10 - Math.random() * 12,
          r: 1.6,
          maxR: 2.5,
          life: 0,
          maxLife: 0.58,
          color: k === 0 ? '#e6ae54' : '#b89f8c',
        });
      }
    } else if (theme === 'orchard_glass') {
      for (let k = 0; k < 2; k++) {
        this.footsteps.push({
          kind: 'glint',
          x: fx + (Math.random() - 0.5) * 10,
          y: fy,
          vx: (Math.random() - 0.5) * 12,
          vy: -12 - Math.random() * 10,
          r: 2,
          maxR: 3,
          life: 0,
          maxLife: 0.55,
          color: k === 0 ? '#cdeaff' : '#bfb5e6',
        });
      }
    } else {
      this.footsteps.push({
        kind: 'puff',
        x: fx,
        y: fy,
        vx: (Math.random() - 0.5) * 10,
        vy: -5 - Math.random() * 6,
        r: 3.2,
        maxR: 6.5,
        life: 0,
        maxLife: 0.45,
        color: theme === 'reed_marsh' ? '#7ea8a8' : '#96a8c4',
      });
    }

    if (this.footsteps.length > 32) {
      this.footsteps.splice(0, this.footsteps.length - 32);
    }
  }

  private drawFootsteps(ctx: CanvasRenderingContext2D): void {
    if (this.footsteps.length === 0) return;
    ctx.save();
    for (const f of this.footsteps) {
      const t = f.life / f.maxLife;
      const alpha = Math.max(0, 1 - t);
      if (f.kind === 'ripple') {
        ctx.strokeStyle = hexToRgba(f.color, 0.45 * alpha);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, f.r, f.r * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (f.kind === 'glint') {
        ctx.fillStyle = hexToRgba(f.color, 0.72 * alpha);
        const s = Math.max(2, Math.round(f.r));
        ctx.fillRect(Math.round(f.x), Math.round(f.y), s, s);
      } else if (f.kind === 'ash') {
        ctx.fillStyle = hexToRgba(f.color, 0.55 * alpha);
        ctx.fillRect(Math.round(f.x), Math.round(f.y), 2, 2);
      } else {
        ctx.fillStyle = hexToRgba(f.color, 0.24 * alpha);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private updateRipples(dt: number, room: RoomDef): void {
    const hasRain = room.weather === 'rain' || room.weather === 'storm' || room.waterY !== undefined;
    if (hasRain && this.ripples.length < 14 && Math.random() < dt * 7) {
      const yMin = room.waterY ? room.waterY + 14 : 110;
      const yMax = room.height - 20;
      this.ripples.push({
        x: 70 + Math.random() * (room.width - 140),
        y: yMin + Math.random() * Math.max(20, yMax - yMin),
        r: 2,
        maxR: 12 + Math.random() * 14,
        alpha: 0.34,
      });
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += dt * 16;
      rp.alpha = 0.34 * (1 - rp.r / rp.maxR);
      if (rp.r >= rp.maxR) this.ripples.splice(i, 1);
    }
  }

  private updateBellWaves(dt: number): void {
    for (let i = this.bellWaves.length - 1; i >= 0; i--) {
      this.bellWaves[i].r += dt * 320;
      this.bellWaves[i].alpha -= dt * 0.55;
      if (this.bellWaves[i].alpha <= 0) this.bellWaves.splice(i, 1);
    }
  }

  private updateWeather(dt: number, room: RoomDef, weather: WeatherType): void {
    const targetCount = weather === 'storm' ? 90 : weather === 'rain' ? 58 : weather === 'none' ? 0 : 34;
    while (this.particles.length < targetCount) this.particles.push(this.spawnParticle(room, weather));
    if (this.particles.length > targetCount) this.particles.length = targetCount;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife || p.y > room.height + 20 || p.y < -20 || p.x < -30 || p.x > room.width + 30) {
        this.particles[i] = this.spawnParticle(room, weather);
      }
    }
  }

  private spawnParticle(room: RoomDef, weather: WeatherType): Particle {
    const x = Math.random() * room.width;
    const y = Math.random() * room.height;
    if (weather === 'rain' || weather === 'storm') {
      return {
        x,
        y: Math.random() * room.height * 0.65,
        vx: weather === 'storm' ? -92 : -36,
        vy: weather === 'storm' ? 450 : 300,
        size: weather === 'storm' ? 14 : 10,
        alpha: 0.34,
        life: 0,
        maxLife: 1.5,
        color: '#b0d2f2',
      };
    }
    if (weather === 'embers' || weather === 'dawn') {
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 16,
        vy: -12 - Math.random() * 16,
        size: 1.6 + Math.random() * 1.6,
        alpha: 0.65,
        life: 0,
        maxLife: 4 + Math.random() * 3,
        color: weather === 'dawn' ? PAL.brassHi : PAL.brassLight,
      };
    }
    if (weather === 'petals') {
      return {
        x,
        y: Math.random() * room.height,
        vx: 15 + Math.random() * 16,
        vy: 14 + Math.random() * 14,
        size: 3.0,
        alpha: 0.62,
        life: 0,
        maxLife: 5,
        color: PAL.glassLavender,
      };
    }
    return {
      x,
      y,
      vx: (Math.random() - 0.5) * 9,
      vy: (Math.random() - 0.5) * 7,
      size: weather === 'mist' ? 18 : 1.9,
      alpha: weather === 'mist' ? 0.06 : 0.55,
      life: 0,
      maxLife: 6,
      color: PAL.soulHi,
    };
  }

  private drawWeather(ctx: CanvasRenderingContext2D, weather: WeatherType): void {
    if (weather === 'none') return;
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha * Math.sin((p.life / p.maxLife) * Math.PI);
      if (weather === 'rain' || weather === 'storm') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 0.03, p.y + p.vy * 0.03);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
