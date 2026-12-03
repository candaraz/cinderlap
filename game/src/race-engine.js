export const RACE_ENGINE = true;

import { buildCircuitPath, findStartFinishDistance, pointAtDistance } from './track-caldera-hook.js';
import { spawnStartingGrid } from './car-roster.js';
import { updateCarPhysics, SPEED_TO_KMH, updateCarParticles } from './drift-physics.js';
import { steerRivalCars } from './ai-rubber-band.js';
import { drawTrackScene, drawCar, drawSmoke, drawSkidMarks, drawSpeedStreaks, drawDropShadows, drawScrapeStreak } from './track-renderer.js';
import { drawHud, drawCountdown, drawRaceBanners, drawResultsStrip, drawTitleOverlay, drawDriftPopup } from './hud-race.js';
import { createKeyboard } from './keyboard-input.js';
import { stageShot, parseShotQuery } from './shot-staging.js';
import { updateEmbers, drawEmbers } from './particles-embers-sparks.js';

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
    embers: [],
    scrapeStreak: null,
    driftPopup: false,
    wavingFlag: false,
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
    state.embers = [];
    state.scrapeStreak = null;
    state.driftPopup = false;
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
    state.result = { position: pos, total: state.cars.length, totalTime: state.elapsed, bestLap };
    state.position = pos;
    state.bestLap = bestLap;
  }

  resetRace();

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
      state.embers = updateEmbers(state.embers, dt);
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
      state.embers = updateEmbers(state.embers, dt);

      const sorted = [...state.cars].sort((a, b) => b.totalDistance - a.totalDistance);
      state.position = sorted.indexOf(state.player) + 1;

      if (state.player.lap > state.lastPlayerLap) {
        const lapTime = state.elapsed - state.lapStartTime;
        state.lapTimes.push(lapTime);
        state.lapStartTime = state.elapsed;
        state.lastPlayerLap = state.player.lap;
        if (state.lapTimes.length) state.bestLap = Math.min(...state.lapTimes);
      }
      if (state.player.lap >= 3) state.finalLapBanner = true;

      if (state.player.finished) finishRace();

      if (keyboard.consumePressed('r')) { resetRace(); startCountdown(); }
    }

    if (state.mode === 'finished') {
      if (keyboard.consumePressed('r')) { resetRace(); startCountdown(); }
    }

    if (state.mode === 'title') {
      if (keyboard.consumePressed('enter')) startCountdown();
    }

    render();
    requestAnimationFrame(update);
  }

  function render() {
    drawTrackScene(ctx, circuit);
    drawDropShadows(ctx, state.cars);
    drawSkidMarks(ctx, state.cars);
    for (const car of state.cars) drawSmoke(ctx, car);
    // speed streaks behind fastest cars (never over cars): draw before cars? streaks behind, okay before cars
    if (state.mode === 'racing') drawSpeedStreaks(ctx, state.cars.filter(c => Math.abs(c.speed) > 250).slice(0, 2));
    for (const car of state.cars) {
      const showTag = (state.mode === 'racing') && car.isPlayer;
      drawCar(ctx, car, { shadow: false, ring: showTag, tag: showTag });
    }
    if (state.scrapeStreak) drawScrapeStreak(ctx, state.scrapeStreak);
    drawEmbers(ctx, state.embers);
    if (state.mode === 'title') {
      drawTitleOverlay(ctx);
    } else if (state.mode === 'countdown') {
      state.lap = state.player.lap;
      drawHud(ctx, state);
      drawCountdown(ctx, state.countdown);
    } else {
      state.lap = state.player.lap;
      drawHud(ctx, state);
      drawRaceBanners(ctx, state);
      if (state.driftPopup) drawDriftPopup(ctx, state.player);
      if (state.mode === 'finished') {
        drawResultsStrip(ctx, state.cars);
      }
    }
  }

  render();
  requestAnimationFrame(update);

  return state;
}
