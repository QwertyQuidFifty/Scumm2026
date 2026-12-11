---
id: task-113
title: Walk a few steps in when arriving in a room
status: Done
assignee:
  - '@claude'
created_date: '2026-12-10'
updated_date: '2026-12-10 14:23'
labels:
  - movement
  - cutscene
dependencies:
  - task-112
---

## Description

In the LucasArts games, the hero often walks a few steps into a room as it appears, rather than popping up standing still. Arriving at Spawn Point and at the Haven gate from the map should feel like that: in from the far end of the street, and up into the gap at the gate from below the screen.

## Acceptance Criteria

- [x] A way into a room can make the brush walk the last few steps in from a starting point, then stand facing the way given
- [x] Coming back to Spawn Point from the map, the brush walks in from the far end of the street, a few steps towards the camera
- [x] Arriving at the Haven gate from the map (via the gate or the Haven), the brush starts below the bottom of the screen with the top half in view and walks up into the gap
- [x] The walk-in can be skipped with Esc, leaving the brush where it would have ended; the game never autosaves mid walk-in
- [x] Other ways into rooms are unchanged

## Implementation Plan

1. A walk-in cutscene: place at the start, walk to the arrival spot, face the way given
2. An optional walkInFrom on stage transitions; play it after the stage change
3. Set the street-from-map and gate-from-map ways in
4. Tests; check in game

## Implementation Notes

Arriving from the map, the brush now walks the last few steps into Spawn Point and the Haven gate.

- StageTransition.walkInFrom is optional. When set, the brush is placed there and walks to targetPosition, then faces targetFacing.
- cutscene/walkIn.ts: walkInScene(from, to, facing) is a short cutscene. It places the brush at the start (before the room is shown), walks there ignoring the floor, and its end state puts him at the spot facing the way in. So Esc skips it cleanly, and canSave already blocks autosaves while a cutscene runs. walkInStart() needs both points.
- Game.handleStageTransition plays the walk-in after the stage change. That takes the place of greetOnArrival, which only matters in the Mech Store, where there is no walk-in. Jack transitions are untouched.
- Street from the map: from STREET_FAR_END (478, 618) to the new STREET_WALK_IN_TO (478, 664).
- Haven gate, from the gate place or the Haven: from HAVEN_WALK_IN_FROM (408, 880), feet below the picture's bottom (808), up to HAVEN_ARRIVAL.
- Tests: the walk-in steps and end state; skipping; that both points are needed; the gate's walk-in is straight up and starts just below the screen; the street's is a few steps from the far end.
- Checked in game: the console logs each walk-in, and a capture at the gate showed only his head and shoulders above the bottom edge, walking up.
- Files: src/cutscene/walkIn.ts, src/Stage.ts, src/Game.ts, src/StageManager.ts, src/stages/overworldStage.ts, src/stages/havenGateStage.ts, tests/cutscene.test.ts.
