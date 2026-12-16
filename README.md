# Mochi Memory Link 🍡🔍

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/honeyboo7/nuomici-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/honeyboo7/nuomici-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A pink mochi spot-the-difference game for the make.fun competition.

Hold to Blink the Twins. Spot the Changes. Link the Clues.

MOCHI MEMORY LINK — 72 SCENES · 504 DIFFERENCES · 6 WORLDS · 3 DIFFICULTIES.
Two near-identical pictures stand either side of a memory crystal. Every
difference you find throws a pink light-chain between the twins and lights
one facet of the crystal; find all 7 to complete it.

- 72 playable deterministic procedural scenes, 7 verified differences per scene, 504 total discoverable differences (Sakura Garden, Lantern Harbor, Mochi
  Bakery, Star Observatory, Coral Reef, Snow Village — 12 each), each with
  exactly 7 validated differences: recolor, vanish, accessory, pattern,
  grow, shrink. 72 × 7 = 504, every one with a unique id and coordinate.
- Twin Echo: hold E (or the ECHO button) and both pictures blink-swap in
  sync for up to 2s (7s cooldown) — hiding differences flicker, found ones
  stay ringed. It never marks a position.
- Chain Pulse: at chain x3+ the crystal releases a pulse that glows around
  one hiding difference's neighbourhood — never the exact spot — so keeping
  the chain alive changes how you hunt.
- Memory Link chain: a find scores 120 + 25 per chain step, plus a 60-point
  chain bonus when finds land within 9 seconds of each other; clearing adds
  4 points per second left. A miss breaks the chain, costs 40 points and 5 seconds.
- Hints (the crystal hums near a difference), a 1.9× magnifier lens,
  countdown timer, star ratings, and a 72-scene atlas with saved progress.
- Click either picture to mark a difference. H hint · M magnifier ·
  A atlas · ←/→ scene · 1/2/3 difficulty · Space pause · R retry.

- Play: `node serve.ts`, then open http://localhost:8080
- Screenshots: staged from real gameplay (1280×720)
- Hand in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

No libraries, no network requests, no external assets — everything is
canvas-drawn and Web-Audio-synthesized in `game/`.
