// art.js — everything the player sees: the painted rooms,
// the puppet characters, hotspot glows, steam, dialogue,
// choice and clock panels, title and end screens.
// One art direction throughout: warm storybook oil-paint,
// honey amber against deep teal, cream highlights.

const BG = {
  shop: null,
  pantry: null,
  loaded: { shop: false, pantry: false }
};

function loadBackgrounds() {
  for (const id of ['shop', 'pantry']) {
    const img = new Image();
    img.onload = () => { BG.loaded[id] = true; };
    img.src = SCENES[id].bg;
    BG[id] = img;
  }
}

// Draw the room background, covering the whole canvas.
function drawBackground(ctx, roomId) {
  const img = BG[roomId];
  ctx.fillStyle = SCENES[roomId].bgColor;
  ctx.fillRect(0, 0, 1280, 800);
  if (img && BG.loaded[roomId]) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(1280 / iw, 800 / ih);
    const w = iw * scale;
    const h = ih * scale;
    ctx.drawImage(img, (1280 - w) / 2, (800 - h) / 2, w, h);
  }
  // Warm vignette so the painted light holds together.
  const grad = ctx.createRadialGradient(640, 380, 200, 640, 400, 900);
  grad.addColorStop(0, 'rgba(255, 190, 90, 0.06)');
  grad.addColorStop(1, 'rgba(10, 8, 4, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 800);
}

