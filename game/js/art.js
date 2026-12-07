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

// Hotspot markers: no debug frames — each hotspot carries
// one small glowing diamond at its anchor point, ringed by
// a soft pulsing circle. Hover makes the diamond grow.
function hotspotAnchor(h) {
  if (h.shape === 'circle') return { x: h.cx, y: h.cy - h.r + 34 };
  return { x: h.x + h.w / 2, y: h.y + Math.min(44, h.h / 3) };
}

function drawHotspotGlows(ctx, roomId, now) {
  const list = SCENES[roomId].hotspots;
  for (let i = 0; i < list.length; i++) {
    const h = list[i];
    const a = hotspotAnchor(h);
    const isHover = CURSOR.hover === h;
    const phase = (now / 1400 + i * 0.23) % 1;
    ctx.save();
    // Soft pulse ring, expanding and fading around the anchor.
    ctx.strokeStyle = 'rgba(232, 190, 90, ' + (0.55 * (1 - phase)).toFixed(3) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(a.x, a.y, 9 + phase * 15, 0, Math.PI * 2);
    ctx.stroke();
    // The diamond itself, warm cream with a golden glow.
    const s = isHover ? 11 : 8.5;
    const bob = Math.sin(now / 420 + i * 1.3) * 2;
    ctx.shadowColor = 'rgba(232, 190, 90, 0.95)';
    ctx.shadowBlur = isHover ? 20 : 12;
    ctx.fillStyle = isHover ? '#ffe9a8' : '#f2e3c2';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - s + bob);
    ctx.lineTo(a.x + s * 0.72, a.y + bob);
    ctx.lineTo(a.x, a.y + s + bob);
    ctx.lineTo(a.x - s * 0.72, a.y + bob);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(a.x, a.y + bob, 2.2, 0, Math.PI * 2);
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
  // Fitted cogs along the clock's lower rim: the gear train
  // fills in visibly, 0/4 to 4/4, as the player installs.
  for (let i = 0; i < 4; i++) {
    const gx = -66 + i * 44;
    const gy = 148;
    const filled = i < PUZZLE.cogsInstalled;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(now / (filled ? 900 : 4000) + i);
    ctx.fillStyle = filled ? PALETTE.brass : 'rgba(120, 100, 70, 0.35)';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2;
      const rr = k % 2 === 0 ? 17 : 12;
      const px = Math.cos(ang) * rr;
      const py = Math.sin(ang) * rr;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#171008';
    ctx.fill();
    ctx.restore();
  }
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
  const g = ctx.createRadialGradient(x, y, 2, x, y, w);
  g.addColorStop(0, 'rgba(10, 8, 4, 0.42)');
  g.addColorStop(0.7, 'rgba(10, 8, 4, 0.22)');
  g.addColorStop(1, 'rgba(10, 8, 4, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, w, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A painted head: gradient skin, ears, then a detailed face —
// white eyes with dark pupils and a catchlight, arched brows,
// a nose line, rosy cheeks and an expressive mouth. The mood
// picks the brow angle and the mouth curve.
function drawHeadBase(ctx, r, skinLight, skinDark) {
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, skinLight);
  g.addColorStop(1, skinDark);
  ctx.fillStyle = g;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(-r - 2, 2, r * 0.22, 0, Math.PI * 2);
  ctx.arc(r + 2, 2, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawFace(ctx, r, mood) {
  const ey = -r * 0.08;
  const ex = r * 0.38;
  // Eye whites.
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(s * ex, ey, r * 0.17, r * 0.21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Pupil and catchlight.
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(s * ex, ey + 1, r * 0.085, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s * ex + 2, ey - 2, r * 0.032, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brows: raised for kindly, slanted for stern, low for sleepy.
  ctx.strokeStyle = '#4a2c14';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const browLift = mood === 'sleepy' ? 3 : -3;
  const browTilt = mood === 'stern' ? 4 : 0;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * ex - r * 0.17, ey - r * 0.34 + browLift + (s < 0 ? browTilt : -browTilt) * 0);
    ctx.quadraticCurveTo(s * ex, ey - r * 0.44 + browLift - browTilt * s * 0.4,
      s * ex + r * 0.17, ey - r * 0.34 + browLift);
    ctx.stroke();
  }
  // Nose.
  ctx.strokeStyle = 'rgba(120, 70, 30, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1, ey + r * 0.12);
  ctx.quadraticCurveTo(4, ey + r * 0.3, 0, ey + r * 0.36);
  ctx.stroke();
  // Cheeks.
  ctx.fillStyle = 'rgba(214, 110, 70, 0.35)';
  ctx.beginPath();
  ctx.arc(-r * 0.55, ey + r * 0.34, r * 0.16, 0, Math.PI * 2);
  ctx.arc(r * 0.55, ey + r * 0.34, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  // Mouth: smile, small o for sleepy, flat for stern.
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  if (mood === 'sleepy') {
    ctx.arc(0, ey + r * 0.58, r * 0.09, 0, Math.PI * 2);
    ctx.stroke();
  } else if (mood === 'stern') {
    ctx.moveTo(-r * 0.18, ey + r * 0.6);
    ctx.lineTo(r * 0.18, ey + r * 0.6);
    ctx.stroke();
  } else {
    ctx.arc(0, ey + r * 0.42, r * 0.3, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
}

function drawPip(ctx, x, y, scale, walking, bobPhase, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  const bob = walking ? Math.sin(bobPhase) * 4 : Math.sin(bobPhase * 0.2) * 1.5;
  drawShadow(ctx, 0, 2, 58);
  // Shoes and trousers, shaded with a warm gradient.
  const legSwing = walking ? Math.sin(bobPhase) * 10 : 0;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  for (const s of [-1, 1]) {
    const lx = s < 0 ? -18 + legSwing : 4 - legSwing;
    const lg = ctx.createLinearGradient(lx, -58, lx + 14, 0);
    lg.addColorStop(0, '#4a3623');
    lg.addColorStop(1, '#2c1e11');
    ctx.fillStyle = lg;
    ctx.fillRect(lx, -58, 14, 52);
    ctx.strokeRect(lx, -58, 14, 52);
    ctx.fillStyle = '#1d130a';
    ctx.beginPath();
    ctx.ellipse(lx + 7, -3, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Teal coat body with gradient shade and a cream apron.
  const bg = ctx.createLinearGradient(-44, -190, 44, -50);
  bg.addColorStop(0, '#2a6a63');
  bg.addColorStop(0.55, PALETTE.teal);
  bg.addColorStop(1, PALETTE.tealDeep);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(-34, -52);
  ctx.lineTo(34, -52);
  ctx.lineTo(44, -152);
  ctx.lineTo(-44, -152);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#efdfba';
  ctx.beginPath();
  ctx.moveTo(-24, -148);
  ctx.lineTo(24, -148);
  ctx.lineTo(28, -60);
  ctx.lineTo(-28, -60);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Apron pocket, waist strap and brass buttons.
  ctx.strokeStyle = 'rgba(36, 26, 18, 0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-13, -96, 26, 20);
  ctx.beginPath();
  ctx.moveTo(-44, -118);
  ctx.lineTo(44, -118);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  for (const by of [-136, -126]) {
    ctx.beginPath();
    ctx.arc(0, by + 10, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Cream shirt, collar and red neckerchief.
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, -152);
  ctx.lineTo(30, -152);
  ctx.lineTo(23, -186);
  ctx.lineTo(-23, -186);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.red;
  ctx.beginPath();
  ctx.moveTo(-12, -184);
  ctx.lineTo(12, -184);
  ctx.lineTo(0, -164);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Arm and brass tray, held out in front — with the cup
  // and its steam when Pip is carrying one.
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(20, -168);
  ctx.quadraticCurveTo(50, -152, 56, -130);
  ctx.stroke();
  ctx.strokeStyle = '#d9a06a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(20, -168);
  ctx.quadraticCurveTo(50, -152, 56, -130);
  ctx.stroke();
  const tg = ctx.createLinearGradient(28, -136, 96, -120);
  tg.addColorStop(0, '#e5bc6a');
  tg.addColorStop(1, '#a87c2c');
  ctx.fillStyle = tg;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(62, -128, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (typeof inventoryHas === 'function' && inventoryHas('cup')) {
    ctx.fillStyle = '#f7ecd2';
    ctx.beginPath();
    ctx.moveTo(48, -146);
    ctx.lineTo(76, -146);
    ctx.lineTo(72, -130);
    ctx.lineTo(52, -130);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a5a28';
    ctx.beginPath();
    ctx.ellipse(62, -146, 14, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head with a detailed face and a swept brown fringe.
  ctx.translate(0, bob);
  ctx.save();
  ctx.translate(0, -216);
  drawHeadBase(ctx, 30, '#f4cd9c', '#dd9f66');
  drawFace(ctx, 30, 'kind');
  const hg = ctx.createLinearGradient(-30, -34, 30, -6);
  hg.addColorStop(0, '#6b4423');
  hg.addColorStop(1, '#3c2310');
  ctx.fillStyle = hg;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -4, 30, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(18, -16, 4, -20);
  ctx.quadraticCurveTo(-12, -24, -30, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawMarlo(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawShadow(ctx, 0, 2, 54);
  // Long amber coat with gradient shade and a dark hem.
  const cg = ctx.createLinearGradient(-38, -140, 38, 0);
  cg.addColorStop(0, '#eec25e');
  cg.addColorStop(0.5, PALETTE.amber);
  cg.addColorStop(1, '#a8742a');
  ctx.fillStyle = cg;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-32, 0);
  ctx.lineTo(32, 0);
  ctx.lineTo(40, -132);
  ctx.lineTo(-40, -132);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(90, 55, 15, 0.5)';
  ctx.fillRect(-33, -14, 66, 8);
  // Teal waistcoat panel, brass buttons, watch chain.
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(-13, -132);
  ctx.lineTo(13, -132);
  ctx.lineTo(9, -60);
  ctx.lineTo(-9, -60);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.4;
  for (const by of [-112, -90, -68]) {
    ctx.beginPath();
    ctx.arc(0, by, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeStyle = '#e5bc6a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-24, -122);
  ctx.quadraticCurveTo(0, -98, 20, -120);
  ctx.stroke();
  ctx.fillStyle = '#f2e3c2';
  ctx.beginPath();
  ctx.arc(20, -112, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(20, -112);
  ctx.lineTo(20, -117);
  ctx.moveTo(20, -112);
  ctx.lineTo(24, -110);
  ctx.stroke();
  // Head with a detailed stern-kindly face.
  ctx.save();
  ctx.translate(0, -160);
  drawHeadBase(ctx, 28, '#f4cd9c', '#dd9f66');
  drawFace(ctx, 28, 'stern');
  // Grey side hair.
  ctx.fillStyle = '#c9c2b8';
  ctx.beginPath();
  ctx.arc(-27, -6, 7, 0, Math.PI * 2);
  ctx.arc(27, -6, 7, 0, Math.PI * 2);
  ctx.fill();
  // Spring-wound moustache, drawn over the mouth.
  ctx.strokeStyle = '#f7f1e2';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, 13);
  ctx.quadraticCurveTo(-18, 22, -30, 9);
  ctx.quadraticCurveTo(-34, 4, -29, 2);
  ctx.moveTo(3, 13);
  ctx.quadraticCurveTo(18, 22, 30, 9);
  ctx.quadraticCurveTo(34, 4, 29, 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(160, 150, 130, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-3, 13);
  ctx.quadraticCurveTo(-18, 20, -28, 10);
  ctx.moveTo(3, 13);
  ctx.quadraticCurveTo(18, 20, 28, 10);
  ctx.stroke();
  // Tall top hat with a brass band and a tiny gear.
  const hg2 = ctx.createLinearGradient(-24, -84, 24, -28);
  hg2.addColorStop(0, '#3a2c1e');
  hg2.addColorStop(1, '#171008');
  ctx.fillStyle = hg2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(-23, -82, 46, 52);
  ctx.strokeRect(-23, -82, 46, 52);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-23, -40, 46, 8);
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.ellipse(0, -28, 36, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(30, -58, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(30, -58, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = '#241a12';
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawCustomer(ctx, c, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawShadow(ctx, 0, 2, 52);
  // Seated body with a two-stop gradient in the customer's
  // own colour, a collar and garment trim.
  const bg2 = ctx.createLinearGradient(-40, -100, 40, 0);
  bg2.addColorStop(0, c.color);
  bg2.addColorStop(1, 'rgba(10, 8, 4, 0.45)');
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(40, -95);
  ctx.lineTo(-40, -95);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = bg2;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(-11, -95);
  ctx.lineTo(11, -95);
  ctx.lineTo(0, -78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, -58, 3.6, 0, Math.PI * 2);
  ctx.arc(0, -38, 3.6, 0, Math.PI * 2);
  ctx.fill();
  // Head with a detailed face; the mood fits the story.
  ctx.save();
  ctx.translate(0, -122);
  const mood = c.id === 'watchman' ? 'sleepy' : (c.id === 'beekeeper' ? 'kind' : 'kind');
  drawHeadBase(ctx, 26, '#f4cd9c', '#dd9f66');
  drawFace(ctx, 26, mood);
  ctx.restore();
  ctx.translate(0, -122);
  if (c.id === 'watchman') {
    // Flat cap, heavy sleepy eyelids, a scarf, and his
    // lantern glowing at his side (body coords: +122).
    const cg2 = ctx.createLinearGradient(-26, -26, 26, 0);
    cg2.addColorStop(0, '#33507a');
    cg2.addColorStop(1, '#16283f');
    ctx.fillStyle = cg2;
    ctx.beginPath();
    ctx.arc(0, -14, 26, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-30, -17, 60, 7);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-30, -17, 60, 7);
    // Eyelids half-closed over the eyes.
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-17, -3);
    ctx.lineTo(-3, -3);
    ctx.moveTo(3, -3);
    ctx.lineTo(17, -3);
    ctx.stroke();
    // Woollen scarf.
    ctx.fillStyle = '#7a8a99';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-16, 20, 32, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(6, 28, 9, 16);
    ctx.strokeRect(6, 28, 9, 16);
    // Lantern.
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(44, 80, 16, 24);
    ctx.strokeRect(44, 80, 16, 24);
    const lg2 = ctx.createRadialGradient(52, 92, 1, 52, 92, 12);
    lg2.addColorStop(0, 'rgba(255, 225, 140, 1)');
    lg2.addColorStop(1, 'rgba(255, 190, 80, 0.25)');
    ctx.fillStyle = lg2;
    ctx.beginPath();
    ctx.arc(52, 92, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (c.id === 'postman') {
    // Red peaked cap, a brass badge, satchel strap and bag.
    const cg3 = ctx.createLinearGradient(-26, -26, 26, 0);
    cg3.addColorStop(0, '#c65a40');
    cg3.addColorStop(1, '#7e2f1e');
    ctx.fillStyle = cg3;
    ctx.beginPath();
    ctx.arc(0, -14, 26, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-30, -17, 60, 7);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-30, -17, 60, 7);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(0, -22, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a2c14';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-34, 27);
    ctx.lineTo(34, 100);
    ctx.stroke();
    const sg = ctx.createLinearGradient(16, 82, 46, 108);
    sg.addColorStop(0, '#8a5a30');
    sg.addColorStop(1, '#54341a');
    ctx.fillStyle = sg;
    ctx.fillRect(16, 82, 28, 24);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(16, 82, 28, 24);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(20, 86, 20, 9);
    ctx.strokeRect(20, 86, 20, 9);
  } else if (c.id === 'weaver') {
    // Grey bun, silver hair, round glasses, fringed shawl.
    ctx.fillStyle = '#d8d2c6';
    ctx.beginPath();
    ctx.arc(0, -30, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
    const hg3 = ctx.createLinearGradient(-26, -26, 26, 4);
    hg3.addColorStop(0, '#ddd6c8');
    hg3.addColorStop(1, '#a89f8e');
    ctx.fillStyle = hg3;
    ctx.beginPath();
    ctx.arc(0, -6, 26, Math.PI * 1.05, Math.PI * 1.95);
    ctx.quadraticCurveTo(0, -18, -26, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a8272';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-10, -2, 9, 0, Math.PI * 2);
    ctx.arc(10, -2, 9, 0, Math.PI * 2);
    ctx.moveTo(-1, -2);
    ctx.lineTo(1, -2);
    ctx.stroke();
    const shg = ctx.createLinearGradient(-40, 24, 40, 84);
    shg.addColorStop(0, '#8a6a9e');
    shg.addColorStop(1, '#543e66');
    ctx.fillStyle = shg;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-40, 26);
    ctx.quadraticCurveTo(0, 52, 40, 26);
    ctx.lineTo(31, 62);
    ctx.quadraticCurveTo(0, 80, -31, 62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(242, 227, 194, 0.6)';
    ctx.lineWidth = 2;
    for (const fx of [-24, -8, 8, 24]) {
      ctx.beginPath();
      ctx.moveTo(fx, 66);
      ctx.lineTo(fx, 76);
      ctx.stroke();
    }
  } else {
    // Beekeeper: wide-brim hat and a dotted veil over the
    // face, a honey-gold smock and one friendly bee.
    const hg4 = ctx.createLinearGradient(-30, -30, 30, -10);
    hg4.addColorStop(0, '#f2e3c2');
    hg4.addColorStop(1, '#cbb27e');
    ctx.fillStyle = hg4;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -18, 40, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-20, -38, 40, 20);
    ctx.strokeRect(-20, -38, 40, 20);
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(-20, -24, 40, 6);
    // The veil: a translucent net from brim to shoulders.
    ctx.fillStyle = 'rgba(247, 241, 226, 0.34)';
    ctx.strokeStyle = 'rgba(90, 75, 50, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-30, -14);
    ctx.lineTo(30, -14);
    ctx.lineTo(34, 34);
    ctx.quadraticCurveTo(0, 44, -34, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(90, 75, 50, 0.5)';
    for (let vy = -6; vy <= 30; vy += 9) {
      for (let vx = -24; vx <= 24; vx += 8) {
        ctx.beginPath();
        ctx.arc(vx + ((vy / 9) % 2) * 4, vy, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Smock pocket with a honey dipper.
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(-12, 74, 24, 18);
    ctx.strokeStyle = '#8a5a28';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, 74);
    ctx.lineTo(10, 60);
    ctx.stroke();
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.arc(11, 57, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // One bee, circling friendly.
    ctx.fillStyle = '#e8c33c';
    ctx.beginPath();
    ctx.ellipse(40, -2, 6, 4.5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(38, -6);
    ctx.lineTo(38, 2);
    ctx.moveTo(43, -5);
    ctx.lineTo(43, 1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.ellipse(37, -9, 4.5, 2.6, -0.5, 0, Math.PI * 2);
    ctx.fill();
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
    if (PUZZLE.sugarRevealed) {
      // The found sugar tin, sitting in front of the sack.
      ctx.save();
      ctx.fillStyle = '#b8b0a0';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.5;
      ctx.fillRect(88, 596, 44, 40);
      ctx.strokeRect(88, 596, 44, 40);
      ctx.fillStyle = PALETTE.amber;
      ctx.fillRect(84, 588, 52, 10);
      ctx.strokeRect(84, 588, 52, 10);
      ctx.fillStyle = '#171008';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('SUGAR', 110, 620);
      ctx.textAlign = 'left';
      ctx.restore();
    }
  }
  drawPip(ctx, PIP.x, PIP.y, PIP.scale, PIP.walking || PIP.poseWalk, PIP.bobPhase, PIP.facing);
  if (typeof inventoryHas === 'function' && inventoryHas('cup')) {
    // Steam curls off the cup on Pip's tray.
    drawSteam(ctx, PIP.x + PIP.facing * 62 * PIP.scale,
      PIP.y - 152 * PIP.scale, now);
  }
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
  const y = 498;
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
  const panel = { x: 330, y: 96, w: 620, h: 580 };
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
    'Four cogs turning, four customers. Turn the hands in the order they came to the shop.',
    panel.w - 60);
  for (let i = 0; i < sub.length; i++) {
    ctx.fillText(sub[i], panel.x + 30, panel.y + 80 + i * 22);
  }
  // Order dots: filled for each correct pick so far.
  for (let i = 0; i < 4; i++) {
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
  ctx.fillText('Four customers. Four stories. One tea each — brewed from what they tell you.',
    640, 365);
  ctx.fillStyle = 'rgba(242, 227, 194, 0.85)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('2 rooms  \u00b7  14 hotspots  \u00b7  4 customers  \u00b7  49 dialogue lines  \u00b7  2 endings',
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
  const panel = { x: 290, y: 120, w: 700, h: 540 };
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
  let statsY = panel.y + 220;
  if (!win && PUZZLE.memoryLog.length > 0) {
    // The fail screen reads Marlo's book aloud: the three
    // mistakes, written out in full, before any retry.
    ctx.fillStyle = '#e8a08a';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('From Marlo\u2019s book — your three mistakes:', 640, panel.y + 205);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '16px Georgia, serif';
    let ly = panel.y + 234;
    for (let i = 0; i < PUZZLE.memoryLog.length; i++) {
      const wrapped = wrapText(ctx, (i + 1) + '. ' + PUZZLE.memoryLog[i], panel.w - 90);
      for (const wl of wrapped) {
        ctx.fillText(wl, 640, ly);
        ly += 22;
      }
      ly += 4;
    }
    statsY = ly + 14;
  }
  const stats = [
    'Teas served: ' + PUZZLE.servedCount + '/4',
    'Cogs fitted: ' + PUZZLE.cogsInstalled + '/4',
    'Memories kept: ' + PUZZLE.memory + '/3',
    'Clicks: ' + G.clicks,
    'Time: ' + formatTime((G.endTime || Date.now()) - G.startTime)
  ];
  if (!win) stats.splice(1, 1);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  for (let i = 0; i < stats.length; i++) {
    ctx.fillText(stats[i], 640, statsY + i * 27);
  }
  const btn = { x: 540, y: panel.y + 466, w: 200, h: 52 };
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
