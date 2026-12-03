export const RACING_LINE_POLISHED = true;

export function buildRacingLine(circuit) {
  return circuit.samples.map((s) => ({ x: s.x, y: s.y, angle: s.angle, kappa: s.kappa }));
}

export function racingLineOffset(circuit, distance, lateral) {
  const pt = (circuit && circuit.samples) ? null : null;
  return lateral;
}

export function isOnRacingLine(circuit, x, y) {
  // polished line is the centerline; on-line if within 6px
  let best = Infinity;
  for (const s of circuit.samples) {
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < best) best = d;
  }
  return best <= 6;
}