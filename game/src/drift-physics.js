// Drift physics: car movement, slip angle, slide marks.
export const DRIFT_NAME = 'CINDERLAP drift model';

export function createCarState(car, x, y, angle) {
  return { car, x, y, angle, vx: 0, vy: 0, speed: 0, slip: 0, steer: 0, smoke: 0, slideMarks: [] };
}

export function updateCarPhysics(state, input, dt, trackModule) {
  const car = state.car;
  const accel = 220, brake = 320, maxSpeed = 320 * (car.pace || 1);
  const steerRate = 2.6 * (car.handling || 1);
  const grip = car.grip || 1;
  // input: {throttle, brake, steer, handbrake}
  if (input.throttle) state.speed += accel * dt;
  if (input.brake) state.speed -= brake * dt;
  if (!input.throttle && !input.brake) state.speed *= Math.pow(0.985, dt * 60);
  state.speed = Math.max(-40, Math.min(maxSpeed, state.speed));
  // steering
  const steerInput = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  state.steer += (steerInput - state.steer) * Math.min(1, dt * 8);
  // handbrake reduces grip
  const hb = input.handbrake ? 0.4 : 1.0;
  const turnAuthority = Math.min(1, Math.abs(state.speed) / 60);
  state.angle += state.steer * steerRate * turnAuthority * dt * (state.speed >= 0 ? 1 : -1);
  // velocity vector
  const vx = Math.cos(state.angle) * state.speed;
  const vy = Math.sin(state.angle) * state.speed;
  // blend
  state.vx += (vx - state.vx) * Math.min(1, dt * (6 * grip * hb));
  state.vy += (vy - state.vy) * Math.min(1, dt * (6 * grip * hb));
  state.x += state.vx * dt;
  state.y += state.vy * dt;
  // slip angle
  const velAng = Math.atan2(state.vy, state.vx);
  state.slip = state.angle - velAng;
  while (state.slip > Math.PI) state.slip -= Math.PI * 2;
  while (state.slip < -Math.PI) state.slip += Math.PI * 2;
  // slide marks
  const slipMag = Math.abs(state.slip);
  if (slipMag > 0.25 && Math.abs(state.speed) > 80) {
    state.smoke = Math.min(1, state.smoke + dt * 2);
    // record mark point at rear wheels
    const rx = state.x - Math.cos(state.angle) * (car.length * 0.4);
    const ry = state.y - Math.sin(state.angle) * (car.length * 0.4);
    const last = state.slideMarks[state.slideMarks.length - 1];
    if (!last || Math.hypot(rx - last.x, ry - last.y) > 4) {
      state.slideMarks.push({ x: rx, y: ry, w: 6 + slipMag * 8 });
      if (state.slideMarks.length > 200) state.slideMarks.shift();
    }
  } else {
    state.smoke = Math.max(0, state.smoke - dt * 3);
  }
  // off-track slow
  if (trackModule && !trackModule.isOnTrack(state.x, state.y)) {
    state.speed *= Math.pow(0.92, dt * 60);
  }
  return state;
}

export function slipDegrees(state) {
  return state.slip * 180 / Math.PI;
}
