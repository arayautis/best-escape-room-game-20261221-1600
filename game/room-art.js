// room-art.js — paints the single vault room, its furniture and the HUD.
import { ITEMS, locksOpen, objective } from "./state.js";

export const W = 1280;
export const H = 720;

export const HOTSPOTS = [
  { id: "books", label: "Bookshelf — three titles glow", x: 42, y: 132, w: 178, h: 408 },
  { id: "window", label: "Window — moon over the tide", x: 248, y: 92, w: 182, h: 262 },
  { id: "telescope", label: "Telescope", x: 262, y: 378, w: 168, h: 164 },
  { id: "chart", label: "Star chart — count what shines", x: 468, y: 98, w: 254, h: 204 },
  { id: "desk", label: "Desk drawer", x: 452, y: 398, w: 282, h: 148 },
  { id: "clock", label: "Pendulum clock", x: 748, y: 92, w: 100, h: 292 },
  { id: "chest", label: "Chest — symbol dial lock", x: 752, y: 428, w: 196, h: 118 },
  { id: "keypad", label: "Keypad bolt", x: 906, y: 292, w: 58, h: 104 },
  { id: "door", label: "Vault door — three locks", x: 972, y: 92, w: 202, h: 454 },
  { id: "plant", label: "Salt fern", x: 1184, y: 420, w: 62, h: 126 },
];

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function plaque(ctx, x, y, text) {
  ctx.font = "600 11px Georgia, serif";
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = "rgba(24,18,10,.82)";
  rr(ctx, x - w / 2, y, w, 20, 9); ctx.fill();
  ctx.strokeStyle = "rgba(216,178,106,.65)"; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = "#e8cf96"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 11);
}

