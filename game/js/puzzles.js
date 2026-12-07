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
  successLog: [],
  lastWrong: '',
  servedCount: 0,
  cogsInstalled: 0,
  sugarRevealed: false,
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
  const recipe = G.cupRecipe;
  const right = recipe.tea === c.hintTea && recipe.add === c.hintAdd;
  inventoryRemove('cup');
  G.cupRecipe = null;
  if (right) {
    G.served.push(c.id);
    PUZZLE.servedCount++;
    PUZZLE.tokens++;
    PUZZLE.successLog.push(c.id);
    // Each cog arrives with its own small problem to solve.
    if (c.id === 'weaver') inventoryAdd('cogRusty');
    else if (c.id === 'beekeeper') inventoryAdd('honeyJar');
    else inventoryAdd('cog');
    playSfx('token');
    showSuccessBanner(successBannerText(c.id));
    say([c.served, c.tokenLine, marloSuccessLine(c.id)]);
    nextCustomer();
  } else {
    PUZZLE.memory++;
    PUZZLE.lastWrong = c.id;
    const teaName = TEAS.find((t) => t.id === recipe.tea).name;
    const addName = ADDS.find((a) => a.id === recipe.add).name;
    const wantTea = TEAS.find((t) => t.id === c.hintTea).name;
    const wantAdd = ADDS.find((a) => a.id === c.hintAdd).name;
    PUZZLE.memoryLog.push(c.short + ': served ' + teaName + ' + ' + addName +
      ' — needed ' + wantTea + ' + ' + wantAdd);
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

// Combine two inventory items — the game's two-step fixes.
// The linen cloth polishes the weaver's rusty cog clean; the
// sugar tongs fish the beekeeper's cog out of its honey jar.
// Returns true when a combination happened.
function tryCombine(a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'cloth+cogRusty') {
    inventoryRemove('cogRusty');
    inventoryRemove('cloth');
    inventoryAdd('cog');
    INVENTORY.selected = null;
    playSfx('token');
    say(['Pip: The linen cloth takes the rust right off. The weaver\u2019s cog shines like new.']);
    return true;
  }
  if (pair === 'honeyJar+tongs') {
    inventoryRemove('honeyJar');
    inventoryAdd('cog');
    INVENTORY.selected = null;
    playSfx('token');
    say(['Pip: The sugar tongs grip, twist — and out comes the beekeeper\u2019s cog, dripping honey.']);
    return true;
  }
  return false;
}

// Fit one clean cog into the giant clock. The clock only
// opens its order puzzle once all four cogs are turning.
function installCog() {
  if (!inventoryHas('cog')) {
    say(['Pip: No clean cog to fit. A rusty one will not turn, and one in honey will not either.']);
    return;
  }
  inventoryRemove('cog');
  INVENTORY.selected = null;
  PUZZLE.cogsInstalled++;
  playSfx('token');
  if (PUZZLE.cogsInstalled >= 4) {
    G.clockReady = true;
    say(['Pip: The fourth cog clicks home. The whole clock shivers awake.',
      MARLO_LINES.clockHint]);
  } else {
    say(['Pip: Cog ' + PUZZLE.cogsInstalled + ' of 4 fitted. The clock ticks a little steadier.']);
  }
}

// The giant clock: turn its hands in the order the customers
// came — Watchman, Postman, Weaver, Beekeeper. A wrong pick
// just resets the hands.
function clockPick(customerId) {
  const order = CUSTOMERS.map((c) => c.id);
  const next = order[PUZZLE.clockPicked.length];
  if (customerId === next) {
    PUZZLE.clockPicked.push(customerId);
    G.clockHint = '';
    playSfx('click');
    if (PUZZLE.clockPicked.length === 4) {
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
  PUZZLE.successLog = [];
  PUZZLE.lastWrong = '';
  PUZZLE.servedCount = 0;
  PUZZLE.cogsInstalled = 0;
  PUZZLE.sugarRevealed = false;
  PUZZLE.clockPicked = [];
  PUZZLE.clockDone = false;
}
