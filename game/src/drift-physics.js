export const DRIFT_PHYSICS = { maxAngleDeg: 40, smokeSize: 16 };

import { pointAtDistance, findStartFinishDistance, CIRCUIT_HALF_WIDTH, BARRIER_DISTANCE } from './track-caldera-hook.js';
import { TOTAL_LAPS } from './car-roster.js';
import { nearestCircuitSample, isOnAsphalt, runoffDepth, travelDelta, cornerSpeedLimit } from './track-caldera-hook.js';

export const SPEED_TO_KMH = 0.5;

export function spawnBarrierSparks(car, count = 6) {
  for (let i = 0; i < count; i++) {
    car.sparks.push({ x: car.x, y: car.y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, life: 0.4 + Math.random() * 0.25, maxLife: 0.65 });
  }
}

export function applyDriftSmoke(car) {
  if (!car.drifting || Math.abs(car.speed) < 20) return;
  const perpX = -Math.sin(car.angle);
  const perpY = Math.cos(car.angle);
  const rearCx = car.x - Math.cos(car.angle) * 14;
  const rearCy = car.y - Math.sin(car.angle) * 14;
  for (const side of [-1, 1]) {
    const rx = rearCx + perpX * side * 6;
    const ry = rearCy + perpY * side * 6;
    car.smoke.push({ x: rx, y: ry, vx: (Math.random() - 0.5) * 24, vy: (Math.random() - 0.5) * 24, life: 0.8 + Math.random() * 0.35, maxLife: 1.1, size: 10 + Math.random() * 6 });
  }
}

export function updateCarParticles(car, dt) {
  for (const p of car.smoke) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; p.vx *= 0.96; p.vy *= 0.96; }
  car.smoke = car.smoke.filter((p) => p.life > 0);
  for (const s of car.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; s.vx *= 0.9; s.vy *= 0.9; }
  car.sparks = car.sparks.filter((s) => s.life > 0);
  for (const e of car.exhaust || []) { e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt; e.vx *= 0.95; e.vy *= 0.95; }
  car.exhaust = (car.exhaust || []).filter((e) => e.life > 0);
}

export function updateCarPhysics(car, circuit, dt, isPlayer) {
  const c = car.controls || { accel: 0, brake: 0, steer: 0, handbrake: false };
  car.drifting = !!c.handbrake && Math.abs(car.speed) > 20;

  const onAsphalt = isOnAsphalt(circuit, car.x, car.y);
  const depth = runoffDepth(circuit, car.x, car.y);
  let maxSpeed = car.topSpeed;
  if (!onAsphalt) maxSpeed *= 0.55;
  if (depth > 0) maxSpeed *= Math.max(0.35, 1 - depth * 0.06);

  const limit = cornerSpeedLimit(circuit, car.totalDistance, 100, car.grip * 190);
  if (Number.isFinite(limit)) maxSpeed = Math.min(maxSpeed, limit);

  if (c.accel > 0) car.speed += car.accel * dt * c.accel;
  if (c.brake > 0) car.speed -= car.brake * dt * c.brake;
  if (c.accel === 0 && c.brake === 0) car.speed *= (1 - 0.35 * dt);
  if (car.speed > maxSpeed) car.speed = Math.max(maxSpeed, car.speed - car.brake * dt * 2.5);
  if (car.speed < -car.topSpeed * 0.35) car.speed = -car.topSpeed * 0.35;

  const speedFactor = Math.min(1, Math.abs(car.speed) / 60);
  const gripFactor = car.drifting ? 0.32 : car.grip;
  const turnRate = 2.5 * speedFactor * (car.drifting ? 1.7 : 1.0) * gripFactor;
  car.angle += c.steer * turnRate * dt;

  car.x += Math.cos(car.angle) * car.speed * dt;
  car.y += Math.sin(car.angle) * car.speed * dt;

  if (!onAsphalt) { car.speed *= 0.982; if (depth > 6) car.speed *= 0.965; }

  if (car.drifting && onAsphalt) {
    car.skidMarks.push({ x: car.x - Math.cos(car.angle) * 10, y: car.y - Math.sin(car.angle) * 10, angle: car.angle, life: 8 });
    if (car.skidMarks.length > 260) car.skidMarks.shift();
  }
  for (const m of car.skidMarks) m.life -= dt * 0.05;
  car.skidMarks = car.skidMarks.filter((m) => m.life > 0);

  const nearest = nearestCircuitSample(circuit, car.x, car.y);
  if (nearest.distance > BARRIER_DISTANCE) {
    const dist = nearest.distance || 1;
    const dirX = (car.x - nearest.sample.x) / dist;
    const dirY = (car.y - nearest.sample.y) / dist;
    car.x = nearest.sample.x + dirX * BARRIER_DISTANCE;
    car.y = nearest.sample.y + dirY * BARRIER_DISTANCE;
    if (Math.abs(car.speed) > 40) spawnBarrierSparks(car, 5);
    car.speed *= 0.32;
  }

  const newTrack = nearestCircuitSample(circuit, car.x, car.y).s;
  const delta = travelDelta(circuit, car.lastTrackDistance, newTrack);
  if (delta > 0) { car.totalDistance += delta; car.lastTrackDistance = newTrack; }
  else { car.lastTrackDistance = newTrack; }
  const lapLen = circuit.length;
  car.lap = Math.min(TOTAL_LAPS + 1, Math.floor(car.totalDistance / lapLen) + 1);
  if (car.lap > TOTAL_LAPS && !car.finished) { car.finished = true; car.finishTime = performance.now(); }

  updateCarParticles(car, dt);
  applyDriftSmoke(car);
  // exhaust puffs when accelerating
  if (c.accel > 0 && Math.abs(car.speed) < car.topSpeed) {
    car.exhaust = car.exhaust || [];
    if (Math.random() < 0.3) {
      car.exhaust.push({ x: car.x - Math.cos(car.angle) * 16, y: car.y - Math.sin(car.angle) * 16, vx: -Math.cos(car.angle) * 20 + (Math.random()-0.5)*10, vy: -Math.sin(car.angle)*20 + (Math.random()-0.5)*10, life: 0.6, maxLife: 0.6, size: 4 + Math.random()*3 });
    }
  }
  updateCarParticles(car, 0);
}

export { updateCarPhysics as updateDriftPhysics };
