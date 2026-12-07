// main.js — boot, game loop, input, and the actions that
// hotspots perform when Pip reaches them. One click is
// walk AND use, together: Pip walks to the hotspot, then
// the action runs the moment he arrives.

const G = {
  room: 'shop',
  mode: 'title',
  customerIndex: 0,
  talked: {},
  served: [],
  cupRecipe: null,
  clockReady: false,
  failPending: false,
  clicks: 0,
  startTime: 0,
  endTime: 0,
  choice: null,
  clockHint: '',
  choiceButtons: [],
  clockButtons: [],
  skipButton: null,
  endButton: null,
  shot: 0
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resetGame() {
  G.room = 'shop';
  G.mode = 'play';
  G.customerIndex = 0;
  G.talked = {};
  G.served = [];
  G.cupRecipe = null;
  G.clockReady = false;
  G.failPending = false;
  G.clicks = 0;
  G.startTime = Date.now();
  G.endTime = 0;
  G.choice = null;
  G.clockHint = '';
  dialogueHide();
  resetPuzzle();
  INVENTORY.items = ['key', 'tongs'];
  INVENTORY.selected = null;
  PIP.x = 640;
  PIP.y = FLOOR_Y;
  PIP.scale = 1;
  PIP.walking = false;
  PIP.poseWalk = false;
  PIP.targetX = null;
  PIP.pendingAction = null;
  BANNER.text = '';
  say(MARLO_LINES.greet);
}

function nextCustomer() {
  for (let i = 0; i < CUSTOMERS.length; i++) {
    if (!customerServed(CUSTOMERS[i].id)) {
      G.customerIndex = i;
      return CUSTOMERS[i];
    }
  }
  return null;
}

// ---- hotspot actions --------------------------------------
// Each action runs after Pip walks to the hotspot.

function doHotspotAction(h) {
  if (h.action === 'gotoPantry') {
    G.room = 'pantry';
    PIP.x = 200;
    playSfx('click');
    return;
  }
  if (h.action === 'gotoShop') {
    G.room = 'shop';
    PIP.x = 90;
    playSfx('click');
    return;
  }
  if (h.action === 'clock') {
    if (PUZZLE.cogsInstalled < 4 && inventoryHas('cog')) {
      installCog();
    } else if (PUZZLE.cogsInstalled >= 4 && !PUZZLE.clockDone) {
      G.mode = 'clock';
      playSfx('click');
    } else if (PUZZLE.clockDone) {
      say(['Marlo: Twelve chimes, Pip. The shop remembers.']);
    } else {
      say(['Pip: The giant clock. Its hands are spoons — and it wants four cogs fitted, one by one. (' +
        PUZZLE.cogsInstalled + '/4)']);
    }
    return;
  }
  if (h.action === 'marlo') {
    const c = currentCustomer();
    if (PUZZLE.memory > 0 && PUZZLE.lastWrong) {
      say([marloMemoryLine(PUZZLE.lastWrong),
        'Marlo: Listen to the story, Pip. The tea is in the story.']);
    } else if (PUZZLE.successLog.length > 0) {
      say([marloSuccessLine(PUZZLE.successLog[PUZZLE.successLog.length - 1]),
        'Marlo: Keep listening like that, Pip.']);
    } else if (c) {
      say(MARLO_LINES.greet);
    }
    return;
  }
  if (h.action === 'customer') {
    const c = currentCustomer();
    if (!c) {
      say(['Marlo: Everyone is served, Pip. The clock is waiting.']);
      return;
    }
    if (inventoryHas('cup')) {
      serveCustomer();
      return;
    }
    if (PUZZLE.tea || PUZZLE.add) {
      say(['Pip: The cup is not ready yet. ' +
        (PUZZLE.tea ? '' : 'I still need a tea — the chest, or the mint in the pantry pot. ') +
        (PUZZLE.add ? '' : 'I still need a sweetener from the pantry. ')]);
      return;
    }
    // First talk: the story. Talk again: a deeper beat of
    // the same story, and the hint told once more.
    if (!G.talked[c.id]) {
      G.talked[c.id] = true;
      say(c.intro.concat([c.hint]));
    } else {
      say(c.askAgain.concat([c.hintRepeat]));
    }
    return;
  }
  if (h.action === 'menu') {
    say(['Pip: Chamomile for sleep, mint for gardens, black tea for cold mornings.',
      'Pip: Honey soothes, sugar sweetens, lemon brightens. Marlo says: no guessing.']);
    return;
  }
  if (h.action === 'window') {
    say(['Pip: Rain on the glass. Somewhere out there, the watchman\u2019s street is still awake.']);
    return;
  }
  if (h.action === 'teaChest') {
    if (!PUZZLE.chestUnlocked) {
      if (inventoryHas('key')) {
        PUZZLE.chestUnlocked = true;
        playSfx('pickup');
        say(['Pip: The brass key turns. The chest opens — and the whole pantry smells of tea.']);
      } else {
        say(['Pip: Locked. It needs a brass key.']);
      }
      return;
    }
    if (PUZZLE.tea) {
      say(['Pip: I already picked ' + TEAS.find((t) => t.id === PUZZLE.tea).name + '.']);
      return;
    }
    G.choice = {
      kind: 'tea',
      title: 'Pick a tea',
      subtitle: 'The chest holds chamomile and black tea. The mint grows in the herb pot by the sill.',
      options: TEAS.filter((t) => t.id !== 'mint')
    };
    G.mode = 'choice';
    playSfx('click');
    return;
  }
  if (h.action === 'herbPot') {
    if (PUZZLE.tea) {
      say(['Pip: I already picked ' + TEAS.find((t) => t.id === PUZZLE.tea).name + '.']);
      return;
    }
    PUZZLE.tea = 'mint';
    inventoryAdd('mint');
    playSfx('pickup');
    say(['Pip: Fresh mint leaves, picked from the pot. Cool and green, straight from a garden.']);
    return;
  }
  if (h.action === 'flourSack') {
    if (!PUZZLE.sugarRevealed) {
      PUZZLE.sugarRevealed = true;
      playSfx('pickup');
      say(['Pip: Behind the flour sack — the missing sugar tin! Marlo hid it from the mice.']);
      return;
    }
    if (PUZZLE.add) {
      say(['Pip: I already picked ' + ADDS.find((a) => a.id === PUZZLE.add).name + '.']);
      return;
    }
    PUZZLE.add = 'sugar';
    inventoryAdd('sugar');
    playSfx('pickup');
    say(['Pip: A scoop of sugar from the hidden tin. A little sweetness, kept safe.']);
    return;
  }
  if (h.action === 'fruitBasket') {
    if (PUZZLE.add) {
      say(['Pip: I already picked ' + ADDS.find((a) => a.id === PUZZLE.add).name + '.']);
      return;
    }
    PUZZLE.add = 'lemon';
    inventoryAdd('lemon');
    playSfx('pickup');
    say(['Pip: Lemon peel from the basket. Sharp and bright, to cut through the cold.']);
    return;
  }
  if (h.action === 'clothShelf') {
    if (inventoryHas('cloth')) {
      say(['Pip: I already have a linen cloth.']);
      return;
    }
    inventoryAdd('cloth');
    playSfx('pickup');
    say(['Pip: A clean linen cloth. Soft enough to polish brass without a scratch.']);
    return;
  }
  if (h.action === 'spiceRack') {
    if (PUZZLE.add) {
      say(['Pip: I already picked ' + ADDS.find((a) => a.id === PUZZLE.add).name + '.']);
      return;
    }
    const rackOptions = ADDS.filter((a) => a.id === 'honey' ||
      (a.id === 'sugar' && PUZZLE.sugarRevealed));
    G.choice = {
      kind: 'add',
      title: 'Pick a sweetener',
      subtitle: PUZZLE.sugarRevealed
        ? 'Honey and the found sugar. Lemons live in the fruit basket.'
        : 'Only honey sits here — the sugar tin is missing, and lemons live in the fruit basket.',
      options: rackOptions
    };
    G.mode = 'choice';
    playSfx('click');
    return;
  }
  if (h.action === 'kettle') {
    if (inventoryHas('cup')) {
      say(['Pip: The cup is already brewed and waiting.']);
      return;
    }
    brewCup();
    return;
  }
  // A plain look: the hotspot's own line.
  say(['Pip: ' + h.look]);
}

function clickHotspot(h) {
  const p = hotspotStandPoint(h);
  // Clicking a hotspot with an item selected uses the item
  // there — walk and use at once.
  if (INVENTORY.selected === 'key' && h.id === 'teaChest') {
    pipWalkTo(p.x, () => doHotspotAction(h));
    return;
  }
  if (INVENTORY.selected === 'cup' && h.id === 'customer') {
    pipWalkTo(p.x, () => doHotspotAction(h));
    INVENTORY.selected = null;
    return;
  }
  pipWalkTo(p.x, () => doHotspotAction(h));
}

// ---- input -------------------------------------------------

function canvasPoint(e) {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (1280 / r.width);
  const y = (e.clientY - r.top) * (800 / r.height);
  return { x: x, y: y };
}

function pointInRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPoint(e);
  CURSOR.x = p.x;
  CURSOR.y = p.y;
  if (G.mode === 'play') {
    CURSOR.hover = hotspotAt(G.room, p.x, p.y);
    CURSOR.verb = cursorVerbFor(CURSOR.hover);
  } else {
    CURSOR.hover = null;
    CURSOR.verb = 'Walk';
  }
});

