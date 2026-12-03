// Staged screenshot scenes: start, race, drift, finish.
export const SHOT_STAGING_NAME = 'CINDERLAP shot staging';

import { pointAtT } from './track-caldera-hook.js';
import { CAR_ROSTER, PLAYER_INDEX } from './car-roster.js';
import { createCarState } from './drift-physics.js';
import { createParticleSystem, spawnParticles, spawnSpeedStreaks } from './particles-embers-sparks.js';
import { simulateFeatureRace } from './race-engine.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function stageShot(name, seed, S) {
  S.shot = name;
  S.seed = seed;
  S.rng = mulberry32(seed);
  S.time = 0;
  S.particles = createParticleSystem();
  const track = S.track;

  if (name === 'start') {
    // grid staggered two columns
    S.cars = [];
    const gridT = 0.10; // main straight beside gantry
    for (let i = 0; i < 6; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const p = pointAtT(gridT + row * 0.004);
      const nx = -Math.sin(p.tangent), ny = Math.cos(p.tangent);
      const lat = (col === 0 ? -1 : 1) * 18;
      const x = p.x + nx * lat - Math.cos(p.tangent) * row * 28;
      const y = p.y + ny * lat - Math.sin(p.tangent) * row * 28;
      const st = createCarState(CAR_ROSTER[i], x, y, p.tangent);
      st.speed = 0;
      S.cars.push(st);
    }
    S.race = { lap: 1, totalLaps: 3, pos: 6, totalCars: 6, speedKmh: 0, lapTime: 0, bestLap: 0, gap: 0, dots: S.cars.map((c, i) => ({ x: c.x, y: c.y, color: CAR_ROSTER[i].color })) };
    // exhaust puffs
    for (const c of S.cars) spawnParticles(S.particles, 'smoke', c.x - Math.cos(c.angle) * 20, c.y - Math.sin(c.angle) * 20, 3, { speed: 20, life: 1.2, size: 5, color: 'rgba(200,200,200,0.6)' });
  } else if (name === 'race') {
    S.cars = [];
    // bunch field at hairpin: player mid-drift at apex
    const hp = pointAtT(0.38);
    const player = createCarState(CAR_ROSTER[PLAYER_INDEX], hp.x + 10, hp.y + 5, hp.tangent + 0.55);
    player.speed = 260; player.slip = 0.6; player.smoke = 1;
    // slide marks arc
    for (let i = 0; i < 12; i++) {
      const t = 0.34 + i * 0.003;
      const pp = pointAtT(t);
      player.slideMarks.push({ x: pp.x - 10, y: pp.y + 5, w: 8 });
    }
    S.cars.push(player);
    // two rivals side by side immediately behind
    for (let i = 1; i <= 2; i++) {
      const pp = pointAtT(0.34);
      const nx = -Math.sin(pp.tangent), ny = Math.cos(pp.tangent);
      const st = createCarState(CAR_ROSTER[i], pp.x + nx * (i === 1 ? -16 : 16), pp.y + ny * (i === 1 ? -16 : 16), pp.tangent);
      st.speed = 250;
      S.cars.push(st);
    }
    // one car ahead exiting
    const ap = pointAtT(0.44);
    const ahead = createCarState(CAR_ROSTER[3], ap.x, ap.y, ap.tangent);
    ahead.speed = 270;
    S.cars.push(ahead);
    // remaining cars close behind
    const p4 = pointAtT(0.30);
    S.cars.push(createCarState(CAR_ROSTER[4], p4.x, p4.y, p4.tangent));
    const p5 = pointAtT(0.32);
    S.cars.push(createCarState(CAR_ROSTER[5], p5.x, p5.y, p5.tangent));
    // scrape dressing at sweeper (no car moved away from hairpin field)
    const sw = pointAtT(0.82);
    spawnParticles(S.particles, 'spark', sw.x + 60, sw.y - 40, 20, { speed: 80, life: 0.6, size: 2, color: '#ffcc00' });
    S.scrapeStreak = { x: sw.x + 60, y: sw.y - 40, angle: sw.tangent };
    S.kerbBlock = { x: sw.x + 90, y: sw.y - 20 };
    // scrape streak along barrier approximated by slideMarks on car? store on S
    // (scrape streak set above)
    // speed streaks behind two fastest
    spawnSpeedStreaks(S.particles, S.cars[3], 8);
    spawnSpeedStreaks(S.particles, S.cars[0], 6);
    // dust at rear wheels
    for (const c of S.cars.slice(0, 4)) spawnParticles(S.particles, 'dust', c.x - Math.cos(c.angle) * 18, c.y - Math.sin(c.angle) * 18, 4, { speed: 30, life: 0.8, size: 3, color: 'rgba(180,170,150,0.5)' });
    // embers
    for (let i = 0; i < 12; i++) spawnParticles(S.particles, 'ember', Math.random() * 1280, Math.random() * 720, 1, { speed: 10, life: 2, size: 1.5, color: '#ff6a00' });
    S.race = { lap: 2, totalLaps: 3, pos: 3, totalCars: 6, speedKmh: 272, lapTime: 45.2, bestLap: 44.8, gap: 1.2, dots: S.cars.map((c, i) => ({ x: c.x, y: c.y, color: CAR_ROSTER[i % 6].color })) };
  } else if (name === 'drift') {
    S.cars = [];
    const hp = pointAtT(0.38);
    const player = createCarState(CAR_ROSTER[PLAYER_INDEX], hp.x, hp.y, hp.tangent + 0.62);
    player.speed = 200; player.slip = 0.65; player.smoke = 1;
    for (let i = 0; i < 28; i++) {
      const t = 0.32 + i * 0.002;
      const pp = pointAtT(t);
      player.slideMarks.push({ x: pp.x - 8, y: pp.y + 6, w: 9 });
    }
    S.cars.push(player);
    // at least two rival cars visible
    const rp1 = pointAtT(0.30);
    S.cars.push(createCarState(CAR_ROSTER[1], rp1.x - 30, rp1.y + 20, rp1.tangent));
    const rp2 = pointAtT(0.42);
    S.cars.push(createCarState(CAR_ROSTER[2], rp2.x + 20, rp2.y - 10, rp2.tangent));
    // smoke puffs at rear tyres
    const rx = player.x - Math.cos(player.angle) * 16;
    const ry = player.y - Math.sin(player.angle) * 16;
    spawnParticles(S.particles, 'smoke', rx, ry, 16, { speed: 50, life: 1.0, size: 9, color: 'rgba(200,200,200,0.8)' });
    S.driftScore = '+1250';
    S.race = { lap: 1, totalLaps: 3, pos: 2, totalCars: 6, speedKmh: 180, lapTime: 22.4, bestLap: 0, gap: 0.6, dots: S.cars.map((c, i) => ({ x: c.x, y: c.y, color: CAR_ROSTER[i % 6].color })) };
  } else if (name === 'finish') {
    // simulated feature race
    const res = simulateFeatureRace(CAR_ROSTER, seed);
    S.featureResults = res;
    S.cars = [];
    const p = pointAtT(0.14);
    // leader crossing line
    const leaderIdx = res[0].index;
    const leader = createCarState(CAR_ROSTER[leaderIdx], p.x, p.y, p.tangent);
    leader.speed = 280;
    S.cars.push(leader);
    // others behind
    for (let i = 1; i < 6; i++) {
      const rr = res[i];
      const pp = pointAtT(0.98 - i * 0.01);
      S.cars.push(createCarState(CAR_ROSTER[rr.index], pp.x, pp.y, pp.tangent));
    }
    // ember burst at line
    spawnParticles(S.particles, 'ember', p.x + 40, p.y, 30, { speed: 120, life: 1.0, size: 3, color: '#ff6a00' });
    // chequered flag wave handled in renderer via S.finishFlag
    S.finishFlag = { x: p.x + 60, y: p.y - 60, wave: 0 };
    S.finishBanner = true;
    S.race = { lap: 3, totalLaps: 3, pos: 1, totalCars: 6, speedKmh: 270, lapTime: 42.1, bestLap: 41.9, gap: 0, dots: S.cars.map((c, i) => ({ x: c.x, y: c.y, color: CAR_ROSTER[i].color })) };
  }
  // minimap points
  S.minimapPoints = []; 
  // build from track centerline
  // (filled by main)
}
