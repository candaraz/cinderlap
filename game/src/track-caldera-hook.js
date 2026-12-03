export const CALDERA_HOOK_CORNER_NAMES = ['EMBER ELBOW', 'LAVA BRIDGE', 'THE RIBS', 'CALDERA SWEEP'];

export const CIRCUIT_WIDTH = 54;
export const CIRCUIT_HALF_WIDTH = CIRCUIT_WIDTH / 2;
export const RUNOFF_WIDTH = 18;
export const BARRIER_DISTANCE = CIRCUIT_HALF_WIDTH + RUNOFF_WIDTH;

export const START_FINISH_ANCHOR = { x: 640, y: 598 };

const SAMPLE_SPACING = 3;
const SPLINE_STEPS = 48;

const CENTERLINE_CONTROL_POINTS = [
  [440, 598],
  [520, 596],
  [620, 598],
  [720, 596],
  [820, 588],
  [900, 570],
  [980, 530],
  [1060, 460],
  [1095, 370],
  [1070, 280],
  [990, 210],
  [890, 175],
  [790, 168],
  [700, 178],
  [620, 195],
  [560, 225],
  [520, 260],
  [500, 300],
  [530, 335],
  [580, 350],
  [540, 385],
  [490, 410],
  [450, 450],
  [400, 490],
  [350, 535],
  [310, 575],
  [360, 592],
  [400, 598],
];

const TAU = Math.PI * 2;

function catmullRomPoint(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  const axis = (a, b, c, d) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return { x: axis(p0[0], p1[0], p2[0], p3[0]), y: axis(p0[1], p1[1], p2[1], p3[1]) };
}

function angleDelta(from, to) {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

function traceControlPointSpline() {
  const pts = CENTERLINE_CONTROL_POINTS;
  const n = pts.length;
  const dense = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    for (let k = 0; k < SPLINE_STEPS; k++) dense.push(catmullRomPoint(p0, p1, p2, p3, k / SPLINE_STEPS));
  }
  return dense;
}

