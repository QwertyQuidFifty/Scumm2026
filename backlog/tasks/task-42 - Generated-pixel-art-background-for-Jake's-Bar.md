---
id: task-42
title: Generated pixel-art background for Jake's Bar
status: Done
assignee:
  - '@claude'
created_date: '2026-11-29 13:05'
labels: []
dependencies: []
---

## Description

The bar needs its own background, wider than one screen, in pixel art that suits the game. The existing backgrounds are paintings; this one is generated in code so it can be adjusted and regenerated.

## Acceptance Criteria

- [x] A 2048x768 bar background exists as crisp pixel art at the game's 4-unit pixel size
- [x] It shows the street door with an EXIT sign a back bar with lit bottles and a JAKE'S neon sign a counter with stools a jukebox booths under a window and a restroom door
- [x] Shading and neon spill use ordered dithering
- [x] The committed image always matches the generator (a test fails otherwise)

## Implementation Plan

1. Minimal PNG encoder on Node zlib
2. Generator: materials as colour ramps, shape shading + lamp light dithered onto the ramps, coloured light tinting in a dithered mix, emissive neon/bottles/windows
3. Paint the room left to right; share layout numbers with the game
4. Review renders and adjust; tests

## Implementation Notes

tools/bar/barArt.ts paints the bar at 512x192 art pixels; npm run gen:bar writes public/assets/bar.png (33KB). The game loads it with nearest-neighbour scaling (AssetDefinition.pixelArt) and draws it 4x, 2048x768.

- Every surface is a material ramp (brick, mortar, wood, counter, vinyl, brass, metal, floor...). Each pixel gets a shape shade (bevels, seams, panels, plank edges) plus white lamp light, and ditherLevel picks the ramp colour. Coloured lights (JAKE'S, the counter LED strip, shelf LEDs, jukebox, windows, EXIT and WC signs) tint a Bayer-dithered share of nearby pixels, including long reflections on the floorboards. Neon tubes, bottles and windows are emissive.
- Small 5x7 and 3x5 pixel fonts for JAKE'S, EXIT and WC.
- src/stages/barLayout.ts holds the positions used by both the generator and the stage, so click areas match the picture.
- tools/png.ts: dependency-free PNG encoder (Sub filter, zlib).
- Review fixes: moved the middle lamp off the sign, redrew W, brightened the floor and added reflections.
- The street door is drawn wedged open (it is open from the street side): the doorway shows the rainy street, a pink sign opposite and wet cobbles, the door leaf folded flat against the wall with a wedge, and pink street light spilling onto the floor. Its lines say it is already open, so it cannot be closed.
- tests/bar.test.ts checks the committed PNG equals the generator output, determinism, and colours at the door and sign.
