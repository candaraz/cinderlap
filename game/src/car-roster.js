import { findStartFinishDistance, pointAtDistance, wrapCircuitDistance } from './track-caldera-hook.js';

export const CINDERLAP_CAR_NAMES = ['PLAYER', 'EMBER', 'CINDER', 'ASH', 'MAGMA', 'OBSIDIAN'];

export const FIELD_SIZE = 6;
export const TOTAL_LAPS = 3;

export const CAR_ROSTER = [
  { id: 'player', name: 'PLAYER', color: '#49e6ff', shape: 'gt', isPlayer: true,  topSpeed: 300, accel: 210, grip: 1.00, brake: 320, number: 1 },
  { id: 'rival1', name: 'EMBER',  color: '#ff4d4d', shape: 'openwheel', isPlayer: false, topSpeed: 310, accel: 200, grip: 0.95, brake: 300, number: 2 },
  { id: 'rival2', name: 'CINDER', color: '#ff9a3c', shape: 'hatch', isPlayer: false, topSpeed: 285, accel: 190, grip: 0.92, brake: 290, number: 3 },
  { id: 'rival3', name: 'ASH',     color: '#ffd64d', shape: 'muscle', isPlayer: false, topSpeed: 275, accel: 230, grip: 1.05, brake: 330, number: 4 },
  { id: 'rival4', name: 'MAGMA',   color: '#5cff7a', shape: 'wedge', isPlayer: false, topSpeed: 300, accel: 205, grip: 0.99, brake: 310, number: 5 },
  { id: 'rival5', name: 'OBSIDIAN',color: '#b36cff', shape: 'rally', isPlayer: false, topSpeed: 290, accel: 215, grip: 1.01, brake: 315, number: 6 },
];

export function makeCarState(entry, index) {
  return {
    id: entry.id, name: entry.name, color: entry.color, shape: entry.shape, isPlayer: entry.isPlayer,
    topSpeed: entry.topSpeed, accel: entry.accel, grip: entry.grip, brake: entry.brake, number: entry.number,
    index, x: 0, y: 0, angle: 0, speed: 0, lateralSpeed: 0, totalDistance: 0, lapDistance: 0, lap: 1,
    lastTrackDistance: 0, finished: false, finishTime: 0, drifting: false, smoke: [], sparks: [], skidMarks: [],
    controls: { accel: 0, brake: 0, steer: 0, handbrake: false }, exhaust: [], gridSlot: index + 1,
  };
}

export function spawnStartingGrid(circuit) {
  const startS = findStartFinishDistance(circuit);
  const cars = CAR_ROSTER.map((entry, index) => makeCarState(entry, index));
  const columns = 2;
  for (let i = 0; i < cars.length; i++) {
    const car = cars[i];
    const row = Math.floor(i / columns);
    const col = i % columns;
    const lateralOffset = (col === 0 ? -1 : 1) * 13;
    const behind = 52 + row * 36;
    const dist = startS - behind;
    const pt = pointAtDistance(circuit, dist);
    car.x = pt.x + pt.nx * lateralOffset;
    car.y = pt.y + pt.ny * lateralOffset;
    car.angle = pt.angle;
    car.totalDistance = -behind;
    car.lastTrackDistance = wrapCircuitDistance(circuit, dist);
    car.lap = 1;
  }
  return cars;
}

export function paceScore(car) { return car.topSpeed * car.accel * car.grip; }

export function simulateFeatureRace(cars) {
  return [...cars].sort((a, b) => paceScore(b) - paceScore(a)).map((c, i) => ({ position: i + 1, id: c.id, name: c.name, time: (120 + i * 3.2).toFixed(2) }));
}