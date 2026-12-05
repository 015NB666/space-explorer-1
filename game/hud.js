import { fuelFraction } from './fuel.js';
import { nearestSite } from './map.js';

export function drawResourceFigure(ctx, state) {
  const fuel = state.fuel;
  const frac = fuelFraction(fuel);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7fa8d8';
  ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
  ctx.fillText('F U E L', 24, 34);
  ctx.fillStyle = frac < 0.25 ? '#ff6b6b' : '#ffffff';
  ctx.font = 'bold 48px "Segoe UI", Arial, sans-serif';
  ctx.fillText(String(Math.ceil(fuel.amount)), 24, 70);
  ctx.fillStyle = '#7fa8d8';
  ctx.font = '20px "Segoe UI", Arial, sans-serif';
  ctx.fillText('/ ' + fuel.max, 108, 74);
  ctx.fillStyle = 'rgba(20, 35, 60, 0.9)';
  ctx.fillRect(24, 100, 220, 10);
  ctx.fillStyle = frac < 0.25 ? '#ff6b6b' : '#4cc9f0';
  ctx.fillRect(24, 100, Math.max(0, 220 * frac), 10);
  ctx.restore();
}

function drawScoreBlock(ctx, state) {
  ctx.save();
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7fa8d8';
  ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
  ctx.fillText('S C O R E', 1256, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px "Segoe UI", Arial, sans-serif';
  ctx.fillText(String(state.score), 1256, 66);
  const found = state.map.planets.filter((p) => p.discovered).length;
  ctx.fillStyle = '#ffd166';
  ctx.font = '16px "Segoe UI", Arial, sans-serif';
  ctx.fillText('DISCOVERIES  ' + found + ' / ' + state.map.planets.length, 1256, 100);
  const minutes = Math.floor(state.time / 60);
  const seconds = Math.floor(state.time % 60);
  ctx.fillStyle = '#7fa8d8';
  ctx.fillText('T+' + minutes + ':' + String(seconds).padStart(2, '0'), 1256, 124);
  ctx.restore();
}

function drawRouteHint(ctx, state) {
  const target = nearestSite(state.ship.x, state.ship.y, state.map);
  if (!target) return;
  const planet = target.planet;
  const dist = Math.round(target.distance);
  const label = planet.discovered
    ? 'NEXT — find an unscanned world'
    : 'NEXT — ' + planet.name + ' · ' + dist + 'u · needs ~' + Math.round(dist * 0.045) + ' fuel';
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(5, 10, 20, 0.78)';
  ctx.fillRect(24, 800 - 58, 480, 34);
  ctx.fillStyle = '#9fc0e4';
  ctx.font = '15px "Segoe UI", Arial, sans-serif';
  ctx.fillText(label, 36, 800 - 41);
  ctx.restore();
}

function drawScanBar(ctx, state) {
  if (!state.scan.active) return;
  const barWidth = 320;
  const barX = (1280 - barWidth) / 2;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#4cc9f0';
  ctx.font = 'bold 16px "Segoe UI", Arial, sans-serif';
  ctx.fillText('SCANNING… ' + Math.round(state.scan.progress * 100) + '%', 640, 140);
  ctx.fillStyle = 'rgba(20, 35, 60, 0.9)';
  ctx.fillRect(barX, 156, barWidth, 10);
  ctx.fillStyle = '#4cc9f0';
  ctx.fillRect(barX, 156, barWidth * state.scan.progress, 10);
  ctx.restore();
}

function drawGameOver(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 6, 12, 0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff6b6b';
  ctx.font = 'bold 56px "Segoe UI", Arial, sans-serif';
  ctx.fillText('FUEL DEPLETED', 640, 320);
  ctx.fillStyle = '#e8eef7';
  ctx.font = 'bold 26px "Segoe UI", Arial, sans-serif';
  ctx.fillText('EXPEDITION OVER', 640, 372);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 40px "Segoe UI", Arial, sans-serif';
  ctx.fillText('FINAL SCORE  ' + state.score, 640, 440);
  const found = state.map.planets.filter((p) => p.discovered).length;
  ctx.fillStyle = '#9fc0e4';
  ctx.font = '18px "Segoe UI", Arial, sans-serif';
  ctx.fillText(
    'Discoveries ' + found + ' / ' + state.map.planets.length +
    '   ·   Distance ' + Math.round(state.distance) + 'u',
    640, 492
  );
  ctx.fillStyle = '#7fa8d8';
  ctx.font = '16px "Segoe UI", Arial, sans-serif';
  ctx.fillText('Press R to fly again', 640, 540);
  ctx.restore();
}

export function drawHud(ctx, state) {
  drawResourceFigure(ctx, state);
  drawScoreBlock(ctx, state);
  drawRouteHint(ctx, state);
  drawScanBar(ctx, state);
  if (state.gameOver) drawGameOver(ctx, state);
}
