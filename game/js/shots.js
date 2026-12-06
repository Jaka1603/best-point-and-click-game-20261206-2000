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
    // Cover: the shop mid-action. Pip BIG, walking to the
    // counter, Marlo behind it, the Watchman at his table,
    // the giant spoon-hand clock above them, three hotspots
    // glowing, one dialogue line, two objects in the strip.
    G.room = 'shop';
    PIP.x = 430;
    PIP.y = FLOOR_Y;
    PIP.scale = 1.6;
    PIP.facing = 1;
    PIP.walking = false;
    PIP.poseWalk = true;
    PIP.bobPhase = 1.2;
    say(['Marlo: The watchman hasn\u2019t slept since Tuesday\u2026']);
    G.clockReady = false;
    placeCursor(1150, 500, 'Look');
  } else if (n === 2) {
    // The pantry: Pip at the tea chest, kettle steaming.
    G.room = 'pantry';
    PIP.x = 480;
    PIP.y = FLOOR_Y;
    PIP.scale = 1.3;
    PIP.facing = 1;
    PIP.walking = false;
    PIP.poseWalk = true;
    PIP.bobPhase = 1.2;
    PUZZLE.chestUnlocked = true;
    inventoryAdd('chamomile');
    say(['Marlo: Mind the mint, Pip.']);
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
    PUZZLE.memoryLog = ['watchman'];
    showMemoryBanner('MARLO REMEMBERS: you gave the watchman mint \u2014 he stayed up all night');
    BANNER.until = performance.now() + 600000;
    say(['Marlo: Mint again? I wrote it down, Pip. I always write it down.']);
    placeCursor(1150, 500, 'Look');
  } else if (n === 4) {
    // The win screen: twelve chimes, full statistics.
    G.room = 'shop';
    PIP.x = 640;
    PIP.y = FLOOR_Y;
    PIP.scale = 1.1;
    PIP.poseWalk = false;
    PUZZLE.servedCount = 3;
    PUZZLE.tokens = 3;
    PUZZLE.memory = 1;
    PUZZLE.clockDone = true;
    G.served = ['watchman', 'postman', 'weaver'];
    G.customerIndex = 2;
    INVENTORY.items = ['key', 'tongs', 'cog', 'cog', 'cog'];
    G.clicks = 47;
    G.mode = 'win';
    G.endTime = Date.now();
    G.startTime = Date.now() - (4 * 60 + 12) * 1000;
    placeCursor(640, 660, 'Walk');
  }
}
