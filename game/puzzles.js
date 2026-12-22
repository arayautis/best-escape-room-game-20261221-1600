// puzzles.js — close-ups: chart, books, drawer, clock, dial, keypad, door.
import { DIAL_SYMBOLS, locksOpen } from "./state.js";
import { drawConstellations, drawSymbol, rr } from "./room-art.js";

export const PANEL = { x: 310, y: 104, w: 660, h: 472 };

function panel(ctx, title, subtitle) {
  ctx.fillStyle = "rgba(5,8,20,.62)";
  ctx.fillRect(0, 56, 1280, 592);
  const { x, y, w, h } = PANEL;
  ctx.fillStyle = "#1c2447"; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#f2d894"; ctx.font = "700 27px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(title, x + w / 2, y + 46);
  ctx.fillStyle = "#b9c6ea"; ctx.font = "italic 16.5px Georgia, serif";
  ctx.fillText(subtitle, x + w / 2, y + 76);
  // close button
  ctx.fillStyle = "#5e2436"; ctx.beginPath(); ctx.arc(x + w - 34, y + 34, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e8a0ae"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = "700 16px Georgia, serif";
  ctx.fillText("✕", x + w - 34, y + 40);
  return [{ id: "close", x: x + w - 52, y: y + 16, w: 36, h: 36 }];
}

function button(ctx, buttons, id, x, y, w, h, label, kind = "gold") {
  ctx.fillStyle = kind === "gold" ? "#8a6a2f" : kind === "green" ? "#2e7a4e" : "#39466f";
  rr(ctx, x, y, w, h, 11); ctx.fill();
  ctx.strokeStyle = kind === "gold" ? "#f2d894" : "#b9c6ea"; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = "#fff8e2"; ctx.font = "700 17px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
  buttons.push({ id, x, y, w, h });
}

function chartModal(ctx, state) {
  const buttons = panel(ctx, "✦ The Star Chart", "Four constellations, painted by the tide-keeper. Count what shines, left to right.");
  const { x, y, w } = PANEL;
  ctx.fillStyle = "#101d42"; rr(ctx, x + 46, y + 104, w - 92, 252, 12); ctx.fill();
  ctx.strokeStyle = "rgba(150,190,255,.5)"; ctx.lineWidth = 2; ctx.stroke();
  drawConstellations(ctx, x + 66, y + 122, w - 132, 208, true);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = "#8fb0e8"; ctx.font = "italic 15px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(["first", "second", "third", "fourth"][i], x + 66 + (i + 0.5) * ((w - 132) / 4), y + 384);
  }
  button(ctx, buttons, "close", x + w / 2 - 110, y + 402, 220, 48, "Step back");
  return buttons;
}

function booksModal(ctx, state) {
  const buttons = panel(ctx, "📚 The Top Shelf", "Three spines are gilded brighter than the rest, in shelf order:");
  const { x, y, w } = PANEL;
  const titles = [
    ["sun", "Sun over the Harbour", "#8a6a2f"],
    ["wave", "Waves at Midnight", "#2e5e63"],
    ["moon", "The Moon Ledger", "#40548c"],
  ];
  titles.forEach(([symbol, title, color], i) => {
    const bx = x + 86 + i * 176;
    ctx.fillStyle = color; rr(ctx, bx, y + 116, 140, 236, 8); ctx.fill();
    ctx.strokeStyle = "#f2d894"; ctx.lineWidth = 2.5; ctx.stroke();
    drawSymbol(ctx, symbol, bx + 70, y + 186, 62, "#f2d894");
    ctx.fillStyle = "#fff8e2"; ctx.font = "700 17px Georgia, serif"; ctx.textAlign = "center";
    title.split(" ").reduce((lines, word) => {
      const last = lines[lines.length - 1];
      if (last && (last + " " + word).length <= 12) lines[lines.length - 1] = last + " " + word;
      else lines.push(word);
      return lines;
    }, []).forEach((line, j) => ctx.fillText(line, bx + 70, y + 262 + j * 24));
    ctx.fillStyle = "#f2d894"; ctx.font = "700 19px Georgia, serif";
    ctx.fillText(String(i + 1), bx + 70, y + 146);
  });
  button(ctx, buttons, "close", x + w / 2 - 110, y + 402, 220, 48, "Step back");
  return buttons;
}

