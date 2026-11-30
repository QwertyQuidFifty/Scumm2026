---
id: task-48
title: Use the repainted Jake's Bar background
status: Done
assignee:
  - '@claude'
created_date: '2026-11-30 15:59'
labels: []
dependencies: []
---

## Description

The code-drawn bar looked too straight-lined. A repaint from an image generator has the organic, lived-in look the other scenes have; it needs to sit on the game's pixel grid and line up with the game.

## Acceptance Criteria

- [x] The bar uses the repainted picture on the game's 4-unit pixel grid with ordered dithering and its neon kept vivid
- [x] Click areas the walkable floor the arrival spot the light zones and the restroom's sound captions match the new picture
- [x] The bar still scrolls and the street door still leads in and out
- [x] The original code-drawn bar can still be rendered for reference

## Implementation Plan

1. Script to crop, pixel-grid, palette and Bayer-dither the repaint into bar.png
2. Give the code-drawn generator its own layout and output path
3. Re-measure the bar layout on the new picture; arrival from the doorway
4. Re-map light zones; update tests
5. Check in game

## Implementation Notes

- tools/bar/dither_generated.py (npm run bar:dither): crops tools/bar/source/jakes-bar-generated.webp to its painted band, scales to 427x192 art pixels (1708x768 in game), builds a 72-colour palette (48 overall + 24 from bright saturated pixels so the neon survives; a first 40-colour try washed it out) and maps pixels with 4x4 Bayer dithering, like the game's own art. Deterministic.
- src/stages/barLayout.ts re-measured for the new picture (BAR_W 427, floor at art row 139, stools to 145); checked by drawing the boxes over the image. BAR_ARRIVAL is computed from the doorway. Stage is 1708 wide, so the camera scrolls 684px.
- lighting.ts BAR_LIGHTING moved to the new lamps, sign, doorway neon, jukebox, window and WC.
- The code-drawn generator keeps its own layout and now writes exports/bar/bar-code-drawn-512x192.png (npm run bar:code); it can no longer overwrite the game's bar.png. exports/ is git-ignored.
- tests/bar.test.ts: bar.png size matches the layout; the room scrolls; the code-drawn generator still renders deterministically with its doorway and sign.
- Checked in game: entering from the street shows the new bar with the player by the open doorway, tinted by the street neon, sized well against the door. Walking right worked and the restroom made a noise once on screen; the pane then went hidden, so the far-end click check relied on the layout overlay.
