---
id: task-75
title: Shadow the far end of the street
status: Done
assignee: []
created_date: '2026-12-05'
updated_date: '2026-12-05'
labels: []
dependencies: []
---

## Description

The light zone at the far end of the street tinted characters a pale lavender, so people in the distance looked lighter than those near the signs. At night, far-off figures away from the neon should fall into shadow, like the dark floor behind them.

## Acceptance Criteria

- [x] Characters at the far end of the street look darker than in the open street
- [x] The zone covers the whole far end, including the crate's spot
- [x] Near the bar door the sign's pink still lights them

## Implementation Plan

1. Turn the far zone's colour into a dim blue-violet, a little stronger and wider
2. Tests, lint; check in the game

## Implementation Notes

- `effects/lighting.ts`: the street's "far haze" zone is now "far shadow". Its colour went from 0x9a90d0 to 0x5a5890, its strength from 0.5 to 0.6 and its width from 140 to 180. The BAR neon zone is unchanged, so walking up to the door still turns pink.
- Checked in the game: at the far end the player is dim, matching the crate beside him.
