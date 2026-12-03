export const SHOT_STAGING = true;

import { pointAtDistance, findStartFinishDistance, hairpinSample, namedCornerDistances, wrapCircuitDistance } from './track-caldera-hook.js';
import { spawnStartingGrid } from './car-roster.js';
import { SPEED_TO_KMH } from './drift-physics.js';
import { spawnEmberBurst } from './particles-embers-sparks.js';

export function parseShotQuery() {
  const params = new URLSearchParams(window.location.search);
  return { shot: params.get('shot'), seed: Number(params.get('seed') ?? 1) };
}

function placeCarAtDistance(car, circuit, d) {
  const wrapped = wrapCircuitDistance(circuit, d);
  const pt = pointAtDistance(circuit, wrapped);
  car.x = pt.x;
  car.y = pt.y;
  car.angle = pt.angle;
  car.totalDistance = d;
  car.lastTrackDistance = wrapped;
  car.lap = Math.min(3, Math.floor(d / circuit.length) + 1);
  if (car.lap < 1) car.lap = 1;
}

export function stageShot(name, seed, state, circuit) {
  state.circuit = circuit;
  state.cars = spawnStartingGrid(circuit);
  state.player = state.cars[0];
  state.rivals = state.cars.slice(1);
  state.totalLaps = 3;
  state.elapsed = 0;
  state.finished = false;
  state.result = null;
  state.finalLapBanner = false;
  state.finishBanner = false;
  state.countdown = 0;
  state.embers = [];
  state.scrapeStreak = null;
  state.driftPopup = false;

  const sf = findStartFinishDistance(circuit);
  const hp = hairpinSample(circuit);
  const corners = namedCornerDistances(circuit);
  const ribs = corners.find(c => c.name === 'THE RIBS');
  const sweep = corners.find(c => c.name === 'CALDERA SWEEP');
  const toHairpin = (hp.s - sf + circuit.length) % circuit.length;

  if (name === 'start') {
    state.mode = 'countdown';
    state.countdown = 3;
    state.countdownStart = performance.now();
    state.position = 6;
    state.player.lap = 1;
    for (const car of state.cars) {
      car.speed = 0;
      car.drifting = false;
      car.controls = { accel: 0, brake: 0, steer: 0, handbrake: false };
      car.exhaust = [];
      for (let i = 0; i < 6; i++) car.exhaust.push({ x: car.x - Math.cos(car.angle)*16 + (Math.random()-0.5)*4, y: car.y - Math.sin(car.angle)*16 + (Math.random()-0.5)*4, vx: -Math.cos(car.angle)*15, vy: -Math.sin(car.angle)*15, life: 0.8, maxLife: 0.8, size: 4 });
    }
    return;
  }

  if (name === 'drift') {
    state.mode = 'racing';
    const base = circuit.length + toHairpin - 12;
    placeCarAtDistance(state.player, circuit, base);
    const trackAngle = pointAtDistance(circuit, wrapCircuitDistance(circuit, base)).angle;
    state.player.angle = trackAngle + 0.62;
    state.player.speed = 150;
    state.player.drifting = true;
    state.player.controls = { accel: 0, brake: 0, steer: -0.8, handbrake: true };
    // twin slide marks arcing unbroken from corner entry to car
    state.player.skidMarks = [];
    for (let i = 0; i < 30; i++) {
      const frac = i / 29;
      const d = base - 100 + frac * 100;
      const pt = pointAtDistance(circuit, wrapCircuitDistance(circuit, d));
      const lateral = -8;
      const x = pt.x + pt.nx * lateral;
      const y = pt.y + pt.ny * lateral;
      state.player.skidMarks.push({ x, y, angle: pt.angle + 0.62, life: 8 });
      const x2 = pt.x + pt.nx * (lateral + 6);
      const y2 = pt.y + pt.ny * (lateral + 6);
      state.player.skidMarks.push({ x: x2, y: y2, angle: pt.angle + 0.62, life: 8 });
    }
    // large smoke puffs at rear tyres
    state.player.smoke = [];
    const perpX = -Math.sin(state.player.angle);
    const perpY = Math.cos(state.player.angle);
    const rearCx = state.player.x - Math.cos(state.player.angle) * 14;
    const rearCy = state.player.y - Math.sin(state.player.angle) * 14;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const tx = rearCx + perpX * side * 6 + (Math.random() - 0.5) * 4;
        const ty = rearCy + perpY * side * 6 + (Math.random() - 0.5) * 4;
        state.player.smoke.push({ x: tx, y: ty, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, life: 1.0 + Math.random() * 0.4, maxLife: 1.4, size: 14 + Math.random() * 10 });
      }
    }
    const offsets = [-70, -40, 30, -100, 60];
    state.rivals.forEach((car, i) => {
      placeCarAtDistance(car, circuit, base - 130 + offsets[i]);
      car.speed = 250 + (i % 3) * 8;
      car.drifting = false;
      car.controls = { accel: 0.3, brake: 0, steer: 0, handbrake: false };
    });
    state.player.lap = 2;
    state.position = 3;
    state.elapsed = 48;
    state.driftPopup = true;
    return;
  }

  if (name === 'race') {
    state.mode = 'racing';
    const base = circuit.length + toHairpin - 70;
    placeCarAtDistance(state.player, circuit, base);
    const trackAngle = pointAtDistance(circuit, wrapCircuitDistance(circuit, base)).angle;
    state.player.angle = trackAngle + 0.58;
    state.player.speed = 290;
    state.player.drifting = true;
    state.player.controls = { accel: 0.2, brake: 0, steer: -0.5, handbrake: true };
    state.player.skidMarks = [];
    for (let i = 0; i < 16; i++) {
      state.player.skidMarks.push({ x: state.player.x - Math.cos(state.player.angle) * (i * 4), y: state.player.y - Math.sin(state.player.angle) * (i * 4), angle: state.player.angle, life: 8 });
    }
    state.player.smoke = [];
    for (let i = 0; i < 14; i++) {
      state.player.smoke.push({ x: state.player.x - Math.cos(state.player.angle)*14 + (Math.random()-0.5)*6, y: state.player.y - Math.sin(state.player.angle)*14 + (Math.random()-0.5)*6, vx: (Math.random()-0.5)*20, vy: (Math.random()-0.5)*20, life: 0.6 + Math.random()*0.3, maxLife: 0.9, size: 6 + Math.random()*6 });
    }
    // rivals: two side-by-side behind, one ahead exiting
    const offsets = [-55, -28, 40, -85, 70];
    state.rivals.forEach((car, i) => {
      placeCarAtDistance(car, circuit, base + offsets[i]);
      car.speed = 270 + (i % 3) * 8;
      car.drifting = (i === 3);
      car.controls = { accel: 0.3, brake: 0, steer: 0, handbrake: false };
    });
    // scrape detail: rival index 1 at sweeper
    if (sweep) {
      const sc = state.rivals[1];
      placeCarAtDistance(sc, circuit, sweep.distance + 20);
      sc.speed = 230;
      sc.drifting = false;
      sc.controls = { accel: 0, brake: 0, steer: 0, handbrake: false };
      sc.sparks = [];
      for (let i = 0; i < 18; i++) sc.sparks.push({ x: sc.x, y: sc.y, vx: (Math.random()-0.5)*150, vy: (Math.random()-0.5)*150, life: 0.4 + Math.random()*0.2, maxLife: 0.6 });
      state.scrapeStreak = { x: sc.x, y: sc.y, angle: sc.angle, len: 40 };
    }
    state.player.lap = 2;
    state.finalLapBanner = false;
    state.position = 3;
    state.elapsed = 48;
    return;
  }

  if (name === 'finish') {
    state.mode = 'finished';
    const base = circuit.length * 3 - 10;
    placeCarAtDistance(state.player, circuit, base);
    state.player.speed = 0;
    state.player.finished = true;
    state.player.finishTime = performance.now();
    state.rivals.forEach((car, i) => {
      placeCarAtDistance(car, circuit, base + (i - 2) * 40);
      car.finished = true;
      car.finishTime = performance.now();
    });
    state.finished = true;
    state.finishBanner = true;
    state.finalLapBanner = false;
    state.position = 1;
    state.result = { position: 1, total: 6, totalTime: 128.4, bestLap: 41.2 };
    state.elapsed = 128.4;
    state.embers = spawnEmberBurst(pointAtDistance(circuit, wrapCircuitDistance(circuit, base)).x, pointAtDistance(circuit, wrapCircuitDistance(circuit, base)).y, 40);
    // chequered flag wave handled by gantry? store
    state.wavingFlag = true;
    return;
  }

  state.mode = 'countdown';
  state.countdown = 3;
}
