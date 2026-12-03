// HUD: corner panels, lap/pos/speed, minimap.
export const HUD_NAME = 'CINDERLAP race HUD';

export function drawHUD(ctx, race, minimapPoints) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.save();
  // panels
  const panel = (x, y, w, h) => {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.strokeRect(x, y, w, h);
  };
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  // top-left: lap/pos
  panel(12, 12, 170, 70);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`LAP ${race.lap}/${race.totalLaps}`, 24, 32);
  ctx.fillText(`POS ${race.pos}/${race.totalCars}`, 24, 52);
  ctx.fillText(`TIME ${race.lapTime.toFixed(2)}`, 24, 72);
  // top-right: speed
  panel(W - 200, 12, 188, 70);
  ctx.fillStyle = '#ffffff';
  const speed = Math.round(race.speedKmh);
  ctx.fillText(`SPEED ${speed} km/h`, W - 188, 32);
  // speed bar
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(W - 188, 46, 160, 10);
  ctx.fillStyle = '#f2c94c';
  ctx.fillRect(W - 188, 46, 160 * Math.min(1, race.speedKmh / 340), 10);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`BEST ${race.bestLap.toFixed(2)}`, W - 188, 72);
  // bottom-left: gap
  panel(12, H - 60, 170, 48);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`GAP ${race.gap.toFixed(2)}s`, 24, H - 38);
  // bottom-right: minimap
  const mw = 150, mh = 110;
  panel(W - mw - 12, H - mh - 12, mw, mh);
  // draw track outline
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  const pts = minimapPoints;
  if (pts && pts.length) {
    ctx.moveTo(pts[0].x * (mw / 1280) + (W - mw - 12), pts[0].y * (mh / 720) + (H - mh - 12));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x * (mw / 1280) + (W - mw - 12), pts[i].y * (mh / 720) + (H - mh - 12));
    ctx.closePath();
    ctx.stroke();
  }
  // dots
  if (race.dots) {
    for (const d of race.dots) {
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x * (mw / 1280) + (W - mw - 12), d.y * (mh / 720) + (H - mh - 12), 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
