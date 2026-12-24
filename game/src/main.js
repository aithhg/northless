// NORTHLESS game loop: roam the parchment continent while north keeps moving.
import { BEACONS, LANDMARKS, NORTH_PERIOD, QUESTS, VEHICLES, WORLD } from "./data.js";
import { NORTH_NAMES, NORTH_VECTORS, drawCodex, drawCover, drawWin, drawWorld } from "./render.js";
import { showBanner, toast, updateHud } from "./hud.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let W = 1280;
let H = 720;

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
resize();

const state = {
  mode: "cover", // cover | play | codex | win
  player: { x: 900, y: 900 },
  facing: 0,
  vehicle: 0,
  northIndex: 0,
  northTimer: 0,
  dawns: 0,
  claimed: new Set(),
  beacons: new Set(),
  questIndex: 0,
  questsDone: 0,
  keys: new Set(),
  bannerUntil: 0,
};

// Screenshot staging: ?shot=cover|play|north|codex|win renders a fixed scene.
const shot = new URLSearchParams(location.search).get("shot");
function stageShot(name) {
  if (!name) return;
  const lm = LANDMARKS[10];
  state.player = { x: lm.x + 130, y: lm.y + 90 };
  state.vehicle = 3;
  [2, 5, 10, 17, 23, 31, 40].forEach((id) => state.claimed.add(id));
  [0, 1, 4].forEach((id) => state.beacons.add(id));
  state.questsDone = 3;
  state.questIndex = 3;
  if (name === "cover") state.mode = "cover";
  if (name === "play") state.mode = "play";
  if (name === "north") {
    const lm2 = LANDMARKS[55];
    state.player = { x: lm2.x - 160, y: lm2.y + 120 };
    state.vehicle = 2;
    state.facing = Math.PI / 2;
    state.mode = "play";
    state.northIndex = 1;
    state.dawns = 1;
    state.northTimer = 4;
    showBanner("🌅 NORTH HAS MOVED", "north now points EAST — your route just rotated", true);
  }
  if (name === "codex") state.mode = "codex";
  if (name === "win") {
    state.mode = "win";
    BEACONS.forEach((b) => state.beacons.add(b.id));
    state.dawns = 9;
  }
}
stageShot(shot);

function startGame() {
  if (state.mode === "cover") {
    state.mode = "play";
    sfx.unlock();
    toast("🧭 Follow the golden route — claim landmarks with E, light all 12 beacons!");
  }
}
canvas.addEventListener("pointerdown", startGame);

function claimNearby() {
  let best = null;
  let bestDist = 130;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(lm.x - state.player.x, lm.y - state.player.y);
    if (d < bestDist) { best = lm; bestDist = d; }
  }
  if (best && !state.claimed.has(best.id)) {
    state.claimed.add(best.id);
    sfx.claim();
    toast(`🏛 Claimed ${best.name} (${state.claimed.size}/96)`);
    const quest = QUESTS[state.questIndex % QUESTS.length];
    if (best.id === quest.to) {
      state.questsDone += 1;
      state.questIndex += 1;
      sfx.quest();
      const next = QUESTS[state.questIndex % QUESTS.length];
      toast(`✦ Quest complete! Next: ${next.name} → ${next.toName}`);
    }
  }
  for (const beacon of BEACONS) {
    const d = Math.hypot(beacon.x - state.player.x, beacon.y - state.player.y);
    if (d < 150 && !state.beacons.has(beacon.id)) {
      state.beacons.add(beacon.id);
      sfx.beacon();
      showBanner(`🧭 ${beacon.name.toUpperCase()} LIT`, `${state.beacons.size} of 12 beacons burning`);
      if (state.beacons.size >= 12) {
        state.mode = "win";
        sfx.win();
      }
    }
  }
  if (!best) toast("No landmark in reach — ride closer, then press E");
}

function shiftNorth() {
  state.northIndex = (state.northIndex + 1) % 4;
  state.northTimer = 0;
  state.dawns += 1;
  sfx.north();
  showBanner(
    "🌅 NORTH HAS MOVED",
    `north now points ${NORTH_NAMES[state.northIndex]} — compass, map and movement rotated`);
}

function restart() {
  state.player = { x: 900, y: 900 };
  state.vehicle = 0;
  state.northIndex = 0;
  state.northTimer = 0;
  state.dawns = 0;
  state.claimed.clear();
  state.beacons.clear();
  state.questIndex = 0;
  state.questsDone = 0;
  state.mode = "play";
  toast("🧭 A new dawn, a new north. Bring the compass home.");
}

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) e.preventDefault();
  sfx.unlock();
  if (state.mode === "cover" && (key === "enter" || key === " ")) { startGame(); return; }
  if (key === "c") {
    state.mode = state.mode === "codex" ? "play" : "codex";
    return;
  }
  if (key === "m") { toast(sfx.toggleMute() ? "🔇 sound off" : "🔊 sound on"); return; }
  if (key === "r" && state.mode === "win") { restart(); return; }
  if (state.mode !== "play") return;
  if (key === "v") {
    state.vehicle = (state.vehicle + 1) % VEHICLES.length;
    sfx.vehicle();
    toast(`${VEHICLES[state.vehicle].icon} ${VEHICLES[state.vehicle].name} — speed ${VEHICLES[state.vehicle].speed}`);
    return;
  }
  if (key === "e") { claimNearby(); return; }
  state.keys.add(key);
});
window.addEventListener("keyup", (e) => state.keys.delete(e.key.toLowerCase()));

function step(dt) {
  if (state.mode !== "play") return;
  state.northTimer += dt;
  if (state.northTimer >= NORTH_PERIOD) shiftNorth();

  // Screen-space intent, rotated into world space by where north now points.
  let ix = 0;
  let iy = 0;
  if (state.keys.has("w") || state.keys.has("arrowup")) iy -= 1;
  if (state.keys.has("s") || state.keys.has("arrowdown")) iy += 1;
  if (state.keys.has("a") || state.keys.has("arrowleft")) ix -= 1;
  if (state.keys.has("d") || state.keys.has("arrowright")) ix += 1;
  if (ix !== 0 || iy !== 0) {
    const len = Math.hypot(ix, iy);
    ix /= len; iy /= len;
    const n = NORTH_VECTORS[state.northIndex];
    // "Up" on screen = toward current north; "right" = 90° clockwise from it.
    const wx = ix * -n.y + iy * -n.x;
    const wy = ix * n.x + iy * -n.y;
    const speed = VEHICLES[state.vehicle].speed;
    state.player.x = Math.max(40, Math.min(WORLD.w - 40, state.player.x + wx * speed * dt));
    state.player.y = Math.max(40, Math.min(WORLD.h - 40, state.player.y + wy * speed * dt));
    state.facing = Math.atan2(wy, wx) + Math.PI / 2;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  drawWorld(ctx, state, W, H, now / 1000);
  if (state.mode === "cover") drawCover(ctx, W, H);
  if (state.mode === "codex") drawCodex(ctx, state, W, H);
  if (state.mode === "win") drawWin(ctx, state, W, H);
  updateHud(state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for automated checks and curious cartographers.
window.__NORTHLESS__ = { state, LANDMARKS, BEACONS, QUESTS, shiftNorth, claimNearby };
