---
id: task-65
title: Save menu with slots and save files
status: Done
assignee: []
created_date: '2026-12-03'
updated_date: '2026-12-03'
labels: []
dependencies: []
---

## Description

Players want several saves, and a real file they can keep in case the browser's storage is wiped.

## Acceptance Criteria

- [x] A Menu button and Esc open the menu when no scene or conversation is running
- [x] Three slots can be saved to and loaded from, showing place and time
- [x] A save can be downloaded as a file and loaded back from one
- [x] Replacing a save or the game in progress asks first
- [x] The shortcuts page and a saving page are up to date

## Implementation Plan

1. DOM menu and styles
2. Menu button and Esc
3. File download and load
4. Docs

## Implementation Notes

Added src/save/SaveMenu.ts, the Menu button and styles; Esc opens and closes the menu. Documented in backlog/docs/saving.md. Played: slots, the replace prompts, loading files, and refusing damaged, foreign, newer and unknown-room files. File picking and downloading were simulated in the page, not done through the system dialogs. On short phone screens the button moves to the visible top left.
