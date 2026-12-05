---
id: task-77
title: Keep the light steady on people walking off screen
status: Done
assignee: []
created_date: '2026-12-05'
updated_date: '2026-12-05'
labels: []
dependencies: []
---

## Description

Passers-by walking towards the camera keep going past the bottom of the screen before they are removed. On the way, their feet left the street's foreground shadow zone, so they suddenly lit up to the bright ambient light while their heads were still on screen.

## Acceptance Criteria

- [x] Someone walking off the bottom of the screen keeps the light at the bottom edge until they are gone
- [x] Lighting for anyone with their feet on screen is unchanged

## Implementation Plan

1. Light feet below the picture as if they stood at its bottom edge
2. Use it for every tinted character; add a test

## Implementation Notes

- `effects/lighting.ts`: new `lightForFeet(lighting, x, y, bottom)`. It is `lightAt` with the feet's y clamped to the bottom of the picture.
- `Game.applyLighting` uses it with the stage's background height, for the player, NPCs and passers-by alike.
- `tests/lighting.test.ts`: from the bottom edge to where passers-by are removed, the light stays the same; on screen it matches `lightAt`.
- Not seen live: no passer-by walked off the bottom while I watched. The behaviour is covered by the test.
