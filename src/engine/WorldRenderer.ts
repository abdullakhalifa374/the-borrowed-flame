import { Direction, GameState, NpcDef, RoomDef, RoomProp, WeatherType } from '../types';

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

interface BellWave {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

export class WorldRenderer {
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private bellWaves: BellWave[] = [];
  private time = 0;

  // Smooth Auren companion wisp position
  private aurenX = 480;
  private aurenY = 420;

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = 960;
    this.lightCanvas.height = 540;
    this.lightCtx = this.lightCanvas.getContext('2d')!;
  }

  public triggerBellWave(x: number, y: number): void {
    this.bellWaves.push({ x, y, r: 12, alpha: 0.95 });
    this.bellWaves.push({ x, y, r: 4, alpha: 0.7 });
  }

  public snapCompanion(x: number, y: number): void {
    this.aurenX = x - 24;
    this.aurenY = y - 16;
  }

  public renderTitleScene(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number): void {
    this.time += dt;

    // Deep atmospheric twilight sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#070b18');
    sky.addColorStop(0.45, '#131d38');
    sky.addColorStop(0.68, '#282644');
    sky.addColorStop(0.74, '#5a434c');
    sky.addColorStop(0.77, '#141c33');
    sky.addColorStop(1, '#060914');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Subtle constellations in upper sky
    ctx.save();
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 197.3) % 1) * w;
      const sy = ((i * 83.7) % 1) * (h * 0.62);
      const twinkle = 0.35 + 0.65 * Math.sin(this.time * (1.2 + (i % 5) * 0.3) + i);
      ctx.fillStyle = `rgba(220, 234, 255, ${twinkle * 0.65})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const horizonY = h * 0.73;

    // Distant twilight sun resting just above the water
    const sunGrad = ctx.createRadialGradient(w * 0.5, horizonY, 4, w * 0.5, horizonY, w * 0.28);
    sunGrad.addColorStop(0, 'rgba(248, 210, 140, 0.45)');
    sunGrad.addColorStop(0.35, 'rgba(220, 146, 98, 0.16)');
    sunGrad.addColorStop(1, 'rgba(20, 28, 52, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, horizonY - h * 0.35, w, h * 0.55);

    // Distant Viaduct Arches silhouette on left horizon
    ctx.fillStyle = 'rgba(10, 15, 30, 0.78)';
    for (let a = 0; a < 6; a++) {
      const ax = w * 0.04 + a * (w * 0.068);
      ctx.fillRect(ax, horizonY - 68, 12, 68);
      ctx.beginPath();
      ctx.arc(ax + w * 0.034, horizonY - 52, w * 0.034, Math.PI, 0);
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(10, 15, 30, 0.78)';
      ctx.stroke();
    }

    // Distant Great Dusk-Bell silhouette on right horizon
    const bellX = w * 0.8;
    ctx.fillStyle = 'rgba(10, 14, 28, 0.82)';
    ctx.fillRect(bellX - 3, horizonY - 92, 6, 92);
    ctx.fillRect(bellX + 37, horizonY - 92, 6, 92);
    ctx.fillRect(bellX - 10, horizonY - 96, 60, 8);
    const sway = Math.sin(this.time * 0.8) * 0.06;
    ctx.save();
    ctx.translate(bellX + 20, horizonY - 88);
    ctx.rotate(sway);
    ctx.beginPath();
    ctx.arc(0, 16, 14, Math.PI, 0);
    ctx.lineTo(18, 34);
    ctx.lineTo(-18, 34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Mirror sea reflection shimmer
    for (let i = 0; i < 18; i++) {
      const ry = horizonY + 8 + i * ((h - horizonY) / 18);
      const rw = (120 + Math.sin(this.time * 1.4 + i) * 45) * (1 - i / 22);
      ctx.fillStyle = `rgba(244, 198, 122, ${0.14 * (1 - i / 20)})`;
      ctx.fillRect(w * 0.5 - rw / 2, ry, rw, 2);
    }

    // Foreground wooden stone pier silhouette
    const pierY = h * 0.78;
    ctx.fillStyle = '#090d1a';
    ctx.beginPath();
    ctx.moveTo(w * 0.34, h);
    ctx.lineTo(w * 0.44, pierY);
    ctx.lineTo(w * 0.56, pierY);
    ctx.lineTo(w * 0.66, h);
    ctx.closePath();
    ctx.fill();

    // Lone small traveler silhouette + glowing Brass Lantern + Intertwined Second Flame
    const tx = w * 0.5;
    const ty = pierY - 6;

    // Lantern glow halo
    const lx = tx + 16;
    const ly = ty - 16;
    const pulse = 1 + Math.sin(this.time * 3.2) * 0.06;
    const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 120 * pulse);
    lg.addColorStop(0, 'rgba(255, 232, 168, 0.85)');
    lg.addColorStop(0.28, 'rgba(242, 184, 96, 0.32)');
    lg.addColorStop(0.65, 'rgba(132, 197, 255, 0.12)');
    lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly, 120 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Cloaked figure
    ctx.fillStyle = '#0d1324';
    ctx.beginPath();
    ctx.moveTo(tx, ty - 34);
    ctx.quadraticCurveTo(tx + 12, ty - 16, tx + 14, ty + 4);
    ctx.lineTo(tx - 14, ty + 4);
    ctx.quadraticCurveTo(tx - 12, ty - 16, tx, ty - 34);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx, ty - 38, 8, 0, Math.PI * 2);
    ctx.fill();

    // Tiny lantern + two intertwined wisps
    ctx.fillStyle = '#ffeeb8';
    ctx.beginPath();
    ctx.arc(lx, ly, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Floating translucent blue-gold wisp (Auren) curling softly beside traveler
    const wx = tx - 26 + Math.sin(this.time * 1.6) * 5;
    const wy = ty - 36 + Math.cos(this.time * 2.1) * 6;
    const wg = ctx.createRadialGradient(wx, wy, 1, wx, wy, 30);
    wg.addColorStop(0, 'rgba(200, 234, 255, 0.9)');
    wg.addColorStop(0.45, 'rgba(132, 197, 255, 0.35)');
    wg.addColorStop(1, 'rgba(132, 197, 255, 0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(wx, wy, 30, 0, Math.PI * 2);
    ctx.fill();

    // Gentle rising embers & rain streaks
    for (let i = 0; i < 24; i++) {
      const px = ((i * 97 + this.time * (14 + (i % 4) * 5)) % (w + 60)) - 30;
      const py = h - (((i * 73 + this.time * (22 + (i % 5) * 6)) % (h + 40)));
      ctx.fillStyle = i % 3 === 0 ? 'rgba(162, 214, 255, 0.45)' : 'rgba(246, 206, 130, 0.45)';
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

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

    // Smooth companion wisp follow
    const targetAx = state.playerX + (state.playerDir === 'right' ? -28 : state.playerDir === 'left' ? 28 : -22);
    const targetAy = state.playerY - 22 + Math.sin(this.time * 2.4) * 5;
    this.aurenX += (targetAx - this.aurenX) * Math.min(1, dt * 4.5);
    this.aurenY += (targetAy - this.aurenY) * Math.min(1, dt * 4.5);

    // Update weather particles
    this.updateWeather(dt, room, state.epilogueMode ? 'dawn' : room.weather);
    this.updateBellWaves(dt);

    // Clear screen with room backdrop
    ctx.fillStyle = state.epilogueMode ? '#2b3e5e' : '#050812';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(Math.round(-camera.x + camera.shakeX), Math.round(-camera.y + camera.shakeY));

    // 1. Floor & Architectural Surface
    this.drawFloor(ctx, room, state.epilogueMode);

    // 2. Exits indicators (soft glowing floor thresholds)
    this.drawExits(ctx, room, state);

    // 3. Soul Sight Phantom Bridges
    if (room.soulBridges) {
      for (const b of room.soulBridges) {
        if (soulSight) {
          const g = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y);
          g.addColorStop(0, 'rgba(132, 197, 255, 0.25)');
          g.addColorStop(0.5, 'rgba(246, 207, 134, 0.55)');
          g.addColorStop(1, 'rgba(132, 197, 255, 0.25)');
          ctx.fillStyle = g;
          ctx.fillRect(b.x, b.y, b.w, b.h);
          ctx.strokeStyle = 'rgba(210, 236, 255, 0.85)';
          ctx.lineWidth = 2;
          ctx.strokeRect(b.x, b.y, b.w, b.h);
          // Phantom plank lines
          ctx.strokeStyle = 'rgba(255, 240, 195, 0.35)';
          for (let px = b.x + 20; px < b.x + b.w; px += 24) {
            ctx.beginPath();
            ctx.moveTo(px, b.y + 4);
            ctx.lineTo(px, b.y + b.h - 4);
            ctx.stroke();
          }
        } else {
          // Chasm abyss hint
          ctx.fillStyle = 'rgba(4, 7, 16, 0.88)';
          ctx.fillRect(b.x, b.y, b.w, b.h);
          ctx.strokeStyle = 'rgba(132, 197, 255, 0.16)';
          ctx.setLineDash([6, 8]);
          ctx.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
          ctx.setLineDash([]);
        }
      }
    }

    // 4. Walls / Borders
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
      drawList.push({
        y: prop.kind === 'puddle' || prop.kind === 'chalk_sun' || prop.kind === 'crypt_seal' ? -100 : prop.y,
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

    // Companion Auren wisp (visible unless separated in Quiet Sea or Epilogue)
    if (!state.epilogueMode && room.id !== 'quiet_sea' && state.flags['seen_intro']) {
      drawList.push({
        y: this.aurenY + 8,
        draw: () => this.drawAurenWisp(ctx, state, soulSight),
      });
    }

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // 6. Bell resonance expanding waves
    for (const bw of this.bellWaves) {
      ctx.strokeStyle = `rgba(246, 212, 136, ${bw.alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bw.x, bw.y, bw.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 7. Weather particles in world space
    this.drawWeather(ctx, state.epilogueMode ? 'dawn' : room.weather);

    ctx.restore();

    // 8. Dynamic 2D Lighting Pass (skip heavy darkness in bright Dawn Epilogue!)
    this.drawLighting(ctx, w, h, room, state, soulSight, camera);
  }

  private drawFloor(ctx: CanvasRenderingContext2D, room: RoomDef, epilogue: boolean): void {
    const { width: W, height: H, floorTheme } = room;

    const baseColors: Record<string, string> = {
      cellar_stone: '#1a2233',
      wharf_wood: epilogue ? '#5c4d42' : '#242936',
      reed_marsh: epilogue ? '#365249' : '#182830',
      village_cobble: epilogue ? '#6b5a4d' : '#2c2529',
      teahouse_wood: epilogue ? '#6d4e3d' : '#3a2822',
      archive_tile: '#23283b',
      hearth_hall: '#2d2022',
      viaduct_stone: '#1b2738',
      orchard_glass: '#22213b',
      cathedral_water: '#101b33',
      crypt_obsidian: '#0c1021',
      quiet_sea: '#0e1934',
    };

    ctx.fillStyle = baseColors[floorTheme] ?? '#1a2030';
    ctx.fillRect(0, 0, W, H);

    // Procedural subtle surface texture
    ctx.save();
    if (floorTheme === 'wharf_wood' || floorTheme === 'teahouse_wood') {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.lineWidth = 1;
      for (let y = 0; y < H; y += 26) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      for (let x = 0; x < W; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
    } else if (floorTheme === 'cathedral_water' || floorTheme === 'quiet_sea') {
      // Starlight reflections across calm water
      for (let i = 0; i < 65; i++) {
        const sx = ((i * 157.7) % 1) * W;
        const sy = ((i * 93.1) % 1) * H;
        const tw = 0.25 + 0.5 * Math.sin(this.time * 1.4 + i);
        ctx.fillStyle = `rgba(186, 218, 255, ${tw * 0.45})`;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 4 === 0 ? 2 : 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Gentle horizontal shimmer bands
      ctx.fillStyle = 'rgba(132, 197, 255, 0.04)';
      for (let y = 80; y < H; y += 72) {
        ctx.fillRect(0, y + Math.sin(this.time + y) * 3, W, 12);
      }
    } else if (floorTheme === 'orchard_glass') {
      // Soft silver stone tiles with lavender sheen
      ctx.strokeStyle = 'rgba(196, 181, 253, 0.09)';
      for (let x = 0; x < W; x += 64) {
        for (let y = 0; y < H; y += 64) {
          ctx.strokeRect(x, y, 64, 64);
        }
      }
    } else {
      // Stone tiles / cobbles
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      for (let x = 0; x < W; x += 56) {
        for (let y = 0; y < H; y += 56) {
          ctx.strokeRect(x + ((y / 56) % 2) * 14, y, 54, 54);
        }
      }
    }

    // Water margin at bottom of wharf / overlook
    if (room.waterY) {
      const wg = ctx.createLinearGradient(0, room.waterY, 0, H);
      wg.addColorStop(0, epilogue ? 'rgba(65, 118, 165, 0.85)' : 'rgba(11, 22, 46, 0.88)');
      wg.addColorStop(1, epilogue ? 'rgba(38, 78, 122, 0.96)' : 'rgba(5, 10, 24, 0.98)');
      ctx.fillStyle = wg;
      ctx.fillRect(0, room.waterY, W, H - room.waterY);
      ctx.strokeStyle = 'rgba(180, 215, 255, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, room.waterY);
      ctx.lineTo(W, room.waterY);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawWalls(ctx: CanvasRenderingContext2D, room: RoomDef, epilogue: boolean): void {
    ctx.fillStyle = epilogue ? '#38343d' : '#0a0f1d';
    ctx.strokeStyle = epilogue ? 'rgba(255, 226, 170, 0.22)' : 'rgba(155, 182, 224, 0.14)';
    ctx.lineWidth = 2;
    for (const w of room.walls) {
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    }
  }

  private drawExits(ctx: CanvasRenderingContext2D, room: RoomDef, state: GameState): void {
    for (const ex of room.exits) {
      const unlocked = !ex.flagRequired || !!state.flags[ex.flagRequired];
      const cx = ex.x + ex.w / 2;
      const cy = ex.y + ex.h / 2;
      const pulse = 0.55 + Math.sin(this.time * 2.4) * 0.2;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(ex.w, ex.h) * 0.55);
      if (unlocked) {
        g.addColorStop(0, `rgba(246, 207, 134, ${0.28 * pulse})`);
        g.addColorStop(1, 'rgba(246, 207, 134, 0)');
      } else {
        g.addColorStop(0, 'rgba(150, 170, 210, 0.14)');
        g.addColorStop(1, 'rgba(150, 170, 210, 0)');
      }
      ctx.fillStyle = g;
      ctx.fillRect(ex.x - 20, ex.y - 20, ex.w + 40, ex.h + 40);
    }
  }

  private drawProp(ctx: CanvasRenderingContext2D, p: RoomProp, state: GameState, soulSight: boolean): void {
    ctx.save();
    ctx.translate(p.x, p.y);

    switch (p.kind) {
      case 'lantern_post': {
        ctx.fillStyle = '#1b2234';
        ctx.fillRect(-4, -48, 8, 52);
        ctx.fillStyle = '#d4a65a';
        ctx.fillRect(-9, -56, 18, 16);
        ctx.fillStyle = '#fff1be';
        ctx.beginPath();
        ctx.arc(0, -48, 5 + Math.sin(this.time * 6 + p.x) * 0.6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'campfire': {
        ctx.fillStyle = '#3a3335';
        ctx.beginPath();
        ctx.ellipse(0, 4, 24, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        if (!state.epilogueMode) {
          const fl = Math.sin(this.time * 9) * 3;
          ctx.fillStyle = '#e87a38';
          ctx.beginPath();
          ctx.moveTo(-12, 2);
          ctx.quadraticCurveTo(0, -28 + fl, 12, 2);
          ctx.fill();
          ctx.fillStyle = '#ffe594';
          ctx.beginPath();
          ctx.moveTo(-6, 2);
          ctx.quadraticCurveTo(0, -18 - fl * 0.5, 6, 2);
          ctx.fill();
        }
        break;
      }
      case 'bell_tower':
      case 'great_bell': {
        const isGreat = p.kind === 'great_bell';
        const scale = isGreat ? 1.55 : 1.0;
        const rung = p.bellIndex ? state.bellsRung.includes(p.bellIndex) : false;
        ctx.scale(scale, scale);
        // Timber/stone frame
        ctx.fillStyle = '#252c3f';
        ctx.fillRect(-30, -82, 9, 88);
        ctx.fillRect(21, -82, 9, 88);
        ctx.fillRect(-36, -88, 72, 12);
        // Bronze Bell
        ctx.save();
        ctx.translate(0, -76);
        ctx.rotate(rung ? Math.sin(this.time * 1.8) * 0.08 : 0);
        ctx.fillStyle = rung ? '#ecc16d' : '#7a6c55';
        ctx.beginPath();
        ctx.arc(0, 22, 18, Math.PI, 0);
        ctx.lineTo(24, 48);
        ctx.lineTo(-24, 48);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = rung ? '#fff3c4' : '#4a4134';
        ctx.beginPath();
        ctx.arc(0, 50, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }
      case 'chime_bell': {
        const h = p.chimeIndex === 1 ? 52 : p.chimeIndex === 2 ? 40 : 30;
        ctx.fillStyle = '#2a344c';
        ctx.fillRect(-18, -68, 4, 72);
        ctx.fillRect(14, -68, 4, 72);
        ctx.fillRect(-20, -70, 40, 5);
        ctx.fillStyle = '#d9b56c';
        ctx.fillRect(-7, -65, 14, h);
        ctx.fillStyle = '#fff2c2';
        ctx.beginPath();
        ctx.arc(0, -65 + h + 4, 3.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'boat': {
        ctx.fillStyle = '#5c4130';
        ctx.beginPath();
        ctx.ellipse(0, 0, 56, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3d2a1e';
        ctx.beginPath();
        ctx.ellipse(0, 0, 46, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#73533d';
        ctx.fillRect(-8, -14, 16, 28);
        break;
      }
      case 'crate': {
        ctx.fillStyle = '#4a3a2d';
        ctx.fillRect(-18, -18, 36, 36);
        ctx.strokeStyle = '#2b2018';
        ctx.lineWidth = 2;
        ctx.strokeRect(-18, -18, 36, 36);
        ctx.beginPath();
        ctx.moveTo(-18, -18);
        ctx.lineTo(18, 18);
        ctx.stroke();
        break;
      }
      case 'pillar':
      case 'statue': {
        ctx.fillStyle = '#2e384f';
        ctx.fillRect(-18, -64, 36, 68);
        ctx.fillStyle = '#42506e';
        ctx.fillRect(-22, -68, 44, 10);
        ctx.fillRect(-22, -4, 44, 10);
        if (p.kind === 'statue') {
          ctx.fillStyle = '#8fa0be';
          ctx.beginPath();
          ctx.arc(0, -78, 11, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'tablet': {
        ctx.fillStyle = '#39465e';
        ctx.beginPath();
        ctx.roundRect(-20, -40, 40, 46, [14, 14, 3, 3]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(240, 195, 109, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-10, -24);
        ctx.lineTo(10, -24);
        ctx.moveTo(-8, -16);
        ctx.lineTo(8, -16);
        ctx.moveTo(-10, -8);
        ctx.lineTo(6, -8);
        ctx.stroke();
        break;
      }
      case 'soul_mural': {
        const pulse = 0.65 + Math.sin(this.time * 3.5) * 0.25;
        ctx.strokeStyle = `rgba(148, 206, 255, ${pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(14, 10);
        ctx.lineTo(-14, 10);
        ctx.closePath();
        ctx.stroke();
        break;
      }
      case 'shard_pickup': {
        const bob = Math.sin(this.time * 3.2 + p.x) * 4;
        ctx.save();
        ctx.translate(0, bob - 8);
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
        g.addColorStop(0, '#fff7dc');
        g.addColorStop(0.45, 'rgba(132, 197, 255, 0.75)');
        g.addColorStop(1, 'rgba(132, 197, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e6f5ff';
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(8, 0);
        ctx.lineTo(0, 12);
        ctx.lineTo(-8, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        break;
      }
      case 'well': {
        ctx.fillStyle = '#474f63';
        ctx.beginPath();
        ctx.ellipse(0, 0, 34, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#121724';
        ctx.beginPath();
        ctx.ellipse(0, -2, 24, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'chalk_sun': {
        ctx.strokeStyle = 'rgba(246, 214, 118, 0.72)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
          ctx.lineTo(Math.cos(a) * 36, Math.sin(a) * 36);
          ctx.stroke();
        }
        break;
      }
      case 'bookshelf': {
        ctx.fillStyle = '#402c22';
        ctx.fillRect(-46, -54, 92, 58);
        const colors = ['#8c4646', '#466a8c', '#8c7846', '#567a5c'];
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 8; col++) {
            ctx.fillStyle = colors[(row + col) % colors.length];
            ctx.fillRect(-40 + col * 10, -48 + row * 16, 8, 13);
          }
        }
        break;
      }
      case 'table_tea': {
        ctx.fillStyle = '#5c3c2b';
        ctx.beginPath();
        ctx.ellipse(0, 0, 36, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        // Two little porcelain teacups
        ctx.fillStyle = '#e9edf5';
        ctx.beginPath();
        ctx.arc(-14, -4, 5, 0, Math.PI * 2);
        ctx.arc(14, 3, 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'banquet_table': {
        ctx.fillStyle = '#4f352d';
        ctx.fillRect(-130, -34, 260, 68);
        ctx.fillStyle = '#cfc7bc';
        ctx.fillRect(-120, -26, 240, 52);
        ctx.fillStyle = '#f5ca74';
        for (let i = -95; i <= 95; i += 38) {
          ctx.beginPath();
          ctx.arc(i, 0, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'clock_gear': {
        const tick = state.flags['boss_orin_done'] ? this.time * 0.45 : 0;
        ctx.rotate(tick);
        ctx.strokeStyle = '#997c52';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.stroke();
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
        ctx.fillStyle = '#6f7399';
        ctx.fillRect(-7, -42, 14, 48);
        const g = ctx.createRadialGradient(0, -64, 8, 0, -64, 54);
        g.addColorStop(0, 'rgba(226, 232, 255, 0.72)');
        g.addColorStop(0.55, 'rgba(167, 139, 250, 0.36)');
        g.addColorStop(1, 'rgba(167, 139, 250, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -64, 54, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'memory_fruit': {
        const sway = Math.sin(this.time * 2.2 + p.x) * 3;
        ctx.strokeStyle = 'rgba(216, 226, 255, 0.5)';
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(sway, -10);
        ctx.stroke();
        ctx.fillStyle = p.id.includes('auren') ? '#f6d28b' : '#c4b5fd';
        ctx.beginPath();
        ctx.arc(sway, -6, 9, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'mirror_tall': {
        ctx.strokeStyle = '#d4e2fa';
        ctx.lineWidth = 4;
        ctx.fillStyle = 'rgba(170, 198, 245, 0.25)';
        ctx.beginPath();
        ctx.ellipse(0, -36, 30, 50, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'crypt_seal': {
        const unlocked = !!state.flags['crypt_unlocked'];
        ctx.strokeStyle = unlocked ? '#7ee3b8' : 'rgba(165, 180, 252, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'reed_cluster': {
        ctx.strokeStyle = '#2d4e4f';
        ctx.lineWidth = 2.2;
        for (let i = -12; i <= 12; i += 6) {
          const sw = Math.sin(this.time * 2 + i) * 4;
          ctx.beginPath();
          ctx.moveTo(i, 4);
          ctx.quadraticCurveTo(i + sw * 0.5, -18, i + sw, -32);
          ctx.stroke();
        }
        break;
      }
      case 'signpost': {
        ctx.fillStyle = '#4e3c2e';
        ctx.fillRect(-3, -34, 6, 38);
        ctx.fillRect(-18, -32, 36, 12);
        break;
      }
      case 'bench': {
        ctx.fillStyle = '#4f3a2e';
        ctx.fillRect(-30, -10, 60, 18);
        break;
      }
      case 'puddle': {
        ctx.fillStyle = 'rgba(120, 168, 224, 0.14)';
        ctx.beginPath();
        ctx.ellipse(0, 0, (p.w ?? 120) / 2, (p.h ?? 40) / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'arch': {
        ctx.strokeStyle = 'rgba(42, 58, 86, 0.7)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, 0, 74, Math.PI, 0);
        ctx.stroke();
        break;
      }
    }

    // Subtle sparkle on interactable props
    if (p.interactId && (soulSight || p.kind === 'memory_fruit' || p.kind === 'tablet' || p.kind === 'crypt_seal')) {
      const a = 0.4 + 0.4 * Math.sin(this.time * 3 + p.x);
      ctx.fillStyle = `rgba(246, 212, 136, ${a})`;
      ctx.beginPath();
      ctx.arc(0, -18, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawNpc(ctx: CanvasRenderingContext2D, npc: NpcDef, reflect?: boolean): void {
    const bob = Math.sin(this.time * (npc.bobSpeed ?? 2.4) + npc.x) * 2.5;
    ctx.save();
    ctx.translate(npc.x, npc.y);

    // Reflection in mirror water
    if (reflect) {
      ctx.save();
      ctx.scale(1, -0.65);
      ctx.globalAlpha = 0.25;
      this.drawNpcBody(ctx, npc, bob);
      ctx.restore();
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    this.drawNpcBody(ctx, npc, bob);
    ctx.restore();
  }

  private drawNpcBody(ctx: CanvasRenderingContext2D, npc: NpcDef, bob: number): void {
    if (npc.appearance === 'auren_form') {
      const g = ctx.createRadialGradient(0, -24 + bob, 4, 0, -24 + bob, 48);
      g.addColorStop(0, 'rgba(255, 245, 214, 0.95)');
      g.addColorStop(0.5, 'rgba(242, 190, 107, 0.45)');
      g.addColorStop(1, 'rgba(132, 197, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -24 + bob, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5cb78';
      ctx.beginPath();
      ctx.moveTo(0, -52 + bob);
      ctx.quadraticCurveTo(20, -24 + bob, 18, 4);
      ctx.lineTo(-18, 4);
      ctx.quadraticCurveTo(-20, -24 + bob, 0, -52 + bob);
      ctx.fill();
      return;
    }

    if (npc.appearance.startsWith('spirit_')) {
      const col =
        npc.appearance === 'spirit_hearth'
          ? '#f09352'
          : npc.appearance === 'spirit_mirror'
          ? '#c4b5fd'
          : npc.appearance === 'spirit_echo'
          ? '#e0eeff'
          : '#8cc5ff';
      const g = ctx.createRadialGradient(0, -24 + bob, 4, 0, -24 + bob, 40);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -24 + bob, 40, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, -28 + bob, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0c1224';
      ctx.beginPath();
      ctx.arc(-5, -29 + bob, 2.5, 0, Math.PI * 2);
      ctx.arc(5, -29 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    const colors: Record<string, { cloak: string; scarf: string }> = {
      maren: { cloak: '#455059', scarf: '#7c909e' },
      pip: { cloak: '#664a3d', scarf: '#f0c36d' },
      talia: { cloak: '#5c3c45', scarf: '#d9a473' },
      corin: { cloak: '#353c54', scarf: '#8fa1c7' },
      sable: { cloak: '#2c5457', scarf: '#e8a85c' },
    };
    const c = colors[npc.appearance] ?? { cloak: '#3c4a63', scarf: '#d4a36a' };
    const hScale = npc.appearance === 'pip' ? 0.78 : 1.0;
    ctx.scale(hScale, hScale);

    ctx.fillStyle = c.cloak;
    ctx.beginPath();
    ctx.moveTo(0, -34 + bob * 0.5);
    ctx.quadraticCurveTo(15, -16, 14, 4);
    ctx.lineTo(-14, 4);
    ctx.quadraticCurveTo(-15, -16, 0, -34 + bob * 0.5);
    ctx.fill();

    ctx.fillStyle = c.scarf;
    ctx.fillRect(-10, -24 + bob * 0.5, 20, 5);

    ctx.fillStyle = '#ebd0ba';
    ctx.beginPath();
    ctx.arc(0, -34 + bob * 0.5, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, state: GameState, isMoving: boolean, reflect?: boolean): void {
    const walkBob = isMoving ? Math.abs(Math.sin(this.time * 10)) * 3.5 : Math.sin(this.time * 2.2) * 1.2;
    ctx.save();
    ctx.translate(state.playerX, state.playerY);

    if (reflect) {
      ctx.save();
      ctx.scale(1, -0.65);
      ctx.globalAlpha = 0.28;
      this.drawPlayerBody(ctx, state.playerDir, walkBob, state.epilogueMode);
      ctx.restore();
    }

    // Water ripple ring on mirror surfaces
    if (reflect && isMoving) {
      const r = 12 + ((this.time * 28) % 24);
      ctx.strokeStyle = `rgba(186, 222, 255, ${0.45 * (1 - r / 36)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 4, r, r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    this.drawPlayerBody(ctx, state.playerDir, walkBob, state.epilogueMode);
    ctx.restore();
  }

  private drawPlayerBody(ctx: CanvasRenderingContext2D, dir: Direction, bob: number, epilogue: boolean): void {
    // Cloak
    ctx.fillStyle = '#2d3f5e';
    ctx.beginPath();
    ctx.moveTo(0, -34 - bob);
    ctx.quadraticCurveTo(15, -16 - bob, 14, 3);
    ctx.lineTo(-14, 3);
    ctx.quadraticCurveTo(-15, -16 - bob, 0, -34 - bob);
    ctx.fill();

    // Warm ochre scarf
    ctx.fillStyle = '#de8d4c';
    ctx.fillRect(-10, -24 - bob, 20, 5);

    // Head
    ctx.fillStyle = '#f2d6c0';
    ctx.beginPath();
    ctx.arc(0, -34 - bob, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Dark tousled hair
    ctx.fillStyle = '#1b202e';
    ctx.beginPath();
    ctx.arc(0, -36 - bob, 10, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();

    // Held Brass Lantern!
    const lx = dir === 'left' ? -15 : 15;
    const ly = -16 - bob;
    ctx.fillStyle = '#c99c52';
    ctx.fillRect(lx - 3.5, ly - 5, 7, 10);
    if (!epilogue) {
      ctx.fillStyle = '#fff1be';
      ctx.beginPath();
      ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawAurenWisp(ctx: CanvasRenderingContext2D, state: GameState, soulSight: boolean): void {
    ctx.save();
    ctx.translate(this.aurenX, this.aurenY);
    // Subtle fading of Auren's glow if heavily invoked (visual storytelling!)
    const dim = Math.max(0.45, 1 - state.invokeCount * 0.08);
    const radius = soulSight ? 26 : 18;
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, radius);
    g.addColorStop(0, `rgba(255, 248, 224, ${0.95 * dim})`);
    g.addColorStop(0.42, `rgba(132, 197, 255, ${0.58 * dim})`);
    g.addColorStop(1, 'rgba(132, 197, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 242, 198, ${dim})`;
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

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
      // Warm morning golden sunbeam wash!
      const dawnGrad = ctx.createLinearGradient(0, 0, w, h);
      dawnGrad.addColorStop(0, 'rgba(255, 214, 146, 0.24)');
      dawnGrad.addColorStop(0.5, 'rgba(255, 238, 195, 0.08)');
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

    // Base nocturnal darkness overlay
    const darkness = soulSight ? Math.min(0.68, room.darkness + 0.08) : room.darkness;
    lctx.globalCompositeOperation = 'source-over';
    lctx.fillStyle = soulSight ? `rgba(14, 12, 36, ${darkness})` : `rgba(5, 8, 18, ${darkness})`;
    lctx.fillRect(0, 0, w, h);

    // Punch out warm lights using destination-out
    lctx.globalCompositeOperation = 'destination-out';
    const punch = (wx: number, wy: number, radius: number, strength = 1) => {
      const sx = wx - camera.x + camera.shakeX;
      const sy = wy - camera.y + camera.shakeY;
      if (sx < -radius || sx > w + radius || sy < -radius || sy > h + radius) return;
      const g = lctx.createRadialGradient(sx, sy, radius * 0.08, sx, sy, radius);
      g.addColorStop(0, `rgba(0,0,0,${strength})`);
      g.addColorStop(0.6, `rgba(0,0,0,${strength * 0.55})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = g;
      lctx.beginPath();
      lctx.arc(sx, sy, radius, 0, Math.PI * 2);
      lctx.fill();
    };

    // Player Lantern Light
    const playerRadius = (soulSight ? 310 : 230) + Math.sin(this.time * 5) * 6;
    punch(state.playerX, state.playerY - 14, playerRadius, 0.96);

    for (const light of room.lights) {
      if (light.soulOnly && !soulSight) continue;
      if (light.flagRequired && !state.flags[light.flagRequired]) continue;
      const flick = light.flicker ? 1 + Math.sin(this.time * 7 + light.x) * light.flicker : 1;
      punch(light.x, light.y, light.radius * flick, light.intensity);
    }

    ctx.drawImage(this.lightCanvas, 0, 0);

    // Subtle colored additive glow on lantern & Soul Sight tint
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const px = state.playerX - camera.x + camera.shakeX;
    const py = state.playerY - 14 - camera.y + camera.shakeY;
    const pg = ctx.createRadialGradient(px, py, 2, px, py, soulSight ? 200 : 145);
    if (soulSight) {
      pg.addColorStop(0, 'rgba(132, 197, 255, 0.22)');
      pg.addColorStop(0.5, 'rgba(167, 139, 250, 0.1)');
      pg.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      pg.addColorStop(0, 'rgba(246, 204, 118, 0.2)');
      pg.addColorStop(1, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, py, soulSight ? 200 : 145, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Soul Sight atmospheric vignette edge
    if (soulSight) {
      const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(132, 197, 255, 0)');
      vig.addColorStop(1, 'rgba(116, 98, 224, 0.26)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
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
    const targetCount =
      weather === 'storm' ? 90 : weather === 'rain' ? 55 : weather === 'none' ? 0 : 34;

    while (this.particles.length < targetCount) {
      this.particles.push(this.spawnParticle(room, weather));
    }
    if (this.particles.length > targetCount) {
      this.particles.length = targetCount;
    }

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
        y: Math.random() * room.height * 0.6,
        vx: weather === 'storm' ? -95 : -40,
        vy: weather === 'storm' ? 460 : 310,
        size: weather === 'storm' ? 14 : 10,
        alpha: 0.32,
        life: 0,
        maxLife: 1.6,
        color: '#a8cdf2',
      };
    }
    if (weather === 'embers' || weather === 'dawn') {
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 18,
        vy: -12 - Math.random() * 18,
        size: 1.6 + Math.random() * 1.8,
        alpha: 0.65,
        life: 0,
        maxLife: 4 + Math.random() * 3,
        color: weather === 'dawn' ? '#fff0b8' : '#f5b864',
      };
    }
    if (weather === 'petals') {
      return {
        x,
        y: Math.random() * room.height,
        vx: 16 + Math.random() * 18,
        vy: 14 + Math.random() * 16,
        size: 3.2,
        alpha: 0.6,
        life: 0,
        maxLife: 5,
        color: '#d8ccff',
      };
    }
    // mist / starlight
    return {
      x,
      y,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 8,
      size: weather === 'mist' ? 16 : 2,
      alpha: weather === 'mist' ? 0.08 : 0.55,
      life: 0,
      maxLife: 6,
      color: '#c2ddff',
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
