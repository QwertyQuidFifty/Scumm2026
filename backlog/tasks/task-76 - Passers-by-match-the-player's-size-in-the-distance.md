---
id: task-76
title: Passers-by match the player's size in the distance
status: Done
assignee: []
created_date: '2026-12-05'
updated_date: '2026-12-05'
labels: []
dependencies: []
---

## Description

Passers-by shrank faster than the floor's perspective towards the far end of the street, so that they would vanish. With the player standing back there, he looked far bigger than people at the same distance. Everyone at the same distance should be the same size, and passers-by should leave by walking into the dark instead.

## Acceptance Criteria

- [x] Wherever the player can stand, a passer-by at the same distance is the same size as him
- [x] Passers-by still disappear at the far end, fading into the dark beyond the floor, without sudden jumps in size
- [x] Walking off the bottom of the screen is unchanged

## Implementation Plan

1. Drop the extra far-end shrink; carry the floor's perspective past its edge to the end of the road
2. Fade them out beyond the walkable floor
3. Tests for matching sizes; check in the game with the player at the far end

## Implementation Notes

- `navigation/passersby.ts`: `scaleAt` now uses the floor's perspective (the same formula as the player's `PerspectiveScaler`), continued past the floor's far edge to the end of the road. The extra shrink (`VANISH_Y`, `VANISH_SCALE`) is gone. They fade out over the last 18 units of road, which lie beyond the walkable floor, and the far shadow darkens them as they go.
- `tests/passersby.test.ts`: a new test checks they match the player's scale wherever he can stand; the far-end test now checks the fade only.
- Checked in the game: with the player at the far end, a passer-by walked past at the same size and faded out beyond him.
