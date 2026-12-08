---
id: task-97
title: Dialogue choice box only in light scenes
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 13:00'
updated_date: '2026-12-08 02:58'
labels: []
dependencies: []
---

## Description

Dialogue choices used to float over the scene with no box behind them, which reads fine on the game's dark streets and bar. Since the LooV, every conversation shows a black box behind the choices, which nobody asked for. The box should only appear where it's needed: scenes with a light background, like the LooV.

## Acceptance Criteria

- [x] On the street, in the bar, the shop and on the map, dialogue choices show with no box behind them, as before
- [x] In the LooV, dialogue choices show on a dark box and are readable
- [x] Which scenes get the box is a per-scene setting, so later light scenes can use it
- [x] No empty box is left on screen while the other person is talking

## Implementation Plan

1. Stage gets an optional lightBackground setting; the LooV sets it
2. DialogueUI draws the box only when told the scene is light
3. Game tells it on each stage change and load

## Implementation Notes

Dialogue choices float over the scene again everywhere except light scenes.

- Stage.lightBackground (new, optional); the LooV sets it.
- DialogueUI.setBoxed(): the dark box and the hover band are drawn only when boxed; Game sets it from the current stage each time choices are shown. hideResponses still clears the box, so none lingers while the other person talks.
- Why it appeared: task 94 rewrote the box's drawing calls for Pixi v8 (the old v7 calls drew nothing), which made the long-intended box visible everywhere.
- Test: only the LooV is a light scene (bar and map aren't).
