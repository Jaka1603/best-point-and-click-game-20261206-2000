// hud.js — the HUD: title, Memory ribbon, Teas Served,
// the current objective, the footer numbers, and the
// "MARLO REMEMBERS" banner. The ribbon is the proof that
// Marlo remembers: it grows with every mistake.

const BANNER = {
  text: '',
  until: 0,
  kind: 'bad'
};

function showMemoryBanner(text) {
  BANNER.text = text;
  BANNER.kind = 'bad';
  BANNER.until = performance.now() + 4200;
}

function showSuccessBanner(text) {
  BANNER.text = text;
  BANNER.kind = 'good';
  BANNER.until = performance.now() + 4200;
}

function currentObjective() {
  if (G.mode === 'win') return 'The shop remembers you';
  if (G.mode === 'fail') return 'The shop closes early';
  if (PUZZLE.clockDone) return 'Wind the giant clock';
  if (G.clockReady) return 'Wind the giant clock — 4 cogs turning';
  if (allCustomersServed()) return 'Fit the cogs into the clock (' + PUZZLE.cogsInstalled + '/4)';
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
  // Memory ribbon, right side: red pips for mistakes and
  // green ticks for the serves Marlo remembers kindly.
  ctx.font = 'bold 15px Georgia, serif';
  const memText = 'MEMORY ' + PUZZLE.memory + '/3';
  const memW = ctx.measureText(memText).width;
  const ribbonX = 1280 - 470;
  ctx.fillStyle = PUZZLE.memory > 0 ? '#c96a4a' : PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(ribbonX, 8, memW + 30, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#171008';
  ctx.fillText(memText, ribbonX + 14, 24);
  // Green ticks: one per customer served right.
  ctx.strokeStyle = '#3f9e4d';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < PUZZLE.successLog.length; i++) {
    const tx = ribbonX + memW + 44 + i * 16;
    ctx.beginPath();
    ctx.moveTo(tx - 5, 24);
    ctx.lineTo(tx - 1, 29);
    ctx.lineTo(tx + 6, 17);
    ctx.stroke();
  }
  // Teas served and cogs fitted, far right.
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('TEAS ' + PUZZLE.servedCount + '/4', 1280 - 208, 24);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('COGS ' + PUZZLE.cogsInstalled + '/4', 1280 - 104, 24);
  ctx.restore();
  // Memory banner, under the top bar.
  if (BANNER.text && now < BANNER.until) {
    ctx.save();
    ctx.font = 'bold 17px Georgia, serif';
    const w = ctx.measureText(BANNER.text).width + 36;
    const x = (1280 - w) / 2;
    ctx.fillStyle = BANNER.kind === 'good' ? 'rgba(24, 84, 40, 0.95)' : 'rgba(120, 40, 20, 0.95)';
    ctx.strokeStyle = BANNER.kind === 'good' ? '#7ed492' : PALETTE.amber;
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

// Footer numbers, fully inside the safe frame: a dark pill
// sitting above the inventory strip, never clipped by the
// canvas edge and never hidden behind the dialogue box.
function drawFooterNumbers(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(23, 16, 8, 0.88)';
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(10, 662, 1260, 30, 8);
  ctx.fill();
  ctx.stroke();
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(242, 227, 194, 0.92)';
  ctx.textBaseline = 'middle';
  ctx.fillText('2 rooms  \u00b7  14 hotspots  \u00b7  4 customers  \u00b7  49 dialogue lines  \u00b7  2 endings',
    22, 678);
  ctx.fillStyle = 'rgba(242, 227, 194, 0.6)';
  ctx.textAlign = 'right';
  ctx.fillText('Click a hotspot to walk and use it', 1258, 678);
  ctx.textAlign = 'left';
  ctx.restore();
}
