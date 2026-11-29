---
id: task-40
title: Show a new stage all at once
status: Done
assignee:
  - '@claude'
created_date: '2026-11-29 12:38'
labels: []
dependencies: []
---

## Description

On phones, entering the shop showed the new scene piece by piece: background and NPCs first, then the stool and door overlays, with the player arriving at the right place and size last.

## Acceptance Criteria

- [x] During a stage change the game area stays covered until the new scene is complete
- [x] The new scene appears with the player and NPCs already placed scaled and lit
- [x] The verb and inventory panel stays visible during the change
- [x] Entering the shop does not wait on downloading the stool image

## Implementation Plan

1. Cover the game area while handleStageTransition runs
2. Lift the cover at the end of the first update after the stage is built
3. Preload the stool overlay image with the backgrounds
4. Check the transition in the game

## Implementation Notes

Stage changes now happen behind a black cover over the game area.

- Cause: loadStage awaits several steps (background, NPCs, then overlays, where the stool PNG was fetched over the network) while the render loop keeps drawing, and the player is only moved, rescaled and relit after the whole load. On a phone each step is a visible frame.
- Game.handleStageTransition covers the game area (not the right-hand panel) before loading, runs the transition, and sets revealPending in a finally (so a failed load never leaves the screen black). update() lifts the cover after it has placed, scaled, lit and depth-sorted the new scene. The cover also swallows clicks while up.
- AssetManager preloads stool_small with the backgrounds, so loadAsset returns the cached texture during the change.
- Checked in game: the shop's first visible frame was complete (stool, closed door, android, player at full size by the door); building it took 153ms.
