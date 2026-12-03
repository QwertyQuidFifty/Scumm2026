---
id: task-64
title: Autosave and continue
status: Done
assignee: []
created_date: '2026-12-03'
updated_date: '2026-12-03'
labels: []
dependencies: []
---

## Description

Players should be able to close the game and carry on later without thinking about saving.

## Acceptance Criteria

- [x] The game autosaves after room changes, scenes, conversations and picking things up, and when the page is hidden
- [x] With a save present, the game opens with Continue, Load Game and New Game; without one it starts straight away
- [x] Continue resumes without the opening scene; New Game asks before replacing the autosave
- [x] The game still runs when browser storage is blocked, and the menu says so

## Implementation Plan

1. Store over browser storage with safe failure
2. Autosave triggers in Game
3. Title screen
4. Unit tests

## Implementation Notes

Added src/save/SaveStore.ts, which never throws when storage is blocked or full. Events mark an autosave as due; it is written on the next frame that is safe. Played: key pickup, room change and a skipped scene each autosaved; Continue resumed in the shop; New Game asked first; with storage writes blocked the menu pointed to Download Save.
