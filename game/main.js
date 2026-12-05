import { createShip, updateShip, drawShip, thrust } from './ship.js';
import { createFuel, burnFuel, refuelAt } from './fuel.js';
import { createScan, startScan, updateScan, drawScan } from './scan.js';
import { createLog, logDiscovery, renderLog } from './log.js';
import { createMap, drawSectors, nearestSite, siteValue } from './map.js';
import { drawHud } from './hud.js';

const WORLD_WIDTH = 1280;
const WORLD_HEIGHT = 800;
const DOCK_RANGE = 30;
const DISCOVERY_SCORE = 100;
const SCAN_SCORE = 50;

function createState(shot) {
  const state = {
    shot,
    time: 0,
    score: 0,
    distance: 0,
    gameOver: false,
    thrusting: false,
    keys: {},
    ship: createShip(430, 430, 0),
    fuel: createFuel(100),
    scan: createScan(),
    log: createLog(),
    map: createMap(WORLD_WIDTH, WORLD_HEIGHT),
  };
  applyShotPreset(state, shot);
  return state;
}

function applyShotPreset(state, shot) {
  const firstPlanet = state.map.planets[0];
  if (shot === 'scan') {
    state.ship.x = 520;
    state.ship.y = 400;
    state.ship.angle = -0.5;
    state.fuel.amount = 76;
    state.score = 150;
    logDiscovery(state.log, 'SCAN — Cinder revealed: iron ore');
    logDiscovery(state.log, 'ROUTE — Verdant is 420u ahead');
    startScan(state.scan, state.ship);
  } else if (shot === 'arrive') {
    const verdant = state.map.planets[1];
    state.ship.x = verdant.x - verdant.radius - 24;
    state.ship.y = verdant.y + 10;
    state.ship.angle = 0;
    verdant.discovered = true;
    state.fuel.amount = 88;
    state.score = 250;
    state.distance = 1840;
    logDiscovery(state.log, 'SCAN — Verdant revealed: water ice');
    logDiscovery(state.log, 'DOCKED — Verdant: water ice, +30 fuel');
  } else if (shot === 'end') {
    state.fuel.amount = 0;
    state.score = 410;
    state.distance = 3120;
    state.gameOver = true;
    state.ship.x = 640;
    state.ship.y = 420;
    state.map.planets[0].discovered = true;
    state.map.planets[1].discovered = true;
    logDiscovery(state.log, 'DOCKED — Verdant: water ice, +30 fuel');
    logDiscovery(state.log, 'DOCKED — Rustfall: rare metals, +30 fuel');
    logDiscovery(state.log, 'FUEL DEPLETED — expedition over');
  } else {
    // cover: mid-flight, flame on, two log lines, one site already found.
    state.ship.x = 430;
    state.ship.y = 430;
    state.ship.angle = 0;
    state.ship.thrusting = true;
    state.thrusting = true;
    state.fuel.amount = 82;
    state.score = 150;
    state.distance = 960;
    firstPlanet.discovered = true;
    logDiscovery(state.log, 'SCAN — Cinder revealed: iron ore');
    logDiscovery(state.log, 'ROUTE — Verdant is 420u ahead');
  }
}

function bindKeys(state) {
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      event.preventDefault();
      if (!state.gameOver) startScan(state.scan, state.ship);
    }
    if (event.code === 'KeyR') {
      const fresh = createState(state.shot);
      Object.assign(state, fresh);
    }
    state.keys[event.code] = true;
  });
  window.addEventListener('keyup', (event) => {
    state.keys[event.code] = false;
  });
}

function steerShip(state, dt) {
  const keys = state.keys;
  let dx = 0;
  let dy = 0;
  if (keys.ArrowUp || keys.KeyW) dy -= 1;
  if (keys.ArrowDown || keys.KeyS) dy += 1;
  if (keys.ArrowLeft || keys.KeyA) dx -= 1;
  if (keys.ArrowRight || keys.KeyD) dx += 1;
  if (dx === 0 && dy === 0) {
    state.thrusting = false;
    return;
  }
  const length = Math.hypot(dx, dy);
  const nx = dx / length;
  const ny = dy / length;
  state.ship.angle = Math.atan2(ny, nx);
  const burned = burnFuel(state.fuel, 7, dt);
  if (burned <= 0) {
    state.thrusting = false;
    state.ship.thrusting = false;
    return;
  }
  state.thrusting = true;
  state.ship.thrusting = true;
  thrust(state.ship, nx, ny, dt);
}

function checkDocking(state) {
  for (const planet of state.map.planets) {
    if (planet.discovered) continue;
    const dist = Math.hypot(state.ship.x - planet.x, state.ship.y - planet.y);
    if (dist < planet.radius + DOCK_RANGE) {
      planet.discovered = true;
      refuelAt(state.fuel, 30);
      state.score += DISCOVERY_SCORE;
      logDiscovery(
        state.log,
        'DOCKED — ' + planet.name + ': ' + planet.resource + ', +30 fuel'
      );
    }
  }
}

function update(state, dt) {
  state.time += dt;
  steerShip(state, dt);
  updateShip(state.ship, dt, WORLD_WIDTH, WORLD_HEIGHT);
  state.distance += Math.hypot(state.ship.vx, state.ship.vy) * dt;
  updateScan(state.scan, dt, state.ship, state.map, state.log, (points) => {
    state.score += points;
  });
  checkDocking(state);
  if (state.fuel.amount <= 0 && !state.gameOver) {
    state.gameOver = true;
    state.ship.thrusting = false;
    logDiscovery(state.log, 'FUEL DEPLETED — expedition over');
  }
}

function draw(ctx, state) {
  drawSectors(ctx, state.map, state.time);
  drawShip(ctx, state.ship);
  drawScan(ctx, state.scan, state.ship);
  drawHud(ctx, state);
  renderLog(ctx, state.log);
}

export function bootstrap() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot') || 'cover';
  const state = createState(shot);
  bindKeys(state);
  window.__game = state;
  let last = performance.now();
  function frame(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    if (!state.gameOver) update(state, dt);
    draw(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return state;
}

bootstrap();
