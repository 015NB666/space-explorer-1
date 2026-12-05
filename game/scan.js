import { logDiscovery } from './log.js';

const SCAN_DURATION = 2.2;
const SCAN_MAX_RADIUS = 330;
const SCAN_SCORE = 50;

export function createScan() {
  return {
    active: false,
    progress: 0,
    radius: 0,
    cooldown: 0,
  };
}

export function startScan(scan, ship) {
  if (scan.active || scan.cooldown > 0) return false;
  scan.active = true;
  scan.progress = 0;
  scan.radius = 0;
  return true;
}

export function scanRadius(scan) {
  return scan.radius;
}

export function completeScan(scan, ship, map, log, awardPoints) {
  const site = nearestUndiscovered(ship, map);
  if (site && site.distance <= SCAN_MAX_RADIUS) {
    site.planet.revealed = true;
    logDiscovery(log, 'SCAN — ' + site.planet.name + ' revealed: ' + site.planet.resource);
    awardPoints(SCAN_SCORE);
  } else {
    logDiscovery(log, 'SCAN — nothing new in range');
  }
  scan.active = false;
  scan.cooldown = 1.0;
}

function nearestUndiscovered(ship, map) {
  let best = null;
  for (const planet of map.planets) {
    if (planet.revealed || planet.discovered) continue;
    const distance = Math.hypot(ship.x - planet.x, ship.y - planet.y);
    if (!best || distance < best.distance) best = { planet, distance };
  }
  return best;
}

export function updateScan(scan, dt, ship, map, log, awardPoints) {
  if (scan.cooldown > 0) scan.cooldown -= dt;
  if (!scan.active) return;
  scan.progress = Math.min(1, Math.max(0, scan.progress + dt / SCAN_DURATION));
  scan.radius = SCAN_MAX_RADIUS * scan.progress;
  if (scan.progress >= 1) {
    scan.progress = 1;
    completeScan(scan, ship, map, log, awardPoints);
  }
}

export function drawScan(ctx, scan, ship) {
  if (!scan.active) return;
  const radius = Math.max(0, scan.radius);
  ctx.save();
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(76, 201, 240, 0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, radius * 0.55, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(76, 201, 240, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#4cc9f0';
  ctx.fill();
  ctx.restore();
}
