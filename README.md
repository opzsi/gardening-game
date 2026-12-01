# Goldenrow Garden

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/opzsi/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/opzsi/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original gardening game that plays offline in a desktop browser. Mina the gardener
tends twelve raised beds through a 10-day season: plant radishes for quick coin, or bet
on pumpkins and the moonmelon for the big season-end payoff. Water and soil carry
between days, a dry bed two days running withers its crop, crows land on ripe beds and
weeds sprout in empty ones. Every planting is a bet, and the season rewards what was
planted in time.

Built for the [make.fun Best Gardening Game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

## How to play

- WASD or arrow keys walk Mina around the beds.
- Click a bed to plant, water or harvest: an empty bed plants the picked seed, a growing
  crop gets watered, a ripe crop is picked and sold at once.
- Keys 1-5 pick a seed: radish (1 day), carrot (2), tomato (3), pumpkin (5, needs damp
  soil every day), moonmelon (7, plant by day 3, the season's prize).
- Space or the End Day button ends the day: moisture drains, crops grow, and the next
  morning opens with a short summary.
- Click a crow to shoo it before it eats a ripe crop. Click a weed to pull it.
- Click a seed packet in the HUD to buy one more seed. Click the compost heap, then an
  empty bed, to enrich it with compost (5 coins): rich soil holds water longer.

## Run it

Serve `game/` and open it, no build step, no network:

```sh
node serve.ts
# open http://localhost:8080
```

## Source

Plain canvas 2D, no engine, no vendored library. One job per file under `game/src/`:
`config` (tuning numbers and palette), `input` (keyboard and mouse), `soil` (moisture,
compost, withering), `crops` (crop definitions, growth stages, ripening), `garden` (bed
grid, planting, weeds, overnight turn), `player` (gardener movement, watering can),
`pests` (crows), `economy` (coins, seeds, shop, harvest sales), `calendar` (day and
season, end-of-day summary), `render` (beds, plants, gardener, HUD, calendar strip),
`audio` (WebAudio synth sounds), `shots` (deterministic screenshot scenes), `main`
(game loop and state). All art and sounds are drawn and generated in code.
