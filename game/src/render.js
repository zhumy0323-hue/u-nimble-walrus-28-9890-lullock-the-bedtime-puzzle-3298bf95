// render.js — draws the night: a soft sky, a crescent moon, three slow rings
// and, at the end, one breathing circle. The whole scene dims with progress.

function skyGradient(ctx, w, h, brightness) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  // From a soft dusk blue at the bright start to near-black at the dim end.
  const top = Math.round(8 + 30 * brightness);
  const bottom = Math.round(18 + 58 * brightness);
  g.addColorStop(0, `rgb(${top}, ${top + 4}, ${top + 26})`);
  g.addColorStop(1, `rgb(${bottom - 8}, ${bottom - 4}, ${bottom + 18})`);
  return g;
}

function drawStars(ctx, w, h, brightness, seed) {
  let s = seed;
  const next = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  ctx.save();
  for (let i = 0; i < 70; i++) {
    const x = next() * w;
    const y = next() * h * 0.7;
    const r = 0.6 + next() * 1.4;
    const twinkle = 0.5 + 0.5 * Math.sin(next() * 6.28 + i);
    ctx.globalAlpha = (0.25 + 0.55 * twinkle) * (0.35 + 0.65 * brightness);
    ctx.fillStyle = '#e8ecf7';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCrescent(ctx, cx, cy, r, brightness) {
  ctx.save();
  ctx.globalAlpha = 0.35 + 0.65 * brightness;
  ctx.fillStyle = '#f2e6b8';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx + r * 0.45, cy - r * 0.18, r * 0.88, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRing(ctx, cx, cy, ring, size, brightness, selected) {
  const radius = ring.radius * size;
  ctx.save();
  ctx.globalAlpha = 0.4 + 0.6 * brightness;
  ctx.strokeStyle = ring.tint;
  ctx.lineWidth = selected ? 3 : 2;
  ctx.setLineDash([2, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // The ring's own little lights, spaced around it.
  const lights = 9;
  for (let i = 0; i < lights; i++) {
    const a = ring.angle + (i / lights) * Math.PI * 2;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    ctx.fillStyle = ring.tint;
    ctx.beginPath();
    ctx.arc(x, y, i === 0 ? 7 : 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // The home notch: a small open diamond that wants to meet the moon marker.
  const ha = ring.home;
  const hx = cx + Math.cos(ha) * radius;
  const hy = cy + Math.sin(ha) * radius;
  ctx.strokeStyle = '#f2e6b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hx, hy - 9);
  ctx.lineTo(hx + 9, hy);
  ctx.lineTo(hx, hy + 9);
  ctx.lineTo(hx - 9, hy);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawMoonMarker(ctx, cx, cy, radius, brightness) {
  ctx.save();
  ctx.globalAlpha = 0.5 + 0.5 * brightness;
  ctx.strokeStyle = '#f2e6b8';
  ctx.lineWidth = 2;
  const x = cx;
  const y = cy - radius;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 14);
  ctx.lineTo(x, y - 24);
  ctx.lineTo(x + 8, y - 14);
  ctx.stroke();
  ctx.restore();
}

export function drawPuzzle(ctx, w, h, puzzle, progress, selectedRing, time) {
  const brightness = 1 - progress * 0.85;
  ctx.fillStyle = skyGradient(ctx, w, h, brightness);
  ctx.fillRect(0, 0, w, h);
  drawStars(ctx, w, h, brightness, 1234567);
  const cx = w / 2;
  const cy = h / 2 + 20;
  const size = Math.min(w, h) * 0.42;
  drawCrescent(ctx, cx, cy - size * 0.78, 26, brightness);
  drawMoonMarker(ctx, cx, cy, size * 0.58, brightness);
  puzzle.rings.forEach((ring, i) => {
    drawRing(ctx, cx, cy, ring, size, brightness, i === selectedRing);
  });
  // A slow, faint drift of light so the scene never feels frozen.
  ctx.save();
  ctx.globalAlpha = 0.05 * brightness;
  ctx.fillStyle = '#c9d4f2';
  ctx.beginPath();
  ctx.arc(cx + Math.sin(time * 0.00008) * 40, cy - size * 0.5, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBreathing(ctx, w, h, scale, progress) {
  const brightness = 1 - progress * 0.85;
  ctx.fillStyle = skyGradient(ctx, w, h, brightness);
  ctx.fillRect(0, 0, w, h);
  drawStars(ctx, w, h, brightness, 7654321);
  const cx = w / 2;
  const cy = h / 2;
  const base = Math.min(w, h) * 0.16;
  ctx.save();
  ctx.strokeStyle = 'rgba(232, 217, 168, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, base * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232, 217, 168, 0.16)';
  ctx.beginPath();
  ctx.arc(cx, cy, base * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232, 217, 168, 0.9)';
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGoodnight(ctx, w, h) {
  ctx.fillStyle = skyGradient(ctx, w, h, 0.25);
  ctx.fillRect(0, 0, w, h);
  drawStars(ctx, w, h, 0.25, 987654);
  const cx = w / 2;
  const cy = h / 2;
  drawCrescent(ctx, cx, cy - 60, 30, 0.5);
  ctx.save();
  ctx.fillStyle = '#e8ecf7';
  ctx.font = '34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Goodnight.', cx, cy + 40);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#9aa1b8';
  ctx.fillText('The night is quiet now. Sleep well.', cx, cy + 76);
  ctx.restore();
}
