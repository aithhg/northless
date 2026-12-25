# NORTHLESS

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) [![rank](https://make.fun/badge/best-open-world-game-20261224-0000/aithhg/northless/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) [![reward](https://make.fun/badge/best-open-world-game-20261224-0000/aithhg/northless/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**every dawn, north moves — the world rotates under your route, bring the compass home.**

An open-world compass odyssey on a parchment continent of **12 regions** and
**96 named landmarks**, threaded by **24 named routes** (8 roads, 8 rivers,
8 sky lanes) and **48 named quests** — 96 × 48 = **4,608 journeys**.

Every 90 seconds a new dawn breaks and **north rotates 90°**. The compass rose
turns, the minimap turns, and your WASD movement turns with them: pressing W
always walks toward *current* north, so a route you memorized is suddenly
sideways. Light all **12 region beacons** to bring the compass home.

## How to play

| Key | Action |
| --- | --- |
| WASD / arrow keys | Move (toward current north, not fixed north) |
| V | Switch vehicle: On Foot → Wayfarer Cart → River Boat → Dawn Glider |
| E | Claim the nearest landmark / light a beacon in reach |
| C | Open the Cartographer's Codex (all 96 landmark stamps) |
| M | Mute |
| R | Restart after winning |

Follow the glowing golden route to your active quest target. Claiming a quest
target completes the quest and deals the next of the 48. The HUD always shows
your region, beacon count, landmark count, active quest, vehicle, and the
countdown to the next north shift — it turns red in the final 10 seconds.

## The world

- **12 regions**: Ember Coast, Verdant Vale, Frostmere Reach, Sunspire Desert,
  Mistwood Hollow, Coral Shallows, Ironpeak Highlands, Golden Steppe,
  Nightbloom Fen, Crystal Badlands, Stormhaven Isles, Aurora Crown.
- **96 named landmarks**, 8 per region, each claimable with E.
- **12 compass beacons**, one per region — collect all 12 to win.
- **48 named quests** routed landmark-to-landmark along the golden thread.
- **24 named routes**: roads (dashed umber), rivers (blue), sky lanes (violet).

## Run it

```sh
bun serve.ts        # then open http://localhost:3000
node selftest.mjs   # verifies 12 / 96 / 48 / 24 / 4,608 and screenshot files
bun main.ts         # packages game/ + screenshots/ into the output dir + dossier.json
```

Pure canvas + WebAudio, zero dependencies, no build step. Screenshot staging
for reviewers: `?shot=cover|play|north|codex|win`.

## License

MIT — see [LICENSE](LICENSE).
