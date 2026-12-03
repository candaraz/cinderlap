// Particles: drift smoke, scrape sparks, embers, dust, speed streaks.
export const PARTICLES_NAME = 'CINDERLAP particle system';

export function createParticleSystem() {
  return { list: [] };
}

export function spawnParticles(ps, type, x, y, count, opts = {}) {
  for (let i = 0; i < count; i++) {
    ps.list.push({
      type,
      x, y,
      vx: (Math.random() - 0.5) * (opts.speed || 60),
      vy: (Math.random() - 0.5) * (opts.speed || 60) + (opts.vy || 0),
      life: opts.life || 0.6,
      maxLife: opts.life || 0.6,
      size: opts.size || 4,
      color: opts.color || '#fff',
      gravity: opts.gravity || 0,
    });
  }
}

export function updateParticles(ps, dt) {
  for (let i = ps.list.length - 1; i >= 0; i--) {
    const p = ps.list[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    p.life -= dt;
    if (p.life <= 0) ps.list.splice(i, 1);
  }
}

export function drawParticles(ctx, ps) {
  for (const p of ps.list) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    if (p.type === 'smoke') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1 + (1 - a) * 0.8), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'spark') {
      ctx.fillRect(p.x, p.y, p.size, 1);
    } else if (p.type === 'ember') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'dust') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'streak') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = a * 0.6;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

export function spawnSpeedStreaks(ps, carState, count = 6) {
  const c = carState.car;
  for (let i = 0; i < count; i++) {
    const rx = carState.x - Math.cos(carState.angle) * (c.length * 0.5 + Math.random() * 30);
    const ry = carState.y - Math.sin(carState.angle) * (c.length * 0.5 + Math.random() * 30) + (Math.random() - 0.5) * c.width;
    ps.list.push({ type: 'streak', x: rx, y: ry, vx: -Math.cos(carState.angle) * 200, vy: -Math.sin(carState.angle) * 200, life: 0.25, maxLife: 0.25, size: 2, color: 'rgba(255,255,255,0.7)', gravity: 0 });
  }
}
