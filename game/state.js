// state.js — the one room's facts: items, locks, clues and progress.
export const STAR_CODE = "7294"; // dots in the four chart constellations, left to right
export const DIAL_ANSWER = ["sun", "wave", "moon"]; // the three book titles, top shelf order
export const DIAL_SYMBOLS = ["sun", "wave", "moon", "star"];

export const ITEMS = [
  { id: "screwdriver", name: "Screwdriver" },
  { id: "note", name: "Torn Note" },
  { id: "battery", name: "Clock Battery" },
  { id: "brassKey", name: "Brass Key" },
];

export function freshState() {
  return {
    held: new Set(),
    selected: null,
    modal: null,
    message: "Locked in the tide-keeper's vault. Three locks guard the door — search the room.",
    moves: 0,
    startedAt: Date.now(),
    lastProgressAt: Date.now(),
    hintStep: 0,
    drawerOpen: false,
    clockOpened: false,
    chestOpen: false,
    dial: [3, 0, 1],
    keypadPowered: false,
    keypadEntry: "",
    keypadUnlocked: false,
    escaped: false,
    escapeSeconds: 0,
    shakeUntil: 0,
    flashUntil: 0,
  };
}

export function progress(state, message) {
  state.message = message;
  state.lastProgressAt = Date.now();
  state.hintStep = 0;
}

export function locksOpen(state) {
  return {
    dial: state.chestOpen,
    keypad: state.keypadUnlocked,
    key: state.escaped,
  };
}

export function objective(state) {
  if (state.escaped) return "The tide is out. You are free.";
  if (state.keypadUnlocked && state.held.has("brassKey")) return "Both bolts are drawn — use the brass key on the door.";
  if (state.keypadUnlocked) return "The keypad bolt is open. The brass key is still somewhere in the room.";
  if (state.held.has("brassKey")) return "You hold the brass key, but the keypad bolt still bars the door.";
  if (state.keypadPowered) return "The keypad glows. Four digits, hidden in plain sight.";
  if (state.held.has("battery")) return "A live battery. Something in the room is hungry for power.";
  if (state.held.has("screwdriver")) return "A screwdriver, a note, and a room full of screwed-shut secrets.";
  return "Three locks: a dial, a keypad, a keyhole. Start with the desk.";
}

const HINTS = [
  "The desk drawer is not locked. Neither is your curiosity.",
  "Read the torn note, then look at what ticks.",
  "The clock's heart can wake the door's numbers — unscrew its back.",
  "Count the stars in each constellation on the chart, left to right.",
  "Three book titles on the top shelf name the dial's order.",
  "Sun, then waves, then moon: the tide always returns in that order.",
];

export function nextHint(state) {
  const stalledFor = (Date.now() - state.lastProgressAt) / 1000;
  if (stalledFor < 40 && state.hintStep === 0) {
    return `The room is still speaking… a hint comes after 40 quiet seconds (${Math.ceil(40 - stalledFor)}s).`;
  }
  const hint = HINTS[Math.min(state.hintStep, HINTS.length - 1)];
  state.hintStep += 1;
  state.lastProgressAt = Date.now() - 40000; // further hints stay available
  return "Hint: " + hint;
}

// Screenshot staging: ?shot=cover|keypad|dial|escape poses real game states.
export function stageShot(state, shot) {
  if (!shot) return;
  state.startedAt = Date.now() - 137000;
  if (shot === "cover") {
    state.held.add("screwdriver"); state.held.add("note");
    state.drawerOpen = true; state.moves = 6;
    state.message = "A screwdriver and a torn note: “The clock's heart can wake the door's numbers.”";
  } else if (shot === "keypad") {
    state.held.add("screwdriver"); state.held.add("note"); state.held.add("battery");
    state.drawerOpen = true; state.clockOpened = true; state.keypadPowered = true;
    state.keypadEntry = "72"; state.modal = "keypad"; state.moves = 14;
    state.message = "The keypad wakes. Four digits — count the chart, left to right.";
  } else if (shot === "dial") {
    state.held.add("screwdriver"); state.held.add("note");
    state.drawerOpen = true; state.dial = [0, 1, 3]; state.modal = "chest"; state.moves = 11;
    state.message = "The chest dial: three rings. Three book titles name their order.";
  } else if (shot === "escape") {
    for (const item of ITEMS) state.held.add(item.id);
    state.drawerOpen = true; state.clockOpened = true; state.chestOpen = true;
    state.keypadPowered = true; state.keypadUnlocked = true; state.escaped = true;
    state.escapeSeconds = 214; state.moves = 23;
    state.message = "Dial, keypad and key — every lock understood. The tide lets you go.";
  }
}
