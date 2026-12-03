---
id: task-63
title: Save and restore the game state
status: Done
assignee: []
created_date: '2026-12-03'
updated_date: '2026-12-03'
labels: []
dependencies: []
---

## Description

The game forgets everything when the page closes. It needs one reliable description of a game in progress that it can write out and rebuild from.

## Acceptance Criteria

- [x] A save holds story flags, inventory, picked-up objects, room, position, facing and door states
- [x] Loading rebuilds all of that without playing arrival scenes, and clears anything left from the previous game
- [x] A save carries a version; damaged, foreign or newer saves are refused with a clear message and the game in progress is untouched
- [x] Nothing is saved or loaded during cutscenes, conversations or room changes

## Implementation Plan

1. Pure save format module with strict parsing
2. Capture and restore in Game
3. Unit tests

## Implementation Notes

Added src/save/saveFormat.ts (pure, strict, versioned) and capture/restore in Game. Restoring checks the save first, then replaces flags, items and picked-up objects and rebuilds the room through the normal room change. The golden key moved to src/items/goldenKey.ts so saves can recreate it. Tests: tests/save.test.ts. Played: loading back and forth between two saves restored the key, shop door, position and facing.
