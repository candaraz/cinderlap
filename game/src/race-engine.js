/**
 * initCinderlap is what this file is for: it owns the race state machine (title, countdown, racing,
 * finished), counts laps, finishes the race and drives the render loop, including shot staging.
 */

import { buildCircuitPath, findStartFinishDistance, pointAtDistance } from './circuit-layout.js';
import { spawnStartingGrid } from './car-roster.js';
import { updateCarPhysics, SPEED_TO_KMH, updateCarParticles } from './car-physics.js';
import { steerRivalCars } from './rival-ai.js';
import { drawTrackScene, drawCar, drawSmoke, drawSkidMarks } from './track-renderer.js';
import { drawHud, drawCountdown, drawRaceBanners, drawResultsPanel, drawTitleOverlay } from './race-hud.js';
import { createKeyboard } from './keyboard-input.js';
import { stageShot, parseShotQuery } from './shot-staging.js';

const W = 1280;
const H = 720;

export function initCinderlap(canvas) {
  const ctx = canvas.getContext('2d');
  const circuit = buildCircuitPath();
  const keyboard = createKeyboard();
  keyboard.attach();

  const state = {
    mode: 'title',
    circuit,
    cars: [],
    player: null,
    rivals: [],
    elapsed: 0,
    raceStartTime: 0,
    countdown: 0,
    countdownStart: 0,
    position: 1,
    finalLapBanner: false,
    finishBanner: false,
    result: null,
    lastPlayerLap: 1,
    lapStartTime: 0,
    lapTimes: [],
    bestLap: 0,
    frozen: false,
  };

  function resetRace() {
    state.cars = spawnStartingGrid(circuit);
    state.player = state.cars[0];
    state.rivals = state.cars.slice(1);
    state.elapsed = 0;
    state.position = 1;
    state.finalLapBanner = false;
    state.finishBanner = false;
    state.result = null;
    state.lastPlayerLap = 1;
    state.lapStartTime = 0;
    state.lapTimes = [];
    state.bestLap = 0;
    state.mode = 'title';
  }

  function startCountdown() {
    state.mode = 'countdown';
    state.countdown = 3;
    state.countdownStart = performance.now();
    for (const car of state.cars) {
      car.speed = 0;
      car.controls = { accel: 0, brake: 0, steer: 0, handbrake: false };
    }
  }

  function finishRace() {
    state.mode = 'finished';
    state.finishBanner = true;
    const sorted = [...state.cars].sort((a, b) => b.totalDistance - a.totalDistance);
    const pos = sorted.indexOf(state.player) + 1;
    const bestLap = state.lapTimes.length ? Math.min(...state.lapTimes) : state.elapsed / 3;
    state.result = {
      position: pos,
      total: state.cars.length,
      totalTime: state.elapsed,
      bestLap,
    };
    state.position = pos;
  }

  resetRace();

  // shot staging
  const { shot, seed } = parseShotQuery();
  if (shot) {
    stageShot(shot, seed, state, circuit);
    state.frozen = true;
  } else {
    state.frozen = false;
  }

  let lastTime = performance.now();

  function update() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (state.frozen) {
      render();
      requestAnimationFrame(update);
      return;
    }

    if (state.mode === 'countdown') {
      state.countdown = 3 - (now - state.countdownStart) / 1000;
      if (state.countdown <= 0) {
        state.mode = 'racing';
        state.raceStartTime = now;
        state.lapStartTime = 0;
      }
      render();
      requestAnimationFrame(update);
      return;
    }

    if (state.mode === 'racing') {
      if (state.lapStartTime === 0) state.lapStartTime = now;
      state.elapsed = (now - state.raceStartTime) / 1000;

      const k = keyboard.keys;
      state.player.controls = {
        accel: k.up ? 1 : 0,
        brake: k.down ? 1 : 0,
        steer: (k.right ? 1 : 0) - (k.left ? 1 : 0),
        handbrake: k.space,
      };
      steerRivalCars(state.rivals, circuit, state.player, dt);
      for (const car of state.cars) {
        updateCarPhysics(car, circuit, dt, car.isPlayer);
        updateCarParticles(car, dt);
      }

      // position
      const sorted = [...state.cars].sort((a, b) => b.totalDistance - a.totalDistance);
      state.position = sorted.indexOf(state.player) + 1;

      // lap timing
      if (state.player.lap > state.lastPlayerLap) {
        const lapTime = state.elapsed - state.lapStartTime;
        state.lapTimes.push(lapTime);
        state.lapStartTime = state.elapsed;
        state.lastPlayerLap = state.player.lap;
      }
      if (state.player.lap >= 3) state.finalLapBanner = true;

      if (state.player.finished) finishRace();

      // input transitions
      if (keyboard.consumePressed('r')) {
        resetRace();
        startCountdown();
      }
      if (keyboard.consumePressed('enter')) {
        // ignore during race
      }
    }

    if (state.mode === 'finished') {
      if (keyboard.consumePressed('r')) {
        resetRace();
        startCountdown();
      }
    }

    if (state.mode === 'title') {
      if (keyboard.consumePressed('enter')) {
        startCountdown();
      }
      if (keyboard.consumePressed('r')) {
        // no-op
      }
    }

    render();
    requestAnimationFrame(update);
  }

  function render() {
    drawTrackScene(ctx, circuit);
    drawSkidMarks(ctx, state.cars);
    for (const car of state.cars) drawSmoke(ctx, car);
    for (const car of state.cars) drawCar(ctx, car);
    if (state.mode === 'title') {
      drawTitleOverlay(ctx);
    } else if (state.mode === 'countdown') {
      drawCountdown(ctx, state.countdown);
    } else {
      state.lap = state.player.lap;
      drawHud(ctx, state);
      drawRaceBanners(ctx, state);
      if (state.mode === 'finished' && state.result) {
        drawResultsPanel(ctx, state.result);
      }
    }
  }

  // initial render
  render();
  requestAnimationFrame(update);

  return state;
}