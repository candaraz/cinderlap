/**
 * steerRivalCars is what this file is for: it drives every rival round the circuit with a simple
 * look-ahead steering behaviour and gentle rubber-banding so the field stays close for the whole race.
 */

import { pointAtDistance, findStartFinishDistance } from './circuit-layout.js';
import { nearestCircuitSample, cornerSpeedLimit } from './track-geometry.js';
import { updateCarPhysics } from './car-physics.js';

/** How far ahead (in track distance) a rival looks when choosing its target point. */
const LOOKAHEAD = 70;

/**
 * Drive all rival cars for one frame. Mutates each car's controls then runs its physics.
 */
export function steerRivalCars(rivals, circuit, playerCar, dt) {
  const playerDistance = playerCar ? playerCar.totalDistance : 0;
  for (const car of rivals) {
    if (car.finished) {
      car.controls = { accel: 0, brake: 0, steer: 0, handbrake: false };
      updateCarPhysics(car, circuit, dt, false);
      continue;
    }
    const ownDistance = car.totalDistance + (car.lap - 1) * 0; // totalDistance already monotonic
    // target point ahead on the racing line
    const targetDist = car.totalDistance + LOOKAHEAD;
    const pt = pointAtDistance(circuit, targetDist);
    const dx = pt.x - car.x;
    const dy = pt.y - car.y;
    const desiredAngle = Math.atan2(dy, dx);
    let steer = desiredAngle - car.angle;
    // normalise to [-pi, pi]
    while (steer > Math.PI) steer -= Math.PI * 2;
    while (steer < -Math.PI) steer += Math.PI * 2;
    steer = Math.max(-1, Math.min(1, steer * 2.2));

    // desired speed from corner limit ahead
    let desiredSpeed = car.topSpeed;
    const limit = cornerSpeedLimit(circuit, car.totalDistance + LOOKAHEAD * 0.5, 80, car.grip * 180);
    if (Number.isFinite(limit)) desiredSpeed = Math.min(desiredSpeed, limit);

    // rubber-banding: close up if far behind, ease off if far ahead
    const gap = playerDistance - ownDistance;
    if (gap > 200) desiredSpeed *= 1.08;
    else if (gap < -200) desiredSpeed *= 0.94;
    desiredSpeed = Math.min(car.topSpeed * 1.12, desiredSpeed);

    const accel = car.speed < desiredSpeed - 4 ? 1 : 0;
    const brake = car.speed > desiredSpeed + 8 ? 1 : 0;

    car.controls = { accel, brake, steer, handbrake: false };
    updateCarPhysics(car, circuit, dt, false);
  }
}