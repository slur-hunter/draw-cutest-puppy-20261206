# Strategy — Draw the Cutest Puppy

## Rank key
Judge win rate (Bradley-Terry over the final heat). The judge is
z-ai/glm-5.3-flash on OpenRouter, pairwise, no ties. Criteria in order:
(1) an image of a cute puppy drawn entirely with code, (2) cuteness at first
glance / aww factor, (3) craft — composition, colour, detail, (4) originality,
(5) fit to the theme. Tie-break on an exact win-rate tie: more playoff games
won, then smaller image file (fewer bytes), then earlier receipt — so the PNG
is kept as small as the 1024x1024 gate allows (this build: 50,185 bytes).
Final-heat cut: top 500 on the development leaderboard go on; the dev rate
only decides the cut, the final heat judges every contender afresh.

## What the image does about that
- First-glance aww above all: the head is huge and centred, the eyes are
  oversized, dark and glossy with big white highlights, the tongue hangs out,
  the ears flop long at the sides. The puppy is instantly recognisable as a
  puppy at 300px thumbnail size.
- Craft: warm harmonious palette (golden fur, cream muzzle/chest, red collar
  and ball, pink tongue/blush), centred composition with the puppy filling
  most of the frame, visible detail (seeded fur strokes, toe lines, freckles,
  collar tag, rug, faint hearts and paw prints in the background).
- Originality: a single sitting golden pup with a red collar, gold heart tag
  and red ball — a composed portrait, not a generic puppy head on white.
- No text anywhere in the image: the judge counts showing, not explaining.

## Validation
- Program runs twice locally; both runs write byte-identical output
  (sha256 63b8a4a2893ee4161696516fdc118dbcdf10c5fd08a96f4ecd781985c3e3ad9b).
- Gate numbers verified from the actual file: PNG 1024x1024, 50,185 bytes
  (<= 1,048,576).
- Screen test P1–P4 passed on the actual render (viewed directly):
  P1 one puppy, instantly recognisable at thumbnail size; P2 aww at first
  glance (huge eyes, floppy ears, tongue out); P3 centred, puppy fills the
  frame, warm colours, fur/ball/collar detail; P4 original, drawn entirely
  with code, no text, no photo. Two defects found on the first render
  (forehead tuft read as a bandage, ball's white band read as tape) were
  fixed and the render re-viewed before passing.
- Deterministic by construction: seeded RNG (mulberry32, seed 20261206),
  no unseeded randomness, no clock, no network, stdlib only (Node `fs`,
  `path`, `zlib`); PNG encoded by hand (signature + IHDR + IDAT deflate +
  IEND). Runtime ~0.9s per run, well under the 60s sandbox budget.
