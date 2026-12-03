/**
 * spawnStartingGrid is what this file is for: it names every car in the field (the player plus five
 * rivals, each a different colour and silhouette with slightly different handling) and places them on
 * the grid behind the chequered line.
 */

import { CIRCUIT_HALF_WIDTH, findStartFinishDistance, pointAtDistance } from './circuit-layout.js';

/** How many cars make up the field. */
export const FIELD_SIZE = 6;
/** How many laps make a grand prix. */
export const TOTAL_LAPS = 3;

/**
 * The six cars: the player first, then five rivals. Each has its own top speed, grip and
 * acceleration so the field has character, plus a silhouette shape drawn by the renderer.
 */
export const CAR_ROSTER = [
  { id: 'player', name: 'PLAYER', color: '#49e6ff', shape: 'coupe', isPlayer: true,  topSpeed: 300, accel: 210, grip: 1.00, brake: 320 },
  { id: 'rival1', name: 'EMBER',  color: '#ff4d4d', shape: 'sedan', isPlayer: false, topSpeed: 285, accel: 195, grip: 0.96, brake: 300 },
  { id: 'rival2', name: 'CINDER', color: '#ff9a3c', shape: 'hatch', isPlayer: false, topSpeed: 315, accel: 180, grip: 0.90, brake: 290 },
  { id: 'rival3', name: 'ASH',     color: '#ffd64d', shape: 'truck', isPlayer: false, topSpeed: 270, accel: 225, grip: 1.06, brake: 330 },
  { id: 'rival4', name: 'MAGMA',   color: '#5cff7a', shape: 'coupe', isPlayer: false, topSpeed: 295, accel: 200, grip: 0.98, brake: 305 },
  { id: 'rival5', name: 'OBSIDIAN',color: '#b36cff', shape: 'sedan', isPlayer: false, topSpeed: 280, accel: 215, grip: 1.02, brake: 315 },
];

/** Build a fresh car state object from a roster entry. */
export function makeCarState(entry, index) {
  return {
    id: entry.id,
    name: entry.name,
    color: entry.color,
    shape: entry.shape,
    isPlayer: entry.isPlayer,
    topSpeed: entry.topSpeed,
    accel: entry.accel,
    grip: entry.grip,
    brake: entry.brake,
    index,
    x: 0,
    y: 0,
    angle: 0,
    speed: 0,
    // lateral velocity carried while drifting
    lateralSpeed: 0,
    totalDistance: 0,
    lapDistance: 0,
    lap: 1,
    lastTrackDistance: 0,
    finished: false,
    finishTime: 0,
    drifting: false,
    smoke: [],
    sparks: [],
    skidMarks: [],
    // controls filled each frame
    controls: { accel: 0, brake: 0, steer: 0, handbrake: false },
  };
}

/**
 * Place all six cars on the grid behind the chequered line, two abreast, ready for the lights.
 */
export function spawnStartingGrid(circuit) {
  const startS = findStartFinishDistance(circuit);
  const cars = CAR_ROSTER.map((entry, index) => makeCarState(entry, index));
  const columns = 2;
  for (let i = 0; i < cars.length; i++) {
    const car = cars[i];
    const row = Math.floor(i / columns);
    const col = i % columns;
    const lateralOffset = (col === 0 ? -1 : 1) * 13;
    const behind = 46 + row * 34;
    const dist = startS - behind;
    const pt = pointAtDistance(circuit, dist);
    car.x = pt.x + pt.nx * lateralOffset;
    car.y = pt.y + pt.ny * lateralOffset;
    car.angle = pt.angle;
    car.totalDistance = -behind;
    car.lastTrackDistance = wrapDistance(circuit, dist);
    car.lap = 1;
  }
  return cars;
}

/** Local helper: wrapped distance (re-exported behaviour). */
function wrapDistance(circuit, distance) {
  // mirror circuit-layout wrapCircuitDistance without importing name clash
  const wrapped = distance % circuit.length;
  return wrapped < 0 ? wrapped + circuit.length : wrapped;
}