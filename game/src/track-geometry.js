/**
 * nearestCircuitSample answers every "where is this car on the circuit?" question the race asks: the
 * closest racing-line sample, how far the car sits from it and on which side, whether that is still
 * asphalt, and when the car has wrapped past a checkpoint or the chequered line.
 */

import { CIRCUIT_HALF_WIDTH, pointAtDistance, wrapCircuitDistance } from './circuit-layout.js';

/**
 * The circuit sample closest to a world point, with the car's lateral offset: positive is to the
 * right of the direction of travel, negative to the left.
 */
export function nearestCircuitSample(circuit, x, y) {
  const samples = circuit.samples;
  let bestIndex = 0;
  let bestSquared = Infinity;
  for (let i = 0; i < samples.length; i++) {
    const dx = x - samples[i].x;
    const dy = y - samples[i].y;
    const squared = dx * dx + dy * dy;
    if (squared < bestSquared) {
      bestSquared = squared;
      bestIndex = i;
    }
  }
  const sample = samples[bestIndex];
  const lateral = (x - sample.x) * sample.nx + (y - sample.y) * sample.ny;
  return {
    index: bestIndex,
    sample,
    distance: Math.sqrt(bestSquared),
    lateral,
    s: sample.s,
  };
}

/** Whether a car at a world point still has all four wheels on the asphalt. */
export function isOnAsphalt(circuit, x, y) {
  return nearestCircuitSample(circuit, x, y).distance <= CIRCUIT_HALF_WIDTH;
}

/** How far outside the asphalt a car is, in pixels; zero while it is still on the road. */
export function runoffDepth(circuit, x, y) {
  return Math.max(0, nearestCircuitSample(circuit, x, y).distance - CIRCUIT_HALF_WIDTH);
}

/**
 * A car's progress from one frame's racing-line position to the next, taken the short way round so
 * the main straight's wrap counts as a small forward step rather than a whole lap backwards.
 */
export function travelDelta(circuit, fromDistance, toDistance) {
  const half = circuit.length / 2;
  let delta = wrapCircuitDistance(circuit, toDistance - fromDistance);
  if (delta > half) delta -= circuit.length;
  return delta;
}

/** The corner-radius speed a car can carry through the tightest curvature in the next stretch. */
export function cornerSpeedLimit(circuit, fromDistance, lookahead, gripAcceleration) {
  let tightest = 0;
  const step = 12;
  for (let travelled = 0; travelled <= lookahead; travelled += step) {
    const sample = pointAtDistance(circuit, fromDistance + travelled);
    tightest = Math.max(tightest, Math.abs(sample.kappa));
  }
  if (tightest < 1e-4) return Infinity;
  return Math.sqrt(gripAcceleration / tightest);
}