export function drawSymbol(ctx, symbol, x, y, size, color) {
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, size / 9);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (symbol === "sun") {
    ctx.beginPath(); ctx.arc(x, y, size * 0.34, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * size * 0.46, y + Math.sin(a) * size * 0.46);
      ctx.lineTo(x + Math.cos(a) * size * 0.66, y + Math.sin(a) * size * 0.66);
      ctx.stroke();
    }
  } else if (symbol === "wave") {
    for (const dy of [-0.22, 0.08, 0.38]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - size * 0.62 + (i / 24) * size * 1.24;
        const py = y + dy * size + Math.sin(i / 24 * Math.PI * 2.4) * size * 0.13;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === "moon") {
    ctx.beginPath();
    ctx.arc(x, y, size * 0.52, Math.PI * 0.32, Math.PI * 1.68);
    ctx.quadraticCurveTo(x + size * 0.42, y, x + Math.cos(Math.PI * 0.32) * size * 0.52, y + Math.sin(Math.PI * 0.32) * size * 0.52);
    ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 === 0 ? size * 0.6 : size * 0.26;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// Four constellations whose star counts are the keypad code, in plain sight.
export const CONSTELLATIONS = [
  [[0, 0], [1, 2], [2, 1], [3, 3], [4, 2], [5, 4], [6, 3]],
  [[0, 1], [3, 3]],
  [[0, 0], [1, 3], [2, 1], [3, 4], [4, 2], [5, 5], [6, 3], [7, 6], [8, 4]],
  [[0, 2], [2, 0], [4, 3], [6, 1]],
];

export function drawConstellations(ctx, x, y, w, h, glow) {
  CONSTELLATIONS.forEach((stars, i) => {
    const cx = x + (i + 0.5) * (w / 4);
    const pts = stars.map(([sx, sy]) => [cx - w / 11 + sx * (w / 44), y + h * 0.16 + sy * (h / 9)]);
    ctx.strokeStyle = "rgba(150,190,255,.45)"; ctx.lineWidth = 1.4;
    ctx.beginPath();
    pts.forEach(([px, py], j) => (j === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();
    for (const [px, py] of pts) {
      if (glow) {
        const g = ctx.createRadialGradient(px, py, 0, px, py, 11);
        g.addColorStop(0, "rgba(255,244,190,.95)"); g.addColorStop(1, "rgba(255,244,190,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#fff3c4";
      ctx.beginPath(); ctx.arc(px, py, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  });
}

function drawWallsAndFloor(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 56, 0, 560, [[0, "#2c3358"], [0.6, "#232a4c"], [1, "#1a2040"]]);
  ctx.fillRect(0, 56, W, 492);
  // damask diamonds on the wallpaper
  ctx.fillStyle = "rgba(216,178,106,.07)";
  for (let x = 24; x < W; x += 48) for (let y = 84; y < 540; y += 48) {
    ctx.save(); ctx.translate(x + ((y / 48) % 2) * 24, y); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10); ctx.restore();
  }
  // wainscot + skirting
  ctx.fillStyle = "#3a2a1c"; ctx.fillRect(0, 500, W, 48);
  ctx.fillStyle = "#54402a"; ctx.fillRect(0, 496, W, 6);
  for (let x = 30; x < W; x += 120) { ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.strokeRect(x, 508, 92, 32); }
  // floorboards in perspective
  ctx.fillStyle = grad(ctx, 0, 548, 0, 648, [[0, "#4a3520"], [1, "#2e2012"]]);
  ctx.fillRect(0, 548, W, 100);
  ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 2;
  for (let i = -6; i <= 18; i++) {
    ctx.beginPath(); ctx.moveTo(640 + i * 46, 548); ctx.lineTo(640 + i * 108, 648); ctx.stroke();
  }
  for (const y of [572, 600, 626]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // rug
  ctx.save(); ctx.translate(600, 602); ctx.scale(1, 0.32);
  ctx.fillStyle = "#5e2436"; ctx.beginPath(); ctx.arc(0, 0, 300, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 278, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(201,164,92,.55)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 225, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    drawSymbol(ctx, i % 2 ? "moon" : "sun", Math.cos(a) * 250, Math.sin(a) * 250, 30, "rgba(232,207,150,.8)");
  }
  ctx.restore();
  // drifting dust in the lamplight
  ctx.fillStyle = "rgba(255,238,190,.35)";
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + Math.sin(t / 2600 + i) * 22) % W;
    const y = 110 + ((i * 97 + t / 90) % 430);
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBookshelf(ctx) {
  ctx.fillStyle = "#33241a"; rr(ctx, 42, 132, 178, 408, 6); ctx.fill();
  ctx.fillStyle = "#241811"; rr(ctx, 54, 144, 154, 384, 4); ctx.fill();
  const palette = ["#7a3049", "#2e5e63", "#8a6a2f", "#40548c", "#5e3a6e", "#35604a", "#93502e"];
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let shelf = 0; shelf < 4; shelf++) {
    const baseY = 232 + shelf * 96;
    let x = 60;
    while (x < 196) {
      const bw = 13 + rand() * 12, bh = 58 + rand() * 26;
      const highlighted = shelf === 0 && x > 84 && x < 168;
      ctx.fillStyle = highlighted ? "#c9a45c" : palette[Math.floor(rand() * palette.length)];
      rr(ctx, x, baseY - bh, bw, bh, 2); ctx.fill();
      ctx.fillStyle = "rgba(255,240,200,.75)"; ctx.fillRect(x + 2, baseY - bh + 8, bw - 4, 3);
      ctx.fillRect(x + 2, baseY - 12, bw - 4, 3);
      x += bw + 2.5;
    }
    ctx.fillStyle = "#4a3520"; ctx.fillRect(52, baseY, 158, 9);
  }
  plaque(ctx, 131, 548, "BOOKSHELF");
}

function drawWindow(ctx, t) {
  ctx.fillStyle = "#1a140e"; rr(ctx, 248, 92, 182, 262, 80); ctx.fill();
  ctx.save(); rr(ctx, 258, 102, 162, 242, 72); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, 102, 0, 344, [[0, "#0c1738"], [0.62, "#1c2f5e"], [1, "#2a4a72"]]);
  ctx.fillRect(258, 102, 162, 242);
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = `rgba(255,246,210,${0.35 + ((i * 37) % 60) / 100})`;
    ctx.beginPath(); ctx.arc(266 + ((i * 53) % 148), 112 + ((i * 71) % 150), 1.5, 0, Math.PI * 2); ctx.fill();
  }
  const moonGlow = ctx.createRadialGradient(368, 156, 4, 368, 156, 74);
  moonGlow.addColorStop(0, "rgba(255,244,196,.85)"); moonGlow.addColorStop(1, "rgba(255,244,196,0)");
  ctx.fillStyle = moonGlow; ctx.fillRect(258, 82, 220, 220);
  drawSymbol(ctx, "moon", 368, 156, 58, "#f6e7b8");
  // sea with a moonpath
  ctx.fillStyle = "#16304f"; ctx.fillRect(258, 282, 162, 62);
  ctx.strokeStyle = "rgba(246,231,184,.65)"; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 290 + i * 8, wob = Math.sin(t / 700 + i * 1.7) * 7;
    ctx.beginPath(); ctx.moveTo(352 + wob - i * 3, y); ctx.lineTo(384 + wob + i * 3, y); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(20,14,8,.9)"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(339, 102); ctx.lineTo(339, 344); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(258, 224); ctx.lineTo(420, 224); ctx.stroke();
  ctx.restore();
  // curtains
  for (const [x, flip] of [[248, 1], [430, -1]]) {
    ctx.fillStyle = "#5e2436";
    ctx.beginPath();
    ctx.moveTo(x, 92); ctx.quadraticCurveTo(x + flip * 44, 200, x + flip * 26, 356);
    ctx.lineTo(x + flip * 4, 356); ctx.quadraticCurveTo(x + flip * 10, 210, x, 92);
    ctx.fill();
    ctx.fillStyle = "#c9a45c"; ctx.fillRect(Math.min(x, x + flip * 30), 330, 30, 7);
  }
}

function drawTelescope(ctx) {
  ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(322, 452); ctx.lineTo(282, 542); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(322, 452); ctx.lineTo(368, 542); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(322, 452); ctx.lineTo(326, 542); ctx.stroke();
  ctx.save(); ctx.translate(330, 436); ctx.rotate(-0.62);
  ctx.fillStyle = grad(ctx, 0, -16, 0, 16, [[0, "#d8b26a"], [0.5, "#a37c36"], [1, "#6e5222"]]);
  rr(ctx, -86, -15, 158, 30, 13); ctx.fill();
  ctx.fillStyle = "#3a2a14"; rr(ctx, 58, -18, 20, 36, 5); ctx.fill();
  ctx.fillStyle = "#9fd4e8"; ctx.beginPath(); ctx.arc(78, 0, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#54402a"; rr(ctx, -104, -8, 22, 16, 6); ctx.fill();
  ctx.restore();
}

function drawChart(ctx) {
  ctx.fillStyle = "#4a3520"; rr(ctx, 468, 98, 254, 204, 8); ctx.fill();
  ctx.fillStyle = "#c9a45c"; rr(ctx, 476, 106, 238, 188, 5); ctx.fill();
  ctx.fillStyle = grad(ctx, 0, 112, 0, 288, [[0, "#101d42"], [1, "#1d3060"]]);
  rr(ctx, 484, 114, 222, 172, 4); ctx.fill();
  drawConstellations(ctx, 490, 122, 210, 128, true);
  ctx.fillStyle = "#e8cf96"; ctx.font = "italic 15px Georgia, serif";
  ctx.textAlign = "center"; ctx.fillText("count what shines, left to right", 595, 276);
  plaque(ctx, 595, 308, "STAR CHART");
}

function drawDesk(ctx, state, t) {
  // lamp glow first
  const flicker = 0.9 + Math.sin(t / 130) * 0.05 + Math.sin(t / 47) * 0.03;
  const glow = ctx.createRadialGradient(492, 392, 6, 492, 392, 190 * flicker);
  glow.addColorStop(0, "rgba(255,196,96,.5)"); glow.addColorStop(1, "rgba(255,196,96,0)");
  ctx.fillStyle = glow; ctx.fillRect(290, 190, 420, 380);
  ctx.fillStyle = "#3d2b1a"; rr(ctx, 452, 452, 282, 94, 5); ctx.fill();
  ctx.fillStyle = "#54402a"; rr(ctx, 444, 438, 298, 20, 6); ctx.fill();
  for (const x of [466, 700]) { ctx.fillStyle = "#2c1f12"; ctx.fillRect(x, 540, 16, 12); }
  // drawer front, ajar once opened
  const slide = state.drawerOpen ? 16 : 0;
  ctx.fillStyle = state.drawerOpen ? "#6e5222" : "#4a3520";
  rr(ctx, 548, 466 + slide, 150, 58, 5); ctx.fill();
  ctx.strokeStyle = "rgba(216,178,106,.7)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#d8b26a"; ctx.beginPath(); ctx.arc(623, 495 + slide, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2c1f12"; ctx.beginPath(); ctx.arc(623, 495 + slide, 3.4, 0, Math.PI * 2); ctx.fill();
  // papers, ink, globe, lamp
  ctx.fillStyle = "#e9dec2"; rr(ctx, 560, 420, 74, 24, 3); ctx.fill();
  ctx.strokeStyle = "rgba(60,50,80,.65)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(568, 427 + i * 6); ctx.lineTo(622 - i * 9, 427 + i * 6); ctx.stroke(); }
  ctx.fillStyle = "#1d3060"; ctx.beginPath(); ctx.arc(678, 414, 25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7fae7a";
  ctx.beginPath(); ctx.ellipse(668, 406, 13, 8, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(690, 424, 10, 6, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(678, 414, 28, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(492, 440); ctx.lineTo(492, 404); ctx.stroke();
  ctx.fillStyle = "#2e5e63";
  ctx.beginPath(); ctx.moveTo(464, 404); ctx.lineTo(520, 404); ctx.lineTo(506, 372); ctx.lineTo(478, 372); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a"; ctx.beginPath(); ctx.ellipse(492, 405, 27, 6, 0, 0, Math.PI * 2); ctx.fill();
  plaque(ctx, 593, 552, "DESK");
}

function drawClock(ctx, state, t) {
  ctx.fillStyle = "#3d2b1a"; rr(ctx, 748, 92, 100, 292, 44); ctx.fill();
  ctx.fillStyle = "#54402a"; rr(ctx, 756, 100, 84, 276, 38); ctx.fill();
  ctx.fillStyle = "#f0e4c4"; ctx.beginPath(); ctx.arc(798, 152, 38, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#3a2a14"; ctx.font = "600 13px Georgia, serif"; ctx.textAlign = "center";
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(i), 798 + Math.cos(a) * 28, 157 + Math.sin(a) * 28);
  }
  ctx.strokeStyle = "#3a2a14"; ctx.lineCap = "round";
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(798, 152); ctx.lineTo(812, 138); ctx.stroke();
  ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(798, 152); ctx.lineTo(788, 126); ctx.stroke();
  // glass pendulum case
  ctx.fillStyle = "rgba(160,200,230,.16)"; rr(ctx, 768, 204, 60, 140, 8); ctx.fill();
  ctx.strokeStyle = "rgba(216,178,106,.55)"; ctx.lineWidth = 2; ctx.stroke();
  const swing = Math.sin(t / 620) * 0.34;
  const bobX = 798 + Math.sin(swing) * 96, bobY = 214 + Math.cos(swing) * 96;
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(798, 214); ctx.lineTo(bobX, bobY); ctx.stroke();
  ctx.fillStyle = grad(ctx, bobX - 14, bobY - 14, bobX + 14, bobY + 14, [[0, "#f2d894"], [1, "#a37c36"]]);
  ctx.beginPath(); ctx.arc(bobX, bobY, 15, 0, Math.PI * 2); ctx.fill();
  if (state.clockOpened) plaque(ctx, 798, 352, "CLOCK · OPEN");
  else plaque(ctx, 798, 352, "CLOCK");
}

function drawChest(ctx, state) {
  ctx.fillStyle = "#33241a"; rr(ctx, 752, 462, 196, 84, 8); ctx.fill();
  ctx.fillStyle = "#4a3520";
  ctx.beginPath();
  ctx.moveTo(752, 466); ctx.quadraticCurveTo(850, state.chestOpen ? 396 : 416, 948, 466);
  ctx.lineTo(948, 478); ctx.lineTo(752, 478); ctx.closePath(); ctx.fill();
  if (state.chestOpen) {
    ctx.fillStyle = "#17100a"; rr(ctx, 766, 452, 168, 26, 8); ctx.fill();
    const glow = ctx.createRadialGradient(850, 462, 4, 850, 462, 90);
    glow.addColorStop(0, "rgba(255,214,120,.75)"); glow.addColorStop(1, "rgba(255,214,120,0)");
    ctx.fillStyle = glow; ctx.fillRect(750, 380, 200, 110);
  }
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 5;
  for (const x of [776, 850, 924]) { ctx.beginPath(); ctx.moveTo(x, 446); ctx.lineTo(x, 544); ctx.stroke(); }
  // the three dial rings on the chest front
  const symbols = ["sun", "wave", "moon", "star"];
  state.dial.forEach((value, i) => {
    const x = 800 + i * 50, y = 510;
    ctx.fillStyle = "#1d150c"; ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = state.chestOpen ? "#8fe3a8" : "#d8b26a"; ctx.lineWidth = 3; ctx.stroke();
    drawSymbol(ctx, symbols[value], x, y, 24, state.chestOpen ? "#b9f4c9" : "#f2d894");
  });
  plaque(ctx, 850, 552, state.chestOpen ? "CHEST · DIAL OPEN" : "CHEST · DIAL LOCK");
}

function drawDoorAndKeypad(ctx, state, t) {
  // keypad panel beside the door
  ctx.fillStyle = "#241a30"; rr(ctx, 906, 292, 58, 104, 8); ctx.fill();
  ctx.strokeStyle = state.keypadUnlocked ? "#8fe3a8" : "#7a6a9e"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = state.keypadPowered ? "#b9f4c9" : "#3a3350";
  rr(ctx, 914, 302, 42, 18, 4); ctx.fill();
  ctx.fillStyle = state.keypadPowered ? "#12351f" : "#6a628a";
  ctx.font = "700 13px monospace"; ctx.textAlign = "center";
  ctx.fillText(state.keypadUnlocked ? "OPEN" : state.keypadPowered ? (state.keypadEntry.padEnd(4, "·")) : "····", 935, 316);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = state.keypadPowered ? "#4a3f6e" : "#2e2748";
    rr(ctx, 915 + c * 15, 328 + r * 15, 12, 12, 3); ctx.fill();
  }
  plaque(ctx, 935, 402, "KEYPAD");

  // the vault door itself
  const open = state.escaped;
  ctx.fillStyle = "#1a140e"; rr(ctx, 972, 92, 202, 454, 92); ctx.fill();
  if (open) {
    ctx.save(); rr(ctx, 984, 104, 178, 430, 82); ctx.clip();
    ctx.fillStyle = grad(ctx, 0, 104, 0, 534, [[0, "#f7e3ae"], [0.55, "#e8b96e"], [1, "#8a5a34"]]);
    ctx.fillRect(984, 104, 178, 430);
    drawSymbol(ctx, "sun", 1073, 220, 74, "#fff3c4");
    ctx.fillStyle = "#5e3a20";
    ctx.beginPath(); ctx.moveTo(984, 534); ctx.lineTo(1030, 420); ctx.lineTo(1116, 420); ctx.lineTo(1162, 534); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(984, 104); ctx.transform(0.34, 0.06, 0, 1, 0, 0);
    ctx.fillStyle = "#4a3520"; rr(ctx, 0, 0, 178, 430, 40); ctx.fill();
    ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  } else {
    ctx.fillStyle = grad(ctx, 984, 104, 1162, 534, [[0, "#5a4128"], [0.5, "#4a3520"], [1, "#382716"]]);
    rr(ctx, 984, 104, 178, 430, 82); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 3;
    for (const x of [1028, 1073, 1118]) { ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, 534); ctx.stroke(); }
    ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 3;
    rr(ctx, 1000, 150, 146, 150, 60); ctx.stroke();
    rr(ctx, 1000, 330, 146, 170, 10); ctx.stroke();
    // three lock badges down the door
    const locks = locksOpen(state);
    const rows = [
      ["DIAL", locks.dial], ["KEYPAD", locks.keypad], ["KEY", locks.key],
    ];
    rows.forEach(([name, isOpen], i) => {
      const y = 196 + i * 92;
      ctx.fillStyle = "rgba(20,14,8,.85)"; rr(ctx, 1018, y - 24, 110, 48, 10); ctx.fill();
      ctx.strokeStyle = isOpen ? "#8fe3a8" : "#d8b26a"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = isOpen ? "#b9f4c9" : "#f2d894";
      ctx.font = "700 15px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText(isOpen ? "✓ " + name : "🔒 " + name, 1073, y + 6);
    });
    // handle + keyhole
    ctx.fillStyle = "#d8b26a"; ctx.beginPath(); ctx.arc(1128, 404, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#241a0c"; ctx.beginPath(); ctx.arc(1128, 400, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(1125.5, 402, 5, 11);
  }
  plaque(ctx, 1073, 552, open ? "DOOR · OPEN" : "VAULT DOOR · 3 LOCKS");
  // plant
  ctx.fillStyle = "#7a4a2e";
  ctx.beginPath(); ctx.moveTo(1192, 500); ctx.lineTo(1238, 500); ctx.lineTo(1230, 546); ctx.lineTo(1200, 546); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#3f7a4e"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34 + Math.sin(t / 1800 + i) * 0.03;
    ctx.beginPath(); ctx.moveTo(1215, 502);
    ctx.quadraticCurveTo(1215 + Math.cos(a) * 34, 502 + Math.sin(a) * 46, 1215 + Math.cos(a) * 52, 502 + Math.sin(a) * 78);
    ctx.stroke();
  }
}

export function drawRoom(ctx, state, t, hoverId) {
  const shake = Date.now() < state.shakeUntil ? Math.sin(Date.now() / 18) * 4 : 0;
  ctx.save(); ctx.translate(shake, 0);
  drawWallsAndFloor(ctx, t);
  drawBookshelf(ctx);
  drawWindow(ctx, t);
  drawTelescope(ctx);
  drawChart(ctx);
  drawDesk(ctx, state, t);
  drawClock(ctx, state, t);
  drawChest(ctx, state);
  drawDoorAndKeypad(ctx, state, t);
  // vignette
  const v = ctx.createRadialGradient(640, 330, 320, 640, 330, 820);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(4,6,16,.55)");
  ctx.fillStyle = v; ctx.fillRect(0, 56, W, 592);
  if (hoverId && !state.modal && !state.escaped) {
    const spot = HOTSPOTS.find((s) => s.id === hoverId);
    if (spot) {
      ctx.strokeStyle = "rgba(255,226,150,.9)"; ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]); rr(ctx, spot.x, spot.y, spot.w, spot.h, 12); ctx.stroke();
      ctx.setLineDash([]);
      plaque(ctx, spot.x + spot.w / 2, Math.max(64, spot.y - 30), spot.label.toUpperCase());
    }
  }
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = "round";
  if (id === "screwdriver") {
    ctx.strokeStyle = "#c8d2e0"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(16, -16); ctx.stroke();
    ctx.strokeStyle = "#b03a4a"; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-16, 16); ctx.lineTo(-4, 4); ctx.stroke();
  } else if (id === "note") {
    ctx.fillStyle = "#e9dec2"; rr(ctx, -15, -18, 30, 36, 3); ctx.fill();
    ctx.strokeStyle = "rgba(60,50,80,.8)"; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-10, -10 + i * 8); ctx.lineTo(10 - i * 3, -10 + i * 8); ctx.stroke(); }
  } else if (id === "battery") {
    ctx.fillStyle = "#2e7a4e"; rr(ctx, -11, -18, 22, 36, 4); ctx.fill();
    ctx.fillStyle = "#d8b26a"; ctx.fillRect(-5, -23, 10, 6);
    ctx.fillStyle = "#f2d894"; ctx.font = "700 17px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("⚡", 0, 7);
  } else if (id === "brassKey") {
    ctx.strokeStyle = "#e8c56e"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-11, 0, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(20, 0); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(13, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(20, 13); ctx.stroke();
  }
  ctx.restore();
}

export function inventorySlots() {
  return ITEMS.map((item, i) => ({ item, x: 300 + i * 176, y: 656, w: 164, h: 56 }));
}

export function drawHud(ctx, state) {
  // top bar: title, objective, timer, hint
  ctx.fillStyle = "rgba(10,14,30,.94)"; ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = "#c9a45c"; ctx.fillRect(0, 55, W, 2);
  drawSymbol(ctx, "moon", 34, 28, 30, "#f2d894");
  ctx.fillStyle = "#f2d894"; ctx.font = "700 25px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("THE TIDE VAULT", 58, 37);
  ctx.fillStyle = "#cfd8f2"; ctx.font = "italic 16.5px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(objective(state), 700, 36);
  const secs = state.escaped ? state.escapeSeconds : Math.floor((Date.now() - state.startedAt) / 1000);
  const clock = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  ctx.fillStyle = "#f2d894"; ctx.font = "700 19px monospace"; ctx.textAlign = "right";
  ctx.fillText("⏱ " + clock, 1130, 37);
  ctx.fillStyle = "#2e3a63"; rr(ctx, 1150, 12, 112, 34, 9); ctx.fill();
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = "#f2d894"; ctx.font = "600 15px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("💡 Hint (H)", 1206, 35);

  // message line above the inventory
  ctx.fillStyle = "rgba(10,14,30,.88)"; rr(ctx, 190, 606, 900, 38, 12); ctx.fill();
  ctx.strokeStyle = "rgba(201,164,92,.55)"; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = "#f4ead0"; ctx.font = "16.5px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(state.message, 640, 631);

  // inventory bar
  ctx.fillStyle = "rgba(10,14,30,.96)"; ctx.fillRect(0, 648, W, 72);
  ctx.fillStyle = "#c9a45c"; ctx.fillRect(0, 648, W, 2);
  ctx.fillStyle = "#f2d894"; ctx.font = "700 16px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("🎒 INVENTORY", 26, 682);
  ctx.font = "12.5px Georgia, serif"; ctx.fillStyle = "#9fb0d8";
  ctx.fillText("click an item, then its target · keys 1–4", 26, 702);
  for (const slot of inventorySlots()) {
    const held = state.held.has(slot.item.id);
    const chosen = state.selected === slot.item.id;
    ctx.fillStyle = chosen ? "#4a3a18" : held ? "#232c52" : "rgba(35,44,82,.4)";
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
    ctx.strokeStyle = chosen ? "#ffd98a" : held ? "#c9a45c" : "rgba(140,155,200,.4)";
    ctx.lineWidth = chosen ? 3 : 1.6;
    if (!held) ctx.setLineDash([6, 5]);
    ctx.stroke(); ctx.setLineDash([]);
    if (held) {
      drawItemIcon(ctx, slot.item.id, slot.x + 32, slot.y + 28);
      ctx.fillStyle = "#f4ead0"; ctx.font = "600 15.5px Georgia, serif"; ctx.textAlign = "left";
      ctx.fillText(slot.item.name, slot.x + 58, slot.y + 34);
    } else {
      ctx.fillStyle = "rgba(159,176,216,.55)"; ctx.font = "italic 14px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText("· empty ·", slot.x + slot.w / 2, slot.y + 34);
    }
  }
  const locks = locksOpen(state);
  const openCount = [locks.dial, locks.keypad, locks.key].filter(Boolean).length;
  ctx.fillStyle = "#f2d894"; ctx.font = "700 16px Georgia, serif"; ctx.textAlign = "right";
  ctx.fillText(`🔓 ${openCount}/3 locks`, 1252, 690);
}
