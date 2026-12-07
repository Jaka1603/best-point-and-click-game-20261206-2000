// inventory.js — the inventory strip, always visible at the
// bottom of the screen. It starts with two objects: the Brass
// Key and the Sugar Tongs. Tea, sweeteners, cups and clock
// cogs join it as the player earns them.

const ITEMS = {
  key: { id: 'key', name: 'Brass Key', kind: 'tool', color: '#c9963c' },
  tongs: { id: 'tongs', name: 'Sugar Tongs', kind: 'tool', color: '#b8b0a0' },
  chamomile: { id: 'chamomile', name: 'Chamomile', kind: 'tea', color: '#e8d27a' },
  mint: { id: 'mint', name: 'Mint Leaves', kind: 'tea', color: '#7ab876' },
  black: { id: 'black', name: 'Black Tea', kind: 'tea', color: '#5a3a28' },
  honey: { id: 'honey', name: 'Honey', kind: 'add', color: '#e8a83c' },
  sugar: { id: 'sugar', name: 'Sugar', kind: 'add', color: '#f2ead8' },
  lemon: { id: 'lemon', name: 'Lemon Peel', kind: 'add', color: '#e8d84a' },
  cup: { id: 'cup', name: 'Cup of Tea', kind: 'cup', color: '#f2e3c2' },
  cog: { id: 'cog', name: 'Clock Cog', kind: 'token', color: '#c9963c' },
  cloth: { id: 'cloth', name: 'Linen Cloth', kind: 'tool', color: '#e8e0cc' },
  cogRusty: { id: 'cogRusty', name: 'Rusty Cog', kind: 'token', color: '#8a5a34' },
  honeyJar: { id: 'honeyJar', name: 'Cog in Honey Jar', kind: 'token', color: '#e8a83c' }
};

const INVENTORY = {
  items: ['key', 'tongs'],
  selected: null
};

function inventoryHas(id) {
  return INVENTORY.items.indexOf(id) >= 0;
}

function inventoryAdd(id) {
  // Cogs stack: one slot per cog earned, so three cogs show
  // as three. Every other item appears once.
  if (!inventoryHas(id) || id === 'cog') {
    INVENTORY.items.push(id);
    playSfx('pickup');
  }
}

function inventoryRemove(id) {
  const i = INVENTORY.items.indexOf(id);
  if (i >= 0) INVENTORY.items.splice(i, 1);
  if (INVENTORY.selected === id) INVENTORY.selected = null;
}

function inventorySelect(id) {
  INVENTORY.selected = INVENTORY.selected === id ? null : id;
  playSfx('click');
}

function inventoryCount() {
  return INVENTORY.items.length;
}

// Slot rectangles for the strip, left to right.
function inventorySlots() {
  const slots = [];
  const n = INVENTORY.items.length;
  const slotW = 86;
  const gap = 10;
  const totalW = n * slotW + (n - 1) * gap;
  let x = (1280 - totalW) / 2;
  for (let i = 0; i < n; i++) {
    slots.push({ id: INVENTORY.items[i], x: x, y: 712, w: slotW, h: 76 });
    x += slotW + gap;
  }
  return slots;
}

function inventorySlotAt(x, y) {
  const slots = inventorySlots();
  for (const s of slots) {
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

// Draw one item's icon inside its slot: key, tongs, leaf,
// jar, cup or cog, all in the shared palette.
function drawItemIcon(ctx, id, cx, cy, s) {
  const item = ITEMS[id];
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.ink;
  ctx.fillStyle = item.color;
  if (id === 'key') {
    ctx.beginPath();
    ctx.arc(-6, -4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.lineTo(16, 14);
    ctx.moveTo(11, 9);
    ctx.lineTo(15, 5);
    ctx.moveTo(14, 12);
    ctx.lineTo(18, 8);
    ctx.stroke();
  } else if (id === 'tongs') {
    ctx.beginPath();
    ctx.moveTo(-12, -14);
    ctx.lineTo(-4, 14);
    ctx.moveTo(12, -14);
    ctx.lineTo(4, 14);
    ctx.moveTo(-12, -14);
    ctx.quadraticCurveTo(0, -20, 12, -14);
    ctx.stroke();
  } else if (id === 'chamomile' || id === 'mint' || id === 'black') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 8, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, -12);
    ctx.stroke();
    if (id === 'chamomile') {
      ctx.fillStyle = '#fff8e0';
      ctx.beginPath();
      ctx.arc(10, -8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (id === 'honey' || id === 'sugar' || id === 'lemon') {
    ctx.fillRect(-10, -8, 20, 22);
    ctx.strokeRect(-10, -8, 20, 22);
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-6, -14);
    ctx.lineTo(6, -14);
    ctx.lineTo(10, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (id === 'lemon') {
      ctx.fillStyle = '#f2e3c2';
      ctx.beginPath();
      ctx.arc(0, 3, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'cup') {
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(12, -6);
    ctx.lineTo(9, 10);
    ctx.lineTo(-9, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, 2, 5, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -12);
    ctx.quadraticCurveTo(-4, -18, -8, -22);
    ctx.moveTo(4, -12);
    ctx.quadraticCurveTo(8, -18, 4, -22);
    ctx.stroke();
  } else if (id === 'cloth') {
    ctx.beginPath();
    ctx.moveTo(-13, -10);
    ctx.lineTo(13, -10);
    ctx.lineTo(10, 12);
    ctx.lineTo(-10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-11, -2);
    ctx.lineTo(11, -2);
    ctx.moveTo(-10, 5);
    ctx.lineTo(10, 5);
    ctx.stroke();
  } else if (id === 'honeyJar') {
    ctx.fillRect(-11, -8, 22, 24);
    ctx.strokeRect(-11, -8, 22, 24);
    ctx.beginPath();
    ctx.moveTo(-11, -8);
    ctx.lineTo(-7, -15);
    ctx.lineTo(7, -15);
    ctx.lineTo(11, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c9963c';
    ctx.beginPath();
    ctx.arc(0, 5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (id === 'cog' || id === 'cogRusty') {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r1 = i % 2 === 0 ? 14 : 9;
      const px = Math.cos(a) * r1;
      const py = Math.sin(a) * r1;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.cream;
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
