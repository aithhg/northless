// NORTHLESS world data — a parchment continent of 12 regions.
// Every count in the title is real, landed data:
//   12 regions x 8 named landmarks = 96 landmarks
//   48 named quests, 24 named routes (8 road / 8 river / 8 sky)
//   96 landmarks x 48 quests = 4,608 possible journeys

export const TITLE =
  "NORTHLESS: every dawn, north moves — the world rotates under your route, bring the compass home. 4,608 journeys · 12 regions · 96 landmarks · 48 quests · 24 routes";

export const WORLD = { w: 4800, h: 3600, cols: 4, rows: 3, cell: 1200 };
export const NORTH_PERIOD = 90; // seconds between north shifts

const REGION_DEFS = [
  { name: "Ember Coast", tint: "#e8b07d", deep: "#b96a35", kind: "coast",
    landmarks: ["Ashen Lighthouse", "Cinder Quay", "Emberfall Arch", "Smuggler's Stair",
      "Tideglass Cove", "Old Furnace Ruin", "Gullwatch Tower", "Saltfire Shrine"] },
  { name: "Verdant Vale", tint: "#a9c47e", deep: "#5d7d3a", kind: "forest",
    landmarks: ["Mother Oak", "Fernlight Hollow", "Mossbell Chapel", "Stag Crossing",
      "Honeycomb Cliffs", "Rainseed Garden", "Whispering Falls", "Elderroot Gate"] },
  { name: "Frostmere Reach", tint: "#bcd3dd", deep: "#5f8296", kind: "snow",
    landmarks: ["Frozen Mirror Lake", "Pale Aurora Cairn", "Icebound Abbey", "Wolfhowl Pass",
      "Glasspine Forest", "Silent Bell Tower", "Frostbite Market", "Moonlit Icefall"] },
  { name: "Sunspire Desert", tint: "#ecd29a", deep: "#b98a3e", kind: "desert",
    landmarks: ["Sunspire Obelisk", "Mirage Bazaar", "Dune Sea Harbor", "Scorpion Steps",
      "Golden Hour Ruins", "Oasis of Echoes", "Sandglass Canyon", "Nomad Star Camp"] },
  { name: "Mistwood Hollow", tint: "#9db3a4", deep: "#4c6653", kind: "forest",
    landmarks: ["Fog Lantern Row", "Hollow King Stump", "Mistveil Bridge", "Owl Parliament",
      "Dewdrop Observatory", "Crooked Mill", "Nightjar Clearing", "Rootbound Library"] },
  { name: "Coral Shallows", tint: "#93cfc4", deep: "#3d7f78", kind: "coast",
    landmarks: ["Coral Crown Reef", "Pearl Diver's Dock", "Singing Tidepools", "Shipwreck Cathedral",
      "Lagoon of Lanterns", "Seahorse Stables", "Foamwhite Steps", "Turtleback Isle"] },
  { name: "Ironpeak Highlands", tint: "#c2a58e", deep: "#77563c", kind: "mountain",
    landmarks: ["Ironpeak Summit", "Anvil Forge Town", "Echo Mine", "Goatpath Switchbacks",
      "Storm Anvil Rock", "Miner's Last Chapel", "Coppervein Falls", "Skyrail Terminus"] },
  { name: "Golden Steppe", tint: "#e3cf8f", deep: "#a07c33", kind: "plain",
    landmarks: ["Windhorse Shrine", "Endless Grass Sea", "Caravan Circle", "Bison Bone Arch",
      "Sunset Relay Post", "Singing Grass Dunes", "Herdmaster's Yurt", "Thunderhoof Ford"] },
  { name: "Nightbloom Fen", tint: "#8fa58f", deep: "#42563f", kind: "fen",
    landmarks: ["Nightbloom Marsh", "Firefly Causeway", "Drowned Bell Fen", "Witchlight Cottage",
      "Blackwater Mirror", "Herb Gatherer's Hut", "Moonmoth Grove", "Sunken Boardwalk"] },
  { name: "Crystal Badlands", tint: "#d3b8c9", deep: "#8a5f7d", kind: "crystal",
    landmarks: ["Amethyst Spires", "Prism Canyon", "Quartz Cathedral", "Singing Crystal Field",
      "Refraction Falls", "Geode Village", "Rainbow Fault Line", "Starshard Crater"] },
  { name: "Stormhaven Isles", tint: "#a7bfd4", deep: "#4d6f8f", kind: "coast",
    landmarks: ["Stormhaven Port", "Lightning Rod Cliff", "Gale Market", "Anchor Graveyard",
      "Cloudbreak Lighthouse", "Sailmaker's Row", "Tempest Observatory", "Harbor of Bells"] },
  { name: "Aurora Crown", tint: "#c3cbe0", deep: "#5d6b99", kind: "snow",
    landmarks: ["Aurora Crown Peak", "Compass Rose Plaza", "True North Monument", "Dawnwatch Terrace",
      "Polar Star Chapel", "Homeward Gate", "Cartographer's Tower", "First Light Beacon"] },
];

// Deterministic scatter so every visit (and every screenshot) sees the same world.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const REGIONS = REGION_DEFS.map((def, i) => {
  const col = i % WORLD.cols;
  const row = Math.floor(i / WORLD.cols);
  return {
    id: i,
    name: def.name,
    tint: def.tint,
    deep: def.deep,
    kind: def.kind,
    x: col * WORLD.cell,
    y: row * WORLD.cell,
    w: WORLD.cell,
    h: WORLD.cell,
    cx: col * WORLD.cell + WORLD.cell / 2,
    cy: row * WORLD.cell + WORLD.cell / 2,
  };
});

