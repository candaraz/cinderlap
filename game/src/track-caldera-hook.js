// Caldera Hook circuit geometry: centerline, named corners, three sectors.
export const CALDERA_HOOK_CORNERS = [
  { name: 'EMBER ELBOW', type: 'hairpin', t: 0.38 },
  { name: 'LAVA BRIDGE', type: 'bridge', t: 0.42 },
  { name: 'THE RIBS', type: 'chicane', t: 0.62 },
  { name: 'CALDERA SWEEP', type: 'sweeper', t: 0.82 },
];

export const TRACK_WIDTH = 74;
export const TRACK_HALF = TRACK_WIDTH / 2;

// Centerline points (clockwise), scaled to 1280x720 canvas.
export const CENTERLINE = [
  { x: 300, y: 610 },
  { x: 420, y: 610 },
  { x: 560, y: 610 },
  { x: 700, y: 610 },
  { x: 840, y: 610 },
  { x: 960, y: 610 },
  { x: 1080, y: 610 },
  { x: 1140, y: 540 },
  { x: 1140, y: 420 },
  { x: 1140, y: 320 },
  { x: 1080, y: 260 },
  { x: 960, y: 260 },
  { x: 840, y: 250 },
  { x: 740, y: 270 },
  { x: 640, y: 240 },
  { x: 540, y: 260 },
  { x: 440, y: 240 },
  { x: 340, y: 260 },
  { x: 260, y: 300 },
  { x: 210, y: 380 },
  { x: 195, y: 470 },
  { x: 220, y: 550 },
  { x: 270, y: 600 },
  { x: 300, y: 610 },
];

export const SECTORS = [
  { id: 'S1', t: 0.333 },
  { id: 'S2', t: 0.666 },
  { id: 'S3', t: 1.0 },
];

// Start/finish line index along centerline
export const START_FINISH_INDEX = 0;

export function trackLength() {
  let len = 0;
  for (let i = 0; i < CENTERLINE.length - 1; i++) {
    const a = CENTERLINE[i], b = CENTERLINE[i + 1];
    len += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return len;
}

export function pointAtT(t) {
  // t in [0,1) along centerline
  const L = trackLength();
  let target = ((t % 1) + 1) % 1 * L;
  let acc = 0;
  for (let i = 0; i < CENTERLINE.length - 1; i++) {
    const a = CENTERLINE[i], b = CENTERLINE[i + 1];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (acc + seg >= target) {
      const u = (target - acc) / (seg || 1);
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, tangent: Math.atan2(b.y - a.y, b.x - a.x) };
    }
    acc += seg;
  }
  const a = CENTERLINE[CENTERLINE.length - 2], b = CENTERLINE[CENTERLINE.length - 1];
  return { x: b.x, y: b.y, tangent: Math.atan2(b.y - a.y, b.x - a.x) };
}

export function nearestOnTrack(x, y) {
  let best = { dist: Infinity, t: 0, nx: 0, ny: 0, tangent: 0, px: CENTERLINE[0].x, py: CENTERLINE[0].y };
  const L = trackLength();
  let acc = 0;
  for (let i = 0; i < CENTERLINE.length - 1; i++) {
    const a = CENTERLINE[i], b = CENTERLINE[i + 1];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    const vx = b.x - a.x, vy = b.y - a.y;
    let u = ((x - a.x) * vx + (y - a.y) * vy) / (seg * seg || 1);
    u = Math.max(0, Math.min(1, u));
    const px = a.x + vx * u, py = a.y + vy * u;
    const d = Math.hypot(x - px, y - py);
    if (d < best.dist) {
      best = { dist: d, t: (acc + seg * u) / L, nx: (x - px) / (d || 1), ny: (y - py) / (d || 1), tangent: Math.atan2(vy, vx), px, py };
    }
    acc += seg;
  }
  return best;
}

export function isOnTrack(x, y) {
  return nearestOnTrack(x, y).dist <= TRACK_HALF - 6;
}
