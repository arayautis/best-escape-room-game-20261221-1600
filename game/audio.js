// audio.js — small synthesized sounds, no audio files.
let ctx = null;

function tone(freq, at, dur, type = "sine", gain = 0.08) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + dur + 0.02);
}

export function wakeAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}

export const sfx = {
  click() { tone(660, 0, 0.07, "triangle", 0.05); },
  pickup() { tone(880, 0, 0.12, "triangle"); tone(1318, 0.08, 0.16, "triangle"); },
  dialTurn() { tone(220, 0, 0.09, "square", 0.03); tone(330, 0.05, 0.08, "square", 0.025); },
  keypad() { tone(1046, 0, 0.08, "sine", 0.06); },
  error() { tone(160, 0, 0.22, "sawtooth", 0.05); tone(140, 0.1, 0.24, "sawtooth", 0.05); },
  unlock() { tone(523, 0, 0.16, "triangle"); tone(784, 0.1, 0.18, "triangle"); tone(1046, 0.2, 0.3, "triangle"); },
  escape() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.42, "triangle", 0.09)); },
};
