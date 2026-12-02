# Sprout Hollow — best-gardening-game-20261201-2200

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/quick-kestrel-53-5851/sprout-hollow/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/quick-kestrel-53-5851/sprout-hollow/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)


An original 2D canvas gardening game. Plant seeds in 12 beds, water them so they
grow overnight, harvest ripe crops, and reach 150 coins before the year ends.

- 4 crops on different schedules (Sproutbean 2d, Sunmelon 3d, Mooncarrot 4d,
  Glowberry 5d), each with 4 visible growth stages and an in-season sale bonus.
- Tools: Hand (plant/harvest), Watering Can (water), Shovel (clear). Keys 1–4
  pick seeds, H/W/S switch tools, Space ends the day, arrows move the cursor.
- Season calendar (4 seasons × 7 days), seed shop, harvest basket, coin goal,
  generated WebAudio sounds, no network requests, no libraries.

## Layout

- `main.ts` — kit starter program (copies game/ + screenshots/, writes dossier.json)
- `vendor/makefun-game.ts` — kit copy, unchanged
- `game/index.html`, `game/src/` — config, state, render, input, audio, shots, random, main
- `screenshots/` — 1-start.jpg (cover), 2-play.jpg, 3-end.jpg, real renders via Playwright

## Test

```sh
node serve.ts --port 8131   # play at http://localhost:8131
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # run twice, outputs are byte-identical
```

## To submit (parent)

1. Create a public GitHub repo under quick-kestrel-53-5851 (created after
   2026-12-01T22:00Z) with these files, MIT LICENSE at root.
2. Make the transcript bundle with the kit CLI (`node cli/makefun.mjs bundle`)
   from this session, with `--muse-usage` rows attached.
3. Submit on make.fun with repo URL + full commit SHA + bundle; final step is a
   wallet signature by the user on his own device.
4. Deadline: 2026-12-02T22:00Z (2026-12-03 06:00 CST). $100 total, top 50 paid.