function drawerModal(ctx, state) {
  const buttons = panel(ctx, "🗄 The Desk Drawer", state.drawerOpen ? "It slides open on oiled runners. Inside, two things wait." : "A plain drawer. No lock at all.");
  const { x, y, w } = PANEL;
  ctx.fillStyle = "#3d2b1a"; rr(ctx, x + 70, y + 130, w - 140, 190, 12); ctx.fill();
  ctx.fillStyle = "#241811"; rr(ctx, x + 88, y + 148, w - 176, 154, 9); ctx.fill();
  if (!state.held.has("screwdriver")) {
    button(ctx, buttons, "take-screwdriver", x + 130, y + 196, 210, 62, "🪛 Take screwdriver");
  } else {
    ctx.fillStyle = "#8fe3a8"; ctx.font = "600 17px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("✓ screwdriver taken", x + 235, y + 232);
  }
  if (!state.held.has("note")) {
    button(ctx, buttons, "take-note", x + 370, y + 196, 210, 62, "📜 Take torn note");
  } else {
    ctx.fillStyle = "#8fe3a8"; ctx.font = "600 17px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("✓ torn note taken", x + 475, y + 232);
  }
  ctx.fillStyle = "#b9c6ea"; ctx.font = "italic 15.5px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("Everything else is tide tables and dried ink.", x + w / 2, y + 356);
  button(ctx, buttons, "close", x + w / 2 - 110, y + 402, 220, 48, "Step back");
  return buttons;
}

function noteModal(ctx, state) {
  const buttons = panel(ctx, "📜 The Torn Note", "Pencil, hurried, half of it torn away:");
  const { x, y, w } = PANEL;
  ctx.fillStyle = "#e9dec2"; rr(ctx, x + 110, y + 116, w - 220, 240, 6); ctx.fill();
  ctx.fillStyle = "#3a3350"; ctx.font = "italic 22px Georgia, serif"; ctx.textAlign = "center";
  const lines = [
    "“The clock's heart can wake",
    "the door's numbers.",
    "Count the chart, left to right —",
    "the tide-keeper hid the code",
    "where everyone looks.”",
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + 172 + i * 38));
  button(ctx, buttons, "close", x + w / 2 - 110, y + 402, 220, 48, "Put it away");
  return buttons;
}

function clockModal(ctx, state, t) {
  const buttons = panel(ctx, "🕰 The Pendulum Clock", "It ticks on, patient as the tide. Its back panel is screwed shut.");
  const { x, y, w } = PANEL;
  ctx.fillStyle = "#3d2b1a"; rr(ctx, x + w / 2 - 92, y + 104, 184, 268, 70); ctx.fill();
  ctx.fillStyle = "#f0e4c4"; ctx.beginPath(); ctx.arc(x + w / 2, y + 176, 58, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 5; ctx.stroke();
  drawSymbol(ctx, "moon", x + w / 2, y + 176, 52, "#8a6a2f");
  const swing = Math.sin(t / 620) * 0.3;
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 250);
  ctx.lineTo(x + w / 2 + Math.sin(swing) * 86, y + 250 + Math.cos(swing) * 86); ctx.stroke();
  ctx.fillStyle = "#e8c56e";
  ctx.beginPath(); ctx.arc(x + w / 2 + Math.sin(swing) * 86, y + 250 + Math.cos(swing) * 86, 19, 0, Math.PI * 2); ctx.fill();
  if (!state.clockOpened) {
    if (state.held.has("screwdriver")) {
      button(ctx, buttons, "unscrew-clock", x + w / 2 - 150, y + 402, 300, 48, "🪛 Unscrew the back panel");
    } else {
      ctx.fillStyle = "#e8a0ae"; ctx.font = "600 17px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText("Four small screws. You need a screwdriver.", x + w / 2, y + 428);
    }
  } else if (!state.held.has("battery")) {
    button(ctx, buttons, "take-battery", x + w / 2 - 150, y + 402, 300, 48, "⚡ Take the clock battery", "green");
  } else {
    ctx.fillStyle = "#8fe3a8"; ctx.font = "600 17px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("✓ battery taken — the clock ticks on without it, somehow", x + w / 2, y + 428);
  }
  return buttons;
}

