import { Expression, VoiceId } from '../types';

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

  const blink = Math.sin(time * 0.9) > 0.97;
  const bob = Math.sin(time * 2.2) * 1.5;

  // Background aura per speaker
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 6, w * 0.5, h * 0.5, w * 0.65);
  if (voice === 'auren') {
    grad.addColorStop(0, expression === 'fading' ? 'rgba(180,210,255,0.45)' : 'rgba(246,204,116,0.5)');
    grad.addColorStop(0.55, 'rgba(84,148,220,0.22)');
    grad.addColorStop(1, 'rgba(8,12,24,0.95)');
  } else if (voice === 'nio') {
    grad.addColorStop(0, 'rgba(226,158,92,0.34)');
    grad.addColorStop(1, 'rgba(10,15,28,0.95)');
  } else if (voice === 'spirit' || voice === 'orin') {
    grad.addColorStop(0, 'rgba(148,186,255,0.38)');
    grad.addColorStop(1, 'rgba(10,13,26,0.95)');
  } else if (voice === 'narrator') {
    grad.addColorStop(0, 'rgba(240,195,109,0.22)');
    grad.addColorStop(1, 'rgba(8,11,22,0.95)');
  } else {
    grad.addColorStop(0, 'rgba(218,176,120,0.28)');
    grad.addColorStop(1, 'rgba(10,14,26,0.95)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w / 2, h / 2 + bob);

  if (voice === 'narrator') {
    // Glowing cracked brass lantern emblem
    ctx.strokeStyle = '#e5be76';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -18, 28, 36, 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -24, 7, Math.PI, 0);
    ctx.stroke();
    // Dual flame inside
    const flicker = Math.sin(time * 7) * 1.5;
    ctx.fillStyle = '#f8c86c';
    ctx.beginPath();
    ctx.ellipse(-3, 2, 5, 10 + flicker * 0.4, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#99d5ff';
    ctx.beginPath();
    ctx.ellipse(4, 0, 4, 9 - flicker * 0.3, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (voice === 'auren') {
    // Luminous starlight-and-gold spirit silhouette with halo arcs
    const alpha = expression === 'fading' ? 0.62 : 0.95;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(245, 206, 122, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -4, 29, 0, Math.PI * 2);
    ctx.stroke();

    // Flowing mantle
    const robeGrad = ctx.createLinearGradient(0, -24, 0, 36);
    robeGrad.addColorStop(0, '#fff4d6');
    robeGrad.addColorStop(0.5, '#f2be6b');
    robeGrad.addColorStop(1, '#6baeff');
    ctx.fillStyle = robeGrad;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.quadraticCurveTo(22, -10, 26, 36);
    ctx.lineTo(-26, 36);
    ctx.quadraticCurveTo(-22, -10, 0, -26);
    ctx.fill();

    // Serene inner face
    ctx.fillStyle = '#141e38';
    ctx.beginPath();
    ctx.ellipse(0, -6, 12, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing eyes
    ctx.fillStyle = '#fff5d8';
    if (blink || expression === 'sad' || expression === 'fading') {
      ctx.strokeStyle = '#fff5d8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, -6);
      ctx.quadraticCurveTo(-4, expression === 'sad' ? -3 : -8, -1, -6);
      ctx.moveTo(1, -6);
      ctx.quadraticCurveTo(4, expression === 'sad' ? -3 : -8, 7, -6);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(-4.5, -6, 2.2, expression === 'surprised' ? 3.2 : 2.2, 0, 0, Math.PI * 2);
      ctx.ellipse(4.5, -6, 2.2, expression === 'surprised' ? 3.2 : 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (voice === 'spirit' || voice === 'orin') {
    // Haunting ghostly mask/bell spirit
    ctx.fillStyle = voice === 'orin' ? '#8ea8cf' : '#9cc8ff';
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(0, -4, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e1629';
    ctx.beginPath();
    ctx.ellipse(-6, -5, 3, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(6, -5, 3, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2c879';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -4, 26, -Math.PI * 0.75, Math.PI * 0.75);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Humanoid portraits (Nio, Maren, Pip, Talia, Corin, Sable)
  const palette: Record<string, { cloak: string; hair: string; skin: string; scarf: string }> = {
    nio: { cloak: '#2c3d59', hair: '#1d2230', skin: '#f0d4be', scarf: '#d98a4e' },
    maren: { cloak: '#3e474f', hair: '#c5ccd4', skin: '#dbb99c', scarf: '#6e8291' },
    pip: { cloak: '#5a4337', hair: '#8c5332', skin: '#f3d7c0', scarf: '#f0c36d' },
    talia: { cloak: '#4d333b', hair: '#38242b', skin: '#efd0b8', scarf: '#d9a473' },
    corin: { cloak: '#2d3247', hair: '#a7b0c2', skin: '#e6c9b3', scarf: '#7c8db5' },
    sable: { cloak: '#2a4a4c', hair: '#2a2236', skin: '#e8c7ae', scarf: '#e5a45c' },
  };
  const pal = palette[voice] ?? palette.nio;

  // Shoulders / Cloak
  ctx.fillStyle = pal.cloak;
  ctx.beginPath();
  ctx.moveTo(-28, 38);
  ctx.quadraticCurveTo(-24, 10, 0, 8);
  ctx.quadraticCurveTo(24, 10, 28, 38);
  ctx.closePath();
  ctx.fill();

  // Scarf
  ctx.fillStyle = pal.scarf;
  ctx.beginPath();
  ctx.ellipse(0, 12, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = pal.skin;
  ctx.beginPath();
  ctx.ellipse(0, -6, 15, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Hood
  ctx.fillStyle = pal.hair;
  ctx.beginPath();
  ctx.arc(0, -10, 16.5, Math.PI * 0.92, Math.PI * 2.08);
  ctx.quadraticCurveTo(17, -2, 13, 3);
  ctx.quadraticCurveTo(11, -11, 0, -12);
  ctx.quadraticCurveTo(-11, -11, -13, 3);
  ctx.quadraticCurveTo(-17, -2, -16, -10);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#181e2c';
  ctx.strokeStyle = '#181e2c';
  ctx.lineWidth = 1.8;
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(-8, -5);
    ctx.lineTo(-3, -5);
    ctx.moveTo(3, -5);
    ctx.lineTo(8, -5);
    ctx.stroke();
  } else {
    const r = expression === 'surprised' ? 2.5 : 2;
    ctx.beginPath();
    ctx.arc(-5.5, -5, r, 0, Math.PI * 2);
    ctx.arc(5.5, -5, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth
  ctx.beginPath();
  if (expression === 'warm') {
    ctx.arc(0, 1, 4.2, 0.15 * Math.PI, 0.85 * Math.PI);
  } else if (expression === 'sad') {
    ctx.arc(0, 5.5, 3.8, 1.2 * Math.PI, 1.8 * Math.PI);
  } else if (expression === 'surprised') {
    ctx.arc(0, 2.5, 2.2, 0, Math.PI * 2);
  } else {
    ctx.moveTo(-3.5, 2.5);
    ctx.lineTo(3.5, 2.5);
  }
  ctx.stroke();

  ctx.restore();
}
