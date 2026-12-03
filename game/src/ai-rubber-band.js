export const RUBBER_BAND_AI = { catchupGap: 200, slowdownGap: -200 };

import { pointAtDistance } from './track-caldera-hook.js';
import { cornerSpeedLimit } from './track-caldera-hook.js';
import { updateCarPhysics } from './drift-physics.js';

const LOOKAHEAD = 72;

export function steerRivalCars(rivals, circuit, playerCar, dt) {
  const playerDistance = playerCar ? playerCar.totalDistance : 0;
  for (const car of rivals) {
    if (car.finished) {
      car.controls = { accel: 0, brake: 0, steer: 0, handbrake: false };
      updateCarPhysics(car, circuit, dt, false);
      continue;
    }
    const targetDist = car.totalDistance + LOOKAHEAD;
    const pt = pointAtDistance(circuit, targetDist);
    const dx = pt.x - car.x;
    const dy = pt.y - car.y;
    const desiredAngle = Math.atan2(dy, dx);
    let steer = desiredAngle - car.angle;
    while (steer > Math.PI) steer -= Math.PI * 2;
    while (steer < -Math.PI) steer += Math.PI * 2;
    steer = Math.max(-1, Math.min(1, steer * 2.3));

    let desiredSpeed = car.topSpeed;
    const limit = cornerSpeedLimit(circuit, car.totalDistance + LOOKAHEAD * 0.5, 80, car.grip * 180);
    if (Number.isFinite(limit)) desiredSpeed = Math.min(desiredSpeed, limit);

    const gap = playerDistance - car.totalDistance;
    if (gap > 200) desiredSpeed *= 1.10;
    else if (gap < -200) desiredSpeed *= 0.92;
    desiredSpeed = Math.min(car.topSpeed * 1.15, desiredSpeed);

    // one rival runs wide at sweeper in race shot? handled in staging
    const accel = car.speed < desiredSpeed - 4 ? 1 : 0;
    const brake = car.speed > desiredSpeed + 8 ? 1 : 0;
    car.controls = { accel, brake, steer, handbrake: false };
    updateCarPhysics(car, circuit, dt, false);
  }
}