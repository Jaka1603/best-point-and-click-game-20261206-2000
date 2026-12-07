// dialogue.js — the dialogue queue and Marlo's memory.
// Dialogue advances one line per click, with a Skip button.
// Marlo's memory lines change with what the player did:
// his words are the visible proof that he remembers.

const DIALOGUE = {
  lines: [],
  index: 0,
  visible: false,
  speaker: '',
  text: ''
};

// Say a list of "Speaker: line" strings, one per click.
function say(lines) {
  DIALOGUE.lines = lines.slice();
  DIALOGUE.index = 0;
  DIALOGUE.visible = true;
  dialogueShowCurrent();
}

function dialogueShowCurrent() {
  const raw = DIALOGUE.lines[DIALOGUE.index] || '';
  const cut = raw.indexOf(':');
  if (cut > 0) {
    DIALOGUE.speaker = raw.slice(0, cut);
    DIALOGUE.text = raw.slice(cut + 1).trim();
  } else {
    DIALOGUE.speaker = '';
    DIALOGUE.text = raw;
  }
}

// Advance one line. Returns true while more lines remain.
function dialogueAdvance() {
  if (!DIALOGUE.visible) return false;
  DIALOGUE.index++;
  if (DIALOGUE.index >= DIALOGUE.lines.length) {
    DIALOGUE.visible = false;
    DIALOGUE.lines = [];
    DIALOGUE.index = 0;
    return false;
  }
  dialogueShowCurrent();
  return true;
}

function dialogueHide() {
  DIALOGUE.visible = false;
  DIALOGUE.lines = [];
  DIALOGUE.index = 0;
}

// Marlo's memory line for a wrong serve, per customer.
function marloMemoryLine(customerId) {
  if (customerId === 'watchman') return MARLO_LINES.wrongWatchman;
  if (customerId === 'postman') return MARLO_LINES.wrongPostman;
  if (customerId === 'weaver') return MARLO_LINES.wrongWeaver;
  return MARLO_LINES.wrongBeekeeper;
}

// The in-frame banner text for a wrong serve.
function memoryBannerText(customerId) {
  if (customerId === 'watchman') {
    return 'MARLO REMEMBERS: you gave the watchman mint \u2014 he stayed up all night';
  }
  if (customerId === 'postman') {
    return 'MARLO REMEMBERS: you gave the postman chamomile \u2014 he fell asleep on his route';
  }
  if (customerId === 'weaver') {
    return 'MARLO REMEMBERS: you gave the weaver black tea \u2014 her hands shook all evening';
  }
  return 'MARLO REMEMBERS: you gave the beekeeper chamomile \u2014 he slept into his hives';
}

// The in-frame banner text for a right serve — Marlo
// remembers the good serves too, in green.
function successBannerText(customerId) {
  if (customerId === 'watchman') {
    return 'MARLO REMEMBERS: chamomile + honey \u2014 the watchman finally sleeps';
  }
  if (customerId === 'postman') {
    return 'MARLO REMEMBERS: black tea + lemon \u2014 the postman marches warm';
  }
  if (customerId === 'weaver') {
    return 'MARLO REMEMBERS: mint + sugar \u2014 the weaver\u2019s hands dance again';
  }
  return 'MARLO REMEMBERS: black tea + honey \u2014 the beekeeper hums with his hives';
}

// Split a long line into wrapped lines for a box of maxWidth.
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur === '' ? w : cur + ' ' + w;
    if (ctx.measureText(test).width > maxWidth && cur !== '') {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur !== '') lines.push(cur);
  return lines;
}
