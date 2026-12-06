// puzzles.js — the tea puzzle, the memory, the clock.
// Every puzzle is solved from the customers' stories, never
// by combining everything with everything: each customer
// hints one tea and one sweetener, and Marlo remembers
// every wrong serve.

const TEAS = [
  { id: 'chamomile', name: 'Chamomile', hint: 'sleepy, golden, soft as dusk' },
  { id: 'mint', name: 'Mint', hint: 'cool and green, straight from a garden' },
  { id: 'black', name: 'Black Tea', hint: 'strong and dark, a wake-up in a cup' }
];

const ADDS = [
  { id: 'honey', name: 'Honey', hint: 'golden and soothing for sore throats' },
  { id: 'sugar', name: 'Sugar', hint: 'a little sweetness to keep hands going' },
  { id: 'lemon', name: 'Lemon Peel', hint: 'sharp and bright, to cut through the cold' }
];

const PUZZLE = {
  tea: null,
  add: null,
  brewed: false,
  chestUnlocked: false,
  tokens: 0,
  memory: 0,
  memoryLog: [],
  servedCount: 0,
  clockPicked: [],
  clockDone: false
};

function currentCustomer() {
  for (let i = 0; i < CUSTOMERS.length; i++) {
    if (!customerServed(CUSTOMERS[i].id)) return CUSTOMERS[i];
  }
  return null;
}

function customerServed(id) {
  return G.served.indexOf(id) >= 0;
}

function allCustomersServed() {
  return CUSTOMERS.every((c) => customerServed(c.id));
}

// Brew the cup: needs one tea and one sweetener, then the
// tongs lift the hot cup from the kettle.
function brewCup() {
  if (!PUZZLE.tea || !PUZZLE.add) {
    const missing = !PUZZLE.tea ? 'a tea from the chest' : 'a sweetener from the rack';
    say(['Pip: The kettle needs ' + missing + ' first.']);
    return;
  }
  PUZZLE.brewed = true;
  inventoryRemove(PUZZLE.tea);
  inventoryRemove(PUZZLE.add);
  inventoryAdd('cup');
  G.cupRecipe = { tea: PUZZLE.tea, add: PUZZLE.add };
  PUZZLE.tea = null;
  PUZZLE.add = null;
  playSfx('pour');
  say(['Pip: A cup of ' + TEAS.find((t) => t.id === G.cupRecipe.tea).name +
    ' with ' + ADDS.find((a) => a.id === G.cupRecipe.add).name + '. Still steaming.']);
}

// Serve the cup to the current customer. Right story, right
// tea: a cog. Wrong: Marlo remembers, and the ribbon grows.
function serveCustomer() {
  const c = currentCustomer();
  if (!c || customerServed(c.id)) return;
  if (!inventoryHas('cup') || !G.cupRecipe) {
    say(c.intro.concat([c.hint]));
    return;
  }
  const right = G.cupRecipe.tea === c.hintTea && G.cupRecipe.add === c.hintAdd;
  inventoryRemove('cup');
  G.cupRecipe = null;
  if (right) {
    G.served.push(c.id);
    PUZZLE.servedCount++;
    PUZZLE.tokens++;
    inventoryAdd('cog');
    playSfx('token');
    say([c.served, c.tokenLine]);
    if (PUZZLE.tokens >= 3) {
      G.clockReady = true;
    }
    nextCustomer();
  } else {
    PUZZLE.memory++;
    PUZZLE.memoryLog.push(c.id);
    playSfx('remember');
    showMemoryBanner(memoryBannerText(c.id));
    say([marloMemoryLine(c.id),
      'Marlo: That is ' + PUZZLE.memory + ' mistake' +
      (PUZZLE.memory > 1 ? 's' : '') + ' I have written down, Pip.']);
    if (PUZZLE.memory >= 3) {
      G.failPending = true;
    }
  }
}

// The giant clock: turn its hands in the order the customers
// came — Watchman, Postman, Weaver. A wrong pick just resets.
function clockPick(customerId) {
  const order = CUSTOMERS.map((c) => c.id);
  const next = order[PUZZLE.clockPicked.length];
  if (customerId === next) {
    PUZZLE.clockPicked.push(customerId);
    G.clockHint = '';
    playSfx('click');
    if (PUZZLE.clockPicked.length === 3) {
      PUZZLE.clockDone = true;
      G.mode = 'win';
      G.endTime = Date.now();
      playSfx('chime');
    }
  } else {
    PUZZLE.clockPicked = [];
    playSfx('remember');
    G.clockHint = 'No \u2014 the hands turn in the order they came to us. Listen to the story again.';
  }
}

function resetPuzzle() {
  PUZZLE.tea = null;
  PUZZLE.add = null;
  PUZZLE.brewed = false;
  PUZZLE.chestUnlocked = false;
  PUZZLE.tokens = 0;
  PUZZLE.memory = 0;
  PUZZLE.memoryLog = [];
  PUZZLE.servedCount = 0;
  PUZZLE.clockPicked = [];
  PUZZLE.clockDone = false;
}
