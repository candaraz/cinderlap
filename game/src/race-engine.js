// Race engine: state, laps, positions, timing, deterministic simulated feature race.
export const RACE_ENGINE_NAME = 'CINDERLAP race engine';

export function simulateFeatureRace(roster, seed) {
  // deterministic simple race: finishing order by pace desc, times derived
  const order = roster.map((c, i) => ({ i, pace: c.pace, time: 0 }));
  // seeded rng
  let s = seed >>> 0;
  function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 0xffffffff; }
  for (const o of order) {
    o.time = 120 - o.pace * 30 + rnd() * 4;
  }
  order.sort((a, b) => a.time - b.time);
  return order.map((o, idx) => ({ index: o.i, position: idx + 1, time: o.time }));
}

export function createRaceState(cars, totalLaps = 3) {
  return {
    cars: cars.map((c, i) => ({
      index: i,
      car: c,
      x: 0, y: 0, angle: 0, speed: 0,
      lap: 0, progress: 0, finished: false, finishTime: 0,
      state: null,
    })),
    totalLaps,
    started: false,
    finished: false,
    clock: 0,
    countdown: 3,
  };
}

export function updateRacePositions(race) {
  // sort by lap+progress
  const ranked = race.cars.slice().sort((a, b) => (b.lap + b.progress) - (a.lap + a.progress));
  ranked.forEach((c, i) => { c.position = i + 1; });
}

export function carProgressToT(state) {
  return ((state.lap + state.progress) % 1);
}
