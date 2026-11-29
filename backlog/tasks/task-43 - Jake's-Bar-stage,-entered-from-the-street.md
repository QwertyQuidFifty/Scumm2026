---
id: task-43
title: 'Jake''s Bar stage, entered from the street'
status: Done
assignee:
  - '@claude'
created_date: '2026-11-29 13:05'
labels: []
dependencies: []
---

## Description

The street's bar door led nowhere. The bar is the next scene, and the first one wider than the screen.

## Acceptance Criteria

- [x] Walking into the bar door on the street enters the bar and the EXIT door leads back out beside it
- [x] The bar scrolls to follow the player
- [x] Everything in the bar can be looked at and has its own lines
- [x] Characters are lit by the bar's lamps and neon

## Implementation Plan

1. Bar stage from the shared layout: objects, interaction spots, walkable floor in front of the stools, perspective
2. Transitions street <-> bar
3. Responses and light zones
4. Check the round trip in game

## Implementation Notes

- src/stages/barStage.ts: createBarStage() (2048 wide; floor from just in front of the stools to y=792; gentle side-on perspective 232-262px tall; yMovementFactor 0.6), objects built from art rectangles (street door, two windows, sign, bottles, counter, jukebox, booths, restroom door), an interaction spot in front of each, and BAR_RESPONSES with lines for look and other verbs.
- StageManager adds the stage and transitions: street bar-door -> bar (arrive by the EXIT door), bar-exit -> street (arrive at 704,664, beside the door and clear of Jake).
- ActionResponseSystem.addLines() registers simple per-verb lines.
- lighting.ts: BAR_LIGHTING zones for the EXIT sign, bar lamps, JAKE'S, jukebox, big window and WC sign.
- No NPCs in the bar yet; Jake is still out on the street.
- Checked in game: street -> bar -> scroll right -> look at jukebox and sign -> scroll back -> out to the street.
