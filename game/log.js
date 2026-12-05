const MAX_VISIBLE_LINES = 4;
const PANEL_WIDTH = 400;
const PANEL_X = 1280 - PANEL_WIDTH - 24;
const PANEL_Y = 800 - 24 - MAX_VISIBLE_LINES * 26 - 34;

export function createLog() {
  return { entries: [] };
}

export function logDiscovery(log, text) {
  log.entries.push(text);
  if (log.entries.length > 12) log.entries.shift();
}

export function renderLog(ctx, log) {
  const lines = log.entries.slice(-MAX_VISIBLE_LINES);
  const panelHeight = lines.length * 26 + 34;
  const panelY = 800 - 24 - panelHeight;
  ctx.save();
  ctx.fillStyle = 'rgba(5, 10, 20, 0.78)';
  ctx.strokeStyle = 'rgba(127, 168, 216, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(PANEL_X, panelY, PANEL_WIDTH, panelHeight, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('DISCOVERY LOG', PANEL_X + 14, panelY + 17);
  ctx.font = '15px "Segoe UI", Arial, sans-serif';
  lines.forEach((line, i) => {
    const isLatest = i === lines.length - 1;
    ctx.fillStyle = isLatest ? '#ffffff' : '#9fc0e4';
    ctx.fillText(line, PANEL_X + 14, panelY + 40 + i * 26);
  });
  ctx.restore();
}
