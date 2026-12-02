---
id: task-59
title: Keep the hovered object's name when a verb hotkey is pressed
status: Done
assignee: []
created_date: '2026-12-01 15:00'
updated_date: '2026-12-01 15:02'
labels: []
dependencies: []
---

## Description

Pressing a verb hotkey while hovering over an object or person updates the verb in the action bar but drops the object's name until the mouse moves.

## Acceptance Criteria

- [x] Pressing a verb hotkey while hovering an object shows the new verb with the object's name

## Implementation Plan

Remember the last pointer position over the game area and re-run the hover check after a hotkey changes the verb

## Implementation Notes

Game now remembers the last pointer position over the canvas (cleared when the pointer leaves) and, after a verb hotkey changes the action, re-runs the hover check at that position, so the action bar shows the new verb with whatever is under the cursor. Clicking a verb button is unaffected (the pointer is over the panel then). Changed src/Game.ts only; the hover runs through PixiJS, so it was checked in the browser rather than with a unit test.
