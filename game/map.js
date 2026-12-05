const SEED = 20261205;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PLANET_DEFS = [
  { name: 'Cinder',   resource: 'iron ore',          color: '#e07a3f', baseX: 250,  baseY: 205, baseR: 30 },
  { name: 'Verdant',  resource: 'water ice',         color: '#58b368', baseX: 880,  baseY: 235, baseR: 46 },
  { name: 'Azure',   resource: 'helium-3',          color: '#4c8dff', baseX: 1010, baseY: 540, baseR: 58 },
  { name: 'Rustfall', resource: 'rare metals',       color: '#c1553b', baseX: 600,  baseY: 645, baseR: 38 },
  { name: 'Pale',     resource: 'silicate crystals', color: '#c9d4e0', baseX: 185,  baseY: 610, baseR: 26 },
];

export function createMap(width, height) {
  const random = mulberry32(SEED);
  const stars = [];
  for (let i = 0; i < 170; i++) {
    stars.push({
      x: random() * width,
      y: random() * height,
      r: 0.6 + random() * 1.6,
      twinkle: random() * Math.PI * 2,
    });
  }
  const planets = PLANET_DEFS.map((def) => ({
    name: def.name,
    resource: def.resource,
    color: def.color,
    x: def.baseX + Math.round((random() - 0.5) * 40),
    y: def.baseY + Math.round((random() - 0.5) * 40),
    radius: def.baseR + Math.round((random() - 0.5) * 8),
    revealed: false,
    discovered: false,
  }));
  return { width, height, stars, planets };
}

export function nearestSite(x, y, map) {
  let best = null;
  for (const planet of map.planets) {
    const distance = Math.hypot(x - planet.x, y - planet.y);
    if (!best || distance < best.distance) best = { planet, distance };
  }
  return best;
}

export function siteValue(planet) {
  return planet.radius * 2 + planet.resource.length * 3;
}

function drawPlanet(ctx, planet, time) {
  const pulse = 1 + Math.sin(time * 1.4 + planet.x) * 0.02;
  const r = planet.radius * pulse;
  const gradient = ctx.createRadialGradient(
    planet.x - r * 0.35, planet.y - r * 0.35, r * 0.15,
    planet.x, planet.y, r
  );
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(0.25, planet.color);
  gradient.addColorStop(1, '#0a0f1e');
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, r, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = planet.discovered ? '#ffd166' : 'rgba(160, 190, 230, 0.55)';
  ctx.lineWidth = planet.discovered ? 3 : 1.5;
  ctx.stroke();
  if (planet.name === 'Azure') {
    ctx.beginPath();
    ctx.ellipse(planet.x, planet.y, r * 1.7, r * 0.45, -0.4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(180, 205, 240, 0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (!planet.discovered) {
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, r + 12, 0, Math.PI * 2);
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = 'rgba(127, 168, 216, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = '#e8eef7';
  ctx.font = 'bold 17px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(planet.name.toUpperCase(), planet.x, planet.y + r + 20);
  ctx.font = '14px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = planet.discovered || planet.revealed ? '#ffd166' : '#7fa8d8';
  const sub = planet.discovered
    ? 'DOCKED · ' + planet.resource
    : planet.revealed
      ? planet.resource + ' · ' + siteValue(planet) + 'u'
      : 'UNSCANNED';
  ctx.fillText(sub, planet.x, planet.y + r + 40);
}

export function drawSectors(ctx, map, time) {
  ctx.save();
  ctx.fillStyle = '#070b16';
  ctx.fillRect(0, 0, map.width, map.height);
  ctx.strokeStyle = 'rgba(60, 90, 140, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 160; x < map.width; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, map.height);
    ctx.stroke();
  }
  for (let y = 160; y < map.height; y += 160) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(map.width, y);
    ctx.stroke();
  }
  for (const star of map.stars) {
    const alpha = 0.45 + 0.4 * Math.sin(time * 0.8 + star.twinkle);
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(220, 235, 255, ' + alpha.toFixed(2) + ')';
    ctx.fill();
  }
  for (const planet of map.planets) {
    drawPlanet(ctx, planet, time);
  }
  ctx.restore();
}
