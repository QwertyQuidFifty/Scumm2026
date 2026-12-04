---
id: task-73
title: Paint the courier props like the backgrounds
status: Done
assignee: []
created_date: '2026-12-05'
updated_date: '2026-12-05'
labels: []
dependencies: [task-72]
---

## Description

The courier puzzle's scenery props (the crate, the dryer socket, K-7's sample bowl) were drawn like the character sprites, with black outlines and flat colours, so they looked pasted onto the scenes. They should look like part of the background: the same pixel size, and the light of the place they stand in.

## Acceptance Criteria

- [x] The crate (shut and open), the socket (empty and plugged) and the bowl use the backgrounds' pixel size
- [x] They have no black sprite outlines; shading is dithered like the backgrounds
- [x] Each is lit like its surroundings: pink neon on the street, warm lamp light in the bar, red counter glow in the shop
- [x] They still stand where they did, and can still be clicked

## Implementation Plan

1. Check the background pixel size and the colours near each prop
2. A small painter for props: lit surfaces, dithering, glows, ground shadows
3. Redraw the crate, socket and bowl with it, lit for each place
4. Tests, lint, build; compare in the game

## Implementation Notes

The props are now painted on the backgrounds' 4-unit grid, with the light of where they stand baked in.

- `sprites/propPainter.ts` (new, pure): `PropCanvas` paints surfaces under a `PropLight` (an ambient and a key colour), dithering between a few light levels with the existing Bayer matrix. Glows (LEDs, screens) ignore the light. `toArt` turns the result into ordinary pixel art, building the palette.
- `sprites/courierArt.ts`: the crate, socket and bowl are redrawn with it. Street: violet ambient and pink neon key light. Bar: brick ambient and warm lamp light. Shop: navy ambient and red key light from the counter. The coupler's inventory icon keeps the icon style.
- The bowl's object bounds in `StageManager` match its new size.
- `tests/courier.test.ts`: all props use `PROP_PIXEL` and never the sprite outline colour.
- Checked in the game: shut and open crate on the street, plugged socket in the bar, bowl on K-7's counter.