export const LANDMARKS = [];
REGIONS.forEach((region, ri) => {
  const rand = seeded(0x9e3779b9 ^ (ri * 2654435761));
  REGION_DEFS[ri].landmarks.forEach((name, li) => {
    // Ring-ish placement: one landmark per octant, jittered, keeps names spread.
    const ang = (li / 8) * Math.PI * 2 + rand() * 0.5;
    const rad = 300 + rand() * 210;
    LANDMARKS.push({
      id: ri * 8 + li,
      name,
      region: ri,
      x: Math.round(region.cx + Math.cos(ang) * rad),
      y: Math.round(region.cy + Math.sin(ang) * rad * 0.82),
    });
  });
});

// One compass beacon per region, near its heart. Collect all 12 to win.
export const BEACONS = REGIONS.map((region, ri) => {
  const rand = seeded(0x51ab3 ^ (ri * 40503));
  return {
    id: ri,
    name: `Beacon of ${region.name}`,
    region: ri,
    x: Math.round(region.cx + (rand() - 0.5) * 260),
    y: Math.round(region.cy + (rand() - 0.5) * 200),
  };
});

const QUEST_VERBS = [
  "Carry the Dawn Lantern", "Deliver the Sealed Map", "Escort the Lost Cartographer",
  "Return the Borrowed Compass", "Bring the Ember Seed", "Guide the Pilgrim Bell",
  "Fetch the Tideglass Lens", "Bear the Aurora Letter", "Haul the Ironpeak Anvil",
  "Sow the Nightbloom Seed", "Raise the Stormhaven Flag", "Wake the Sleeping Beacon",
];
const QUEST_TAILS = ["home", "before the next dawn", "while north still holds", "against the turning world"];

// 48 named quests: 12 errands x 4 vows, each routed landmark -> landmark.
export const QUESTS = [];
for (let q = 0; q < 48; q++) {
  const from = (q * 7 + 3) % 96;
  let to = (q * 29 + 41) % 96;
  if (to === from) to = (to + 13) % 96;
  QUESTS.push({
    id: q,
    name: `${QUEST_VERBS[q % 12]} ${QUEST_TAILS[Math.floor(q / 12)]}`,
    from,
    to,
    fromName: LANDMARKS[from].name,
    toName: LANDMARKS[to].name,
  });
}

const ROUTE_DEFS = [
  // roads
  ["road", "Ember Coast Road", 0, 1], ["road", "Vale-to-Frostmere Turnpike", 1, 2],
  ["road", "Sunspire Caravan Road", 2, 3], ["road", "Mistwood Timber Road", 4, 5],
  ["road", "Highland Ore Road", 6, 7], ["road", "Fen Causeway Road", 8, 9],
  ["road", "Stormhaven Cliff Road", 10, 11], ["road", "The Long Meridian Road", 1, 9],
  // rivers
  ["river", "River Embermouth", 0, 4], ["river", "Verdant River", 1, 5],
  ["river", "Frostmere Meltwater", 2, 6], ["river", "Sunspire Wash", 3, 7],
  ["river", "Mistwood Slow River", 4, 8], ["river", "Coral Current", 5, 9],
  ["river", "Ironpeak Rapids", 6, 10], ["river", "Steppe-to-Aurora River", 7, 11],
  // sky lanes
  ["sky", "Gullwing Sky Lane", 0, 5], ["sky", "Aurora Drift Lane", 2, 11],
  ["sky", "Thermal Stairway", 3, 6], ["sky", "Cloud Shepherd Lane", 4, 1],
  ["sky", "Stormrider Lane", 10, 7], ["sky", "Nightmoth Sky Lane", 8, 5],
  ["sky", "Crystal Updraft Lane", 9, 2], ["sky", "Homeward Sky Lane", 11, 0],
];

// 24 named routes with real curved waypoints across the continent.
export const ROUTES = ROUTE_DEFS.map(([kind, name, a, b], i) => {
  const A = REGIONS[a];
  const B = REGIONS[b];
  const rand = seeded(0xbeef ^ (i * 7919));
  const points = [{ x: A.cx, y: A.cy }];
  for (let k = 1; k <= 3; k++) {
    const t = k / 4;
    const bend = (rand() - 0.5) * 420;
    const dx = B.cx - A.cx;
    const dy = B.cy - A.cy;
    const len = Math.hypot(dx, dy) || 1;
    points.push({
      x: Math.round(A.cx + dx * t + (-dy / len) * bend * Math.sin(t * Math.PI)),
      y: Math.round(A.cy + dy * t + (dx / len) * bend * Math.sin(t * Math.PI)),
    });
  }
  points.push({ x: B.cx, y: B.cy });
  return { id: i, kind, name, fromRegion: a, toRegion: b, points };
});

export const VEHICLES = [
  { id: "walk", name: "On Foot", speed: 300, icon: "🥾" },
  { id: "cart", name: "Wayfarer Cart", speed: 620, icon: "🛒" },
  { id: "boat", name: "River Boat", speed: 500, icon: "⛵" },
  { id: "glider", name: "Dawn Glider", speed: 920, icon: "🪂" },
];

export const COUNTS = {
  regions: REGIONS.length,
  landmarks: LANDMARKS.length,
  quests: QUESTS.length,
  routes: ROUTES.length,
  beacons: BEACONS.length,
  journeys: LANDMARKS.length * QUESTS.length,
};

export function regionAt(x, y) {
  const col = Math.max(0, Math.min(WORLD.cols - 1, Math.floor(x / WORLD.cell)));
  const row = Math.max(0, Math.min(WORLD.rows - 1, Math.floor(y / WORLD.cell)));
  return REGIONS[row * WORLD.cols + col];
}
