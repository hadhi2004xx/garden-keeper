[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/hadhi2004xx/garden-keeper/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/hadhi2004xx/garden-keeper/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Garden Keeper: Four Seasons

An original gardening game for the make.fun bounty
[Make the best gardening game](https://make.fun/c/best-gardening-game-20261201-2200).

Plant tomato, pumpkin, berry and sunflower seeds in twelve beds, water them with the
watering can in hand, watch them grow through sprout, young, mature and ready stages as
the season calendar advances, harvest ripe crops into the harvest inventory, and earn
300 coins before the last day of Winter ends.

## Play

Serve `game/` with any static server (or run `node serve.ts` and open
http://localhost:8080). No network request is needed: the whole game is plain files.

- Mouse: click a bed to plant, water or harvest it.
- Keys: 1-4 pick a seed, Q cycles the tool in hand, W takes the watering can,
  H takes the harvest basket, arrow keys move the bed cursor, Enter uses the tool,
  N ends the day, B buys a seed for 6 coins, R restarts after the year ends.

## Hand in

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to `out/` and writes `out/dossier.json`. Before writing, main.ts checks
that the source still shows the bounty's required evidence: multi-stage beds, the
watering can in hand, the seed and harvest inventories, and the season calendar.

## License

MIT. See LICENSE (SPDX-License-Identifier: MIT).
