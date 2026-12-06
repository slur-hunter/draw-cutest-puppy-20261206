[![Bounty](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
[![Rank](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/slur-hunter/draw-cutest-puppy-20261206/rank.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
[![Reward](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/slur-hunter/draw-cutest-puppy-20261206/reward.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)

# Draw the Cutest Puppy

A program (`main.ts`, Node 22, standard library only) that draws one cute
puppy entirely with code — shapes, pixels and procedural drawing — to
`/output/entry.png` (1024x1024 PNG).

The puppy is a golden pup sitting front-on and filling the frame: huge glossy
eyes with highlights and lashes, long floppy ears, a cream muzzle, a shiny
nose, pink tongue out, blush cheeks, a red collar with a gold heart tag, tiny
front paws with toe lines, a wagging tail, and a small red ball as a prop —
on a warm cream background with faint hearts and paw prints. No text anywhere
in the image; the cuteness is shown, not explained.

Run it with:

```
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

It is fully deterministic (seeded RNG only, no `Math.random()` or
`Date.now()`): two runs write byte-identical PNGs.
