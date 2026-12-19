# WING POST — cargo on the wings rolls the plane

[![make.fun](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/Bradestudio/best-flight-game-20261219-1200/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/Bradestudio/best-flight-game-20261219-1200/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

A flight game with one inverted rule: **the parcels ride strapped ON the wings, so cargo is handling.** Load 75 kg on the right wing and 45 kg on the left and the plane constantly rolls right — into the squall. Every delivery ring unloads one named wing (◀ DROP LEFT WING / DROP RIGHT WING ▶), flipping your trim mid-flight. Miss a ring and that parcel stays aboard, still dragging its wing down. You don't manage inventory; you manage balance, at 126 knots, in weather.

Six storm routes — Dawn Ferry, Reef Run, Volcano Post, Squall Line, Night Freight, Barge Landing — 18 delivery rings over recognisable island terrain (volcano, reef, village, lighthouse, runway), chase view with the aircraft and its labelled crates in frame, lit instruments (altimeter, speed, artificial horizon), ALT/SPD/HDG on the HUD, a live wing-cargo balance beam, route minimap and gust readout. The final route lands the post on the moving barge MV Postscript.

Self-check, run by the game's own physics and shown on the title screen: **40 autopilot flights against cargo roll + deterministic gusts, 40 landed, average 17.6/18 parcels delivered.**

## Play

Open `game/index.html` in a desktop browser. No network, no build step, no files outside `game/`.

- **◀ ▶ / A D** — bank (fight the heavy wing) · **▲ ▼** — climb / dive
- **W / S** — throttle · **mouse** — steer · **ENTER / click** — take off, fly again

Thread each ring to drop that side's parcel (+150, bullseye +250). Hull hits 0% and the sea reads your mail.

## Shots

`?shot=chase|title|ring|storm|landed` stages deterministic scenes of the real engine for screenshots — see `shots.json`.

## Files

- `game/src/wing-cargo-physics.js` — 6 routes, 18 rings, wing-kg trim/roll physics, gusts, 40-flight autopilot self-check
- `game/src/chase-view-renderer.js` — island terrain, crate-laden aircraft, delivery rings, lit instruments, HUD, balance beam
- `game/src/main.js` — boot, keyboard + mouse input, screenshot staging
- `main.ts` — entry program: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`
- `vendor/makefun-game.ts` — kit library, unchanged

## License

MIT — see `LICENSE`.
