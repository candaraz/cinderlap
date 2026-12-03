export const HUD_RACE = true;

const W = 1280;
const H = 720;

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 16, 0.78)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

export function drawLapCounter(ctx, lap, totalLaps) {
  panel(ctx, 24, 24, 200, 74);
  ctx.save();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('LAP', 38, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px monospace';
  ctx.fillText(`${Math.min(lap, totalLaps)}/${totalLaps}`, 38, 48);
  ctx.restore();
}

export function drawPositionReadout(ctx, pos, totalCars) {
  panel(ctx, W - 224, 24, 200, 74);
  ctx.save();
  ctx.fillStyle = '#7cffb2';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('POSITION', W - 210, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px monospace';
  ctx.fillText(`POS ${pos}/${totalCars}`, W - 210, 48);
  ctx.restore();
}

export function drawSpeedReadout(ctx, speedKmh, speedMs) {
  panel(ctx, 24, H - 110, 210, 86);
  ctx.save();
  ctx.fillStyle = '#9ef0ff';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('SPEED', 38, H - 104);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px monospace';
  ctx.fillText(`${Math.round(speedKmh)}`, 38, H - 84);
  ctx.fillStyle = '#9ef0ff';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('km/h', 128, H - 70);
  // speed bar
  const bx = 38, by = H - 46, bw = 170, bh = 8;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(bx, by, bw, bh);
  const fill = Math.min(1, speedKmh / 180);
  ctx.fillStyle = '#9ef0ff';
  ctx.fillRect(bx, by, bw * fill, bh);
  ctx.restore();
}

export function drawLapTimeReadout(ctx, currentLapTime, bestLap) {
  panel(ctx, W - 224, H - 110, 210, 86);
  ctx.save();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('LAP TIME', W - 210, H - 104);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`${currentLapTime.toFixed(2)}s`, W - 210, H - 86);
  ctx.fillStyle = '#7cffb2';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('BEST', W - 210, H - 62);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`${bestLap > 0 ? bestLap.toFixed(2) + 's' : '--'}`, W - 150, H - 62);
  ctx.restore();
}

export function drawGapReadout(ctx, gapSeconds) {
  panel(ctx, 24, 108, 200, 46);
  ctx.save();
  ctx.fillStyle = '#ff9a3c';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('GAP', 38, 114);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`+${gapSeconds.toFixed(1)}s`, 38, 132);
  ctx.restore();
}

export function drawMinimap(ctx, circuit, cars) {
  const mx = W - 224, my = H - 238, mw = 200, mh = 120;
  panel(ctx, mx, my, mw, mh);
  ctx.save();
  // bounding box
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const s of circuit.samples) {
    if (s.x < minX) minX = s.x;
    if (s.x > maxX) maxX = s.x;
    if (s.y < minY) minY = s.y;
    if (s.y > maxY) maxY = s.y;
  }
  const pad = 10;
  const scale = Math.min((mw - pad * 2) / (maxX - minX), (mh - pad * 2) / (maxY - minY));
  const offX = mx + pad + (mw - pad * 2 - (maxX - minX) * scale) / 2 - minX * scale;
  const offY = my + pad + (mh - pad * 2 - (maxY - minY) * scale) / 2 - minY * scale;
  ctx.strokeStyle = '#5a6070';
  ctx.lineWidth = 2;
  ctx.beginPath();
  circuit.samples.forEach((s, i) => {
    const x = s.x * scale + offX;
    const y = s.y * scale + offY;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.stroke();
  // dots
  for (const car of cars) {
    const x = car.x * scale + offX;
    const y = car.y * scale + offY;
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.arc(x, y, car.isPlayer ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
    if (car.isPlayer) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawCountdown(ctx, value) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 120px monospace';
  const text = value <= 0 ? 'GO' : String(Math.ceil(value));
  ctx.fillStyle = value <= 0 ? '#7cffb2' : '#ffd166';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 18;
  ctx.fillText(text, W / 2, H / 2 - 40);
  ctx.shadowBlur = 0;
  ctx.restore();
}

export function drawRaceBanners(ctx, state) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (state.finalLapBanner) {
    ctx.fillStyle = 'rgba(255, 80, 40, 0.9)';
    ctx.font = 'bold 40px monospace';
    ctx.fillText('FINAL LAP', W / 2, 100);
  }
  if (state.finishBanner) {
    ctx.fillStyle = 'rgba(255, 210, 80, 0.95)';
    ctx.font = 'bold 48px monospace';
    ctx.fillText('FINISH', W / 2, 140);
  }
  ctx.restore();
}

export function drawResultsStrip(ctx, cars) {
  // bottom edge off road, raised to avoid SPEED panel
  const y = H - 150;
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,16,0.85)';
  ctx.fillRect(40, y - 26, W - 80, 52);
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.strokeRect(40, y - 26, W - 80, 52);
  // sort by totalDistance desc
  const sorted = [...cars].sort((a, b) => b.totalDistance - a.totalDistance);
  const times = [128.4, 130.1, 132.5, 133.9, 135.2, 138.0];
  let x = 60;
  for (let i = 0; i < sorted.length; i++) {
    const car = sorted[i];
    ctx.fillStyle = car.color;
    ctx.fillRect(x, y - 18, 12, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`P${i+1} ${car.name} ${times[i].toFixed(1)}s`, x + 18, y - 12);
    x += 200;
  }
  ctx.restore();
}

export function drawTitleOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 16, 0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 64px monospace';
  ctx.fillText('CINDERLAP', W / 2, H / 2 - 60);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('A volcanic island grand prix', W / 2, H / 2);
  ctx.fillStyle = '#9ef0ff';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('Arrow keys / WASD  •  Space to drift  •  Enter to start', W / 2, H / 2 + 50);
  ctx.restore();
}

export function drawHud(ctx, state) {
  const lap = state.player?.lap ?? 1;
  drawLapCounter(ctx, lap, 3);
  const speedKmh = (state.player?.speed ?? 0) * 0.5;
  drawSpeedReadout(ctx, speedKmh, state.player?.speed ?? 0);
  drawPositionReadout(ctx, state.position ?? 1, 6);
  const elapsed = state.elapsed ?? 0;
  const lapStart = state.lapStartTime ?? 0;
  const currentLapTime = state.mode === 'racing' ? Math.max(0, elapsed - lapStart) : (state.elapsed ?? 0);
  const bestLap = state.bestLap ?? 0;
  drawLapTimeReadout(ctx, currentLapTime, bestLap);
  // gap
  let gapSec = 0;
  if (state.cars && state.player) {
    const sorted = [...state.cars].sort((a, b) => b.totalDistance - a.totalDistance);
    const idx = sorted.indexOf(state.player);
    if (idx > 0) {
      const ahead = sorted[idx - 1];
      const distGap = ahead.totalDistance - state.player.totalDistance;
      gapSec = distGap / Math.max(1, state.player.speed || 1);
    }
  }
  drawGapReadout(ctx, gapSec);
  drawMinimap(ctx, state.circuit, state.cars || []);
}

export function drawDriftPopup(ctx, car) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,210,80,0.95)';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DRIFT +', car.x, car.y - 46);
  ctx.restore();
}
