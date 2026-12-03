import { CIRCUIT_WIDTH, CIRCUIT_HALF_WIDTH, RUNOFF_WIDTH, BARRIER_DISTANCE, buildCircuitPath, pointAtDistance, findStartFinishDistance, hairpinSample, namedCornerDistances, sectorDistance, wrapCircuitDistance, NAMED_CORNERS } from './track-caldera-hook.js';
import { buildRacingLine } from './racing-line.js';

const W = 1280;
const H = 720;

export function drawTrackScene(ctx, circuit) {
  drawBackground(ctx);
  drawLavaPools(ctx);
  drawLavaCracks(ctx, circuit);
  drawLavaChannel(ctx, circuit);
  drawRunoff(ctx, circuit);
  drawAsphalt(ctx, circuit);
  drawRacingLine(ctx, circuit);
  drawDustOffline(ctx, circuit);
  drawCenterDashes(ctx, circuit);
  drawEdgeLines(ctx, circuit);
  drawBridgeRails(ctx, circuit);
  drawKerbs(ctx, circuit);
  drawAshTrap(ctx, circuit);
  drawTyreWalls(ctx, circuit);
  drawMarkerPosts(ctx, circuit);
  drawBarriers(ctx, circuit);
  drawStartFinish(ctx, circuit);
  drawGantry(ctx, circuit);
  drawBrakeBoards(ctx, circuit);
  drawNamedCornerBoards(ctx, circuit);
  drawSectorBoards(ctx, circuit);
  drawPitLane(ctx, circuit);
}

