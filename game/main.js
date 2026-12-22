// main.js — input and rules: clicks, keys, and how the three locks answer.
import { DIAL_ANSWER, DIAL_SYMBOLS, ITEMS, STAR_CODE, freshState, nextHint, progress, stageShot } from "./state.js";
import { HOTSPOTS, drawHud, drawRoom, inventorySlots } from "./room-art.js";
import { drawEscapeBanner, drawModal } from "./puzzles.js";
import { sfx, wakeAudio } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
let state = freshState();
stageShot(state, new URLSearchParams(location.search).get("shot"));
let hoverId = null;
let liveButtons = [];

function say(message) { state.message = message; }

function deny(message) {
  say(message);
  state.shakeUntil = Date.now() + 320;
  sfx.error();
}

function take(itemId, message) {
  state.held.add(itemId);
  progress(state, message);
  sfx.pickup();
}

function openHotspot(id) {
  state.moves += 1;
  const chosen = state.selected;
  state.selected = null;
  if (id === "desk") {
    if (!state.drawerOpen) {
      state.drawerOpen = true;
      progress(state, "The drawer slides open. A screwdriver and a torn note lie inside.");
    }
    state.modal = "desk"; sfx.click();
  } else if (id === "chart" || id === "books" || id === "window" || id === "telescope" || id === "plant") {
    state.modal = id; sfx.click();
  } else if (id === "clock") {
    state.modal = "clock"; sfx.click();
  } else if (id === "chest") {
    state.modal = "chest"; sfx.click();
  } else if (id === "keypad") {
    if (state.keypadUnlocked) { state.modal = "keypad"; sfx.click(); }
    else if (state.keypadPowered) { state.modal = "keypad"; sfx.click(); }
    else if (state.held.has("battery")) {
      state.keypadPowered = true;
      progress(state, "The clock battery clicks into the keypad. It wakes, hungry for four digits.");
      state.modal = "keypad"; sfx.unlock();
    } else {
      deny("The keypad is dark — no power. Something in the room still ticks with a battery inside.");
    }
  } else if (id === "door") {
    if (chosen === "brassKey" && !state.keypadUnlocked) {
      deny("The brass key turns… but the keypad bolt still bars the door.");
    }
    state.modal = "door"; sfx.click();
  }
}

function pressButton(id) {
  state.moves += 1;
  if (id === "close") { state.modal = null; sfx.click(); }
  else if (id === "restart") { state = freshState(); sfx.click(); }
  else if (id === "take-screwdriver") take("screwdriver", "Screwdriver taken. Screwed-shut secrets beware.");
  else if (id === "take-note") take("note", "Torn note taken. Click it in your inventory to read.");
  else if (id === "unscrew-clock") {
    state.clockOpened = true;
    progress(state, "Four screws out. Inside the clock: a fat, live battery — its heart.");
    sfx.unlock();
  } else if (id === "take-battery") take("battery", "Clock battery taken. Something dark wants waking.");
  else if (id.startsWith("dial-")) {
    const ring = Number(id.slice(5));
    state.dial[ring] = (state.dial[ring] + 1) % DIAL_SYMBOLS.length;
    sfx.dialTurn();
    say(`Ring ${ring + 1} turns to ${DIAL_SYMBOLS[state.dial[ring]]}.`);
  } else if (id === "try-dial") {
    const attempt = state.dial.map((v) => DIAL_SYMBOLS[v]);
    if (attempt.join() === DIAL_ANSWER.join()) {
      state.chestOpen = true;
      progress(state, "Sun, waves, moon — the chest lid sighs open on a brass key.");
      sfx.unlock();
    } else {
      deny(`The dial clicks… ${attempt.join(", ")} — the chest stays shut. The books know the order.`);
    }
  } else if (id === "take-brass-key") take("brassKey", "Brass key taken. The keyhole is the last lock — if the bolt is drawn.");
  else if (id.startsWith("key-")) pressKey(id.slice(4));
  else if (id === "unlock-door") escape();
}

function pressKey(key) {
  if (state.keypadUnlocked) return;
  if (key === "C") { state.keypadEntry = ""; sfx.click(); return; }
  if (key === "⏎" || key === "Enter") {
    if (state.keypadEntry === STAR_CODE) {
      state.keypadUnlocked = true;
      progress(state, "7-2-9-4 — the stars were the code. The keypad bolt slams back!");
      sfx.unlock();
    } else {
      state.keypadEntry = "";
      deny("A flat buzz. Wrong digits — count the chart's constellations again, left to right.");
    }
    return;
  }
  if (/^[0-9]$/.test(key) && state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    sfx.keypad();
    if (state.keypadEntry.length === 4) say("Four digits in. Press ⏎ to try the bolt.");
  }
}

function escape() {
  state.escaped = true;
  state.modal = null;
  state.escapeSeconds = Math.max(1, Math.floor((Date.now() - state.startedAt) / 1000));
  progress(state, "Dial, keypad and key — every lock understood. The tide lets you go.");
  sfx.escape();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

canvas.addEventListener("pointermove", (event) => {
  const p = canvasPoint(event);
  const spot = HOTSPOTS.find((s) => inside(p, s));
  hoverId = spot ? spot.id : null;
});

canvas.addEventListener("pointerdown", (event) => {
  wakeAudio();
  const p = canvasPoint(event);
  // hint button in the top bar
  if (inside(p, { x: 1150, y: 12, w: 112, h: 34 })) { say(nextHint(state)); sfx.click(); return; }
  const button = liveButtons.find((b) => inside(p, b));
  if (button) { pressButton(button.id); return; }
  if (state.modal || state.escaped) return;
  const slot = inventorySlots().find((s) => inside(p, s));
  if (slot) {
    if (!state.held.has(slot.item.id)) { say(`No ${slot.item.name.toLowerCase()} yet — keep searching.`); return; }
    if (slot.item.id === "note") { state.modal = "note"; sfx.click(); return; }
    state.selected = state.selected === slot.item.id ? null : slot.item.id;
    say(state.selected ? `${slot.item.name} in hand — click where to use it.` : "Put away.");
    sfx.click();
    return;
  }
  const spot = HOTSPOTS.find((s) => inside(p, s));
  if (spot) openHotspot(spot.id);
});

window.addEventListener("keydown", (event) => {
  wakeAudio();
  const key = event.key;
  if (key === "Escape") { state.modal = null; state.selected = null; }
  else if (key === "r" || key === "R") { state = freshState(); say("A new tide, a locked door. Three locks guard it — search the room."); }
  else if (key === "h" || key === "H") say(nextHint(state));
  else if (state.modal === "keypad" && (/^[0-9]$/.test(key) || key === "Enter" || key === "Backspace")) {
    if (key === "Backspace") state.keypadEntry = state.keypadEntry.slice(0, -1);
    else pressKey(key);
  } else if (/^[1-4]$/.test(key)) {
    const item = ITEMS[Number(key) - 1];
    if (item && state.held.has(item.id)) {
      if (item.id === "note") state.modal = "note";
      else { state.selected = item.id; say(`${item.name} in hand — click where to use it.`); }
    }
  }
});

function frame(t) {
  drawRoom(ctx, state, t, hoverId);
  liveButtons = [];
  if (state.modal) liveButtons = drawModal(ctx, state, t);
  drawHud(ctx, state);
  if (state.escaped) liveButtons = drawEscapeBanner(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
