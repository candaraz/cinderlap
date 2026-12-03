// Polished racing line: a darker curved line through every corner plus road flow texture.
export const RACING_LINE_NAME = 'Caldera Hook racing line';

export const RACING_LINE_OFFSETS = [
  { t: 0.0, off: 0 },
  { t: 0.12, off: -14 },
  { t: 0.18, off: -22 },
  { t: 0.24, off: -12 },
  { t: 0.33, off: 0 },
  { t: 0.42, off: 6 },
  { t: 0.5, off: 0 },
  { t: 0.62, off: -10 },
  { t: 0.68, off: 0 },
  { t: 0.76, off: 4 },
  { t: 0.82, off: -18 },
  { t: 0.88, off: -8 },
  { t: 0.95, off: 0 },
];

export function racingLineOffset(t) {
  for (let j = 0; j < RACING_LINE_OFFSETS.length - 1; j++) {
    const a = RACING_LINE_OFFSETS[j], b = RACING_LINE_OFFSETS[j + 1];
    if (t >= a.t && t <= b.t) {
      const u = (t - a.t) / (b.t - a.t || 1);
      return a.off + (b.off - a.off) * u;
    }
  }
  return 0;
}

export function computeRacingLinePoints(pointAtT, samples = 140) {
  const pts = [];
  for (let i = 0; i < samples; i++) {
    const t = i / samples;
    const p = pointAtT(t);
    const nx = -Math.sin(p.tangent), ny = Math.cos(p.tangent);
    const off = racingLineOffset(t);
    pts.push({ x: p.x + nx * off, y: p.y + ny * off });
  }
  return pts;
}

export function drawRoadFlowTexture(ctx, centerlinePoints, trackHalf) {
  ctx.save();
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 160; i++) {
    const p = centerlinePoints[Math.floor(Math.random() * centerlinePoints.length)];
    ctx.fillStyle = '#000';
    ctx.fillRect(p.x + (Math.random() - 0.5) * trackHalf * 0.9, p.y + (Math.random() - 0.5) * trackHalf * 0.9, 1, 1);
  }
  ctx.restore();
}
