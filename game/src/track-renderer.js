/**
 * drawTrackScene is what this file is for: it paints the whole volcanic island circuit and everything
 * fixed to it (kerbs, barriers, finish line, gantry, brake boards) plus the cars and their smoke.
 */

import { CIRCUIT_WIDTH, CIRCUIT_HALF_WIDTH, RUNOFF_WIDTH, BARRIER_DISTANCE, START_FINISH_ANCHOR, buildCircuitPath, pointAtDistance, findStartFinishDistance, hairpinSample } from './circuit-layout.js';
import { isOnAsphalt } from './track-geometry.js';

const W = 1280;
const H = 720;

export function drawBackground(ctx) {
  // dark volcanic ground
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1a0f12');
  g.addColorStop(1, '#0d0809');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // distant glow
  const rg = ctx.createRadialGradient(W * 0.7, H * 0.35, 40, W * 0.7, H * 0.35, 320);
  rg.addColorStop(0, 'rgba(255, 90, 30, 0.12)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);
}

export function drawLavaCracks(ctx, circuit) {
  // glowing cracks in the dark ground outside the track
  const cracks = [
    [[120, 80], [260, 140], [300, 260], [220, 360]],
    [[1180, 120], [1040, 180], [1000, 300], [1100, 420]],
    [[200, 620], [360, 560], [420, 470]],
    [[1100, 640], [960, 580], [920, 500]],
    [[640, 60], [640, 120], [700, 150]],
  ];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const crack of cracks) {
    ctx.beginPath();
    crack.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.strokeStyle = 'rgba(255, 60, 20, 0.55)';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ff3a10';
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 170, 80, 0.9)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTrack(ctx, circuit) {
  const samples = circuit.samples;
  // runoff (grass/gravel) band
  ctx.save();
  ctx.beginPath();
  samples.forEach((p, i) => {
    const x = p.x + p.nx * (CIRCUIT_HALF_WIDTH + RUNOFF_WIDTH);
    const y = p.y + p.ny * (CIRCUIT_HALF_WIDTH + RUNOFF_WIDTH);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = '#2a3322';
  ctx.fill();
  // inner runoff hole? draw outer then inner asphalt; simpler: draw asphalt on top
  // asphalt
  ctx.beginPath();
  samples.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  ctx.strokeStyle = '#262832';
  ctx.lineWidth = CIRCUIT_WIDTH;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';
  ctx.stroke();
  // center dashed line
  ctx.beginPath();
  for (let i = 0; i < samples.length; i += 6) {
    const p = samples[i];
    const q = samples[(i + 3) % samples.length];
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

export function drawKerbs(ctx, circuit) {
  const samples = circuit.samples;
  ctx.save();
  for (let i = 0; i < samples.length; i++) {
    const p = samples[i];
    if (Math.abs(p.kappa) < 0.004) continue;
    const side = p.kappa > 0 ? 1 : -1;
    const kerbW = 7;
    const kerbL = 6;
    const x = p.x + p.nx * side * (CIRCUIT_HALF_WIDTH - 2);
    const y = p.y + p.ny * side * (CIRCUIT_HALF_WIDTH - 2);
    ctx.fillStyle = (Math.floor(i / 3) % 2 === 0) ? '#e53935' : '#f5f5f5';
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.angle);
    ctx.fillRect(-kerbL / 2, -kerbW / 2, kerbL, kerbW);
    ctx.restore();
  }
  ctx.restore();
}

export function drawEdgeLines(ctx, circuit) {
  const samples = circuit.samples;
  ctx.save();
  ctx.strokeStyle = '#cfd3e0';
  ctx.lineWidth = 1.6;
  for (const sign of [1, -1]) {
    ctx.beginPath();
    samples.forEach((p, i) => {
      const x = p.x + p.nx * sign * CIRCUIT_HALF_WIDTH;
      const y = p.y + p.ny * sign * CIRCUIT_HALF_WIDTH;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBarriers(ctx, circuit) {
  const samples = circuit.samples;
  ctx.save();
  ctx.strokeStyle = '#6b5a4a';
  ctx.lineWidth = 3;
  for (const sign of [1, -1]) {
    ctx.beginPath();
    samples.forEach((p, i) => {
      const x = p.x + p.nx * sign * BARRIER_DISTANCE;
      const y = p.y + p.ny * sign * BARRIER_DISTANCE;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.stroke();
  }
  // posts
  ctx.fillStyle = '#8a7a68';
  for (let i = 0; i < samples.length; i += 8) {
    const p = samples[i];
    for (const sign of [1, -1]) {
      const x = p.x + p.nx * sign * BARRIER_DISTANCE;
      const y = p.y + p.ny * sign * BARRIER_DISTANCE;
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawStartFinish(ctx, circuit) {
  const startS = findStartFinishDistance(circuit);
  const p0 = pointAtDistance(circuit, startS);
  ctx.save();
  ctx.translate(p0.x, p0.y);
  ctx.rotate(p0.angle);
  const squaresX = 10;
  const squaresY = 2;
  const sqW = 7;
  const sqH = 5.6;
  for (let iy = 0; iy < squaresY; iy++) {
    for (let ix = 0; ix < squaresX; ix++) {
      ctx.fillStyle = (ix + iy) % 2 === 0 ? '#f2f2f2' : '#101014';
      ctx.fillRect(ix * sqW - (squaresX * sqW) / 2, (iy - squaresY / 2) * sqH, sqW, sqH);
    }
  }
  ctx.restore();
}

export function drawGantry(ctx, circuit) {
  const startS = findStartFinishDistance(circuit);
  const p0 = pointAtDistance(circuit, startS);
  ctx.save();
  ctx.translate(p0.x, p0.y);
  ctx.rotate(p0.angle);
  // gantry arms
  ctx.strokeStyle = '#b8c0d0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-40, -CIRCUIT_HALF_WIDTH - 6);
  ctx.lineTo(-40, -CIRCUIT_HALF_WIDTH - 46);
  ctx.moveTo(40, -CIRCUIT_HALF_WIDTH - 6);
  ctx.lineTo(40, -CIRCUIT_HALF_WIDTH - 46);
  ctx.stroke();
  ctx.fillStyle = '#d9e0ee';
  ctx.fillRect(-90, -CIRCUIT_HALF_WIDTH - 52, 180, 26);
  ctx.fillStyle = '#0a0d14';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CINDERLAP GRAND PRIX', 0, -CIRCUIT_HALF_WIDTH - 39);
  ctx.restore();
}

export function drawBrakeBoards(ctx, circuit) {
  const hp = hairpinSample(circuit);
  // find nearest sample index to hairpin
  let hpIndex = 0;
  for (let i = 0; i < circuit.samples.length; i++) {
    if (circuit.samples[i] === hp) { hpIndex = i; break; }
  }
  // place boards at distances before hairpin
  const startS = findStartFinishDistance(circuit);
  const hpDistWrapped = hp.s;
  // approximate distance from start to hairpin forward
  let distToHp = (hpDistWrapped - startS + circuit.length) % circuit.length;
  const boardDistances = [distToHp - 220, distToHp - 140, distToHp - 70];
  ctx.save();
  for (const bd of boardDistances) {
    const d = startS + bd;
    const pt = pointAtDistance(circuit, d);
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);
    // chevron board
    ctx.fillStyle = '#f5d142';
    ctx.beginPath();
    ctx.moveTo(-18, -CIRCUIT_HALF_WIDTH - 30);
    ctx.lineTo(18, -CIRCUIT_HALF_WIDTH - 30);
    ctx.lineTo(28, -CIRCUIT_HALF_WIDTH - 18);
    ctx.lineTo(18, -CIRCUIT_HALF_WIDTH - 6);
    ctx.lineTo(-18, -CIRCUIT_HALF_WIDTH - 6);
    ctx.lineTo(-28, -CIRCUIT_HALF_WIDTH - 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BRAKE', 0, -CIRCUIT_HALF_WIDTH - 18);
    ctx.restore();
  }
  ctx.restore();
}

export function drawCar(ctx, car) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  const w = 26;
  const h = 14;
  // body
  ctx.fillStyle = car.color;
  ctx.beginPath();
  if (car.shape === 'truck') {
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(w / 2 - 6, -h / 2, 6, h);
  } else if (car.shape === 'hatch') {
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(w / 2 - 4, -h / 2);
    ctx.lineTo(w / 2, 0);
    ctx.lineTo(w / 2 - 4, h / 2);
    ctx.lineTo(-w / 2, h / 2);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.moveTo(-w / 2, -h / 2 + 2);
    ctx.lineTo(w / 2 - 5, -h / 2);
    ctx.lineTo(w / 2, 0);
    ctx.lineTo(w / 2 - 5, h / 2);
    ctx.lineTo(-w / 2, h / 2 - 2);
    ctx.closePath();
    ctx.fill();
  }
  // cockpit
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(-4, -4, 9, 8);
  // headlights
  ctx.fillStyle = '#fff7c2';
  ctx.fillRect(w / 2 - 3, -h / 2 + 1, 3, 3);
  ctx.fillRect(w / 2 - 3, h / 2 - 4, 3, 3);
  ctx.restore();
}

export function drawSkidMarks(ctx, cars) {
  ctx.save();
  for (const car of cars) {
    for (const m of car.skidMarks || []) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.angle);
      ctx.fillStyle = `rgba(20,20,24,${0.35 * Math.min(1, m.life)})`;
      ctx.fillRect(-8, -2, 16, 4);
      ctx.restore();
    }
  }
  ctx.restore();
}

export function drawSmoke(ctx, car) {
  ctx.save();
  for (const p of car.smoke) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = `rgba(40,40,45,${0.55 * alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1.4 - alpha * 0.4), 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of car.sparks) {
    const alpha = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = `rgba(255,180,60,${alpha})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawTrackScene(ctx, circuit) {
  drawBackground(ctx);
  drawLavaCracks(ctx, circuit);
  drawTrack(ctx, circuit);
  drawRunoffShade(ctx, circuit);
  drawKerbs(ctx, circuit);
  drawEdgeLines(ctx, circuit);
  drawBarriers(ctx, circuit);
  drawStartFinish(ctx, circuit);
  drawGantry(ctx, circuit);
  drawBrakeBoards(ctx, circuit);
}

function drawRunoffShade(ctx, circuit) {
  // subtle grass tufts outside asphalt, inside runoff band
  ctx.save();
  ctx.fillStyle = 'rgba(60, 90, 40, 0.35)';
  for (let i = 0; i < circuit.samples.length; i += 5) {
    const p = circuit.samples[i];
    for (const sign of [1, -1]) {
      const x = p.x + p.nx * sign * (CIRCUIT_HALF_WIDTH + 4);
      const y = p.y + p.ny * sign * (CIRCUIT_HALF_WIDTH + 4);
      ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.restore();
}