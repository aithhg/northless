// NORTHLESS self-test: verifies every number in the title against real data.
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { BEACONS, COUNTS, LANDMARKS, QUESTS, REGIONS, ROUTES, TITLE, VEHICLES, WORLD } from "./game/src/data.js";

const root = dirname(fileURLToPath(import.meta.url));
let failures = 0;
function check(label, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

check("title is 163 characters", TITLE.length === 163, `${TITLE.length} chars`);
check("12 regions", REGIONS.length === 12 && COUNTS.regions === 12);
check("96 landmarks", LANDMARKS.length === 96 && COUNTS.landmarks === 96);
check("8 landmarks per region",
  REGIONS.every((r) => LANDMARKS.filter((l) => l.region === r.id).length === 8));
check("landmark names unique", new Set(LANDMARKS.map((l) => l.name)).size === 96);
check("landmarks inside 4800x3600 world",
  LANDMARKS.every((l) => l.x >= 0 && l.x <= WORLD.w && l.y >= 0 && l.y <= WORLD.h));
check("12 beacons, one per region",
  BEACONS.length === 12 && new Set(BEACONS.map((b) => b.region)).size === 12);
check("48 quests", QUESTS.length === 48 && COUNTS.quests === 48);
check("quest names unique", new Set(QUESTS.map((q) => q.name)).size === 48);
check("quests route landmark to landmark",
  QUESTS.every((q) => LANDMARKS[q.from] && LANDMARKS[q.to] && q.from !== q.to));
check("24 routes", ROUTES.length === 24 && COUNTS.routes === 24);
for (const kind of ["road", "river", "sky"]) {
  check(`8 ${kind} routes`, ROUTES.filter((r) => r.kind === kind).length === 8);
}
check("route names unique", new Set(ROUTES.map((r) => r.name)).size === 24);
check("routes have curved waypoints", ROUTES.every((r) => r.points.length >= 5));
check("4,608 journeys = 96 landmarks x 48 quests",
  COUNTS.journeys === 4608 && LANDMARKS.length * QUESTS.length === 4608);
check("4 vehicles with distinct speeds",
  VEHICLES.length === 4 && new Set(VEHICLES.map((v) => v.speed)).size === 4);

for (const rel of [
  "game/index.html", "game/src/data.js", "game/src/render.js", "game/src/hud.js",
  "game/src/main.js", "game/src/audio.js", "main.ts", "serve.ts",
  "README.md", "LICENSE", "shots.json", "vendor/makefun-game.ts",
]) {
  check(`file exists: ${rel}`, existsSync(join(root, rel)));
}

function jpegSize(buf) {
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

const shots = JSON.parse(readFileSync(join(root, "shots.json"), "utf8")).screenshots;
check("4 screenshots declared", shots.length === 4);
for (const shot of shots) {
  const path = join(root, shot.file);
  if (!existsSync(path)) { check(`screenshot exists: ${shot.file}`, false); continue; }
  const buf = readFileSync(path);
  const dim = jpegSize(buf);
  const kb = statSync(path).size / 1024;
  check(`screenshot ${shot.file} is 1280x720 jpg <256KB`,
    dim && dim.w === 1280 && dim.h === 720 && kb < 256,
    `${dim ? dim.w + "x" + dim.h : "?"} ${kb.toFixed(1)}KB`);
}

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
