// characters.js — Pip, Marlo and the three customers.
// Puppets are drawn from code in one shared palette, with a
// thick dark outline and a silhouette each reader can tell
// apart: tray, tall hat, lantern, satchel, shawl.

const PALETTE = {
  ink: '#241a12',
  amber: '#d9a441',
  brass: '#c9963c',
  cream: '#f2e3c2',
  teal: '#1f4d4a',
  tealDeep: '#16383a',
  skin: '#e8b98a',
  red: '#a8442f',
  purple: '#6b4a7a',
  blue: '#2e4a6b'
};

const CUSTOMERS = [
  {
    id: 'watchman',
    name: 'The Watchman',
    short: 'Watchman',
    color: PALETTE.blue,
    seat: { x: 235, y: 545 },
    hintTea: 'chamomile',
    hintAdd: 'honey',
    intro: [
      'Watchman: I haven\u2019t slept since Tuesday. My eyes feel heavy as sandbags.',
      'Watchman: The night shift ends at dawn, but dawn feels very far away.',
      'Pip: What does a tired watchman need? Something warm, something that lets go.'
    ],
    hint: 'Watchman: Something to help me sleep, please. Not mint — mint keeps me up all night.',
    served: 'Watchman: Ohh… that\u2019s the sleepy one. My eyelids are already giving up. Thank you, Pip.',
    tokenLine: 'Watchman: For you — a cog from my old pocket watch. Marlo collects these, I think.'
  },
  {
    id: 'postman',
    name: 'The Postman',
    short: 'Postman',
    color: PALETTE.red,
    seat: { x: 235, y: 545 },
    hintTea: 'black',
    hintAdd: 'lemon',
    intro: [
      'Postman: Rain all morning, every letter wet, my boots full of puddles.',
      'Postman: My throat is raw from shouting house numbers into the wind.',
      'Pip: He needs something strong and bright — a tea that warms the route.'
    ],
    hint: 'Postman: Something strong, to warm me through — and something sharp for this sore throat.',
    served: 'Postman: Strong and bright! My throat already feels like it can shout again. Thank you, Pip.',
    tokenLine: 'Postman: Take this cog — it fell off the sorting machine, but Marlo will love it.'
  },
  {
    id: 'weaver',
    name: 'The Weaver',
    short: 'Weaver',
    color: PALETTE.purple,
    seat: { x: 235, y: 545 },
    hintTea: 'mint',
    hintAdd: 'sugar',
    intro: [
      'Weaver: My fingers are stiff from the loom, and I keep counting threads in my sleep.',
      'Weaver: I dream of my mint garden, green and cool, behind the old house.',
      'Pip: She needs something fresh from a garden, with a little sweetness to keep weaving.'
    ],
    hint: 'Weaver: Something fresh, like my garden — and a little sweet, to keep my hands going.',
    served: 'Weaver: Mint! Sweet mint! My fingers remember the garden now. Thank you, Pip.',
    tokenLine: 'Weaver: A cog from my grandmother\u2019s loom. Give it to Marlo — he keeps count of such things.'
  }
];

const MARLO_LINES = {
  greet: [
    'Marlo: Ah, Pip. Three customers, three stories. Listen first — the tea comes from the story, never from guessing.',
    'Marlo: The chest is locked. Your brass key opens it. And mind the mint, Pip.'
  ],
  wrongWatchman: 'Marlo: Mint again? I wrote it down, Pip. I always write it down.',
  wrongPostman: 'Marlo: Chamomile for a postman? He fell asleep on his route, Pip. I wrote it down.',
  wrongWeaver: 'Marlo: Black tea for the weaver? Her hands shook all evening. I wrote it down.',
  threeWrong: 'Marlo: That is the third mistake, Pip. The shop closes early tonight. We try again tomorrow.',
  clockHint: 'Marlo: Three cogs! Now the clock — turn its hands in the order they came to us.',
  win: 'Marlo: Twelve chimes. The shop remembers you, Pip. It always will.'
};

// Pip's walk state. Pip walks to a target x, then runs the
// action waiting for him. One click is walk AND use, together.
const PIP = {
  x: 640,
  y: FLOOR_Y,
  targetX: null,
  walking: false,
  facing: 1,
  scale: 1,
  bobPhase: 0,
  lastStep: -1,
  pendingAction: null
};

function pipWalkTo(x, action) {
  PIP.targetX = Math.max(80, Math.min(1200, x));
  PIP.pendingAction = action || null;
  PIP.walking = true;
  PIP.facing = PIP.targetX >= PIP.x ? 1 : -1;
}

function pipUpdate(dt) {
  if (!PIP.walking || PIP.targetX === null) return;
  const dx = PIP.targetX - PIP.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    PIP.x = PIP.targetX;
    PIP.walking = false;
    PIP.targetX = null;
    const action = PIP.pendingAction;
    PIP.pendingAction = null;
    if (action) action();
  } else {
    PIP.x += Math.sign(dx) * step;
    PIP.bobPhase += dt * 14;
    const phase = Math.floor(PIP.bobPhase);
    if (phase !== PIP.lastStep) {
      PIP.lastStep = phase;
      if (phase % 2 === 0) playSfx('step');
    }
  }
}

function pipIsWalking() {
  return PIP.walking;
}