function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#12090c');
  g.addColorStop(1, '#070406');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // volcanic glow
  const rg = ctx.createRadialGradient(W * 0.78, H * 0.28, 60, W * 0.78, H * 0.28, 420);
  rg.addColorStop(0, 'rgba(255, 80, 30, 0.16)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);
  // vignette
  const v = ctx.createRadialGradient(W/2, H/2, 200, W/2, H/2, 760);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

function drawLavaPools(ctx) {
  const pools = [
    { x: 180, y: 120, rx: 90, ry: 50 },
    { x: 1120, y: 600, rx: 110, ry: 60 },
    { x: 640, y: 80, rx: 70, ry: 35 },
    { x: 260, y: 520, rx: 60, ry: 40 },
  ];
  ctx.save();
  for (const p of pools) {
    const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, Math.max(p.rx, p.ry));
    g.addColorStop(0, 'rgba(255, 120, 40, 0.85)');
    g.addColorStop(0.5, 'rgba(220, 60, 20, 0.55)');
    g.addColorStop(1, 'rgba(80, 20, 10, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // cracks
    ctx.strokeStyle = 'rgba(255, 180, 80, 0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx * 0.7, p.ry * 0.7, 0.3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLavaCracks(ctx, circuit) {
  const cracks = [
    [[120, 80], [260, 140], [300, 260], [220, 360]],
    [[1180, 120], [1040, 180], [1000, 300], [1100, 420]],
    [[200, 620], [360, 560], [420, 470]],
    [[1100, 640], [960, 580], [920, 500]],
    [[640, 60], [640, 120], [700, 150]],
    [[520, 650], [560, 600], [600, 560]],
  ];
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const crack of cracks) {
    ctx.beginPath();
    crack.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.strokeStyle = 'rgba(255, 60, 20, 0.5)';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ff3a10'; ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 170, 80, 0.9)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawLavaChannel(ctx, circuit) {
  const corners = namedCornerDistances(circuit);
  const lb = corners.find(c => c.name === 'LAVA BRIDGE');
  const pt = pointAtDistance(circuit, lb.distance);
  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.rotate(pt.angle);
  const channelLen = 230;
  const deckLen = 74;
  const bankW = 16;
  const coreW = 46;
  // scorched ground around channel
  ctx.fillStyle = 'rgba(40, 20, 10, 0.6)';
  ctx.fillRect(-deckLen / 2 - bankW - 12, -channelLen / 2 - 12, deckLen + bankW * 2 + 24, channelLen + 24);
  // dark scorched banks
  ctx.fillStyle = '#1a0e08';
  ctx.fillRect(-deckLen / 2 - bankW, -channelLen / 2, bankW, channelLen);
  ctx.fillRect(deckLen / 2, -channelLen / 2, bankW, channelLen);
  // bright glowing orange lava core
  const g = ctx.createLinearGradient(-coreW / 2, 0, coreW / 2, 0);
  g.addColorStop(0, 'rgba(255, 90, 20, 0.95)');
  g.addColorStop(0.5, 'rgba(255, 190, 70, 1)');
  g.addColorStop(1, 'rgba(255, 90, 20, 0.95)');
  ctx.fillStyle = g;
  ctx.shadowColor = '#ff5a10';
  ctx.shadowBlur = 18;
  ctx.fillRect(-coreW / 2, -channelLen / 2, coreW, channelLen);
  ctx.shadowBlur = 0;
  // lava highlight streaks
  ctx.strokeStyle = 'rgba(255, 220, 120, 0.7)';
  ctx.lineWidth = 1.2;
  for (let i = -channelLen / 2 + 10; i < channelLen / 2; i += 18) {
    ctx.beginPath();
    ctx.moveTo(-coreW / 2 + 4, i);
    ctx.lineTo(coreW / 2 - 4, i + 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBridgeRails(ctx, circuit) {
  const corners = namedCornerDistances(circuit);
  const lb = corners.find(c => c.name === 'LAVA BRIDGE');
  const pt = pointAtDistance(circuit, lb.distance);
  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.rotate(pt.angle);
  const deckLen = 74;
  const halfRoad = CIRCUIT_HALF_WIDTH;
  ctx.strokeStyle = '#b8c0d0';
  ctx.lineWidth = 2.5;
  for (const side of [-1, 1]) {
    const y = side * (halfRoad + 4);
    ctx.beginPath();
    ctx.moveTo(-deckLen / 2, y);
    ctx.lineTo(deckLen / 2, y);
    ctx.stroke();
    ctx.fillStyle = '#9aa4b8';
    for (let x = -deckLen / 2; x <= deckLen / 2; x += 12) {
      ctx.fillRect(x - 1.5, y - 6, 3, 6);
    }
  }
  ctx.restore();
}

function drawRunoff(ctx, circuit) {
  const samples = circuit.samples;
  ctx.save();
  // outer runoff band (scorched black)
  ctx.beginPath();
  samples.forEach((p, i) => {
    const x = p.x + p.nx * (CIRCUIT_HALF_WIDTH + RUNOFF_WIDTH);
    const y = p.y + p.ny * (CIRCUIT_HALF_WIDTH + RUNOFF_WIDTH);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = '#1a1210';
  ctx.fill();
  // inner grass-ish dust
  ctx.fillStyle = 'rgba(40, 30, 24, 0.5)';
  for (let i = 0; i < samples.length; i += 3) {
    const p = samples[i];
    for (const sign of [1, -1]) {
      const x = p.x + p.nx * sign * (CIRCUIT_HALF_WIDTH + 6);
      const y = p.y + p.ny * sign * (CIRCUIT_HALF_WIDTH + 6);
      ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.restore();
}

function drawAsphalt(ctx, circuit) {
  const samples = circuit.samples;
  ctx.save();
  ctx.beginPath();
  samples.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  ctx.strokeStyle = '#3a3d46';
  ctx.lineWidth = CIRCUIT_WIDTH;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';
  ctx.stroke();
  // dusty offline lighter patches
  ctx.strokeStyle = 'rgba(90, 90, 95, 0.25)';
  ctx.lineWidth = CIRCUIT_WIDTH - 8;
  ctx.stroke();
  ctx.restore();
}

function drawRacingLine(ctx, circuit) {
  const samples = circuit.samples;
  ctx.save();
  ctx.beginPath();
  samples.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  ctx.strokeStyle = '#2a2d34';
  ctx.lineWidth = 10;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawDustOffline(ctx, circuit) {
  // lighter dust on outer edges
  const samples = circuit.samples;
  ctx.save();
  for (const sign of [1, -1]) {
    ctx.beginPath();
    samples.forEach((p, i) => {
      const x = p.x + p.nx * sign * (CIRCUIT_HALF_WIDTH - 4);
      const y = p.y + p.ny * sign * (CIRCUIT_HALF_WIDTH - 4);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(120, 115, 105, 0.18)';
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCenterDashes(ctx, circuit) {
  const samples = circuit.samples;
  ctx.save();
  for (let i = 0; i < samples.length; i += 8) {
    const p = samples[i];
    const q = samples[(i + 3) % samples.length];
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
}

function drawEdgeLines(ctx, circuit) {
  const samples = circuit.samples;
  ctx.save();
  ctx.strokeStyle = '#cfd3e0';
  ctx.lineWidth = 1.8;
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

function drawKerbs(ctx, circuit) {
  const samples = circuit.samples;
  ctx.save();
  for (let i = 0; i < samples.length; i++) {
    const p = samples[i];
    if (Math.abs(p.kappa) < 0.0035) continue;
    const side = p.kappa > 0 ? 1 : -1;
    const kerbW = 8;
    const kerbL = 7;
    const x = p.x + p.nx * side * (CIRCUIT_HALF_WIDTH - 1);
    const y = p.y + p.ny * side * (CIRCUIT_HALF_WIDTH - 1);
    ctx.fillStyle = (Math.floor(i / 2) % 2 === 0) ? '#e53935' : '#f5f5f5';
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.angle);
    ctx.fillRect(-kerbL / 2, -kerbW / 2, kerbL, kerbW);
    ctx.restore();
  }
  ctx.restore();
}

function drawAshTrap(ctx, circuit) {
  // outside hairpin
  const hp = hairpinSample(circuit);
  ctx.save();
  ctx.fillStyle = 'rgba(60, 40, 30, 0.85)';
  ctx.beginPath();
  ctx.ellipse(hp.x + hp.nx * 60, hp.y + hp.ny * 60, 70, 35, hp.angle, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(90, 60, 40, 0.6)';
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.arc(hp.x + hp.nx*60 + (Math.random()-0.5)*120, hp.y + hp.ny*60 + (Math.random()-0.5)*60, 1.5, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTyreWalls(ctx, circuit) {
  // at two fastest corners: caldera sweep and maybe top straight? Use named corners caldera sweep and the ribs
  const corners = namedCornerDistances(circuit);
  const targets = corners.filter(c => c.name === 'CALDERA SWEEP' || c.name === 'THE RIBS');
  ctx.save();
  for (const c of targets) {
    const pt = pointAtDistance(circuit, c.distance);
    for (let i = -3; i <= 3; i++) {
      const x = pt.x + pt.nx * (CIRCUIT_HALF_WIDTH + 10) + pt.tx * i * 9;
      const y = pt.y + pt.ny * (CIRCUIT_HALF_WIDTH + 10) + pt.ty * i * 9;
      ctx.fillStyle = (i % 2 === 0) ? '#e8e0d0' : '#c9c0b0';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a8070';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMarkerPosts(ctx, circuit) {
  const samples = circuit.samples;
  ctx.save();
  ctx.fillStyle = '#9a8a78';
  for (let i = 0; i < samples.length; i += 6) {
    const p = samples[i];
    for (const sign of [1, -1]) {
      const x = p.x + p.nx * sign * BARRIER_DISTANCE;
      const y = p.y + p.ny * sign * BARRIER_DISTANCE;
      ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
    }
  }
  ctx.restore();
}

function drawBarriers(ctx, circuit) {
  const samples = circuit.samples;
  ctx.save();
  ctx.strokeStyle = '#6b5a4a';
  ctx.lineWidth = 4;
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
  // posts denser
  ctx.fillStyle = '#8a7a68';
  for (let i = 0; i < samples.length; i += 4) {
    const p = samples[i];
    for (const sign of [1, -1]) {
      const x = p.x + p.nx * sign * BARRIER_DISTANCE;
      const y = p.y + p.ny * sign * BARRIER_DISTANCE;
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawStartFinish(ctx, circuit) {
  const startS = findStartFinishDistance(circuit);
  const p0 = pointAtDistance(circuit, startS);
  ctx.save();
  ctx.translate(p0.x, p0.y);
  ctx.rotate(p0.angle);
  const squaresX = 12;
  const squaresY = 2;
  const sqW = 6;
  const sqH = 5;
  for (let iy = 0; iy < squaresY; iy++) {
    for (let ix = 0; ix < squaresX; ix++) {
      ctx.fillStyle = (ix + iy) % 2 === 0 ? '#f2f2f2' : '#101014';
      ctx.fillRect(ix * sqW - (squaresX * sqW) / 2, (iy - squaresY / 2) * sqH, sqW, sqH);
    }
  }
  ctx.restore();
}

function drawGantry(ctx, circuit) {
  const startS = findStartFinishDistance(circuit);
  const p0 = pointAtDistance(circuit, startS);
  ctx.save();
  ctx.translate(p0.x, p0.y);
  ctx.rotate(p0.angle);
  ctx.strokeStyle = '#b8c0d0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-50, -CIRCUIT_HALF_WIDTH - 6);
  ctx.lineTo(-50, -CIRCUIT_HALF_WIDTH - 52);
  ctx.moveTo(50, -CIRCUIT_HALF_WIDTH - 6);
  ctx.lineTo(50, -CIRCUIT_HALF_WIDTH - 52);
  ctx.stroke();
  ctx.fillStyle = '#d9e0ee';
  ctx.fillRect(-110, -CIRCUIT_HALF_WIDTH - 58, 220, 30);
  ctx.fillStyle = '#0a0d14';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CINDERLAP GRAND PRIX', 0, -CIRCUIT_HALF_WIDTH - 43);
  ctx.restore();
}

function drawBrakeBoards(ctx, circuit) {
  const corners = namedCornerDistances(circuit);
  const hairpin = corners.find(c => c.name === 'EMBER ELBOW');
  const ribs = corners.find(c => c.name === 'THE RIBS');
  const startS = findStartFinishDistance(circuit);
  const targets = [hairpin, ribs];
  ctx.save();
  for (const tc of targets) {
    for (const offset of [100, 50]) {
      const d = tc.distance - offset;
      const pt = pointAtDistance(circuit, d);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.angle);
      ctx.fillStyle = '#f5d142';
      ctx.beginPath();
      ctx.moveTo(-18, -CIRCUIT_HALF_WIDTH - 34);
      ctx.lineTo(18, -CIRCUIT_HALF_WIDTH - 34);
      ctx.lineTo(28, -CIRCUIT_HALF_WIDTH - 22);
      ctx.lineTo(18, -CIRCUIT_HALF_WIDTH - 10);
      ctx.lineTo(-18, -CIRCUIT_HALF_WIDTH - 10);
      ctx.lineTo(-28, -CIRCUIT_HALF_WIDTH - 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#1a1a1a';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${offset}`, 0, -CIRCUIT_HALF_WIDTH - 22);
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawNamedCornerBoards(ctx, circuit) {
  const corners = namedCornerDistances(circuit);
  ctx.save();
  for (const c of corners) {
    const pt = pointAtDistance(circuit, c.distance);
    ctx.save();
    ctx.translate(pt.x + pt.nx * 0, pt.y + pt.ny * 0);
    // board off track side
    const side = pt.kappa > 0 ? 1 : -1;
    const bx = pt.x + pt.nx * side * (CIRCUIT_HALF_WIDTH + 40);
    const by = pt.y + pt.ny * side * (CIRCUIT_HALF_WIDTH + 40);
    ctx.translate(bx - pt.x, by - pt.y);
    // actually draw at bx,by
    ctx.restore();
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(pt.angle);
    ctx.fillStyle = 'rgba(20, 16, 14, 0.9)';
    ctx.fillRect(-70, -18, 140, 36);
    ctx.strokeStyle = '#d9a066';
    ctx.lineWidth = 2;
    ctx.strokeRect(-70, -18, 140, 36);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(c.name, 0, -4);
    ctx.fillStyle = '#9ef0ff';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText(c.subtitle, 0, 10);
    ctx.restore();
  }
  ctx.restore();
}

function drawSectorBoards(ctx, circuit) {
  ctx.save();
  for (let i = 1; i <= 2; i++) {
    const d = sectorDistance(circuit, i);
    const pt = pointAtDistance(circuit, d);
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);
    const side = 1;
    const bx = 0;
    const by = -CIRCUIT_HALF_WIDTH - 26;
    ctx.fillStyle = '#1a2a3a';
    ctx.fillRect(bx - 22, by - 12, 44, 24);
    ctx.strokeStyle = '#7cffb2';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx - 22, by - 12, 44, 24);
    ctx.fillStyle = '#7cffb2';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`S${i}`, bx, by);
    ctx.restore();
  }
  ctx.restore();
}

function drawPitLane(ctx, circuit) {
  const startS = findStartFinishDistance(circuit);
  // pit straight inside main straight, offset to left side (inside)
  const pitStart = startS - 60;
  ctx.save();
  // pit wall line
  ctx.strokeStyle = '#cfd3e0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let d = pitStart; d < pitStart + 260; d += 4) {
    const pt = pointAtDistance(circuit, d);
    // offset inside track (negative normal? use -nx)
    const x = pt.x - pt.nx * (CIRCUIT_HALF_WIDTH - 8);
    const y = pt.y - pt.ny * (CIRCUIT_HALF_WIDTH - 8);
    if (d === pitStart) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // pit boxes
  const colors = ['#ff4d4d','#ff9a3c','#ffd64d','#5cff7a','#b36cff','#49e6ff'];
  for (let i = 0; i < 6; i++) {
    const d = pitStart + 20 + i * 38;
    const pt = pointAtDistance(circuit, d);
    const x = pt.x - pt.nx * (CIRCUIT_HALF_WIDTH + 6);
    const y = pt.y - pt.ny * (CIRCUIT_HALF_WIDTH + 6);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pt.angle);
    ctx.fillStyle = colors[i];
    ctx.fillRect(-12, -6, 24, 12);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(-12, -6, 24, 12);
    // jack/crew dots
    ctx.fillStyle = '#f0f0f0';
    ctx.beginPath(); ctx.arc(8, -10, 2, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(-8, 10, 2, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }
  // one rival car stopped in its box (box 2)
  const d2 = pitStart + 20 + 1 * 38;
  const pt2 = pointAtDistance(circuit, d2);
  const x2 = pt2.x - pt2.nx * (CIRCUIT_HALF_WIDTH + 6);
  const y2 = pt2.y - pt2.ny * (CIRCUIT_HALF_WIDTH + 6);
  ctx.save();
  ctx.translate(x2, y2);
  ctx.rotate(pt2.angle);
  ctx.fillStyle = '#ff9a3c';
  ctx.fillRect(-13, -7, 26, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(-2, -4, 8, 8);
  ctx.restore();
  // PIT board
  const pitBoardPt = pointAtDistance(circuit, pitStart - 20);
  ctx.save();
  ctx.translate(pitBoardPt.x, pitBoardPt.y);
  ctx.rotate(pitBoardPt.angle);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(-24, -CIRCUIT_HALF_WIDTH - 34, 48, 20);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PIT', 0, -CIRCUIT_HALF_WIDTH - 24);
  ctx.restore();
  ctx.restore();
}

// Car drawing helpers exported
export function drawCar(ctx, car, options = {}) {
  ctx.save();
  if (options.shadow) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(car.x + 6, car.y + 8, 16, 8, car.angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  const w = 28, h = 14;
  // body by shape
  ctx.fillStyle = car.color;
  ctx.strokeStyle = car.isPlayer ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.4)';
  ctx.lineWidth = car.isPlayer ? 1.2 : 1;
  if (car.shape === 'gt') {
    // long nose
    ctx.beginPath();
    ctx.moveTo(-w/2 + 2, -h/2);
    ctx.lineTo(w/2 - 2, -h/2 + 1);
    ctx.lineTo(w/2 + 4, 0);
    ctx.lineTo(w/2 - 2, h/2 - 1);
    ctx.lineTo(-w/2 + 2, h/2);
    ctx.lineTo(-w/2 - 2, 0);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (car.shape === 'hatch') {
    ctx.beginPath();
    ctx.moveTo(-w/2, -h/2);
    ctx.lineTo(w/2 - 6, -h/2);
    ctx.lineTo(w/2 - 2, 0);
    ctx.lineTo(w/2 - 6, h/2);
    ctx.lineTo(-w/2, h/2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (car.shape === 'openwheel') {
    ctx.beginPath();
    ctx.ellipse(0, 0, w/2 + 2, h/2 - 1, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // wheels
    ctx.fillStyle = '#111';
    for (const wy of [-h/2 - 2, h/2 + 2]) {
      ctx.fillRect(-w/2 - 2, wy - 2, 6, 4);
      ctx.fillRect(w/2 - 4, wy - 2, 6, 4);
    }
  } else if (car.shape === 'muscle') {
    ctx.fillRect(-w/2, -h/2 - 1, w, h + 2);
    ctx.strokeRect(-w/2, -h/2 - 1, w, h + 2);
  } else if (car.shape === 'wedge') {
    ctx.beginPath();
    ctx.moveTo(-w/2, -h/2 + 3);
    ctx.lineTo(w/2 + 6, 0);
    ctx.lineTo(-w/2, h/2 - 3);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (car.shape === 'rally') {
    ctx.fillRect(-w/2, -h/2, w, h);
    ctx.strokeRect(-w/2, -h/2, w, h);
    // roof rack
    ctx.fillStyle = '#222';
    ctx.fillRect(-w/4, -h/2 - 3, w/2, 3);
  } else {
    ctx.fillRect(-w/2, -h/2, w, h);
  }
  // roof shape distinct
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  if (car.shape === 'gt') ctx.fillRect(-6, -5, 12, 10);
  else if (car.shape === 'hatch') ctx.fillRect(-8, -4, 10, 8);
  else if (car.shape === 'muscle') ctx.fillRect(-4, -6, 14, 12);
  else if (car.shape === 'wedge') ctx.fillRect(-4, -3, 10, 6);
  else if (car.shape === 'rally') ctx.fillRect(-6, -6, 14, 12);
  else ctx.fillRect(-4, -4, 8, 8);
  // spoiler for gt/wedge
  if (car.shape === 'gt' || car.shape === 'wedge') {
    ctx.fillStyle = car.color;
    ctx.fillRect(-w/2 - 2, -h/2 - 2, 3, h + 4);
  }
  // stripe pattern
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  if (car.shape === 'gt') {
    ctx.beginPath(); ctx.moveTo(-w/2, 0); ctx.lineTo(w/2, 0); ctx.stroke();
  } else if (car.shape === 'muscle') {
    ctx.beginPath(); ctx.moveTo(0, -h/2); ctx.lineTo(0, h/2); ctx.stroke();
  } else if (car.shape === 'rally') {
    ctx.beginPath(); ctx.moveTo(-w/2, -h/4); ctx.lineTo(w/2, -h/4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-w/2, h/4); ctx.lineTo(w/2, h/4); ctx.stroke();
  }
  // roof number
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(car.number || ''), 2, 0);
  // headlights
  ctx.fillStyle = '#fff7c2';
  ctx.fillRect(w/2 - 2, -h/2 + 1, 3, 3);
  ctx.fillRect(w/2 - 2, h/2 - 4, 3, 3);
  // player outline ring
  if (car.isPlayer && options.ring) {
    ctx.restore();
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  if (car.isPlayer && options.tag) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(car.x - 16, car.y - 34, 32, 14);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('YOU', car.x, car.y - 27);
    ctx.restore();
  }
}

export function drawSkidMarks(ctx, cars) {
  ctx.save();
  for (const car of cars) {
    for (const m of car.skidMarks || []) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.angle);
      ctx.fillStyle = `rgba(15,15,20,${0.55 * Math.min(1, m.life / 8)})`;
      ctx.fillRect(-10, -2.5, 20, 5);
      ctx.restore();
    }
  }
  ctx.restore();
}

export function drawSmoke(ctx, car) {
  ctx.save();
  for (const p of car.smoke || []) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = `rgba(50,50,55,${0.6 * alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1.5 - alpha * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of car.sparks || []) {
    const alpha = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = `rgba(255,190,70,${alpha})`;
    ctx.shadowColor = '#ff9a3c';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  for (const e of car.exhaust || []) {
    const alpha = Math.max(0, e.life / e.maxLife);
    ctx.fillStyle = `rgba(180,180,190,${0.5 * alpha})`;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.size * (1.2 - alpha * 0.2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSpeedStreaks(ctx, cars) {
  ctx.save();
  for (const car of cars) {
    if (Math.abs(car.speed) < 100) continue;
    const len = Math.min(40, Math.abs(car.speed) * 0.12);
    for (let i = 0; i < 3; i++) {
      const ox = (Math.random() - 0.5) * 6;
      const oy = (Math.random() - 0.5) * 6;
      ctx.strokeStyle = `rgba(255,255,255,${0.25})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(car.x - Math.cos(car.angle) * 18 + ox, car.y - Math.sin(car.angle) * 18 + oy);
      ctx.lineTo(car.x - Math.cos(car.angle) * (18 + len) + ox, car.y - Math.sin(car.angle) * (18 + len) + oy);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawScrapeStreak(ctx, streak) {
  if (!streak) return;
  ctx.save();
  ctx.translate(streak.x, streak.y);
  ctx.rotate(streak.angle);
  ctx.strokeStyle = 'rgba(255, 120, 40, 0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(streak.len, 8);
  ctx.stroke();
  // dislodged kerb block
  ctx.fillStyle = '#e53935';
  ctx.fillRect(streak.len + 6, 4, 8, 6);
  ctx.restore();
}

export function drawDropShadows(ctx, cars) {
  ctx.save();
  for (const car of cars) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(car.x + 5, car.y + 7, 17, 8, car.angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
