export const EMBER_PARTICLES = true;

export function spawnEmberBurst(x, y, count = 24) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 120;
    out.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6 + Math.random() * 0.6, maxLife: 1.2, size: 2 + Math.random() * 3 });
  }
  return out;
}

export function spawnExhaustPuff(car) {
  car.exhaust = car.exhaust || [];
  car.exhaust.push({ x: car.x - Math.cos(car.angle) * 16, y: car.y - Math.sin(car.angle) * 16, vx: -Math.cos(car.angle) * 25 + (Math.random() - 0.5) * 12, vy: -Math.sin(car.angle) * 25 + (Math.random() - 0.5) * 12, life: 0.5, maxLife: 0.5, size: 3 + Math.random() * 3 });
}

export function updateEmbers(embers, dt) {
  for (const e of embers) {
    e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 40 * dt; e.life -= dt; e.vx *= 0.97; e.vy *= 0.97;
  }
  return embers.filter((e) => e.life > 0);
}

export function drawEmbers(ctx, embers) {
  ctx.save();
  for (const e of embers) {
    const a = Math.max(0, e.life / e.maxLife);
    ctx.fillStyle = `rgba(255, ${120 + Math.random() * 60 | 0}, 40, ${a})`;
    ctx.shadowColor = '#ff4a10';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.size * (0.6 + 0.4 * a), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.restore();
}