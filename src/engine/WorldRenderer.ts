import { Direction, GameState, NpcDef, RoomDef, RoomProp, WeatherType } from '../types';
import { ArtAtlas, inkStyle, PAL } from './ArtAssets';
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

export class WorldRenderer {
  private atlas = new ArtAtlas();
  private sprites = new SpriteLibrary();
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private ripples: WaterRipple[] = [];
  private bellWaves: BellWave[] = [];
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

    // 4. Far mountain & cathedral headland silhouette (atmospheric depth layer)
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

    // 5. Midground Viaduct Arches silhouette (Left)
    ctx.save();
    ctx.fillStyle = '#090e1c';
    const archSpan = Math.max(58, Math.min(82, w * 0.062));
    const archTop = horizonY - 78;
    ctx.fillRect(0, archTop, archSpan * 4.6, 11);
    for (let a = 0; a < 5; a++) {
      const px = a * archSpan + 16;
      ctx.fillRect(px, archTop + 8, 12, 72);
      if (a < 4) {
        ctx.beginPath();
        ctx.arc(px + 6 + archSpan * 0.5, archTop + 36, archSpan * 0.42, Math.PI, 0);
        ctx.lineWidth = 9;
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

    // 8. Painterly organic sea reflections (broken brushstrokes, not rigid rectangles)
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

    // Submerged pier pilings
    ctx.fillStyle = '#060912';
    ctx.fillRect(cx - topHalf - 10, pierY + 4, 10, 44);
    ctx.fillRect(cx + topHalf, pierY + 4, 10, 44);
    ctx.fillRect(cx - topHalf * 1.45, pierY + 44, 12, 55);
    ctx.fillRect(cx + topHalf * 1.45 - 12, pierY + 44, 12, 55);

    // Pier deck perspective polygon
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

    // Horizontal timber plank seams & warm lantern spill on the pier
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
    // Moonlit rim along pier edge
    ctx.strokeStyle = 'rgba(236, 192, 110, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - topHalf, pierY);
    ctx.lineTo(cx + topHalf, pierY);
    ctx.stroke();

    // Mooring bollard on left edge of pier
    ctx.fillStyle = '#0d1220';
    ctx.fillRect(cx - topHalf + 12, pierY - 14, 10, 18);
    ctx.fillRect(cx - topHalf + 9, pierY - 17, 16, 5);

    // 10. Traveler Nio + Swinging Brass Lantern + Curling Second Flame
    const tx = cx;
    const ty = pierY - 4;
    const lx = tx + 19;
    const ly = ty - 20 + Math.sin(this.time * 2.2) * 1.2;

    // Warm light spill onto pier & atmosphere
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

    // Fluttering scarf tail in sea breeze
    const flutter = Math.sin(this.time * 3.4) * 5;
    ctx.fillStyle = '#9e5c32';
    ctx.beginPath();
    ctx.moveTo(tx - 4, ty - 34);
    ctx.quadraticCurveTo(tx - 18, ty - 36 + flutter * 0.5, tx - 30, ty - 28 + flutter);
    ctx.quadraticCurveTo(tx - 18, ty - 26 + flutter * 0.4, tx - 4, ty - 28);
    ctx.fill();

    // Hand-inked cloaked traveler silhouette with warm rim highlight
    ctx.fillStyle = '#0c1222';
    ctx.beginPath();
    ctx.moveTo(tx, ty - 42);
    ctx.quadraticCurveTo(tx + 14, ty - 20, tx + 16, ty + 3);
    ctx.lineTo(tx - 15, ty + 3);
    ctx.quadraticCurveTo(tx - 13, ty - 20, tx, ty - 42);
    ctx.fill();
    // Warm right rim light from lantern
    ctx.strokeStyle = 'rgba(245, 206, 128, 0.52)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tx + 3, ty - 40);
    ctx.quadraticCurveTo(tx + 13, ty - 20, tx + 15, ty + 1);
    ctx.stroke();

    // Head/hood
    ctx.fillStyle = '#0c1222';
    ctx.beginPath();
    ctx.arc(tx, ty - 46, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Lantern handle & brass cage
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

    // Curling celestial flame wisp beside Nio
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
    // Teardrop wisp silhouette
    ctx.fillStyle = PAL.soulHi;
    ctx.beginPath();
    ctx.moveTo(wx, wy - 9);
    ctx.quadraticCurveTo(wx + 6, wy, wx, wy + 7);
    ctx.quadraticCurveTo(wx - 6, wy, wx, wy - 9);
    ctx.fill();

    // 11. Subtle diagonal mist drizzle & floating golden dust motes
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

    ctx.fillStyle = state.epilogueMode ? '#293b59' : '#050811';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(Math.round(-camera.x + camera.shakeX), Math.round(-camera.y + camera.shakeY));

    // 1. Textured Handcrafted Floor
    this.drawFloor(ctx, room, state.epilogueMode);

    // 2. Architectural Exit Stairs / Arch Thresholds
    this.drawExits(ctx, room, state);

    // 3. Soul Sight Phantom Bridges
    if (room.soulBridges) {
      for (const b of room.soulBridges) {
        if (soulSight) {
          const g = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y);
          g.addColorStop(0, 'rgba(110, 176, 237, 0.25)');
          g.addColorStop(0.5, 'rgba(236, 192, 110, 0.45)');
          g.addColorStop(1, 'rgba(110, 176, 237, 0.25)');
          ctx.fillStyle = g;
          ctx.fillRect(b.x, b.y, b.w, b.h);
          ctx.strokeStyle = 'rgba(212, 238, 255, 0.85)';
          ctx.lineWidth = 2;
          ctx.strokeRect(b.x, b.y, b.w, b.h);
          ctx.strokeStyle = 'rgba(255, 240, 196, 0.35)';
          for (let px = b.x + 22; px < b.x + b.w; px += 22) {
            ctx.beginPath();
            ctx.moveTo(px, b.y + 4);
            ctx.lineTo(px, b.y + b.h - 4);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = '#060913';
          ctx.fillRect(b.x, b.y, b.w, b.h);
          // Broken timber stubs on each side hinting at missing bridge
          ctx.fillStyle = PAL.woodMid;
          ctx.fillRect(b.x - 4, b.y + 18, 14, 14);
          ctx.fillRect(b.x - 4, b.y + b.h - 32, 18, 14);
          ctx.fillRect(b.x + b.w - 14, b.y + 22, 16, 14);
          ctx.fillRect(b.x + b.w - 10, b.y + b.h - 36, 14, 14);
          ctx.strokeStyle = 'rgba(110, 176, 237, 0.22)';
          ctx.setLineDash([5, 7]);
          ctx.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
          ctx.setLineDash([]);
        }
      }
    }

    // 4. 2.5D Architectural Walls (with masonry front facades, trim, and drop shadows!)
    this.drawWalls(ctx, room, state.epilogueMode);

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

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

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

    // 8. High-contrast warm/moonlit 2D Lighting Pass + Subtle Framing Vignette
    this.drawLighting(ctx, w, h, room, state, soulSight, camera);
  }

  private drawFloor(ctx: CanvasRenderingContext2D, room: RoomDef, epilogue: boolean): void {
    const { width: W, height: H, floorTheme } = room;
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
      for (let i = 0; i < 70; i++) {
        const sx = ((i * 157.7) % 1) * W;
        const sy = ((i * 93.1) % 1) * H;
        const tw = 0.25 + 0.5 * Math.sin(this.time * 1.4 + i);
        ctx.fillStyle = `rgba(190, 222, 255, ${tw * 0.45})`;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 4 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Detailed Water Margin / Bulkhead Edge (Cellar floodwater & Wharf harbor sea)
    if (room.waterY) {
      const wy = room.waterY;
      // Timber or stone bulkhead lip casting shadow into water
      ctx.fillStyle = room.floorTheme === 'wharf_wood' ? PAL.woodDark : '#101726';
      ctx.fillRect(0, wy - 6, W, 12);
      ctx.fillStyle = 'rgba(180, 206, 238, 0.14)';
      ctx.fillRect(0, wy - 6, W, 2);

      // Deep water gradient
      const wg = ctx.createLinearGradient(0, wy + 4, 0, H);
      wg.addColorStop(0, epilogue ? '#2a567a' : '#0a162b');
      wg.addColorStop(0.22, epilogue ? '#204566' : '#081224');
      wg.addColorStop(1, epilogue ? '#17344f' : '#040914');
      ctx.fillStyle = wg;
      ctx.fillRect(0, wy + 4, W, H - wy);

      // Subtle vertical pier pilings along the edge
      if (room.floorTheme === 'wharf_wood') {
        for (let px = 110; px < W - 80; px += 160) {
          ctx.fillStyle = '#1b161a';
          ctx.fillRect(px - 7, wy - 4, 14, 34);
          ctx.strokeStyle = 'rgba(162, 206, 240, 0.22)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(px, wy + 24, 14, 4, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Soft shoreline foam line + animated water ripples
      ctx.strokeStyle = 'rgba(160, 204, 242, 0.18)';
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
          ctx.fillStyle = `rgba(236, 192, 110, ${0.14 - k * 0.024})`;
          ctx.fillRect(l.x - rw / 2, ry, rw, 2);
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

  private drawWalls(ctx: CanvasRenderingContext2D, room: RoomDef, epilogue: boolean): void {
    const facadeH = 26;
    for (const w of room.walls) {
      // Grounded cast shadow onto floor below horizontal walls
      if (w.y + w.h < room.height - 20) {
        const sh = ctx.createLinearGradient(0, w.y + w.h, 0, w.y + w.h + 22);
        sh.addColorStop(0, 'rgba(4, 6, 14, 0.56)');
        sh.addColorStop(1, 'rgba(4, 6, 14, 0)');
        ctx.fillStyle = sh;
        ctx.fillRect(w.x, w.y + w.h, w.w, 22);
      }

      // Top dark parapet cap
      ctx.fillStyle = epilogue ? '#2a2a36' : '#0a0f1c';
      ctx.fillRect(w.x, w.y, w.w, w.h);

      // Front architectural stone masonry facade on walls facing down into the room
      const showFacade = w.h >= 50 && w.y + w.h < room.height - 40 && w.w > 90;
      if (showFacade) {
        const fy = w.y + w.h - facadeH;
        const fGrad = ctx.createLinearGradient(0, fy, 0, w.y + w.h);
        fGrad.addColorStop(0, epilogue ? '#524b52' : '#25324a');
        fGrad.addColorStop(1, epilogue ? '#38333a' : '#172033');
        ctx.fillStyle = fGrad;
        ctx.fillRect(w.x, fy, w.w, facadeH);

        // Masonry block joints along facade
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
        ctx.fillStyle = epilogue ? 'rgba(255, 232, 186, 0.24)' : 'rgba(136, 170, 214, 0.24)';
        ctx.fillRect(w.x, fy, w.w, 2);

        // Damp moss base accent
        ctx.fillStyle = 'rgba(42, 78, 82, 0.35)';
        ctx.fillRect(w.x, w.y + w.h - 3, w.w, 3);
      }

      // Crisp dark ink border on wall edges
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
    }
  }

  private drawExits(ctx: CanvasRenderingContext2D, room: RoomDef, state: GameState): void {
    for (const ex of room.exits) {
      const unlocked = !ex.flagRequired || !!state.flags[ex.flagRequired];
      const cx = ex.x + ex.w / 2;
      const cy = ex.y + ex.h / 2;

      // Draw actual stone stairs on north/south vertical exits (e.g., Cellar stairs up to Wharf!)
      if (ex.y <= 30 && ex.w >= 100) {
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

      const pulse = 0.55 + Math.sin(this.time * 2.2) * 0.22;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(ex.w, ex.h) * 0.62);
      if (unlocked) {
        g.addColorStop(0, `rgba(236, 192, 110, ${0.26 * pulse})`);
        g.addColorStop(1, 'rgba(236, 192, 110, 0)');
      } else {
        g.addColorStop(0, 'rgba(120, 148, 190, 0.14)');
        g.addColorStop(1, 'rgba(120, 148, 190, 0)');
      }
      ctx.fillStyle = g;
      ctx.fillRect(ex.x - 24, ex.y - 24, ex.w + 48, ex.h + 48);

      // Subtle directional floor chevron
      if (unlocked) {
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
  }

  // ==================== HAND-INKED PROPS WITH 3-TONE SHADING ====================
  private drawProp(ctx: CanvasRenderingContext2D, p: RoomProp, state: GameState, soulSight: boolean): void {
    ctx.save();
    ctx.translate(p.x, p.y);
    inkStyle(ctx, 2);

    switch (p.kind) {
      case 'puddle': {
        // Organic wet-stone reflection pool (NOT a bright flat oval!)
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
        break;
      }

      case 'crate':
      case 'tablet':
      case 'pillar':
      case 'lantern_post':
      case 'campfire':
      case 'shard_pickup':
      case 'boat': {
        const animFrame = Math.floor(this.time * 6);
        const spr = this.sprites.getProp(p.kind, animFrame);
        if (spr) {
          const scale = p.kind === 'boat' ? 3.2 : p.kind === 'lantern_post' ? 3.0 : p.kind === 'pillar' ? 3.2 : 2.6;
          const dw = Math.round(spr.width * scale);
          const dh = Math.round(spr.height * scale);
          const bob = p.kind === 'shard_pickup' ? Math.round(Math.sin(this.time * 3.0 + p.x) * 4) : 0;

          // Grounded shadow sized cleanly per prop
          ctx.fillStyle = 'rgba(4, 6, 14, 0.5)';
          ctx.beginPath();
          ctx.ellipse(2, p.kind === 'boat' ? 12 : 7, dw * 0.42, Math.max(6, dw * 0.14), 0, 0, Math.PI * 2);
          ctx.fill();

          // Warm aura under shard or lantern
          if (p.kind === 'shard_pickup') {
            const sg = ctx.createRadialGradient(0, -14 + bob, 2, 0, -14 + bob, 24);
            sg.addColorStop(0, 'rgba(255, 245, 214, 0.72)');
            sg.addColorStop(0.5, 'rgba(110, 176, 237, 0.35)');
            sg.addColorStop(1, 'rgba(110, 176, 237, 0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(0, -14 + bob, 24, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.imageSmoothingEnabled = false;
          const oy = p.kind === 'boat' ? -dh * 0.52 : -dh + 10 + bob;
          ctx.drawImage(spr, Math.round(-dw / 2), Math.round(oy), dw, dh);
          ctx.imageSmoothingEnabled = true;

          // Subtle orbiting lantern moth on harbor lampposts
          if (p.kind === 'lantern_post') {
            const mx = 14 + Math.cos(this.time * 3.1 + p.x) * 14;
            const my = -48 + Math.sin(this.time * 4.5 + p.x) * 6;
            ctx.fillStyle = 'rgba(255, 240, 196, 0.78)';
            ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
          }
          break;
        }
        break;
      }

      case 'statue': {
        const spr = this.sprites.getProp('pillar', 0);
        ctx.fillStyle = 'rgba(4, 6, 14, 0.52)';
        ctx.beginPath(); ctx.ellipse(2, 8, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
        if (spr) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(spr, -25, -56, 50, 64);
          ctx.imageSmoothingEnabled = true;
        }
        ctx.fillStyle = PAL.slateHi;
        ctx.beginPath();
        ctx.moveTo(0, -86);
        ctx.quadraticCurveTo(12, -70, 13, -56);
        ctx.lineTo(-13, -56);
        ctx.quadraticCurveTo(-12, -70, 0, -86);
        ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -90, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      }

      case 'bell_tower':
      case 'great_bell': {
        const isGreat = p.kind === 'great_bell';
        const scale = isGreat ? 1.5 : 1.05;
        const rung = p.bellIndex ? state.bellsRung.includes(p.bellIndex) : false;
        ctx.scale(scale, scale);

        ctx.fillStyle = 'rgba(4, 6, 14, 0.5)';
        ctx.beginPath();
        ctx.ellipse(0, 8, 42, 13, 0, 0, Math.PI * 2);
        ctx.fill();

        // Timber/stone belfry pillars & roof crossbeam
        ctx.fillStyle = PAL.slateMid;
        ctx.fillRect(-32, -84, 10, 90); ctx.strokeRect(-32, -84, 10, 90);
        ctx.fillRect(22, -84, 10, 90); ctx.strokeRect(22, -84, 10, 90);
        ctx.fillStyle = PAL.woodMid;
        ctx.beginPath();
        ctx.roundRect(-40, -92, 80, 14, 3);
        ctx.fill(); ctx.stroke();

        // Sculpted Bronze Bell
        ctx.save();
        ctx.translate(0, -78);
        ctx.rotate(rung ? Math.sin(this.time * 1.8) * 0.08 : 0);
        const bg = ctx.createLinearGradient(-22, 0, 22, 0);
        if (rung) {
          bg.addColorStop(0, PAL.brassHi);
          bg.addColorStop(0.45, PAL.brassLight);
          bg.addColorStop(1, PAL.brassDark);
        } else {
          bg.addColorStop(0, '#6e6354');
          bg.addColorStop(0.5, '#52493d');
          bg.addColorStop(1, '#332c25');
        }
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 22, 18, Math.PI, 0);
        ctx.lineTo(25, 48);
        ctx.lineTo(-25, 48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Clapper
        ctx.fillStyle = rung ? PAL.brassHi : '#29231d';
        ctx.beginPath();
        ctx.arc(0, 51, 5.2, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
        break;
      }

      case 'chime_bell': {
        const h = p.chimeIndex === 1 ? 52 : p.chimeIndex === 2 ? 40 : 30;
        ctx.fillStyle = PAL.slateMid;
        ctx.fillRect(-19, -70, 5, 74); ctx.strokeRect(-19, -70, 5, 74);
        ctx.fillRect(14, -70, 5, 74); ctx.strokeRect(14, -70, 5, 74);
        ctx.fillRect(-22, -73, 44, 6); ctx.strokeRect(-22, -73, 44, 6);
        ctx.fillStyle = PAL.brassLight;
        ctx.fillRect(-7, -67, 14, h); ctx.strokeRect(-7, -67, 14, h);
        ctx.fillStyle = PAL.brassHi;
        ctx.beginPath();
        ctx.arc(0, -67 + h + 5, 3.8, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        break;
      }

      case 'soul_mural': {
        const pulse = 0.65 + Math.sin(this.time * 3.2) * 0.25;
        ctx.strokeStyle = `rgba(110, 176, 237, ${pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(236, 192, 110, ${pulse * 0.9})`;
        ctx.beginPath();
        ctx.moveTo(0, -15);
        ctx.lineTo(13, 10);
        ctx.lineTo(-13, 10);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = `rgba(212, 238, 255, ${pulse})`;
        ctx.beginPath();
        ctx.arc(0, 1, 3.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'signpost': {
        ctx.fillStyle = 'rgba(4, 6, 14, 0.45)';
        ctx.beginPath();
        ctx.ellipse(2, 5, 13, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PAL.woodDark;
        ctx.fillRect(-4, -38, 8, 42); ctx.strokeRect(-4, -38, 8, 42);
        ctx.fillStyle = PAL.woodLight;
        ctx.beginPath();
        ctx.moveTo(-20, -35); ctx.lineTo(18, -35); ctx.lineTo(24, -28); ctx.lineTo(18, -21); ctx.lineTo(-20, -21); ctx.closePath();
        ctx.fill(); ctx.stroke();
        break;
      }

      case 'well': {
        ctx.fillStyle = 'rgba(4, 6, 14, 0.5)';
        ctx.beginPath(); ctx.ellipse(2, 8, 38, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = PAL.slateMid;
        ctx.beginPath(); ctx.ellipse(0, 0, 34, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAL.ink;
        ctx.beginPath(); ctx.ellipse(0, -2, 23, 13, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case 'chalk_sun': {
        ctx.strokeStyle = 'rgba(236, 192, 110, 0.72)';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 25, Math.sin(a) * 25);
          ctx.lineTo(Math.cos(a) * 35, Math.sin(a) * 35);
          ctx.stroke();
        }
        break;
      }

      case 'bookshelf': {
        ctx.fillStyle = PAL.woodDark;
        ctx.fillRect(-46, -56, 92, 60); ctx.strokeRect(-46, -56, 92, 60);
        const colors = ['#783d44', '#3d5878', '#8c6e3b', '#3f6354'];
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 8; col++) {
            ctx.fillStyle = colors[(row * 3 + col) % colors.length];
            ctx.fillRect(-40 + col * 10, -50 + row * 17, 8, 14);
          }
        }
        break;
      }

      case 'table_tea': {
        ctx.fillStyle = 'rgba(4, 6, 14, 0.45)';
        ctx.beginPath(); ctx.ellipse(2, 10, 38, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = PAL.woodLight;
        ctx.beginPath(); ctx.ellipse(0, 0, 36, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAL.parchment;
        ctx.beginPath(); ctx.arc(-14, -3, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(14, 3, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      }

      case 'banquet_table': {
        ctx.fillStyle = 'rgba(4, 6, 14, 0.5)';
        ctx.fillRect(-130, -24, 266, 68);
        ctx.fillStyle = PAL.woodMid;
        ctx.fillRect(-130, -34, 260, 68); ctx.strokeRect(-130, -34, 260, 68);
        ctx.fillStyle = '#c9bfb0';
        ctx.fillRect(-120, -25, 240, 50);
        ctx.fillStyle = PAL.brassLight;
        for (let i = -95; i <= 95; i += 38) {
          ctx.beginPath(); ctx.arc(i, 0, 4.5, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }

      case 'clock_gear': {
        const tick = state.flags['boss_orin_done'] ? this.time * 0.45 : 0;
        ctx.rotate(tick);
        ctx.strokeStyle = PAL.brassMid;
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
          ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38);
          ctx.stroke();
        }
        break;
      }

      case 'glass_tree': {
        ctx.fillStyle = 'rgba(4, 6, 14, 0.45)';
        ctx.beginPath(); ctx.ellipse(0, 8, 28, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5e6285';
        ctx.fillRect(-8, -44, 16, 50); ctx.strokeRect(-8, -44, 16, 50);
        const g = ctx.createRadialGradient(0, -68, 8, 0, -68, 56);
        g.addColorStop(0, 'rgba(226, 232, 255, 0.8)');
        g.addColorStop(0.55, 'rgba(148, 134, 214, 0.42)');
        g.addColorStop(1, 'rgba(148, 134, 214, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, -68, 56, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case 'memory_fruit': {
        const sway = Math.sin(this.time * 2.2 + p.x) * 3;
        ctx.strokeStyle = 'rgba(216, 226, 255, 0.55)';
        ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(sway, -10); ctx.stroke();
        ctx.fillStyle = p.id.includes('auren') ? PAL.brassLight : PAL.glassLavender;
        ctx.beginPath(); ctx.arc(sway, -6, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      }

      case 'mirror_tall': {
        ctx.fillStyle = 'rgba(4, 6, 14, 0.5)';
        ctx.beginPath(); ctx.ellipse(0, 12, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = PAL.soulHi;
        ctx.lineWidth = 4;
        ctx.fillStyle = 'rgba(160, 194, 240, 0.24)';
        ctx.beginPath(); ctx.ellipse(0, -36, 30, 50, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      }

      case 'crypt_seal': {
        const unlocked = !!state.flags['crypt_unlocked'];
        ctx.strokeStyle = unlocked ? '#7ee3b8' : 'rgba(165, 180, 252, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
        break;
      }

      case 'reed_cluster': {
        ctx.strokeStyle = PAL.mossLight;
        ctx.lineWidth = 2.4;
        for (let i = -12; i <= 12; i += 6) {
          const sw = Math.sin(this.time * 2 + i) * 4;
          ctx.beginPath();
          ctx.moveTo(i, 4);
          ctx.quadraticCurveTo(i + sw * 0.5, -18, i + sw, -32);
          ctx.stroke();
        }
        break;
      }

      case 'bench': {
        ctx.fillStyle = PAL.woodMid;
        ctx.fillRect(-30, -10, 60, 18); ctx.strokeRect(-30, -10, 60, 18);
        break;
      }

      case 'arch': {
        ctx.strokeStyle = 'rgba(37, 50, 76, 0.78)';
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(0, 0, 74, Math.PI, 0); ctx.stroke();
        break;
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
      this.drawNpcBody(ctx, npc, bob);
      ctx.restore();
    }

    // Contact shadow
    ctx.fillStyle = 'rgba(4, 6, 14, 0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 16, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    this.drawNpcBody(ctx, npc, bob);
    ctx.restore();
  }

  private drawNpcBody(ctx: CanvasRenderingContext2D, npc: NpcDef, bob: number): void {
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

    // Soft grounded shadow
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

    // Delicate trailing ember ribbon
    ctx.save();
    for (let i = 1; i < this.aurenTrail.length; i++) {
      const pt = this.aurenTrail[i];
      const f = 1 - i / this.aurenTrail.length;
      ctx.fillStyle = `rgba(110, 176, 237, ${0.28 * f * dim})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.2 * f, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(this.aurenX, this.aurenY);
    const radius = soulSight ? 28 : 20;
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, radius);
    g.addColorStop(0, `rgba(255, 246, 214, ${0.9 * dim})`);
    g.addColorStop(0.45, `rgba(110, 176, 237, ${0.52 * dim})`);
    g.addColorStop(1, 'rgba(110, 176, 237, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();

    // Crisp inked teardrop flame spirit (matches app icon & title screen!)
    inkStyle(ctx, 1.5);
    ctx.fillStyle = `rgba(212, 238, 255, ${dim})`;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(6.5, 0, 0, 7);
    ctx.quadraticCurveTo(-6.5, 0, 0, -10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 240, 196, ${dim})`;
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ==================== HIGH-CONTRAST ATMOSPHERIC LIGHTING ====================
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
      dawnGrad.addColorStop(0, 'rgba(255, 216, 148, 0.22)');
      dawnGrad.addColorStop(0.5, 'rgba(255, 238, 196, 0.08)');
      dawnGrad.addColorStop(1, 'rgba(120, 175, 230, 0.06)');
      ctx.fillStyle = dawnGrad;
      ctx.fillRect(0, 0, w, h);
      return;
    }

    if (this.lightCanvas.width !== w || this.lightCanvas.height !== h) {
      this.lightCanvas.width = w;
      this.lightCanvas.height = h;
    }
    const lctx = this.lightCtx;
    lctx.clearRect(0, 0, w, h);

    // Rich deep-indigo nocturnal darkness (high contrast without washing out details)
    const darkness = soulSight ? Math.min(0.66, room.darkness + 0.04) : Math.min(0.68, room.darkness);
    lctx.globalCompositeOperation = 'source-over';
    lctx.fillStyle = soulSight ? `rgba(11, 10, 32, ${darkness})` : `rgba(5, 8, 18, ${darkness})`;
    lctx.fillRect(0, 0, w, h);

    lctx.globalCompositeOperation = 'destination-out';
    const punch = (wx: number, wy: number, radius: number, strength = 1) => {
      const sx = wx - camera.x + camera.shakeX;
      const sy = wy - camera.y + camera.shakeY;
      if (sx < -radius || sx > w + radius || sy < -radius || sy > h + radius) return;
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

    for (const light of room.lights) {
      if (light.soulOnly && !soulSight) continue;
      if (light.flagRequired && !state.flags[light.flagRequired]) continue;
      const flick = light.flicker ? 1 + Math.sin(this.time * 6.5 + light.x) * light.flicker : 1;
      punch(light.x, light.y, light.radius * flick, light.intensity);
    }

    ctx.drawImage(this.lightCanvas, 0, 0);

    // Warm additive lantern spill + Soul Sight resonance wash
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const px = state.playerX - camera.x + camera.shakeX;
    const py = state.playerY - 16 - camera.y + camera.shakeY;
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
    ctx.restore();

    // Subtle cinematic vignette around viewport edges
    const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.74);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, soulSight ? 'rgba(84, 72, 184, 0.28)' : 'rgba(3, 5, 12, 0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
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
