// Tiny WebAudio chimes — no assets, everything synthesized.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  unlock() { ensure(); },
  claim() { tone(659.25, 0, 0.35); tone(987.77, 0.09, 0.45); },
  beacon() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.6)); },
  north() {
    // A low turning groan: the world rotating under your route.
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    const t0 = ac.currentTime;
    osc.type = "triangle";
    osc.frequency.setValueAtTime(196, t0);
    osc.frequency.exponentialRampToValueAtTime(98, t0 + 1.1);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + 1.25);
    tone(1318.5, 0.55, 0.5, "sine", 0.08);
  },
  quest() { tone(783.99, 0, 0.3); tone(1174.66, 0.1, 0.5); },
  vehicle() { tone(440, 0, 0.15, "square", 0.05); tone(587.33, 0.08, 0.2, "square", 0.05); },
  win() { [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => tone(f, i * 0.16, 0.9)); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
