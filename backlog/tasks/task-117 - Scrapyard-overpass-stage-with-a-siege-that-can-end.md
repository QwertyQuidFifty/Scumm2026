---
id: task-117
title: Scrapyard overpass stage with a siege that can end
status: Done
assignee:
  - '@claude'
created_date: '2026-12-11'
updated_date: '2026-12-11 16:01'
labels:
  - stage
  - scrapyard
dependencies:
  - task-116
---

## Description

The scrapyard's first arrival happens on an overpass above the yard, where a corporation has dug in and is besieging the scrapyard (see the scrapyard notes in backlog/docs/story.md). Once the battle is over, the same overpass becomes an ordinary stage. This task builds the stage's shape and its two states, with placeholder art, so later tasks can add the troops, the battle effects, the sabotage puzzles and the final art on a floor that already works.

## Acceptance Criteria

- [x] Clicking the scrapyard on the map, once the delivery job has started, takes the brush to the overpass. He walks in up a ramp on the left. From the ramp he can go back to the map.
- [x] The stage is a single 1024×768 screen that doesn't pan. Placeholder art shows the yard below as a painted backdrop, the parapet, the deck, the gap at the right end with the crane cab, and a foreground strip along the bottom.
- [x] During the siege the walkable deck stops at the sandbag line, so he can't reach the parapet or the crane cab. The command tent, relay mast, mortar and supply crates block walking, and he walks around them. The drone pad is flat and can be walked on.
- [x] The siege props appear as placeholder art and can be looked at.
- [x] Once a battle-over story flag is set, the sandbags, tent, mast, mortar, crates and drone pad are gone, and so are the floor and obstacles that went with them. The floor reaches the parapet, and a mast stump and a sandbag pile remain as small obstacles.
- [x] After the battle the parapet can be looked at as a lookout over the yard, and the crane cab can be looked at as the way down. It doesn't go anywhere yet.
- [x] Whether the siege is on or over is kept in saves.
- [x] Other stages' floors, obstacles and objects work as before.

## Implementation Plan

1. Story flags can switch a stage's floor and obstacles, and objects and overlays can leave with a flag (goneWithFlag)
2. Layout module for the overpass (game coordinates): floors, obstacle footprints, prop rectangles, stand spots
3. Placeholder art generator: background plus siege and after overlays (PNG)
4. Overpass stage: objects, responses, transitions to and from the map with a walk-in up the ramp
5. Tests; check in game in both states

## Implementation Notes

Added the scrapyard overpass (scrapyard-overpass): one 1024x768 screen with placeholder art, reached from the scrapyard on the map (which already needs the delivery job), walking in up the ramp on the left; the ramp leads back to the map.

- Stage floors can switch with a story flag (Stage.floorWhen, read by stages/stageFloor.ts; Game.applyFloor and the Shift+W debug view use it). Objects (goneWithFlag) and overlays (requiresFlag/goneWithFlag) can come and go with flags, using the same rule as people (presentNPCs).
- src/stages/scrapyardLayout.ts holds the layout in game coordinates: the siege floor stops at the sandbags; the tent, mast, mortar and crates block; the drone pad is walkable. SIEGE_OVER_FLAG (scrapyard_siege_over) switches to the after floor, which reaches the parapet, with a mast stump and a sandbag pile blocking.
- src/stages/scrapyardStage.ts: the objects (ordered back to front for clicks), look lines, stand spots, overlays and transitions. The crane cab is two objects: chained during the siege, unchained after (look only, it goes nowhere yet).
- Placeholder art: tools/scrapyard/overpassArt.ts and tools/generate-scrapyard.ts (npm run scrapyard) draw the background and six full-screen overlays from the layout; tools/png.ts can now write RGBA.
- The siege state is a story flag, so saves keep it.
- Known limit: the floor, props and art switch when the stage loads, so setting the flag while standing on the overpass shows the change on the next visit. The task that ends the battle should reload the stage or add a refresh.
- Tests: tests/scrapyard.test.ts (floors, blocking, routes around the tent, stand spots, objects and art coming and going, lines, art sizes, wiring).
