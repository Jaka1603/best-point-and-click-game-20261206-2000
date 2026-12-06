// hud.js — the HUD: title, Memory ribbon, Teas Served,
// the current objective, the footer numbers, and the
// "MARLO REMEMBERS" banner. The ribbon is the proof that
// Marlo remembers: it grows with every mistake.

const BANNER = {
  text: '',
  until: 0
};

function showMemoryBanner(text) {
  BANNER.text = text;
  BANNER.until = performance.now() + 4200;
}

function currentObjective() {
  if (G.mode === 'win') return 'The shop remembers you';
  if (G.mode === 'fail') return 'The shop closes early';
  if (PUZZLE.clockDone) return 'Wind the giant clock';
  if (G.clockReady) return 'Wind the giant clock — 3 cogs earned';
  const c = currentCustomer();
  if (!c) return 'Open the shop';
  if (customerServed(c.id)) return 'Serve the next customer';
  if (inventoryHas('cup')) return 'Serve the ' + c.short + ' their tea';
  if (PUZZLE.tea && PUZZLE.add) return 'Brew the tea at the kettle';
  if (PUZZLE.tea) return 'Pick a sweetener from the spice rack';
  return 'Serve the ' + c.short + ' — listen to their story';
}

function drawHud(ctx, now) {
  // Top bar.
  ctx.save();
  ctx.fillStyle = 'rgba(23, 16, 8, 0.88)';
  ctx.fillRect(0, 0, 1280, 46);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 46, 1280, 2);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Marlo\u2019s Clockwork Tea Shop', 16, 24);
  // Objective, centred in the bar.
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  const obj = currentObjective();
  const objW = ctx.measureText(obj).width;
  ctx.fillText(obj, 640 - objW / 2, 24);
  // Memory ribbon, right side.
  ctx.font = 'bold 15px Georgia, serif';
  const memText = 'MEMORY ' + PUZZLE.memory + '/3';
  const memW = ctx.measureText(memText).width;
  const ribbonX = 1280 - 300;
  ctx.fillStyle = PUZZLE.memory > 0 ? '#c96a4a' : PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(ribbonX, 8, memW + 62, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#171008';
  ctx.fillText(memText, ribbonX + 14, 24);
  // Cogs as small dots after the ribbon text.
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(ribbonX + memW + 36 + i * 16, 23, 5, 0, Math.PI * 2);
    ctx.fillStyle = i < PUZZLE.tokens ? '#171008' : 'rgba(23,16,8,0.35)';
    ctx.fill();
  }
  // Teas served, far right.
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('TEAS ' + PUZZLE.servedCount + '/3', 1280 - 118, 24);
  ctx.restore();
  // Memory banner, under the top bar.
  if (BANNER.text && now < BANNER.until) {
    ctx.save();
    ctx.font = 'bold 17px Georgia, serif';
    const w = ctx.measureText(BANNER.text).width + 36;
    const x = (1280 - w) / 2;
    ctx.fillStyle = 'rgba(120, 40, 20, 0.95)';
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, 58, w, 34, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe9c9';
    ctx.textBaseline = 'middle';
    ctx.fillText(BANNER.text, x + 18, 76);
    ctx.restore();
  }
}

// Footer numbers inside the scene, bottom-left above the
// inventory strip: rooms, hotspots, customers, dialogue lines.
function drawFooterNumbers(ctx) {
  ctx.save();
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(242, 227, 194, 0.85)';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('2 rooms  \u00b7  9 hotspots  \u00b7  3 customers  \u00b7  25 remembered lines  \u00b7  2 endings',
    16, 694);
  ctx.fillStyle = 'rgba(242, 227, 194, 0.55)';
  ctx.textAlign = 'right';
  ctx.fillText('Click a hotspot to walk and use it', 1264, 694);
  ctx.textAlign = 'left';
  ctx.restore();
}
