// Track renderer: circuit, boards, pit lane, dressing.
export const TRACK_RENDERER_NAME = 'CINDERLAP track renderer';

import { CENTERLINE, TRACK_HALF, TRACK_WIDTH, CALDERA_HOOK_CORNERS, SECTORS, pointAtT, nearestOnTrack } from './track-caldera-hook.js';
import { computeRacingLinePoints, racingLineOffset } from './racing-line.js';

export function drawTrack(ctx, opts = {}) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  // infield dark
  ctx.fillStyle = '#1a1410';
  ctx.fillRect(0, 0, W, H);
  // lava pools/cracks
  drawLava(ctx);
  // road
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // single wide tarmac ribbon
  ctx.strokeStyle = '#2a2622';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < CENTERLINE.length; i++) {
    if (i === 0) ctx.moveTo(CENTERLINE[i].x, CENTERLINE[i].y); else ctx.lineTo(CENTERLINE[i].x, CENTERLINE[i].y);
  }
  ctx.closePath();
  ctx.stroke();
  // tarmac fill band
  ctx.strokeStyle = '#4a4640';
  ctx.lineWidth = TRACK_WIDTH;
  ctx.beginPath();
  for (let i = 0; i < CENTERLINE.length; i++) {
    if (i === 0) ctx.moveTo(CENTERLINE[i].x, CENTERLINE[i].y); else ctx.lineTo(CENTERLINE[i].x, CENTERLINE[i].y);
  }
  ctx.closePath();
  ctx.stroke();
  // outer edge highlight
  ctx.strokeStyle = '#6b665f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < CENTERLINE.length; i++) {
    if (i === 0) ctx.moveTo(CENTERLINE[i].x, CENTERLINE[i].y); else ctx.lineTo(CENTERLINE[i].x, CENTERLINE[i].y);
  }
  ctx.closePath();
  ctx.stroke();
  // polished racing line (single, bright)
  ctx.strokeStyle = 'rgba(230,225,215,0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  const rl = computeRacingLinePoints(pointAtT, 140);
  for (let i = 0; i < rl.length; i++) {
    if (i === 0) ctx.moveTo(rl[i].x, rl[i].y); else ctx.lineTo(rl[i].x, rl[i].y);
  }
  ctx.closePath();
  ctx.stroke();
  // center dashes on straights
  drawCenterDashes(ctx);
  // edges
  drawEdges(ctx);
  // kerbs at corners
  drawKerbs(ctx);
  // name boards
  drawNameBoards(ctx);
  // sector boards
  drawSectorBoards(ctx);
  // braking boards
  drawBrakingBoards(ctx);
  // pit lane
  drawPitLane(ctx);
  // ash trap outside hairpin
  drawAshTrap(ctx);
  // tyre walls at fastest corners
  drawTyreWalls(ctx);
  // marker posts and lava cracks along straights
  drawMarkerPosts(ctx);
  // lava bridge deck
  drawLavaBridge(ctx);
  // vignette
  drawVignette(ctx);
  ctx.restore();
}