// The pantry door, painted into the shop's left edge: an
// arched doorway with warm light slipping through the gap.
function drawPantryDoor(ctx, now) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(8, 660);
  ctx.lineTo(8, 430);
  ctx.quadraticCurveTo(8, 392, 52, 392);
  ctx.quadraticCurveTo(96, 392, 96, 430);
  ctx.lineTo(96, 660);
  ctx.closePath();
  const glow = 0.55 + 0.15 * Math.sin(now / 500);
  ctx.fillStyle = 'rgba(217, 164, 65, ' + glow.toFixed(3) + ')';
  ctx.fill();
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(16, 440, 72, 220);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, 440);
  ctx.lineTo(52, 660);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(76, 560, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Pulsing golden glow on every hotspot, brighter on hover.
// The glow is what makes a hotspot look usable at a glance.
function drawHotspotGlows(ctx, roomId, now) {
  const list = SCENES[roomId].hotspots;
  for (let i = 0; i < list.length; i++) {
    const h = list[i];
    const isHover = CURSOR.hover === h;
    const pulse = 0.45 + 0.3 * Math.sin(now / 350 + i * 1.3);
    const alpha = isHover ? 0.95 : pulse;
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 190, 90, ' + alpha.toFixed(3) + ')';
    ctx.lineWidth = isHover ? 4 : 3;
    ctx.shadowColor = 'rgba(232, 190, 90, 0.8)';
    ctx.shadowBlur = isHover ? 18 : 10;
    if (h.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(h.cx, h.cy, h.r + 4, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(h.x + 2, h.y + 2, h.w - 4, h.h - 4, 14);
      ctx.stroke();
    }
    // Small diamond marker at the hotspot's top.
    const mx = h.shape === 'circle' ? h.cx : h.x + h.w / 2;
    const my = h.shape === 'circle' ? h.cy - h.r - 6 : h.y - 4;
    ctx.fillStyle = 'rgba(242, 227, 194, ' + alpha.toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(mx, my - 8);
    ctx.lineTo(mx + 6, my);
    ctx.lineTo(mx, my + 8);
    ctx.lineTo(mx - 6, my);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// The giant clock's spoon hands, fixed at ten past ten —
// the classic watch-ad pose, so the clock reads as a clock
// in one glance. Brass, thick, with big spoon bowls.
function drawClockHands(ctx, now) {
  const cx = 720;
  const cy = 215;
  ctx.save();
  ctx.translate(cx, cy);
  drawSpoonHand(ctx, -0.96, 105);
  drawSpoonHand(ctx, 0.96, 150);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawSpoonHand(ctx, angle, len) {
  ctx.save();
  ctx.rotate(angle);
  // Ink outline, then brass core, so the hand reads thick.
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(0, -len);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(0, -len);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -len - 16, 15, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Steam curls from the pantry kettle, and from a fresh cup.
function drawSteam(ctx, x, y, now) {
  ctx.save();
  ctx.strokeStyle = 'rgba(242, 227, 194, 0.55)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const phase = now / 900 + i * 2.1;
    ctx.beginPath();
    for (let s = 0; s <= 10; s++) {
      const yy = y - s * 7;
      const xx = x + Math.sin(phase + s * 0.6) * 6 + (i - 1) * 10;
      if (s === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ---- puppets ------------------------------------------------
// Each puppet is drawn from the shared palette with a thick
// dark outline. Silhouettes differ on purpose: Pip carries
// a tray, Marlo wears a tall hat, the Watchman a lantern,
// the Postman a satchel, the Weaver a shawl and bun.

function drawShadow(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 4, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPip(ctx, x, y, scale, walking, bobPhase, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  const bob = walking ? Math.sin(bobPhase) * 4 : Math.sin(bobPhase * 0.2) * 1.5;
  drawShadow(ctx, 0, 2, 55);
  // Legs.
  const legSwing = walking ? Math.sin(bobPhase) * 10 : 0;
  ctx.fillStyle = '#3a2c1e';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(-18 + legSwing, -58, 14, 58);
  ctx.strokeRect(-18 + legSwing, -58, 14, 58);
  ctx.fillRect(4 - legSwing, -58, 14, 58);
  ctx.strokeRect(4 - legSwing, -58, 14, 58);
  // Apron body.
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(-34, -58);
  ctx.lineTo(34, -58);
  ctx.lineTo(44, -150);
  ctx.lineTo(-44, -150);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Cream shirt and collar.
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(-30, -150);
  ctx.lineTo(30, -150);
  ctx.lineTo(24, -185);
  ctx.lineTo(-24, -185);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Brass buttons.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, -130, 4, 0, Math.PI * 2);
  ctx.arc(0, -105, 4, 0, Math.PI * 2);
  ctx.fill();
  // Arm and brass tray, held out in front.
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(20, -170);
  ctx.quadraticCurveTo(52, -150, 58, -128);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(62, -128, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Head.
  ctx.translate(0, bob);
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(0, -215, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Hair cap.
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.arc(0, -222, 30, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-30, -228, 60, 10);
  // Eyes and smile.
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(-11, -214, 3.5, 0, Math.PI * 2);
  ctx.arc(11, -214, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -204, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawMarlo(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawShadow(ctx, 0, 2, 50);
  // Long amber coat.
  ctx.fillStyle = PALETTE.amber;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(30, 0);
  ctx.lineTo(38, -130);
  ctx.lineTo(-38, -130);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Coat tails and buttons.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, -105, 4, 0, Math.PI * 2);
  ctx.arc(0, -80, 4, 0, Math.PI * 2);
  ctx.arc(0, -55, 4, 0, Math.PI * 2);
  ctx.fill();
  // Pocket watch chain.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-20, -120);
  ctx.quadraticCurveTo(0, -100, 18, -118);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(18, -112, 7, 0, Math.PI * 2);
  ctx.stroke();
  // Head.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(0, -158, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Tall top hat.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(-22, -218, 44, 48);
  ctx.strokeRect(-22, -218, 44, 48);
  ctx.fillRect(-32, -174, 64, 8);
  ctx.strokeRect(-32, -174, 64, 8);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-22, -182, 44, 7);
  // Spring-wound moustache.
  ctx.strokeStyle = '#f2ead8';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -146);
  ctx.quadraticCurveTo(-20, -138, -28, -150);
  ctx.moveTo(4, -146);
  ctx.quadraticCurveTo(20, -138, 28, -150);
  ctx.stroke();
  // Eyes.
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(-11, -164, 3.5, 0, Math.PI * 2);
  ctx.arc(11, -164, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCustomer(ctx, c, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawShadow(ctx, 0, 2, 48);
  // Seated body.
  ctx.fillStyle = c.color;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(40, -95);
  ctx.lineTo(-40, -95);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Head.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(0, -122, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(-10, -124, 3, 0, Math.PI * 2);
  ctx.arc(10, -124, 3, 0, Math.PI * 2);
  ctx.fill();
  if (c.id === 'watchman') {
    // Flat cap and sleepy eyes, lantern at his side.
    ctx.fillStyle = '#1c2f45';
    ctx.beginPath();
    ctx.arc(0, -138, 26, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-28, -140, 56, 7);
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeRect(-28, -140, 56, 7);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-16, -124);
    ctx.lineTo(-4, -124);
    ctx.moveTo(4, -124);
    ctx.lineTo(16, -124);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(44, -40, 16, 22);
    ctx.strokeRect(44, -40, 16, 22);
    ctx.fillStyle = 'rgba(255, 210, 110, 0.9)';
    ctx.beginPath();
    ctx.arc(52, -29, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (c.id === 'postman') {
    // Red cap, satchel strap, rosy cheeks.
    ctx.fillStyle = PALETTE.red;
    ctx.beginPath();
    ctx.arc(0, -138, 26, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-28, -140, 56, 7);
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeRect(-28, -140, 56, 7);
    ctx.fillStyle = 'rgba(200, 90, 60, 0.6)';
    ctx.beginPath();
    ctx.arc(-16, -114, 6, 0, Math.PI * 2);
    ctx.arc(16, -114, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a2c14';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-32, -95);
    ctx.lineTo(32, -20);
    ctx.stroke();
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(18, -38, 26, 22);
    ctx.strokeRect(18, -38, 26, 22);
  } else {
    // Weaver: grey bun, round glasses, purple shawl.
    ctx.fillStyle = '#c9c2b8';
    ctx.beginPath();
    ctx.arc(0, -150, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-10, -124, 8, 0, Math.PI * 2);
    ctx.arc(10, -124, 8, 0, Math.PI * 2);
    ctx.moveTo(-2, -124);
    ctx.lineTo(2, -124);
    ctx.stroke();
    ctx.fillStyle = '#7a5a8a';
    ctx.beginPath();
    ctx.moveTo(-40, -95);
    ctx.quadraticCurveTo(0, -70, 40, -95);
    ctx.lineTo(30, -60);
    ctx.quadraticCurveTo(0, -42, -30, -60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// ---- scene assembly ---------------------------------------
// Draw one frame of the current room: background, glows,
// characters, steam, then the dialogue and panels.

function drawScene(ctx, now) {
  const roomId = G.room;
  drawBackground(ctx, roomId);
  if (roomId === 'shop') {
    drawPantryDoor(ctx, now);
    drawClockHands(ctx, now);
  }
  drawHotspotGlows(ctx, roomId, now);
  if (roomId === 'shop') {
    const c = currentCustomer();
    if (c) {
      drawCustomer(ctx, c, c.seat.x, c.seat.y, 1.15);
    }
    drawMarlo(ctx, 775, 560, 1.1);
  }
  if (roomId === 'pantry') {
    drawSteam(ctx, 905, 380, now);
    if (PUZZLE.brewed) drawSteam(ctx, 905, 330, now);
  }
  drawPip(ctx, PIP.x, PIP.y, PIP.scale, PIP.walking || PIP.poseWalk, PIP.bobPhase, PIP.facing);
  if (roomId === 'pantry' && PUZZLE.chestUnlocked) {
    // The open chest glows faintly once unlocked.
    ctx.save();
    ctx.fillStyle = 'rgba(232, 190, 90, 0.18)';
    ctx.fillRect(400, 420, 390, 200);
    ctx.restore();
  }
}

// ---- dialogue box -----------------------------------------
function drawDialogueBox(ctx) {
  if (!DIALOGUE.visible) return;
  ctx.save();
  const x = 90;
  const y = 540;
  const w = 1100;
  const h = 148;
  ctx.fillStyle = 'rgba(28, 20, 10, 0.94)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(DIALOGUE.speaker, x + 24, y + 34);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = PALETTE.cream;
  const lines = wrapText(ctx, DIALOGUE.text, w - 48);
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], x + 24, y + 66 + i * 26);
  }
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = 'rgba(242, 227, 194, 0.7)';
  ctx.fillText('Click to continue \u25b8', x + w - 190, y + h - 16);
  // Skip button.
  const skip = { x: x + w - 84, y: y + 12, w: 66, h: 26 };
  G.skipButton = skip;
  ctx.fillStyle = 'rgba(217, 164, 65, 0.25)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(skip.x, skip.y, skip.w, skip.h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('Skip', skip.x + 18, skip.y + 18);
  ctx.restore();
}

// ---- choice menu ------------------------------------------
function drawChoiceMenu(ctx) {
  if (G.mode !== 'choice' || !G.choice) return;
  ctx.save();
  const panel = { x: 330, y: 170, w: 620, h: 420 };
  ctx.fillStyle = 'rgba(10, 8, 4, 0.45)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(28, 20, 10, 0.97)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(G.choice.title, panel.x + 30, panel.y + 48);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '16px Georgia, serif';
  const sub = wrapText(ctx, G.choice.subtitle, panel.w - 60);
  for (let i = 0; i < sub.length; i++) {
    ctx.fillText(sub[i], panel.x + 30, panel.y + 80 + i * 22);
  }
  G.choiceButtons = [];
  const opts = G.choice.options;
  for (let i = 0; i < opts.length; i++) {
    const b = {
      x: panel.x + 30,
      y: panel.y + 130 + i * 82,
      w: panel.w - 60,
      h: 64,
      id: opts[i].id
    };
    G.choiceButtons.push(b);
    ctx.fillStyle = 'rgba(217, 164, 65, 0.16)';
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(opts[i].name, b.x + 20, b.y + 28);
    ctx.fillStyle = 'rgba(242, 227, 194, 0.75)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(opts[i].hint, b.x + 20, b.y + 50);
  }
  ctx.restore();
}

// ---- clock panel ------------------------------------------
function drawClockPanel(ctx) {
  if (G.mode !== 'clock') return;
  ctx.save();
  const panel = { x: 330, y: 150, w: 620, h: 460 };
  ctx.fillStyle = 'rgba(10, 8, 4, 0.5)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(28, 20, 10, 0.97)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('The Giant Clock', panel.x + 30, panel.y + 48);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '16px Georgia, serif';
  const sub = wrapText(ctx,
    'Three cogs, three customers. Turn the hands in the order they came to the shop.',
    panel.w - 60);
  for (let i = 0; i < sub.length; i++) {
    ctx.fillText(sub[i], panel.x + 30, panel.y + 80 + i * 22);
  }
  // Order dots: filled for each correct pick so far.
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(panel.x + 44 + i * 30, panel.y + 135, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < PUZZLE.clockPicked.length ? PALETTE.amber : 'rgba(242,227,194,0.25)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.stroke();
  }
  // A wrong pick leaves its hint under the dots.
  if (G.clockHint) {
    ctx.fillStyle = '#e8a08a';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(G.clockHint, panel.x + 30, panel.y + 162);
  }
  G.clockButtons = [];
  for (let i = 0; i < CUSTOMERS.length; i++) {
    const c = CUSTOMERS[i];
    const b = {
      x: panel.x + 30,
      y: panel.y + 180 + i * 82,
      w: panel.w - 60,
      h: 64,
      id: c.id
    };
    G.clockButtons.push(b);
    ctx.fillStyle = 'rgba(217, 164, 65, 0.16)';
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.arc(b.x + 34, b.y + 32, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(c.name, b.x + 62, b.y + 38);
  }
  ctx.restore();
}

// ---- inventory strip --------------------------------------
function drawInventoryStrip(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(23, 16, 8, 0.92)';
  ctx.fillRect(0, 700, 1280, 100);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 700, 1280, 2);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 16, 750);
  const slots = inventorySlots();
  for (const s of slots) {
    const selected = INVENTORY.selected === s.id;
    ctx.fillStyle = selected ? 'rgba(217, 164, 65, 0.35)' : 'rgba(242, 227, 194, 0.08)';
    ctx.strokeStyle = selected ? PALETTE.amber : 'rgba(217, 164, 65, 0.5)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(s.x, s.y, s.w, s.h, 8);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, s.id, s.x + s.w / 2, s.y + 30, 1);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[s.id].name, s.x + s.w / 2, s.y + 62);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

// ---- title and end screens --------------------------------
function drawTitleScreen(ctx, now) {
  drawBackground(ctx, 'shop');
  drawMarlo(ctx, 775, 560, 1);
  drawPip(ctx, 480, 660, 1, false, 0, 1);
  ctx.fillStyle = 'rgba(10, 8, 4, 0.55)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('Marlo\u2019s Clockwork', 640, 250);
  ctx.fillText('Tea Shop', 640, 315);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Three customers. Three stories. One tea each — brewed from what they tell you.',
    640, 365);
  ctx.fillStyle = 'rgba(242, 227, 194, 0.85)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('2 rooms  \u00b7  9 hotspots  \u00b7  3 customers  \u00b7  25 remembered lines  \u00b7  2 endings',
    640, 400);
  const pulse = 0.6 + 0.4 * Math.sin(now / 400);
  ctx.fillStyle = 'rgba(242, 227, 194, ' + pulse.toFixed(3) + ')';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Click to open the shop', 640, 480);
  ctx.restore();
}

function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
}

function drawEndScreen(ctx, now) {
  const win = G.mode === 'win';
  ctx.fillStyle = 'rgba(10, 8, 4, 0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.save();
  const panel = { x: 290, y: 150, w: 700, h: 470 };
  ctx.fillStyle = 'rgba(28, 20, 10, 0.97)';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = win ? PALETTE.amber : '#c96a4a';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(win ? 'THE SHOP REMEMBERS YOU' : 'THE SHOP CLOSES EARLY',
    640, panel.y + 80);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '19px Georgia, serif';
  const lines = win
    ? ['Twelve chimes. Every story heard, every tea right.',
      'Marlo writes your name in the shop\u2019s book — in ink that never fades.']
    : ['Three mistakes, written down in Marlo\u2019s book.',
      'The lamps go out early tonight. Tomorrow, listen first.'];
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], 640, panel.y + 130 + i * 30);
  }
  const stats = [
    'Teas served: ' + PUZZLE.servedCount + '/3',
    'Memories kept: ' + PUZZLE.memory + '/3',
    'Clicks: ' + G.clicks,
    'Time: ' + formatTime((G.endTime || Date.now()) - G.startTime)
  ];
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  for (let i = 0; i < stats.length; i++) {
    ctx.fillText(stats[i], 640, panel.y + 220 + i * 32);
  }
  const btn = { x: 540, y: panel.y + 380, w: 200, h: 52 };
  G.endButton = btn;
  const pulse = 0.7 + 0.3 * Math.sin(now / 400);
  ctx.fillStyle = 'rgba(217, 164, 65, ' + pulse.toFixed(3) + ')';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#171008';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Play again', 640, btn.y + 34);
  ctx.restore();
}
