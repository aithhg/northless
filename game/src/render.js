// Canvas renderer: parchment continent, routes, compass, minimap, overlays.
import { BEACONS, LANDMARKS, QUESTS, REGIONS, ROUTES, VEHICLES, WORLD } from "./data.js";

export const NORTH_NAMES = ["NORTH", "EAST", "SOUTH", "WEST"];
// World-space direction that currently counts as "north" (rotates every dawn).
export const NORTH_VECTORS = [
  { x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 },
];

const INK = "#4a3220";
const GOLD = "#e8a812";
const RED = "#c1271b";

function speckle(ctx, cam, view) {
  ctx.save();
  ctx.fillStyle = "rgba(122,84,40,0.16)";
  const step = 90;
  const x0 = Math.floor(cam.x / step) * step;
  const y0 = Math.floor(cam.y / step) * step;
  for (let x = x0; x < cam.x + view.w + step; x += step) {
    for (let y = y0; y < cam.y + view.h + step; y += step) {
      const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const r = h - Math.floor(h);
      ctx.beginPath();
      ctx.arc(x + r * 60, y + ((r * 7) % 1) * 60, 1.6 + r * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawRegionDecor(ctx, region) {
  ctx.save();
  ctx.strokeStyle = region.deep;
  ctx.fillStyle = region.deep;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 3;
  const seed = region.id * 137.5;
  for (let i = 0; i < 26; i++) {
    const a = seed + i * 2.39996; // golden angle scatter
    const rad = 140 + ((i * 173) % 380);
    const x = region.cx + Math.cos(a) * rad;
    const y = region.cy + Math.sin(a) * rad * 0.8;
    if (region.kind === "mountain" || region.kind === "crystal" || region.kind === "snow") {
      ctx.beginPath();
      ctx.moveTo(x - 26, y + 18); ctx.lineTo(x, y - 30); ctx.lineTo(x + 26, y + 18);
      ctx.closePath(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 9, y - 12); ctx.lineTo(x, y - 30); ctx.lineTo(x + 9, y - 12);
      ctx.stroke();
    } else if (region.kind === "forest" || region.kind === "fen") {
      ctx.beginPath();
      ctx.moveTo(x, y - 34); ctx.lineTo(x - 18, y + 6); ctx.lineTo(x + 18, y + 6);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(x - 3, y + 6, 6, 14);
    } else if (region.kind === "coast") {
      ctx.beginPath();
      ctx.arc(x, y, 20, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 30, y + 14, 14, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    } else if (region.kind === "desert" || region.kind === "plain") {
      ctx.beginPath();
      ctx.arc(x, y + 16, 34, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function pathThrough(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i++) {
    const mx = (points[i].x + points[i + 1].x) / 2;
    const my = (points[i].y + points[i + 1].y) / 2;
    ctx.quadraticCurveTo(points[i].x, points[i].y, mx, my);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
}

function drawRoutes(ctx) {
  const styles = {
    road: { color: "#8a5a2b", width: 7, dash: [26, 16] },
    river: { color: "#3d7fa8", width: 11, dash: [] },
    sky: { color: "#7d5ba6", width: 5, dash: [4, 18] },
  };
  for (const route of ROUTES) {
    const s = styles[route.kind];
    ctx.save();
    ctx.strokeStyle = s.color;
    ctx.globalAlpha = route.kind === "river" ? 0.55 : 0.75;
    ctx.lineWidth = s.width;
    ctx.lineCap = "round";
    ctx.setLineDash(s.dash);
    pathThrough(ctx, route.points);
    ctx.stroke();
    ctx.restore();
  }
}

function drawQuestRoute(ctx, state, t) {
  const quest = QUESTS[state.questIndex % QUESTS.length];
  const target = LANDMARKS[quest.to];
  const p = state.player;
  ctx.save();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.setLineDash([30, 20]);
  ctx.lineDashOffset = -t * 90;
  ctx.shadowColor = "rgba(232,168,18,0.85)";
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  const mx = (p.x + target.x) / 2;
  const my = (p.y + target.y) / 2 - 160;
  ctx.quadraticCurveTo(mx, my, target.x, target.y);
  ctx.stroke();
  ctx.setLineDash([]);
  // Pulsing golden ring on the quest target.
  const pulse = 34 + Math.sin(t * 4) * 8;
  ctx.beginPath();
  ctx.arc(target.x, target.y, pulse, 0, Math.PI * 2);
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = "bold 44px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("✦", target.x, target.y - 52);
  ctx.restore();
}

function drawLandmarks(ctx, state, cam, view) {
  ctx.save();
  ctx.textAlign = "center";
  for (const lm of LANDMARKS) {
    if (lm.x < cam.x - 220 || lm.x > cam.x + view.w + 220 ||
        lm.y < cam.y - 160 || lm.y > cam.y + view.h + 160) continue;
    const claimed = state.claimed.has(lm.id);
    const near = Math.hypot(lm.x - state.player.x, lm.y - state.player.y) < 120;
    ctx.beginPath();
    ctx.arc(lm.x, lm.y, near ? 17 : 12, 0, Math.PI * 2);
    ctx.fillStyle = claimed ? GOLD : "#fff7e0";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = claimed ? "#9a6b00" : INK;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = `${near ? "bold " : ""}${near ? 30 : 24}px Georgia, serif`;
    ctx.fillText(claimed ? "✓ " + lm.name : lm.name, lm.x, lm.y - 26);
    if (near && !claimed) {
      ctx.font = "bold 26px Georgia, serif";
      ctx.fillStyle = RED;
      ctx.fillText("[E] claim", lm.x, lm.y + 48);
    }
  }
  ctx.restore();
}

function drawBeacons(ctx, state, t) {
  ctx.save();
  ctx.textAlign = "center";
  for (const beacon of BEACONS) {
    const got = state.beacons.has(beacon.id);
    const bob = Math.sin(t * 2.4 + beacon.id) * 6;
    // Light pillar so beacons read across the parchment.
    const grad = ctx.createLinearGradient(beacon.x, beacon.y - 260, beacon.x, beacon.y);
    grad.addColorStop(0, "rgba(255,214,90,0)");
    grad.addColorStop(1, got ? "rgba(255,190,40,0.75)" : "rgba(255,214,90,0.4)");
    ctx.fillStyle = grad;
    ctx.fillRect(beacon.x - 16, beacon.y - 260, 32, 260);
    ctx.beginPath();
    ctx.moveTo(beacon.x, beacon.y - 58 + bob);
    ctx.lineTo(beacon.x + 26, beacon.y + bob);
    ctx.lineTo(beacon.x, beacon.y + 40 + bob);
    ctx.lineTo(beacon.x - 26, beacon.y + bob);
    ctx.closePath();
    ctx.fillStyle = got ? GOLD : "#ffe9a8";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#9a6b00";
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "bold 25px Georgia, serif";
    ctx.fillText(got ? "🧭 " + beacon.name : beacon.name, beacon.x, beacon.y + 76);
  }
  ctx.restore();
}

function drawPlayer(ctx, state, t) {
  const p = state.player;
  const vehicle = VEHICLES[state.vehicle];
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.beginPath();
  ctx.ellipse(0, 26, 30, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(74,50,32,0.3)";
  ctx.fill();
  // Compass-rose body: the little needle that must come home.
  ctx.rotate(state.facing);
  ctx.beginPath();
  ctx.moveTo(0, -44); ctx.lineTo(15, 0); ctx.lineTo(0, 34); ctx.lineTo(-15, 0);
  ctx.closePath();
  ctx.fillStyle = RED;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = "#5e130d";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fillStyle = "#fff7e0";
  ctx.fill();
  ctx.stroke();
  ctx.rotate(-state.facing);
  ctx.font = "40px serif";
  ctx.textAlign = "center";
  ctx.fillText(vehicle.icon, 44, -30 + Math.sin(t * 5) * 3);
  ctx.restore();
}

export function drawWorld(ctx, state, W, H, t) {
  const view = { w: 1900, h: 1900 * (H / W) };
  const cam = {
    x: Math.max(0, Math.min(WORLD.w - view.w, state.player.x - view.w / 2)),
    y: Math.max(0, Math.min(WORLD.h - view.h, state.player.y - view.h / 2)),
  };
  const scale = W / view.w;

  // Parchment base + sea border.
  const sea = ctx.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, "#7fa8b8");
  sea.addColorStop(1, "#5d879c");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(-cam.x, -cam.y);

  for (const region of REGIONS) {
    ctx.fillStyle = region.tint;
    ctx.fillRect(region.x, region.y, region.w, region.h);
  }
  // Soft region borders + names.
  ctx.strokeStyle = "rgba(74,50,32,0.45)";
  ctx.lineWidth = 5;
  ctx.setLineDash([22, 14]);
  for (const region of REGIONS) ctx.strokeRect(region.x, region.y, region.w, region.h);
  ctx.setLineDash([]);
  speckle(ctx, cam, view);
  for (const region of REGIONS) drawRegionDecor(ctx, region);
  drawRoutes(ctx);
  drawQuestRoute(ctx, state, t);
  drawLandmarks(ctx, state, cam, view);
  drawBeacons(ctx, state, t);
  drawPlayer(ctx, state, t);

  ctx.textAlign = "center";
  for (const region of REGIONS) {
    ctx.font = "bold 54px Georgia, serif";
    ctx.fillStyle = "rgba(74,50,32,0.55)";
    ctx.fillText(region.name.toUpperCase(), region.cx, region.y + 84);
  }
  ctx.restore();

  // Vignette to sell the old-map feel.
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, "rgba(60,35,10,0)");
  vg.addColorStop(1, "rgba(60,35,10,0.34)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  if (state.mode === "play" || state.mode === "win") {
    drawCompass(ctx, state, W, H);
    drawMinimap(ctx, state, W, H);
  }
}

function drawCompass(ctx, state, W, H) {
  const cx = W - 108;
  const cy = H - 108;
  const r = 78;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,247,224,0.92)";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // The rose rotates: north itself has moved.
  ctx.translate(cx, cy);
  ctx.rotate((state.northIndex * Math.PI) / 2);
  ctx.beginPath();
  ctx.moveTo(0, -r + 12); ctx.lineTo(15, 0); ctx.lineTo(0, r - 26); ctx.lineTo(-15, 0);
  ctx.closePath();
  ctx.fillStyle = RED;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-r + 26, 0); ctx.lineTo(0, -12); ctx.lineTo(r - 26, 0); ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fillStyle = "#8a6a42";
  ctx.fill();
  // Cream badge at the needle tip; letter counter-rotated to stay upright.
  ctx.save();
  ctx.translate(0, -r + 30);
  ctx.rotate((-state.northIndex * Math.PI) / 2);
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, Math.PI * 2);
  ctx.fillStyle = "#fff7e0";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = RED;
  ctx.stroke();
  ctx.fillStyle = RED;
  ctx.font = "bold 26px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("N", 0, 1);
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`north = ${NORTH_NAMES[state.northIndex]}`, cx, cy + r + 26);
}

function drawMinimap(ctx, state, W, H) {
  // Square frame so the map can rotate 90° with north and stay inside it.
  const frame = 238;
  const mw = 222;
  const mh = 166;
  const mx = 22;
  const my = H - frame - 22;
  ctx.save();
  ctx.fillStyle = "rgba(255,247,224,0.9)";
  ctx.fillRect(mx, my, frame, frame);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(mx, my, frame, frame);
  ctx.beginPath();
  ctx.rect(mx, my, frame, frame);
  ctx.clip();
  // Minimap rotates with north, so "up" on the map is always true north.
  ctx.translate(mx + frame / 2, my + frame / 2);
  ctx.rotate((-state.northIndex * Math.PI) / 2);
  ctx.translate(-mw / 2, -mh / 2);
  for (const region of REGIONS) {
    ctx.fillStyle = region.tint;
    ctx.fillRect((region.x / WORLD.w) * mw, (region.y / WORLD.h) * mh,
      (region.w / WORLD.w) * mw, (region.h / WORLD.h) * mh);
  }
  ctx.fillStyle = GOLD;
  for (const beacon of BEACONS) {
    ctx.beginPath();
    ctx.arc((beacon.x / WORLD.w) * mw, (beacon.y / WORLD.h) * mh,
      state.beacons.has(beacon.id) ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.arc((state.player.x / WORLD.w) * mw, (state.player.y / WORLD.h) * mh, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = RED;
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("N ↑", mx + frame / 2, my - 10);
}

export function drawCover(ctx, W, H) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "rgba(43,26,12,0.62)");
  grad.addColorStop(0.55, "rgba(43,26,12,0.45)");
  grad.addColorStop(1, "rgba(43,26,12,0.72)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";

  ctx.fillStyle = "#ffe9a8";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("✦  AN OPEN-WORLD COMPASS ODYSSEY  ✦", W / 2, 74);

  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = "#fff7e0";
  ctx.font = "900 138px Georgia, 'Times New Roman', serif";
  ctx.fillText("NORTHLESS", W / 2, 208);

  ctx.font = "bold 44px Georgia, serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("every dawn, north moves —", W / 2, 282);
  ctx.fillText("the world rotates under your route,", W / 2, 336);
  ctx.fillText("bring the compass home.", W / 2, 390);

  ctx.font = "900 92px Georgia, serif";
  ctx.lineWidth = 10;
  ctx.strokeStyle = "rgba(43,26,12,0.9)";
  ctx.strokeText("4,608 JOURNEYS", W / 2, 492);
  ctx.fillStyle = "#ff3b2f";
  ctx.fillText("4,608 JOURNEYS", W / 2, 492);

  ctx.shadowBlur = 6;
  ctx.font = "bold 33px Georgia, serif";
  ctx.fillStyle = "#ffe9a8";
  ctx.fillText("12 regions · 96 landmarks · 48 quests · 24 routes", W / 2, 552);

  ctx.font = "bold 30px Georgia, serif";
  ctx.fillStyle = GOLD;
  ctx.fillText("— click or press Enter to explore —", W / 2, 660);
  ctx.restore();
}

export function drawCodex(ctx, state, W, H) {
  ctx.save();
  ctx.fillStyle = "rgba(43,26,12,0.78)";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#f3e2bb";
  const pw = Math.min(1080, W - 80);
  const ph = Math.min(600, H - 70);
  const px = (W - pw) / 2;
  const py = (H - ph) / 2;
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.strokeRect(px, py, pw, ph);
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.font = "900 46px Georgia, serif";
  ctx.fillText("📖 THE CARTOGRAPHER'S CODEX", W / 2, py + 62);
  ctx.font = "bold 26px Georgia, serif";
  ctx.fillStyle = RED;
  ctx.fillText(
    `🧭 ${state.beacons.size}/12 beacons · 🏛 ${state.claimed.size}/96 landmarks · ✦ ${state.questsDone}/48 quests`,
    W / 2, py + 104);

  // 12 region columns of landmark stamps.
  const colW = pw / 12;
  REGIONS.forEach((region, ri) => {
    const x = px + colW * ri + colW / 2;
    ctx.fillStyle = region.deep;
    ctx.fillRect(px + colW * ri + 5, py + 126, colW - 10, 44);
    ctx.fillStyle = "#fff7e0";
    ctx.font = "bold 15px Georgia, serif";
    const words = region.name.split(" ");
    words.forEach((word, wi) => ctx.fillText(word, x, py + 146 + wi * 17));
    for (let li = 0; li < 8; li++) {
      const lm = LANDMARKS[ri * 8 + li];
      const got = state.claimed.has(lm.id);
      const y = py + 208 + li * 42;
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, Math.PI * 2);
      ctx.fillStyle = got ? GOLD : "rgba(74,50,32,0.15)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = "bold 17px Georgia, serif";
      ctx.fillText(got ? "✓" : "·", x, y + 6);
    }
    ctx.font = "22px serif";
    ctx.fillText(state.beacons.has(ri) ? "🧭" : "○", x, py + ph - 22);
  });
  ctx.fillStyle = INK;
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("press C to close the codex", W / 2, py + ph - 52);
  ctx.restore();
}

export function drawWin(ctx, state, W, H) {
  ctx.save();
  ctx.fillStyle = "rgba(43,26,12,0.66)";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "90px serif";
  ctx.fillText("🧭", W / 2, 210);
  ctx.fillStyle = "#fff7e0";
  ctx.font = "900 84px Georgia, serif";
  ctx.fillText("THE COMPASS IS HOME", W / 2, 320);
  ctx.font = "bold 38px Georgia, serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("all 12 beacons lit — north rests, for one dawn.", W / 2, 388);
  ctx.font = "bold 32px Georgia, serif";
  ctx.fillStyle = GOLD;
  ctx.fillText(
    `🏛 ${state.claimed.size}/96 landmarks · ✦ ${state.questsDone}/48 quests · 🌅 ${state.dawns} dawns survived`,
    W / 2, 462);
  ctx.font = "28px Georgia, serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("press R to wander the turning world again", W / 2, 540);
  ctx.restore();
}
