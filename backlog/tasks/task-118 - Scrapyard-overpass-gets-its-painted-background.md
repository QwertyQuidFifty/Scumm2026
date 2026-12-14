---
id: task-118
title: Scrapyard overpass gets its painted background
status: Done
assignee:
  - '@claude'
created_date: '2026-12-12'
updated_date: '2026-12-12 00:34'
labels:
  - stage
  - scrapyard
  - art
dependencies:
  - task-117
---

## Description

The image generator has painted the scrapyard overpass, during the siege and after it, from the detailed render. The painting came back wide rather than one screen, so the overpass becomes a panning stage like the Haven gate, and its floor, props and click areas move to where the painting put them. This replaces the flat placeholder art from task-117.

## Acceptance Criteria

- [x] The overpass shows the generated painting, shrunk and dithered to the game's pixel grid, and pans across a little over two screens
- [x] Once the siege is over, the after painting replaces the siege painting, and the two line up exactly
- [x] The floor, obstacles and click areas match the painting in both states: he can't walk through or behind the props, and the drone pad stays walkable
- [x] Arriving from the map, leaving down the left end, and every object's stand spot still work in both states
- [x] The placeholder art and its tools are removed

## Implementation Plan

1. Dither both halves of the painting to 591x192 with the bar's dither, cropped so they line up
2. Re-lay scrapyardLayout to the painting: wide stage, floor bands, footprints, click rects, spots
3. Swap the placeholder overlays for one after-the-siege background overlay
4. Remove the placeholder art, render tool and npm scripts
5. Update tests; check in the browser with the floor view in both states

## Implementation Notes

The overpass now uses the generated painting. The painting came back wide (each half about 3:1), so the stage now pans across 2364 game units, a little over two screens, like the Haven gate.

- tools/scrapyard/dither_generated.py crops the siege half (rows 5-504) and the after half (rows 514-1013). Those rows line up because the halves are the same picture 509 rows apart, found by matching the skyline. It shrinks and dithers each half with the bar's dither_to_grid to 591x192 and writes public/assets/scrapyard-overpass.png and scrapyard-after.png. The source is kept in tools/scrapyard/source.
- src/stages/scrapyardLayout.ts was re-measured on the dithered painting:
  - The floor is a shallow strip from the sandbags (622) or the parapet foot (610) down to the guardrail (722), with a broken left edge, and ends at the crane leg (x 2235).
  - Every siege footprint reaches back to the sandbags, so he only passes in front of the props. The drone pad stays walkable.
  - The after state has five leftovers blocking: the mast stump, three sandbag heaps and the collapsed tent.
- One background overlay, scrapyard-after (fitToSize, requiresFlag), covers the siege painting once the siege is over. It replaces the six placeholder layers.
- The crane cab and way-out lines were reworded to fit the painting.
- Removed: the placeholder art (tools/scrapyard/overpassArt.ts, tools/generate-scrapyard.ts), the brief render (overpassRender.ts, export-scrapyard-render.ts), their npm scripts, the six overlay PNGs, and tools/png.ts's RGBA option, which only they used.
- Tests were updated in tests/scrapyard.test.ts.
- Checked in the browser with the Shift+W floor view, in both states.
