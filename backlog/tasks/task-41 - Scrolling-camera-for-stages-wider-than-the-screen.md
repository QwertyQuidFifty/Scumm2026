---
id: task-41
title: Scrolling camera for stages wider than the screen
status: Done
assignee:
  - '@claude'
created_date: '2026-11-29 12:53'
updated_date: '2026-11-29 13:05'
labels: []
dependencies: []
---

## Description

LucasArts-style rooms are often wider than one screen and scroll sideways to follow the player. The engine assumed every stage fit the 1024px game area.

## Acceptance Criteria

- [x] A stage wider than the game area scrolls horizontally to keep the player in view
- [x] The view glides rather than snaps and never shows past either end of the room
- [x] Leaving the middle of the screen pans ahead in the walking direction (all the way to the room end when close), like the SCUMM Bar
- [x] Entering a stage puts the view on the player straight away
- [x] Clicks hover speech and debug views line up with the scrolled world
- [x] The verb and inventory panel is never covered by the scrolling world

## Implementation Plan

1. Pure Camera (dead zone, eased follow, clamping, screen/world conversion) with tests
2. Game shifts the world container and debug layers, masks wide stages to the game area
3. Convert game-area input to world positions; speech bubble offsets by the scroll
4. Check in game with a wide stage

## Implementation Notes

Stages wider than the 1024px game area now scroll sideways, LucasArts style.

- src/navigation/camera.ts (pure): while the player walks inside the middle band (±15% of the view) the view holds. Walking out of it towards an edge sets a pan target that leaves the player a quarter of the way in from the trailing edge, so the room ahead opens up (first version only tracked alongside the player; changed after feedback to pan ahead like the SCUMM Bar). A target within a third of a screen of the room end goes all the way. Pans only start in the walking direction, so standing at the lead position never pans back. The glide eases (frame-rate independent) and is capped at 700 px/s, clamped to the room. reset() jumps to the player on entering a stage; toWorld/toScreen convert x.
- Game: resetCamera() on the first stage and every stage change; followCamera() each update; applyCamera() shifts the world container, the walk-area and light debug layers, and tells the speech bubble the scroll (SpeechBubble.viewOffsetX). Wide stages mask the world to the game area so it never covers the verb/inventory panel; the mask is only on the stage while in use (on its own it drew a white rectangle, caught in testing when leaving the bar).
- Clicks, right-clicks and hover in the game area are converted to world positions; the panel and dialogue keep screen positions.
- Tests: tests/camera.test.ts.
- Checked in game: walking right in the bar scrolls the view; clicks hit the right objects while scrolled; speech appears above the player; the view stops at the room ends.
