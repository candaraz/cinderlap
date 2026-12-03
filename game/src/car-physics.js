/**
 * updateCarPhysics is what this file is for: it takes one car's controls for a frame and moves it
 * along the circuit, slowing it on the grass, sparking it off barriers and leaving smoke when it drifts.
 */

import { pointAtDistance, findStartFinishDistance, CIRCUIT_HALF_WIDTH, BARRIER_DISTANCE } from './circuit-layout.js';
import { TOTAL_LAPS } from './car-roster.js';
import { nearestCircuitSample, isOnAsphalt, runoffDepth, travelDelta, cornerSpeedLimit } from './track-geometry.js';

/** Conversion from pixels-per-second to the km/h shown on the HUD. */
export const SPEED_TO_KMH = 0.5;

/** Sparks spawned when a car scrapes a barrier. */
export function spawnBarrierSparks(car, count = 6) {
  for (let i = 0; i < count; i++) {
    car.sparks.push({
      x: car.x,
      y: car.y,
      vx: (Math.random() - 0.5) * 120,
      vy: (Math.random() - 0.5) * 120,
      life: 0.35 + Math.random() * 0.2,
      maxLife: 0.5,
    });
  }
}

/** Tyre smoke puffs spawned while drifting. */
export function applyDriftSmoke(car) {
  if (!car.drifting || Math.abs(car.speed) < 30) return;
  car.smoke.push({
    x: car.x - Math.cos(car.angle) * 14,
    y: car.y - Math.sin(car.angle) * 14,
    vx: (Math.random() - 0.5) * 20,
    vy: (Math.random() - 0.5) * 20,
    life: 0.6 + Math.random() * 0.3,
    maxLife: 0.9,
    size: 6 + Math.random() * 6,
  });
}

/** Update a car's smoke and spark particles. */
export function updateCarParticles(car, dt) {
  for (const p of car.smoke) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
  }
  car.smoke = car.smoke.filter((p) => p.life > 0);
  for (const s of car.sparks) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    s.vx *= 0.9;
    s.vy *= 0.9;
  }
  car.sparks = car.sparks.filter((s) => s.life > 0);
}

/**
 * Advance one car by dt seconds given its controls. Updates position, speed, drift state, lap
 * distance and particle effects. `circuit` is the built circuit.
 */
export function updateCarPhysics(car, circuit, dt, isPlayer) {
  const c = car.controls || { accel: 0, brake: 0, steer: 0, handbrake: false };
  car.drifting = !!c.handbrake && Math.abs(car.speed) > 20;

  // off-track and corner limits
  const onAsphalt = isOnAsphalt(circuit, car.x, car.y);
  const depth = runoffDepth(circuit, car.x, car.y);
  let maxSpeed = car.topSpeed;
  if (!onAsphalt) maxSpeed *= 0.55;
  if (depth > 0) maxSpeed *= Math.max(0.4, 1 - depth * 0.06);

  // corner speed limit ahead
  const limit = cornerSpeedLimit(circuit, car.totalDistance, 90, car.grip * 180);
  if (Number.isFinite(limit)) maxSpeed = Math.min(maxSpeed, limit);

  // acceleration / braking
  if (c.accel > 0) car.speed += car.accel * dt * c.accel;
  if (c.brake > 0) car.speed -= car.brake * dt * c.brake;
  if (c.accel === 0 && c.brake === 0) car.speed *= (1 - 0.4 * dt);
  // cap
  if (car.speed > maxSpeed) car.speed = Math.max(maxSpeed, car.speed - car.brake * dt * 2);
  if (car.speed < -car.topSpeed * 0.35) car.speed = -car.topSpeed * 0.35;

  // steering
  const speedFactor = Math.min(1, Math.abs(car.speed) / 60);
  const gripFactor = car.drifting ? 0.35 : car.grip;
  const turnRate = 2.4 * speedFactor * (car.drifting ? 1.6 : 1.0) * gripFactor;
  car.angle += c.steer * turnRate * dt;

  // drift lateral slide: when handbrake, add sideways velocity
  if (car.drifting) {
    car.lateralSpeed += (Math.random() - 0.5) * 0; // placeholder
  }
  // integrate
  car.x += Math.cos(car.angle) * car.speed * dt;
  car.y += Math.sin(car.angle) * car.speed * dt;

  // off-track speed bleed
  if (!onAsphalt) {
    car.speed *= 0.985;
    if (depth > 6) car.speed *= 0.97;
  }

  // skid marks while drifting
  if (car.drifting && onAsphalt) {
    car.skidMarks.push({ x: car.x - Math.cos(car.angle) * 10, y: car.y - Math.sin(car.angle) * 10, angle: car.angle, life: 8 });
    if (car.skidMarks.length > 200) car.skidMarks.shift();
  }
  for (const m of car.skidMarks) m.life -= dt * 0.05;
  car.skidMarks = car.skidMarks.filter((m) => m.life > 0);

  // barrier collision
  const nearest = nearestCircuitSample(circuit, car.x, car.y);
  if (nearest.distance > BARRIER_DISTANCE) {
    const dist = nearest.distance || 1;
    const dirX = (car.x - nearest.sample.x) / dist;
    const dirY = (car.y - nearest.sample.y) / dist;
    car.x = nearest.sample.x + dirX * BARRIER_DISTANCE;
    car.y = nearest.sample.y + dirY * BARRIER_DISTANCE;
    if (Math.abs(car.speed) > 40) spawnBarrierSparks(car, 4);
    car.speed *= 0.35;
  }

  // lap distance tracking
  const newTrack = nearestCircuitSample(circuit, car.x, car.y).s;
  const delta = travelDelta(circuit, car.lastTrackDistance, newTrack);
  if (delta > 0) {
    car.totalDistance += delta;
    car.lastTrackDistance = newTrack;
  } else {
    car.lastTrackDistance = newTrack;
  }
  const lapLen = circuit.length;
  car.lap = Math.min(TOTAL_LAPS + 1, Math.floor(car.totalDistance / lapLen) + 1);
  if (car.lap > TOTAL_LAPS && !car.finished) {
    car.finished = true;
    car.finishTime = performance.now();
  }

  updateCarParticles(car, dt);
  applyDriftSmoke(car);
}