const THRUST_POWER = 260;
const MAX_SPEED = 280;
const DRAG = 0.25;
const SHIP_LENGTH = 38;
const SHIP_WIDTH = 26;

export function createShip(x, y, angle) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    angle,
    thrusting: false,
    flame: 0,
  };
}

export function thrust(ship, nx, ny, dt) {
  ship.vx += nx * THRUST_POWER * dt;
  ship.vy += ny * THRUST_POWER * dt;
  ship.thrusting = true;
}

export function drift(ship, dt) {
  const keep = Math.exp(-DRAG * dt);
  ship.vx *= keep;
  ship.vy *= keep;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MAX_SPEED) {
    ship.vx = (ship.vx / speed) * MAX_SPEED;
    ship.vy = (ship.vy / speed) * MAX_SPEED;
  }
}

export function updateShip(ship, dt, width, height) {
  drift(ship, dt);
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  if (ship.x < 20) { ship.x = 20; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > width - 20) { ship.x = width - 20; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 20) { ship.y = 20; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > height - 20) { ship.y = height - 20; ship.vy = -Math.abs(ship.vy) * 0.5; }
  if (ship.thrusting) {
    ship.flame = 14 + Math.sin(performance.now() / 40) * 5;
  } else {
    ship.flame = 0;
  }
}

export function drawShip(ctx, ship) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting && ship.flame > 0) {
    ctx.beginPath();
    ctx.moveTo(-SHIP_LENGTH / 2, -6);
    ctx.lineTo(-SHIP_LENGTH / 2 - ship.flame, 0);
    ctx.lineTo(-SHIP_LENGTH / 2, 6);
    ctx.closePath();
    ctx.fillStyle = '#ff9f1c';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-SHIP_LENGTH / 2, -3);
    ctx.lineTo(-SHIP_LENGTH / 2 - ship.flame * 0.55, 0);
    ctx.lineTo(-SHIP_LENGTH / 2, 3);
    ctx.closePath();
    ctx.fillStyle = '#ffe66d';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(SHIP_LENGTH / 2 + 6, 0);
  ctx.lineTo(-SHIP_LENGTH / 2, -SHIP_WIDTH / 2);
  ctx.lineTo(-SHIP_LENGTH / 2 + 6, 0);
  ctx.lineTo(-SHIP_LENGTH / 2, SHIP_WIDTH / 2);
  ctx.closePath();
  ctx.fillStyle = '#e8eef7';
  ctx.fill();
  ctx.strokeStyle = '#5b7ea6';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(4, 0, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#4cc9f0';
  ctx.fill();
  ctx.restore();
}
