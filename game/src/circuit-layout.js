/**
 * buildCircuitPath is what this file is for: it turns the Cinderlap island's hand-placed control
 * points into one closed, evenly spaced racing line, carrying the tangent, edge normal and corner
 * curvature that everything else in the game steers by, draws on and scores laps against.
 *
 * The shape is a kidney: a long sweeping right lobe whose lower edge is the main straight, a pinched
 * waist on the far side, and a small left lobe that ends in the circuit's single tight hairpin.
 */

/** How wide the asphalt ribbon is, in world pixels. */
export const CIRCUIT_WIDTH = 56;
/** Half the asphalt width: the distance from the racing line to either white edge line. */
export const CIRCUIT_HALF_WIDTH = CIRCUIT_WIDTH / 2;
/** The gravel/grass run-off beyond the asphalt before the barrier stops a car. */
export const RUNOFF_WIDTH = 16;
/** The barrier's distance from the racing line. */
export const BARRIER_DISTANCE = CIRCUIT_HALF_WIDTH + RUNOFF_WIDTH;

/** The middle of the chequered start/finish line, on the main straight at the foot of the right lobe. */
export const START_FINISH_ANCHOR = { x: 820, y: 586 };

/** The spacing, in pixels of racing line, between the samples the whole game queries. */
const SAMPLE_SPACING = 3;
/** How many spline points are laid down per control-point span before arc-length resampling. */
const SPLINE_STEPS = 48;

/**
 * The circuit's hands, clockwise from the main straight: bottom straight -> right lobe -> waist ->
 * left lobe top -> hairpin at the far left -> back along the left lobe's exit -> down onto the
 * main straight. The last leg rejoins the first point, so no point is repeated.
 */
const CENTERLINE_CONTROL_POINTS = [
  [640, 586],
  [760, 596],
  [880, 585],
  [985, 545],
  [1055, 470],
  [1082, 375],
  [1050, 280],
  [975, 212],
  [880, 172],
  [780, 165],
  [700, 195],
  [640, 238],
  [575, 254],
  [508, 236],
  [445, 204],
  [382, 206],
  [333, 240],
  [305, 282],
  [303, 318],
  [330, 344],
  [378, 352],
  [428, 342],
  [478, 330],
  [512, 348],
  [528, 400],
  [522, 458],
  [540, 512],
  [582, 552],
];

const TAU = Math.PI * 2;

/** A Catmull-Rom point on the span from p1 to p2, with p0 and p3 as its neighbours. */
function catmullRomPoint(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  const axis = (a, b, c, d) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return { x: axis(p0[0], p1[0], p2[0], p3[0]), y: axis(p0[1], p1[1], p2[1], p3[1]) };
}

/** The signed difference between two angles, taken the short way round. */
function angleDelta(from, to) {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

/** The closed spline through the control points, as dense raw points. */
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

/** Resample a dense closed polygon at a fixed spacing of racing line. */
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

/** Add tangent, angle, edge normal, curvature and distance to every sample. */
function annotateSamples(points, spacing) {
  const n = points.length;
  const samples = points.map((p, i) => {
    const behind = points[(i - 1 + n) % n];
    const ahead = points[(i + 1) % n];
    const tx = ahead.x - behind.x;
    const ty = ahead.y - behind.y;
    const len = Math.hypot(tx, ty) || 1;
    return {
      x: p.x,
      y: p.y,
      s: i * spacing,
      tx: tx / len,
      ty: ty / len,
      nx: -ty / len,
      ny: tx / len,
      angle: Math.atan2(ty, tx),
      kappa: 0,
    };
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

/**
 * Build the whole circuit: samples every few pixels with tangent, normal, angle and curvature, plus
 * the total lap length. Deterministic, so two builds are identical.
 */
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

/** Wrap a distance into [0, length). */
export function wrapCircuitDistance(circuit, distance) {
  const wrapped = distance % circuit.length;
  return wrapped < 0 ? wrapped + circuit.length : wrapped;
}

/** The racing-line sample nearest to a distance travelled round the lap. */
export function sampleAtDistance(circuit, distance) {
  const samples = circuit.samples;
  const index = Math.floor(wrapCircuitDistance(circuit, distance) / SAMPLE_SPACING) % samples.length;
  return samples[index];
}

/** A point on the racing line `distance` round the lap, interpolated between samples. */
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
    tx: a.tx,
    ty: a.ty,
    nx: a.nx,
    ny: a.ny,
    kappa: a.kappa,
  };
}

/** The cheapest-corner sample on the lap: the hairpin, found by its curvature. */
export function hairpinSample(circuit) {
  let worst = circuit.samples[0];
  for (const sample of circuit.samples) if (Math.abs(sample.kappa) > Math.abs(worst.kappa)) worst = sample;
  return worst;
}

/**
 * Where the chequered line sits, as a distance round the lap: the racing-line sample nearest the
 * straight's anchor point. The starting grid and every lap crossing are measured from here.
 */
export function findStartFinishDistance(circuit) {
  let best = circuit.samples[0];
  let bestGap = Infinity;
  for (const sample of circuit.samples) {
    const gap = Math.hypot(sample.x - START_FINISH_ANCHOR.x, sample.y - START_FINISH_ANCHOR.y);
    if (gap < bestGap) {
      bestGap = gap;
      best = sample;
    }
  }
  return best.s;
}
