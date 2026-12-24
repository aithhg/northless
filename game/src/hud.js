// DOM HUD: region, beacons, quest, vehicle, north countdown.
import { NORTH_PERIOD, QUESTS, VEHICLES, regionAt } from "./data.js";

const el = (id) => document.getElementById(id);
let toastTimer = 0;

export function updateHud(state) {
  const chrome = state.mode === "play" || state.mode === "win" ? "" : "none";
  el("hud").style.display = chrome === "" ? "flex" : "none";
  el("controls").style.display = chrome;
  const region = regionAt(state.player.x, state.player.y);
  el("hud-region").textContent = `📍 ${region.name}`;
  el("hud-beacons").textContent = `🧭 Beacons ${state.beacons.size}/12`;
  el("hud-landmarks").textContent = `🏛 Landmarks ${state.claimed.size}/96`;
  const quest = QUESTS[state.questIndex % QUESTS.length];
  el("hud-quest").textContent =
    `✦ Quest ${state.questsDone + 1}/48 → ${quest.toName}`;
  const vehicle = VEHICLES[state.vehicle];
  el("hud-vehicle").textContent = `${vehicle.icon} ${vehicle.name} (V)`;
  const left = Math.max(0, Math.ceil(NORTH_PERIOD - state.northTimer));
  el("hud-north").textContent = `🌅 North moves in ${left}s`;
  el("hud-north").classList.toggle("urgent", left <= 10);
}

export function toast(message) {
  const node = el("toast");
  node.textContent = message;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("show"), 2600);
}

export function showBanner(text, sub, sticky = false) {
  const banner = el("banner");
  el("banner-title").textContent = text;
  el("banner-sub").textContent = sub || "";
  banner.classList.add("show");
  if (!sticky) setTimeout(() => banner.classList.remove("show"), 3200);
}
