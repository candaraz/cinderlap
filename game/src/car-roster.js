// The six CINDERLAP car silhouettes, colours, roof numbers and handling/pace stats.
export const CAR_NAMES = ['GT LONGNOSE', 'STUBBY HATCH', 'OPEN-WHEEL', 'WIDE MUSCLE', 'WEDGE SUPERCAR', 'BOXY RALLY'];

export const CAR_ROSTER = [
  { id: 0, name: 'CINDER', silhouette: 'gt', color: '#e23b2f', accent: '#ffd27a', number: '07', pace: 1.00, handling: 0.95, grip: 0.9, length: 34, width: 16 },
  { id: 1, name: 'BLAZE', silhouette: 'hatch', color: '#3a7bd5', accent: '#a9d6ff', number: '22', pace: 0.97, handling: 1.05, grip: 0.95, length: 26, width: 17 },
  { id: 2, name: 'APEX', silhouette: 'openwheel', color: '#f2c94c', accent: '#fff3b0', number: '03', pace: 1.05, handling: 1.10, grip: 0.85, length: 30, width: 14 },
  { id: 3, name: 'TORQUE', silhouette: 'muscle', color: '#2fbf71', accent: '#b8f0d0', number: '11', pace: 0.94, handling: 0.88, grip: 1.0, length: 32, width: 20 },
  { id: 4, name: 'VOLT', silhouette: 'wedge', color: '#9b59b6', accent: '#e6c8ff', number: '19', pace: 1.08, handling: 1.00, grip: 0.88, length: 33, width: 15 },
  { id: 5, name: 'DUST', silhouette: 'rally', color: '#e67e22', accent: '#ffe0b2', number: '44', pace: 0.99, handling: 1.02, grip: 1.05, length: 28, width: 18 },
];

export const PLAYER_INDEX = 0;

export function drawCar(ctx, car, x, y, angle, opts = {}) {
  const L = car.length, W = car.width;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // body
  ctx.fillStyle = car.color;
  if (car.silhouette === 'gt') {
    ctx.beginPath();
    ctx.moveTo(-L * 0.35, -W * 0.5);
    ctx.lineTo(L * 0.55, -W * 0.5);
    ctx.lineTo(L * 0.7, -W * 0.2);
    ctx.lineTo(L * 0.7, W * 0.2);
    ctx.lineTo(L * 0.55, W * 0.5);
    ctx.lineTo(-L * 0.35, W * 0.5);
    ctx.lineTo(-L * 0.5, W * 0.25);
    ctx.lineTo(-L * 0.5, -W * 0.25);
    ctx.closePath();
    ctx.fill();
    // long nose
    ctx.fillStyle = car.accent;
    ctx.fillRect(L * 0.45, -2, L * 0.2, 4);
  } else if (car.silhouette === 'hatch') {
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.roundRect(-L * 0.45, -W * 0.5, L * 0.9, W, 6);
    ctx.fill();
    ctx.fillStyle = car.accent;
    ctx.fillRect(-L * 0.1, -W * 0.35, L * 0.35, W * 0.7);
  } else if (car.silhouette === 'openwheel') {
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, L * 0.45, W * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    // wheels
    ctx.fillStyle = '#111';
    ctx.fillRect(-L * 0.5, -W * 0.6, 6, 4);
    ctx.fillRect(-L * 0.5, W * 0.2, 6, 4);
    ctx.fillRect(L * 0.35, -W * 0.6, 6, 4);
    ctx.fillRect(L * 0.35, W * 0.2, 6, 4);
    ctx.fillStyle = car.accent;
    ctx.fillRect(-L * 0.15, -2, L * 0.3, 4);
  } else if (car.silhouette === 'muscle') {
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.moveTo(-L * 0.45, -W * 0.5);
    ctx.lineTo(L * 0.4, -W * 0.55);
    ctx.lineTo(L * 0.55, -W * 0.35);
    ctx.lineTo(L * 0.55, W * 0.35);
    ctx.lineTo(L * 0.4, W * 0.55);
    ctx.lineTo(-L * 0.45, W * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = car.accent;
    ctx.fillRect(-L * 0.2, -W * 0.15, L * 0.5, W * 0.3);
  } else if (car.silhouette === 'wedge') {
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.moveTo(L * 0.65, 0);
    ctx.lineTo(L * 0.1, -W * 0.5);
    ctx.lineTo(-L * 0.5, -W * 0.4);
    ctx.lineTo(-L * 0.5, W * 0.4);
    ctx.lineTo(L * 0.1, W * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = car.accent;
    ctx.fillRect(-L * 0.3, -1.5, L * 0.5, 3);
  } else if (car.silhouette === 'rally') {
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.rect(-L * 0.45, -W * 0.5, L * 0.9, W);
    ctx.fill();
    // roof box
    ctx.fillStyle = car.accent;
    ctx.fillRect(-L * 0.2, -W * 0.35, L * 0.4, W * 0.7);
    ctx.fillStyle = '#222';
    ctx.fillRect(L * 0.3, -W * 0.45, 8, 3);
  }
  // roof number
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(car.number, 0, -W * 0.05);
  // spoiler for some
  if (car.silhouette === 'gt' || car.silhouette === 'wedge') {
    ctx.fillStyle = '#111';
    ctx.fillRect(-L * 0.5, -W * 0.55, 4, W * 1.1);
  }
  // white outline ring for player
  if (opts.player) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, L * 0.6, W * 0.7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // YOU tag handled by caller
}
