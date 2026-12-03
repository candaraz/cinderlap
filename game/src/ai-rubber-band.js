// Rival AI with rubber-banding to keep the field close.
export const RUBBER_BAND_NAME = 'CINDERLAP rubber-band AI';

export function updateAI(state, trackModule, race, dt, rng) {
  const car = state.car;
  // target speed based on pace and rubber band
  const base = 260 * (car.pace || 1);
  // rubber band: if far behind leader, boost; if far ahead, slow
  let leaderT = 0;
  if (race && race.cars) {
    const leader = race.cars.reduce((a, b) => (a.lap + a.progress) > (b.lap + b.progress) ? a : b);
    leaderT = leader.lap + leader.progress;
  }
  const selfT = state.lap + state.progress;
  const gap = leaderT - selfT;
  let mult = 1.0;
  if (gap > 0.05) mult = 1.0 + Math.min(0.18, gap * 0.6);
  if (gap < -0.05) mult = 1.0 - Math.min(0.12, -gap * 0.5);
  const targetSpeed = base * mult;
  // steering toward track centerline tangent + racing line
  const near = trackModule.nearestOnTrack(state.x, state.y);
  const desiredAngle = near.tangent + (near.dist > 20 ? Math.atan2(-near.nx, -near.ny) * 0.3 : 0);
  // smooth angle
  let diff = desiredAngle - state.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  state.angle += diff * Math.min(1, dt * 3.0);
  // speed adjust
  if (state.speed < targetSpeed) state.speed += 180 * dt;
  else state.speed -= 220 * dt;
  state.speed = Math.max(0, Math.min(targetSpeed + 20, state.speed));
  // move
  state.vx = Math.cos(state.angle) * state.speed;
  state.vy = Math.sin(state.angle) * state.speed;
  state.x += state.vx * dt;
  state.y += state.vy * dt;
  // off-track penalty
  if (!trackModule.isOnTrack(state.x, state.y)) {
    state.speed *= 0.97;
  }
  // progress update done by race engine
  return state;
}