canvas.addEventListener('click', (e) => {
  audioEnsure();
  G.clicks++;
  const p = canvasPoint(e);
  if (G.mode === 'title') {
    resetGame();
    playSfx('chime');
    return;
  }
  if (G.mode === 'win' || G.mode === 'fail') {
    if (pointInRect(p.x, p.y, G.endButton)) resetGame();
    return;
  }
  if (G.mode === 'choice') {
    for (const b of G.choiceButtons) {
      if (pointInRect(p.x, p.y, b)) {
        if (G.choice.kind === 'tea') {
          PUZZLE.tea = b.id;
          inventoryAdd(b.id);
        } else {
          PUZZLE.add = b.id;
          inventoryAdd(b.id);
        }
        G.choice = null;
        G.mode = 'play';
        playSfx('pickup');
        return;
      }
    }
    return;
  }
  if (G.mode === 'clock') {
    for (const b of G.clockButtons) {
      if (pointInRect(p.x, p.y, b)) {
        clockPick(b.id);
        if (G.mode === 'win') dialogueHide();
        return;
      }
    }
    return;
  }
  // Play mode.
  if (DIALOGUE.visible) {
    if (pointInRect(p.x, p.y, G.skipButton)) {
      dialogueHide();
      if (G.failPending) {
        G.failPending = false;
        G.mode = 'fail';
        G.endTime = Date.now();
        playSfx('fail');
      }
      return;
    }
    dialogueAdvance();
    if (!DIALOGUE.visible && G.failPending) {
      G.failPending = false;
      G.mode = 'fail';
      G.endTime = Date.now();
      playSfx('fail');
    }
    return;
  }
  const slot = inventorySlotAt(p.x, p.y);
  if (slot) {
    // Clicking a second item with one selected tries to
    // combine them — cloth on a rusty cog, tongs on a jar.
    if (INVENTORY.selected && INVENTORY.selected !== slot.id &&
      tryCombine(INVENTORY.selected, slot.id)) {
      return;
    }
    inventorySelect(slot.id);
    return;
  }
  const h = hotspotAt(G.room, p.x, p.y);
  if (h) {
    clickHotspot(h);
    return;
  }
  // Empty floor: just walk there.
  pipWalkTo(p.x, null);
});

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  INVENTORY.selected = null;
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    INVENTORY.selected = null;
    if (G.mode === 'choice') {
      G.choice = null;
      G.mode = 'play';
    } else if (G.mode === 'clock') {
      G.mode = 'play';
    }
  }
  if (e.key === ' ' && DIALOGUE.visible) {
    dialogueAdvance();
    e.preventDefault();
  }
  if (e.key >= '1' && e.key <= '9') {
    const i = parseInt(e.key, 10) - 1;
    if (i < INVENTORY.items.length) inventorySelect(INVENTORY.items[i]);
  }
});

// ---- loop ---------------------------------------------------

let lastT = 0;

function frame(t) {
  const now = performance.now();
  const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
  lastT = t;
  if (G.mode === 'play' || G.mode === 'choice' || G.mode === 'clock') {
    pipUpdate(dt);
  }
  ctx.clearRect(0, 0, 1280, 800);
  if (G.mode === 'title') {
    drawTitleScreen(ctx, now);
  } else {
    drawScene(ctx, now);
    drawDialogueBox(ctx);
    drawChoiceMenu(ctx);
    drawClockPanel(ctx);
    drawHud(ctx, now);
    drawFooterNumbers(ctx);
    drawInventoryStrip(ctx);
    if (G.mode === 'win' || G.mode === 'fail') {
      drawEndScreen(ctx, now);
    }
  }
  drawCursor(ctx);
  if (!window.__shotReady && BG.loaded[G.room]) {
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

function boot() {
  loadBackgrounds();
  const params = new URLSearchParams(window.location.search);
  const shot = parseInt(params.get('shot') || '0', 10);
  if (shot >= 1 && shot <= 4) {
    applyShot(shot);
  }
  window.__gameReady = true;
  requestAnimationFrame(frame);
}

boot();
