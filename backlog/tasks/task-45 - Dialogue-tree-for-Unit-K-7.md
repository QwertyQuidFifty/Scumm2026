---
id: task-45
title: Dialogue tree for Unit K-7
status: Done
assignee:
  - '@claude'
created_date: '2026-11-29 14:04'
labels: []
dependencies: []
---

## Description

With K-7's lines now ambient, talking to the android needs a proper conversation.

## Acceptance Criteria

- [x] Talking to K-7 opens a dialogue tree with several topics
- [x] Every answer returns straight to the main topics, which include a way to leave
- [x] Topics about the keycard and the golden key only appear while carrying them
- [x] Every response can be chosen with the number keys

## Implementation Plan

1. Write the tree as a pure data module
2. Integrity tests: links, reachability, a way out from every node, item conditions
3. Register it; check in game

## Implementation Notes

- src/dialogues/shopkeeper.ts: K-7 is a dry, literal retail android still opening the store 412 days after the owner left. Topics: what it sells (left-handed limbs, the supply chain incident that never happened, upgrade pricing), the owner (loneliness, a message to pass on), Unit M-1 the big robot (switched off for asking questions), and, when carried, the keycard and the golden key. Every branch returns to "Further queries, organic?" and "Just browsing." ends it.
- Registered alongside Jake's and Maya's trees in Game.initializeDialogueTrees.
- Found while testing: number keys only chose responses 1-4, so K-7's fifth option (leave) was mouse-only. DialogueUI now accepts 1-9; keymap and keyboard-shortcuts.md updated.
- Tests: tests/shopkeeperDialogue.test.ts. Checked in game: greeting with five options (keycard topic shown, golden key hidden without the key), owner branch, back to menu, 5 leaves.
- Revised after feedback: no "Something else." steps or filler menu lines. Every answer goes straight back to the main topics (withTopics): follow-up questions first, then the other topics minus the one just asked. Tree checks now also forbid "Something else" options and require the way out to be at most one choice away.
