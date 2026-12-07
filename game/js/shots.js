// shots.js — deterministic demo staging for screenshots.
// ?shot=1..4 poses a real scene through the game's own
// state: no compositing, no borrowed pixels, only the
// game's code rendering a chosen moment.

function placeCursor(x, y, verb) {
  CURSOR.x = x;
  CURSOR.y = y;
  CURSOR.verb = verb;
  CURSOR.hover = null;
}

function applyShot(n) {
  G.shot = n;
  G.mode = 'play';
  G.startTime = Date.now() - 1000 * 60 * 2;
  if (n === 1) {
    // Cover: the shop mid-action. Pip BIG, mid-stride and
    // carrying a steaming cup toward the seated Watchman,
    // Marlo FULLY in frame at the right, the giant spoon-
    // hand clock above them, diamond hotspot markers, one
    // dialogue line, a cup and a key in the strip, and the
    // MEMORY / TEAS / COGS HUD all visible. Nothing clipped.
    G.room = 'shop';
    PIP.x = 430;
    PIP.y = FLOOR_Y;
    PIP.scale = 1.6;
    PIP.facing = -1;
    PIP.walking = false;
    PIP.poseWalk = true;
    PIP.bobPhase = 1.2;
    INVENTORY.items = ['cup', 'key'];
    G.cupRecipe = { tea: 'chamomile', add: 'honey' };
    say(['Marlo: The watchman hasn\u2019t slept since Tuesday\u2026']);
    G.clockReady = false;
    placeCursor(1080, 470, 'Look');
  } else if (n === 2) {
    // The pantry: Pip at the tea chest, kettle steaming,
    // the herb pot, flour sack and basket all marked.
    G.room = 'pantry';
    PIP.x = 480;
    PIP.y = FLOOR_Y;
    PIP.scale = 1.3;
    PIP.facing = 1;
    PIP.walking = false;
    PIP.poseWalk = true;
    PIP.bobPhase = 1.2;
    PUZZLE.chestUnlocked = true;
    PUZZLE.sugarRevealed = true;
    inventoryAdd('chamomile');
    say(['Marlo: Mind the mint, Pip — it grows in the pot now.']);
    placeCursor(905, 380, 'Use');
  } else if (n === 3) {
    // The memory moment: Marlo remembers a wrong serve.
    G.room = 'shop';
    PIP.x = 380;
    PIP.y = FLOOR_Y;
    PIP.scale = 1.3;
    PIP.facing = 1;
    PIP.walking = false;
    PIP.poseWalk = false;
    PUZZLE.memory = 1;
    PUZZLE.lastWrong = 'watchman';
    PUZZLE.memoryLog = ['Watchman: served Mint + Sugar \u2014 needed Chamomile + Honey'];
    showMemoryBanner('MARLO REMEMBERS: you gave the watchman mint \u2014 he stayed up all night');
    BANNER.until = performance.now() + 600000;
    say(['Marlo: Mint again? I wrote it down, Pip. I always write it down.']);
    placeCursor(1080, 470, 'Look');
  } else if (n === 4) {
    // The win screen: twelve chimes, full statistics.
    G.room = 'shop';
    PIP.x = 640;
    PIP.y = FLOOR_Y;
    PIP.scale = 1.1;
    PIP.poseWalk = false;
    PUZZLE.servedCount = 4;
    PUZZLE.tokens = 4;
    PUZZLE.cogsInstalled = 4;
    PUZZLE.memory = 1;
    PUZZLE.successLog = ['watchman', 'postman', 'weaver', 'beekeeper'];
    PUZZLE.clockDone = true;
    G.served = ['watchman', 'postman', 'weaver', 'beekeeper'];
    G.customerIndex = 3;
    INVENTORY.items = ['key', 'tongs'];
    G.clicks = 63;
    G.mode = 'win';
    G.endTime = Date.now();
    G.startTime = Date.now() - (5 * 60 + 41) * 1000;
    placeCursor(640, 660, 'Walk');
  }
}
