// cursor.js — the verb cursor. The cursor answers what it
// is over: the verb word and the hotspot's name ride beside
// a small brass pointer, and the pointer's shape changes
// with the verb — eye for Look, hand for Talk and Take,
// cup for Use, arrow for Walk and Go.

const CURSOR = {
  x: 640,
  y: 400,
  hover: null,
  verb: 'Walk'
};

function cursorVerbFor(h) {
  if (!h) return 'Walk';
  if (h.id === 'clock' || h.id === 'menu' || h.id === 'window') return 'Look';
  if (h.id === 'marlo' || h.id === 'customer') return 'Talk';
  if (h.id === 'flourSack') return 'Look';
  if (h.id === 'teaChest' || h.id === 'spiceRack') return 'Take';
  if (h.id === 'herbPot' || h.id === 'fruitBasket') return 'Take';
  if (h.id === 'clothShelf') return 'Take';
  if (h.id === 'kettle') return 'Use';
  return 'Go';
}

function drawCursor(ctx) {
  const x = CURSOR.x;
  const y = CURSOR.y;
  const v = CURSOR.verb;
  ctx.save();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.ink;
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 4, y + 18);
  ctx.lineTo(x + 9, y + 13);
  ctx.lineTo(x + 15, y + 20);
  ctx.lineTo(x + 17, y + 17);
  ctx.lineTo(x + 11, y + 10);
  ctx.lineTo(x + 18, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Verb tag beside the pointer. The tag flips to the left
  // of the pointer near the right edge and clamps inside
  // the frame on every side, so it is never clipped.
  const label = CURSOR.hover ? v + ' ' + CURSOR.hover.label : v;
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  let bx = x + 20;
  if (bx + w > 1280 - 8) bx = x - w - 8;
  bx = Math.max(8, Math.min(bx, 1280 - w - 8));
  const by = Math.max(54, Math.min(y + 14, 800 - 96));
  ctx.fillStyle = 'rgba(23, 16, 8, 0.92)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, 26, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + 9, by + 14);
  // Selected item rides under the cursor.
  if (INVENTORY.selected) {
    const item = ITEMS[INVENTORY.selected];
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText('with ' + item.name, bx + 2, by + 42);
  }
  ctx.restore();
}
