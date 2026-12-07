---
id: task-90
title: Place names shown at the cursor on the overworld map
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07 18:00'
updated_date: '2026-12-07 15:19'
labels: []
dependencies: []
---

## Description

On Monkey Island's map, pointing at a place shows its name right above the cursor, so you can read the map without looking down at the sentence line. The overworld map should do the same for its destinations.

## Implementation Plan

1. Pure placement helper: centred above the pointer, kept inside the game area, below the pointer near the top
2. CursorLabel text in the game's lettering, added above the game world
3. Stage flag for maps; show the hovered place's name from the hover handler, hide it everywhere else
4. Tests, check in game, notes

## Acceptance Criteria

- [x] Hovering over a destination on the map shows its name just above the cursor
- [x] The name follows the cursor while it stays over the place and disappears when it leaves
- [x] The name stays fully on screen near the edges of the map
- [x] Other scenes don't show names at the cursor

## Implementation Notes

On the map, pointing at a place (Spawn Point, the Haven, and, once the job is taken, the Haven gate, Noob town and the scrapyard) shows its name just above the pointer, like Monkey Island's map. The sentence line still says "Walk to …" as before.

- **`src/ui/cursorLabelPlacement.ts`** (pure): centres the label over the pointer with a small gap, keeps it inside the game area (not over the top bar or panel), and drops it below the pointer when there's no room above. Names are capitalised ("The Haven").
- **`src/ui/CursorLabel.ts`:** a Courier New label in pale lilac with a black outline, like the speech text. It doesn't take pointer events.
- **`Game`:** a `placeNamesAtCursor` stage flag, set on the overworld. `handleCanvasHover` hides the label first, then shows the hovered object's name on such a stage, bringing it to the top of the display. It's also hidden when the pointer leaves the canvas and on every stage change.
- **Tests:** `tests/cursorLabel.test.ts`.

## Manual test

1. On the map, point at Spawn Point: "Spawn Point" should appear just above the pointer and follow it while you move around inside the place.
2. Move off it: the name disappears.
3. Point at the Haven near the right edge: "The Haven" should stay fully on screen.
4. On the street or in the bar, hovering things shows no name at the pointer, only the sentence line.

