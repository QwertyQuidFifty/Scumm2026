---
id: task-39
title: Keep keyboard shortcuts in one tracked keymap
status: Done
assignee:
  - '@claude'
created_date: '2026-11-29 01:05'
labels: []
dependencies: []
---

## Description

Debug hotkeys had been added on W and L, taking the Walk and Look verb shortcuts, and shortcuts were scattered through the code with no list of what is in use.

## Acceptance Criteria

- [x] W and L select Walk and Look again
- [x] All debug and testing tools are on Shift+letter
- [x] Every shortcut is defined in one keymap and listed in backlog/docs/keyboard-shortcuts.md
- [x] A test fails if two shortcuts share a key or the doc misses one

## Implementation Plan

1. Pure keymap module with verb, dialogue and debug shortcuts
2. InputManager reports Shift+letter; Game dispatches through the keymap
3. Shortcuts doc and tests keeping doc and keymap in step
4. Check in game

## Implementation Notes

Shortcuts now live in src/input/keymap.ts.

- Verbs stay on plain letters (W T U G L O). The debug tools moved to Shift+letter: Shift+W walk area, Shift+L light zones, Shift+N/M/B NPC test walks, Shift+D dialogue flags. W and L had been taken by the walk-area and light debug views, which ran before the verb check.
- InputManager reports keys via keyName() (lower case, "shift+" prefix for Shift+letter). Game.handleKeyPress uses debugCommandFor()/verbFor() and runDebugCommand().
- Fixed: DialogueUI checked "ArrowUp"/"ArrowDown"/"Enter" but InputManager sends lower-case names, so arrow keys and Enter never worked in conversations.
- backlog/docs/keyboard-shortcuts.md lists every shortcut; tests/keymap.test.ts checks no duplicate keys, debug keys are Shift+letter, and the doc lists every shortcut.
- Checked in game: L selects Look, Shift+L shows light zones, W selects Walk, Shift+W shows the walk area.