function dialModal(ctx, state) {
  const buttons = panel(ctx, "🧰 The Chest Dial", state.chestOpen
    ? "Sun, waves, moon — the lid sighs open."
    : "Three rings, four symbols each. Click a ring to turn it. The books know the order.");
  const { x, y, w } = PANEL;
  state.dial.forEach((value, i) => {
    const cx = x + w / 2 + (i - 1) * 172, cy = y + 224;
    ctx.fillStyle = "#241811"; ctx.beginPath(); ctx.arc(cx, cy, 76, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = state.chestOpen ? "#8fe3a8" : "#c9a45c"; ctx.lineWidth = 5; ctx.stroke();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      ctx.strokeStyle = "rgba(216,178,106,.6)"; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 64, cy + Math.sin(a) * 64);
      ctx.lineTo(cx + Math.cos(a) * 72, cy + Math.sin(a) * 72);
      ctx.stroke();
    }
    drawSymbol(ctx, DIAL_SYMBOLS[value], cx, cy - 8, 76, state.chestOpen ? "#b9f4c9" : "#f2d894");
    ctx.fillStyle = "#f4ead0"; ctx.font = "700 17px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(DIAL_SYMBOLS[value].toUpperCase(), cx, cy + 56);
    ctx.fillStyle = "#8fb0e8"; ctx.font = "600 14px Georgia, serif";
    ctx.fillText(`ring ${i + 1} · click to turn`, cx, cy + 102);
    if (!state.chestOpen) buttons.push({ id: `dial-${i}`, x: cx - 78, y: cy - 78, w: 156, h: 156 });
  });
  if (!state.chestOpen) {
    button(ctx, buttons, "try-dial", x + w / 2 - 130, y + 402, 260, 48, "Try the dial");
  } else if (!state.held.has("brassKey")) {
    button(ctx, buttons, "take-brass-key", x + w / 2 - 150, y + 402, 300, 48, "🗝 Take the brass key", "green");
  } else {
    ctx.fillStyle = "#8fe3a8"; ctx.font = "600 17px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("✓ brass key taken", x + w / 2, y + 428);
  }
  return buttons;
}

function keypadModal(ctx, state) {
  const buttons = panel(ctx, "🔢 The Keypad Bolt", state.keypadUnlocked
    ? "The bolt is drawn. One lock left: the keyhole."
    : "Four digits. Count the chart, left to right. (Keyboard works too.)");
  const { x, y, w } = PANEL;
  ctx.fillStyle = "#241a30"; rr(ctx, x + w / 2 - 150, y + 104, 300, 330, 16); ctx.fill();
  ctx.strokeStyle = state.keypadUnlocked ? "#8fe3a8" : "#7a6a9e"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = state.keypadUnlocked ? "#b9f4c9" : "#d8f4e2";
  rr(ctx, x + w / 2 - 118, y + 126, 236, 52, 9); ctx.fill();
  ctx.fillStyle = "#12351f"; ctx.font = "700 34px monospace"; ctx.textAlign = "center";
  ctx.fillText(state.keypadUnlocked ? "OPEN ✓" : state.keypadEntry.padEnd(4, "·"), x + w / 2, y + 163);
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⏎"];
  keys.forEach((key, i) => {
    const kx = x + w / 2 - 118 + (i % 3) * 82, ky = y + 196 + Math.floor(i / 3) * 60;
    const kind = key === "⏎" ? "green" : key === "C" ? "plain" : "gold";
    if (state.keypadUnlocked) {
      ctx.fillStyle = "#2e2748"; rr(ctx, kx, ky, 72, 50, 10); ctx.fill();
      ctx.fillStyle = "#8a82ae"; ctx.font = "700 21px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText(key, kx + 36, ky + 33);
    } else {
      button(ctx, buttons, `key-${key}`, kx, ky, 72, 50, key, kind);
    }
  });
  return buttons;
}