function resampleByArcLength(dense, spacing) {
  const cumulative = [0];
  for (let i = 1; i <= dense.length; i++) {
    const a = dense[i - 1];
    const b = dense[i % dense.length];
    cumulative.push(cumulative[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = cumulative[dense.length];
  const count = Math.floor(total / spacing);
  const out = [];
  let cursor = 0;
  for (let i = 0; i < count; i++) {
    const target = i * spacing;
    while (cursor < dense.length - 1 && cumulative[cursor + 1] <= target) cursor++;
    const a = dense[cursor];
    const b = dense[(cursor + 1) % dense.length];
    const span = cumulative[cursor + 1] - cumulative[cursor] || 1;
    const t = (target - cumulative[cursor]) / span;
    out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  return { points: out, length: count * spacing };
}

function annotateSamples(points, spacing) {
  const n = points.length;
  const samples = points.map((p, i) => {
    const behind = points[(i - 1 + n) % n];
    const ahead = points[(i + 1) % n];
    const tx = ahead.x - behind.x;
    const ty = ahead.y - behind.y;
    const len = Math.hypot(tx, ty) || 1;
    return { x: p.x, y: p.y, s: i * spacing, tx: tx / len, ty: ty / len, nx: -ty / len, ny: tx / len, angle: Math.atan2(ty, tx), kappa: 0 };
  });
  const raw = samples.map((sample, i) => {
    const before = samples[(i - 2 + n) % n];
    const after = samples[(i + 2) % n];
    return angleDelta(before.angle, after.angle) / (4 * spacing);
  });
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let k = -4; k <= 4; k++) sum += raw[(i + k + n) % n];
    samples[i].kappa = sum / 9;
  }
  return samples;
}

export function buildCircuitPath() {
  const dense = traceControlPointSpline();
  const { points, length } = resampleByArcLength(dense, SAMPLE_SPACING);
  return {
    samples: annotateSamples(points, SAMPLE_SPACING),
    length,
    width: CIRCUIT_WIDTH,
    halfWidth: CIRCUIT_HALF_WIDTH,
    barrierDistance: BARRIER_DISTANCE,
    runoffWidth: RUNOFF_WIDTH,
  };
}

export function wrapCircuitDistance(circuit, distance) {
  const wrapped = distance % circuit.length;
  return wrapped < 0 ? wrapped + circuit.length : wrapped;
}

export function sampleAtDistance(circuit, distance) {
  const samples = circuit.samples;
  const index = Math.floor(wrapCircuitDistance(circuit, distance) / SAMPLE_SPACING) % samples.length;
  return samples[index];
}

export function pointAtDistance(circuit, distance) {
  const samples = circuit.samples;
  const position = wrapCircuitDistance(circuit, distance) / SAMPLE_SPACING;
  const base = Math.floor(position) % samples.length;
  const next = (base + 1) % samples.length;
  const t = position - Math.floor(position);
  const a = samples[base];
  const b = samples[next];
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    angle: a.angle + angleDelta(a.angle, b.angle) * t,
    tx: a.tx, ty: a.ty, nx: a.nx, ny: a.ny, kappa: a.kappa,
  };
}

export function hairpinSample(circuit) {
  let worst = circuit.samples[0];
  for (const sample of circuit.samples) if (Math.abs(sample.kappa) > Math.abs(worst.kappa)) worst = sample;
  return worst;
}

export function findStartFinishDistance(circuit) {
  let best = circuit.samples[0];
  let bestGap = Infinity;
  for (const sample of circuit.samples) {
    const gap = Math.hypot(sample.x - START_FINISH_ANCHOR.x, sample.y - START_FINISH_ANCHOR.y);
    if (gap < bestGap) { bestGap = gap; best = sample; }
  }
  return best.s;
}

// Named corner anchors mapped to track distance.
export const NAMED_CORNERS = [
  { name: 'EMBER ELBOW', subtitle: 'HAIRPIN', anchor: { x: 310, y: 575 } },
  { name: 'LAVA BRIDGE', subtitle: 'BRIDGE', anchor: { x: 450, y: 450 } },
  { name: 'THE RIBS', subtitle: 'CHICANE', anchor: { x: 540, y: 300 } },
  { name: 'CALDERA SWEEP', subtitle: 'SWEEPER', anchor: { x: 1080, y: 340 } },
];

export function cornerDistance(circuit, anchor) {
  let best = circuit.samples[0];
  let bestGap = Infinity;
  for (const s of circuit.samples) {
    const gap = Math.hypot(s.x - anchor.x, s.y - anchor.y);
    if (gap < bestGap) { bestGap = gap; best = s; }
  }
  return best.s;
}

export function namedCornerDistances(circuit) {
  return NAMED_CORNERS.map((c) => ({ ...c, distance: cornerDistance(circuit, c.anchor) }));
}

export function sectorLengths(circuit) {
  const third = circuit.length / 3;
  return [third, third, third];
}

export function sectorDistance(circuit, n) {
  return (n * circuit.length) / 3;
}
export function nearestCircuitSample(circuit, x, y) {
  const samples = circuit.samples;
  let bestIndex = 0;
  let bestSquared = Infinity;
  for (let i = 0; i < samples.length; i++) {
    const dx = x - samples[i].x;
    const dy = y - samples[i].y;
    const squared = dx * dx + dy * dy;
    if (squared < bestSquared) { bestSquared = squared; bestIndex = i; }
  }
  const sample = samples[bestIndex];
  const lateral = (x - sample.x) * sample.nx + (y - sample.y) * sample.ny;
  return { index: bestIndex, sample, distance: Math.sqrt(bestSquared), lateral, s: sample.s };
}

export function isOnAsphalt(circuit, x, y) {
  return nearestCircuitSample(circuit, x, y).distance <= CIRCUIT_HALF_WIDTH;
}

export function runoffDepth(circuit, x, y) {
  return Math.max(0, nearestCircuitSample(circuit, x, y).distance - CIRCUIT_HALF_WIDTH);
}

export function travelDelta(circuit, fromDistance, toDistance) {
  const half = circuit.length / 2;
  let delta = wrapCircuitDistance(circuit, toDistance - fromDistance);
  if (delta > half) delta -= circuit.length;
  return delta;
}

export function cornerSpeedLimit(circuit, fromDistance, lookahead, gripAcceleration) {
  let tightest = 0;
  const step = 12;
  for (let travelled = 0; travelled <= lookahead; travelled += step) {
    const sample = pointAtDistance(circuit, fromDistance + travelled);
    tightest = Math.max(tightest, Math.abs(sample.kappa));
  }
  if (tightest < 1e-4) return Infinity;
  return Math.sqrt(gripAcceleration / tightest);
}