function drawLava(ctx) {
  // pools
  const pools = [{ x: 600, y: 360, r: 40 }, { x: 720, y: 280, r: 28 }, { x: 500, y: 420, r: 22 }];
  for (const p of pools) {
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r);
    g.addColorStop(0, '#ff6a00');
    g.addColorStop(0.6, '#cc3300');
    g.addColorStop(1, 'rgba(80,20,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // cracks
  ctx.strokeStyle = '#ff4500';
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.7;
  const cracks = [[{x:300,y:300},{x:360,y:320},{x:400,y:350}], [{x:900,y:200},{x:950,y:230}]];
  for (const c of cracks) {
    ctx.beginPath();
    ctx.moveTo(c[0].x, c[0].y);
    for (let i = 1; i < c.length; i++) ctx.lineTo(c[i].x, c[i].y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawCenterDashes(ctx) {
  ctx.strokeStyle = '#d8d2c8';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 14]);
  ctx.beginPath();
  // only along bottom and top straights approx: draw full centerline dashed light
  for (let i = 0; i < CENTERLINE.length; i++) {
    if (i === 0) ctx.moveTo(CENTERLINE[i].x, CENTERLINE[i].y); else ctx.lineTo(CENTERLINE[i].x, CENTERLINE[i].y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawEdges(ctx) {
  // outer dark edge
  ctx.strokeStyle = '#3a3530';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < CENTERLINE.length; i++) {
    if (i === 0) ctx.moveTo(CENTERLINE[i].x, CENTERLINE[i].y); else ctx.lineTo(CENTERLINE[i].x, CENTERLINE[i].y);
  }
  ctx.closePath();
  ctx.stroke();
}

function drawKerbs(ctx) {
  // red/white kerbs at corners: place around named corners
  const corners = [0.38, 0.42, 0.62, 0.82];
  for (const t of corners) {
    const p = pointAtT(t);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.tangent);
    for (let i = -3; i <= 3; i++) {
      ctx.fillStyle = (i % 2 === 0) ? '#d32f2f' : '#fff';
      ctx.fillRect(-6 + i * 4, TRACK_HALF - 6, 4, 12);
    }
    ctx.restore();
  }
}

function drawNameBoards(ctx) {
  const boards = [
    { name: 'EMBER ELBOW', t: 0.38, side: -1 },
    { name: 'LAVA BRIDGE', t: 0.42, side: 1 },
    { name: 'THE RIBS', t: 0.62, side: -1 },
    { name: 'CALDERA SWEEP', t: 0.82, side: 1 },
  ];
  for (const b of boards) {
    const p = pointAtT(b.t);
    const nx = -Math.sin(p.tangent) * b.side, ny = Math.cos(p.tangent) * b.side;
    const bx = p.x + nx * (TRACK_HALF + 40);
    const by = p.y + ny * (TRACK_HALF + 40);
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(bx - 60, by - 12, 120, 24);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(b.name, bx, by + 4);
  }
}

function drawSectorBoards(ctx) {
  for (const s of SECTORS) {
    const p = pointAtT(s.t);
    const bx = p.x, by = p.y - TRACK_HALF - 24;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(bx - 16, by - 10, 32, 20);
    ctx.fillStyle = '#f2c94c';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(s.id, bx, by + 4);
  }
}

function drawBrakingBoards(ctx) {
  // 100 and 50 before hairpin (t~0.14) and chicane (t~0.58)
  for (const t0 of [0.14, 0.58]) {
    for (const d of [100, 50]) {
      const p = pointAtT(t0 - d / 1000);
      const bx = p.x, by = p.y - TRACK_HALF - 20;
      ctx.fillStyle = '#fff';
      ctx.fillRect(bx - 14, by - 10, 28, 20);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(d), bx, by + 4);
    }
  }
}

function drawPitLane(ctx) {
  // parallel inside main straight (bottom)
  ctx.strokeStyle = '#7a746c';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(260, 650);
  ctx.lineTo(980, 650);
  ctx.stroke();
  // pit wall
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(260, 632);
  ctx.lineTo(980, 632);
  ctx.stroke();
  // pit boxes
  const colors = ['#e23b2f', '#3a7bd5', '#f2c94c', '#2fbf71', '#9b59b6', '#e67e22'];
  for (let i = 0; i < 6; i++) {
    const x = 300 + i * 110;
    ctx.fillStyle = colors[i];
    ctx.fillRect(x, 655, 60, 30);
    ctx.strokeStyle = '#222';
    ctx.strokeRect(x, 655, 60, 30);
  }
  // PIT board
  ctx.fillStyle = '#ffeb3b';
  ctx.fillRect(230, 635, 36, 20);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PIT', 248, 650);
  // gantry start/finish on main straight
  ctx.fillStyle = '#222';
  ctx.fillRect(280, 560, 12, 40);
  ctx.fillRect(960, 560, 12, 40);
  ctx.fillStyle = '#444';
  ctx.fillRect(280, 555, 692, 16);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CINDERLAP GRAND PRIX', 626, 568);
  // chequered line
  drawChequeredLine(ctx, 300, 610, 960, 610);
  // starter gantry lights
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(420 + i * 80, 548, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawChequeredLine(ctx, x1, y1, x2, y2) {
  const n = 20;
  const dx = (x2 - x1) / n, dy = (y2 - y1) / n;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = (i % 2 === 0) ? '#fff' : '#000';
    // perpendicular square
    const cx = x1 + dx * i + dx / 2;
    const cy = y1 + dy * i + dy / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.fillRect(-dx / 2, -4, Math.abs(dx), 8);
    ctx.restore();
  }
}

function drawAshTrap(ctx) {
  // outside hairpin (t~0.38) dark patch
  const p = pointAtT(0.38);
  const nx = -Math.sin(p.tangent), ny = Math.cos(p.tangent);
  const x = p.x + nx * (TRACK_HALF + 30);
  const y = p.y + ny * (TRACK_HALF + 30);
  ctx.fillStyle = 'rgba(40,30,25,0.8)';
  ctx.beginPath();
  ctx.ellipse(x, y, 40, 24, p.tangent, 0, Math.PI * 2);
  ctx.fill();
}

function drawTyreWalls(ctx) {
  for (const t of [0.62, 0.82]) {
    const p = pointAtT(t);
    const nx = -Math.sin(p.tangent), ny = Math.cos(p.tangent);
    for (let i = -2; i <= 2; i++) {
      const x = p.x + nx * (TRACK_HALF + 20) + Math.cos(p.tangent) * i * 12;
      const y = p.y + ny * (TRACK_HALF + 20) + Math.sin(p.tangent) * i * 12;
      ctx.fillStyle = '#ddd';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#999';
      ctx.stroke();
    }
  }
}

function drawMarkerPosts(ctx) {
  // along straights
  for (let t = 0; t < 1; t += 0.05) {
    const p = pointAtT(t);
    // only near straights: approximate by checking curvature small
    ctx.fillStyle = '#c0392b';
    const nx = -Math.sin(p.tangent), ny = Math.cos(p.tangent);
    ctx.fillRect(p.x + nx * (TRACK_HALF + 8), p.y + ny * (TRACK_HALF + 8), 2, 8);
  }
}

function drawLavaBridge(ctx) {
  const p = pointAtT(0.42);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.tangent);
  // glowing lava channel crossing under track
  ctx.globalAlpha = 0.85;
  const g = ctx.createLinearGradient(0, -TRACK_HALF - 90, 0, TRACK_HALF + 90);
  g.addColorStop(0, 'rgba(255,106,0,0)');
  g.addColorStop(0.5, '#ff6a00');
  g.addColorStop(1, 'rgba(255,106,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-90, -TRACK_HALF - 90, 180, TRACK_WIDTH + 180);
  // bridge deck over track
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#6e665e';
  ctx.fillRect(-34, -TRACK_HALF - 6, 68, TRACK_WIDTH + 12);
  ctx.strokeStyle = '#b0a898';
  ctx.lineWidth = 2;
  ctx.strokeRect(-34, -TRACK_HALF - 6, 68, TRACK_WIDTH + 12);
  // rail posts
  ctx.fillStyle = '#ccc';
  for (let i = -28; i <= 28; i += 14) {
    ctx.fillRect(i - 1, -TRACK_HALF - 10, 2, 6);
    ctx.fillRect(i - 1, TRACK_HALF + 4, 2, 6);
  }
  ctx.restore();
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 300, 640, 360, 700);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}
