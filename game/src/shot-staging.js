/**
 * stageShot is what this file is for: it plays the real race forward (or places it) so that
 * ?shot=start|race|drift|finish with &seed=1 stages that exact moment with the HUD live.
 */

import { pointAtDistance, findStartFinishDistance, hairpinSample } from './circuit-layout.js';
import { spawnStartingGrid } from './car-roster.js';
import { SPEED_TO_KMH } from './car-physics.js';

export function parseShotQuery() {
  const params = new URLSearchParams(window.location.search);
  return { shot: params.get('shot'), seed: Number(params.get('seed') ?? 1) };
}

function placeCarAtDistance(car, circuit, d) {
  const wrapped = ((d % circuit.length) + circuit.length) % circuit.length;
  const pt = pointAtDistance(circuit, wrapped);
  car.x = pt.x;
  car.y = pt.y;
  car.angle = pt.angle;
  car.totalDistance = d;
  car.lastTrackDistance = wrapped;
  car.lap = Math.min(3, Math.floor(d / circuit.length) + 1);
  if (car.lap < 1) car.lap = 1;
}

/**
 * Mutate `state` (the race engine's state object) so it represents the named shot.
 */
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

  const sf = findStartFinishDistance(circuit);
  const hp = hairpinSample(circuit);
  const toHairpin = (hp.s - sf + circuit.length) % circuit.length;

  if (name === 'start') {
    state.mode = 'countdown';
    state.countdown = 3;
    state.countdownStart = performance.now();
    for (const car of state.cars) {
      car.speed = 0;
      car.drifting = false;
      car.controls = { accel: 0, brake: 0, steer: 0, handbrake: false };
    }
    return;
  }

  if (name === 'drift') {
    state.mode = 'racing';
    const base = circuit.length + toHairpin - 20;
    placeCarAtDistance(state.player, circuit, base);
    // car clearly sideways at the hairpin
    state.player.angle += Math.PI / 2;
    state.player.speed = 150;
    state.player.drifting = true;
    state.player.controls = { accel: 0, brake: 0, steer: 0, handbrake: true };
    state.player.skidMarks = [];
    state.player.smoke = [];
    for (let i = 0; i < 22; i++) {
      const bx = state.player.x - Math.cos(state.player.angle - Math.PI / 2) * (i * 5);
      const by = state.player.y - Math.sin(state.player.angle - Math.PI / 2) * (i * 5);
      state.player.skidMarks.push({ x: bx, y: by, angle: state.player.angle - Math.PI / 2, life: 8 });
      state.player.smoke.push({
        x: bx + (Math.random() - 0.5) * 6,
        y: by + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 30,
        vy: (Math.random() - 0.5) * 30,
        life: 0.7 + Math.random() * 0.3,
        maxLife: 1.0,
        size: 8 + Math.random() * 8,
      });
    }
    const offsets = [-60, -30, 25, -90, 50];
    state.rivals.forEach((car, i) => {
      placeCarAtDistance(car, circuit, base - 120 + offsets[i]);
      car.speed = 260 + (i % 3) * 8;
      car.drifting = false;
      car.controls = { accel: 0.3, brake: 0, steer: 0, handbrake: false };
    });
    state.player.lap = 2;
    state.finalLapBanner = false;
    state.position = 3;
    state.elapsed = 48;
    return;
  }

  if (name === 'race') {
    state.mode = 'racing';
    const base = circuit.length + toHairpin - 80;
    const playerSpeed = 290;
    placeCarAtDistance(state.player, circuit, base);
    state.player.speed = playerSpeed;
    state.player.drifting = true;
    state.player.controls = { accel: 0, brake: 0, steer: -0.6, handbrake: true };
    // smoke seed
    for (let i = 0; i < 14; i++) {
      state.player.skidMarks = state.player.skidMarks || [];
      state.player.skidMarks.push({ x: state.player.x - Math.cos(state.player.angle) * (i * 4), y: state.player.y - Math.sin(state.player.angle) * (i * 4), angle: state.player.angle, life: 8 });
      state.player.smoke.push({
        x: state.player.x - Math.cos(state.player.angle) * 14 + (Math.random() - 0.5) * 6,
        y: state.player.y - Math.sin(state.player.angle) * 14 + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 20,
        vy: (Math.random() - 0.5) * 20,
        life: 0.5 + Math.random() * 0.3,
        maxLife: 0.8,
        size: 6 + Math.random() * 6,
      });
    }
    const offsets = [-60, -30, 25, -90, 50];
    state.rivals.forEach((car, i) => {
      placeCarAtDistance(car, circuit, base + offsets[i]);
      car.speed = 275 + (i % 3) * 8;
      car.drifting = false;
      car.controls = { accel: 0.3, brake: 0, steer: 0, handbrake: false };
    });
    state.player.lap = 2;
    state.finalLapBanner = false;
    // compute position (player 3rd)
    state.position = 3;
    // elapsed
    state.elapsed = 48 + seed * 0;
    return;
  }

  if (name === 'finish') {
    state.mode = 'finished';
    const base = circuit.length * 3;
    placeCarAtDistance(state.player, circuit, base);
    state.player.speed = 0;
    state.player.finished = true;
    state.player.finishTime = performance.now();
    state.rivals.forEach((car, i) => {
      placeCarAtDistance(car, circuit, base + (i - 2) * 40);
      car.finished = true;
    });
    state.finished = true;
    state.finishBanner = true;
    state.finalLapBanner = false;
    state.position = 3;
    state.result = {
      position: 3,
      total: 6,
      totalTime: 132.47,
      bestLap: 41.08,
    };
    state.elapsed = 132.47;
    return;
  }

  // default -> start
  state.mode = 'countdown';
  state.countdown = 3;
}