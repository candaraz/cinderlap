/**
 * drawHud is what this file is for: it paints the corner HUD (lap counter, speed, position), the
 * countdown lights, the in-race banners and the final results panel, all off the road.
 */

const W = 1280;
const H = 720;

export function drawSpeedReadout(ctx, speedKmh) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(24, H - 92, 170, 72);
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.strokeRect(24, H - 92, 170, 72);
  ctx.fillStyle = '#9ef0ff';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('SPEED', 36, H - 86);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px monospace';
  ctx.fillText(`${Math.round(speedKmh)}`, 36, H - 66);
  ctx.fillStyle = '#9ef0ff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('km/h', 118, H - 52);
  ctx.restore();
}

export function drawLapCounter(ctx, lap, totalLaps) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(24, 24, 190, 72);
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.strokeRect(24, 24, 190, 72);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('LAP', 36, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px monospace';
  ctx.fillText(`${Math.min(lap, totalLaps)}/${totalLaps}`, 36, 50);
  ctx.restore();
}

export function drawPositionReadout(ctx, pos, totalCars) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(W - 214, 24, 190, 72);
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.strokeRect(W - 214, 24, 190, 72);
  ctx.fillStyle = '#7cffb2';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('POSITION', W - 202, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px monospace';
  ctx.fillText(`POS ${pos}/${totalCars}`, W - 202, 50);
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
    ctx.font = 'bold 46px monospace';
    ctx.fillText('FINAL LAP', W / 2, 110);
  }
  if (state.finishBanner) {
    ctx.fillStyle = 'rgba(255, 210, 80, 0.95)';
    ctx.font = 'bold 52px monospace';
    ctx.fillText('FINISH', W / 2, 150);
  }
  ctx.restore();
}

export function drawResultsPanel(ctx, result) {
  ctx.save();
  const pw = 420, ph = 260;
  const px = (W - pw) / 2, py = (H - ph) / 2;
  ctx.fillStyle = 'rgba(8, 10, 16, 0.88)';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(px, py, pw, ph);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 34px monospace';
  ctx.fillText('RESULTS', W / 2, py + 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(`Position: ${result.position} / ${result.total}`, W / 2, py + 80);
  ctx.fillText(`Total time: ${result.totalTime.toFixed(2)}s`, W / 2, py + 116);
  ctx.fillText(`Best lap: ${result.bestLap.toFixed(2)}s`, W / 2, py + 152);
  ctx.fillStyle = '#9ef0ff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('Press R to restart', W / 2, py + 208);
  ctx.restore();
}

export function drawTitleOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 16, 0.55)';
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
  ctx.fillText('Arrow keys / WASD to drive  \u2022  Space to drift  \u2022  Enter to start', W / 2, H / 2 + 50);
  ctx.restore();
}

export function drawHud(ctx, state) {
  drawLapCounter(ctx, state.lap, 3);
  const speedKmh = (state.player?.speed ?? 0) * 0.5;
  drawSpeedReadout(ctx, speedKmh);
  drawPositionReadout(ctx, state.position ?? 1, 6);
}