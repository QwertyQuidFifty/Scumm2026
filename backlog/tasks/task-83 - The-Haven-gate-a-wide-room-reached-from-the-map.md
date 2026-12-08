---
id: task-83
title: 'The Haven gate: a wide room reached from the map'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-06'
updated_date: '2026-12-08 13:05'
labels:
  - location
dependencies:
  - task-82
---

## Description

The Haven's gate is the first delivery stop, and the first new location since Spawn Point. It's a big outdoor scene four screens wide: the official gate where everyone waits, a long walk along the Haven wall, and a shabby side gate further along with dodgy Soviet-checkpoint vibes. This task is the room itself, with code-drawn placeholder art that also serves as the reference for a repaint; the people in it and the delivery come after.

## Acceptance Criteria

- [x] Walking to the Haven gate on the map (once the delivery job is taken) leads into a new room, and he can walk back out to the map from its left edge
- [x] The room scrolls across four screens: the official gate (a huge guarded gate with a vehicle lane, turnstiles and an intake booth), a stretch of wall with only scenery, and the "real" side gate (rusty door, sentry hut, barbed wire, a fire in a drum)
- [x] It has placeholder background art in the game's pixel style, drawn from code, also exported for use as an image-generator reference
- [x] The main features can be looked at, with lines that set up the Haven's tone (safe, controlled, opt-in) and the side gate's off-the-books feel
- [x] He can walk the whole floor from one end to the other

## Implementation Plan

1. Shared layout (src/stages/havenGateLayout.ts): 768x192 art pixels at 4 units (three screens), rects for the features
2. Code-drawn art (tools/haven/havenArt.ts, Canvas/material/light style of the bar art): night sky, the Haven glow over a long wall, the official gate, the wall walk, the side gate; npm run haven-gate writes public/assets/haven-gate.png
3. Stage: floor, lookable objects with lines, exit to the map; map gate becomes a walk-to place with transitions both ways
4. Tests, play-test; three image prompts for the repaint

## Implementation Notes

Added the Haven gate: a 1024x192 art-pixel (4096-unit, four-screen: the wall walk is two screens, so nothing grim is in view from the official gate) outdoor scene reached by walking to the gate on the map (the map place is now a walk-to place), with the road off the left edge back to the map.

- src/stages/havenGateLayout.ts: shared art layout (feature rects, floor row), on the bar's 4-unit grid so barLayout's artRectPolygon/artRowBottom are reused.
- tools/havenGate/havenGateArt.ts + tools/generate-haven-gate.ts (npm run haven-gate): code-drawn placeholder in the bar's material/light/dither style. Writes public/assets/haven-gate.png and a 4x copy to exports/haven-gate/ as the image-generator reference.
- src/stages/havenGateStage.ts: floor, 18 lookable/usable things with lines, HAVEN_GATE_TRANSITIONS both ways; registered in StageManager, AssetManager and ActionResponseSystem.
- tests/havenGate.test.ts: width, floor reach, spots, look lines, three sections, transitions, deterministic art.
- backlog/docs/story.md: The Haven gate section.

People (the newbie guard, the crowd) and the delivery are tasks 107 and 108.

Repaint (after Done): the code-drawn art was repainted by an image generator (tools/havenGate/source/haven-gate-generated.png) and put on the pixel grid by tools/havenGate/dither_generated.py (npm run haven-gate:dither) at 563x192 art pixels, a little over two screens; its long wall walk keeps the graffiti and the rest out of sight of the gate. The layout was re-measured from it, people were scaled down to suit the painting (scale 1 to 1.25), and a suitcase is painted in beside the waiting woman. The code-drawn art now only writes references to exports/ (npm run haven-gate:code).
