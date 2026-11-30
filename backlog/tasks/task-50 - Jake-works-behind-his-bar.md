---
id: task-50
title: Jake works behind his bar
status: Done
assignee:
  - '@claude'
created_date: '2026-11-30 23:29'
labels: []
dependencies: []
---

## Description

Jake the bartender stood on the street; he belongs behind the counter in Jake's Bar, served across it, with the counter hiding his legs.

## Acceptance Criteria

- [x] Jake stands behind the bar counter in Jake's Bar with the counter drawn over him from the waist down
- [x] Talking to Jake walks the player to the counter and opens his dialogue
- [x] Jake mutters ambient lines while working
- [x] Lines that said Jake was outside are updated

## Implementation Plan

1. Bar counter walk-behind
2. Move Jake's NPC data into the bar stage behind the counter
3. Ambient lines; update the counter's Use line
4. Tests, check in game

## Implementation Notes

- walkBehinds.ts: BAR_COUNTER (the counter front from its top edge to its base, depth line y=596). The bar floor starts at y=644, so only Jake is ever behind it; clicks on his hidden legs go to the counter (coveringScenery).
- barStage.ts: Jake (id "bartender", same dialogue tree) at JAKE_BEHIND_BAR (700, 560), between the lamps where nothing stands on the bar top, facing the room; talked to from the floor in front of the counter. Ambient lines: polishing a clean glass, last orders, telling the restroom singer to keep it down, his cyber eye whirring.
- The counter's Use line now points at Jake.
- Tests: bar.test.ts (Jake behind the depth line, feet inside the counter outline, head clear of it, talk spot walkable), walkBehinds.test.ts (bar counter bounds, never covers the player).
- Checked in game: Jake shows head and shoulders behind the counter with the shelves behind him. The Talk check could not run because the browser pane went into the background and paused the game.