function doorModal(ctx, state) {
  const buttons = panel(ctx, "🚪 The Vault Door", "Oak, iron, and three locks that answer to three different kinds of knowing.");
  const { x, y, w } = PANEL;
  const locks = locksOpen(state);
  const rows = [
    ["🧰 Dial lock", locks.dial, locks.dial ? "open — the chest gave up its key" : "the chest dial still holds"],
    ["🔢 Keypad bolt", locks.keypad, locks.keypad ? "open — the numbers were stars" : state.keypadPowered ? "awake, waiting for four digits" : "dark and powerless"],
    ["🗝 Keyhole", locks.key, state.held.has("brassKey") ? "the brass key fits your hand" : "needs a brass key"],
  ];
  rows.forEach(([name, isOpen, note], i) => {
    const ry = y + 122 + i * 78;
    ctx.fillStyle = isOpen ? "rgba(46,122,78,.35)" : "rgba(94,36,54,.35)";
    rr(ctx, x + 90, ry, w - 180, 62, 12); ctx.fill();
    ctx.strokeStyle = isOpen ? "#8fe3a8" : "#d8b26a"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#f4ead0"; ctx.font = "700 20px Georgia, serif"; ctx.textAlign = "left";
    ctx.fillText(`${isOpen ? "✓" : "🔒"} ${name}`, x + 122, ry + 39);
    ctx.font = "italic 16px Georgia, serif"; ctx.fillStyle = "#b9c6ea"; ctx.textAlign = "right";
    ctx.fillText(note, x + w - 122, ry + 39);
  });
  if (state.keypadUnlocked && state.held.has("brassKey") && !state.escaped) {
    button(ctx, buttons, "unlock-door", x + w / 2 - 170, y + 402, 340, 48, "🗝 Turn the brass key — escape!", "green");
  } else {
    button(ctx, buttons, "close", x + w / 2 - 110, y + 402, 220, 48, "Step back");
  }
  return buttons;
}

function flavorModal(ctx, state) {
  const flavor = {
    window: ["🌙 The Window", "Moonlight on a rising tide. The glass is thick, the frame is iron, and the sea is not a door."],
    telescope: ["🔭 The Telescope", "It points at the moon, not the chart. The tide-keeper trusted counting over looking."],
    plant: ["🌿 The Salt Fern", "It thrives on sea air and neglect. No key hides in its pot — you check anyway."],
  }[state.modal] || ["The Room", "Nothing here but dust and patience."];
  const buttons = panel(ctx, flavor[0], flavor[1]);
  const { x, y, w } = PANEL;
  drawSymbol(ctx, "moon", x + w / 2, y + 238, 130, "rgba(242,217,148,.85)");
  button(ctx, buttons, "close", x + w / 2 - 110, y + 402, 220, 48, "Step back");
  return buttons;
}

export function drawModal(ctx, state, t) {
  switch (state.modal) {
    case "chart": return chartModal(ctx, state);
    case "books": return booksModal(ctx, state);
    case "desk": return drawerModal(ctx, state);
    case "note": return noteModal(ctx, state);
    case "clock": return clockModal(ctx, state, t);
    case "chest": return dialModal(ctx, state);
    case "keypad": return keypadModal(ctx, state);
    case "door": return doorModal(ctx, state);
    default: return flavorModal(ctx, state);
  }
}

export function drawEscapeBanner(ctx, state) {
  const secs = state.escapeSeconds;
  const clock = `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`;
  ctx.fillStyle = "rgba(10,14,30,.88)"; rr(ctx, 280, 150, 720, 210, 20); ctx.fill();
  ctx.strokeStyle = "#f2d894"; ctx.lineWidth = 3; ctx.stroke();
  drawSymbol(ctx, "sun", 640, 206, 56, "#f2d894");
  ctx.fillStyle = "#fff3c4"; ctx.font = "700 40px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("YOU ESCAPED THE TIDE VAULT", 640, 282);
  ctx.fillStyle = "#cfd8f2"; ctx.font = "italic 19px Georgia, serif";
  ctx.fillText(`Dial, keypad and key — solved in ${clock} · ${state.moves} moves`, 640, 318);
  const buttons = [];
  button(ctx, buttons, "restart", 530, 392, 220, 50, "↻ Play again", "green");
  return buttons;
}
