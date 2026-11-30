---
id: task-47
title: Talk to the voice behind the bar restroom door
status: Done
assignee:
  - '@claude'
created_date: '2026-11-29 15:03'
labels: []
dependencies: []
---

## Description

Whoever is making noise in the restroom should be someone you can talk to, through the door.

## Acceptance Criteria

- [x] Talking to the restroom door opens a dialogue tree with the person inside
- [x] The voice's lines use their own colour since nobody is visible
- [x] Every answer returns straight to the main topics, which include a way to leave

## Implementation Plan

1. Let objects with a registered tree open it on Talk
2. Optional per-tree text colour
3. Write the voice's tree; share tree integrity checks
4. Check in game

## Implementation Notes

- Game.executePendingAction: Talk on an object with a dialogue tree (DialogueManager.hasTree) faces it and starts the tree, the speaker's text placed above the object. DialogueTree.textColor overrides NPC green.
- src/dialogues/restroomVoice.ts: a jumpy netrunner hiding in the restroom, jacked into the hand dryer ("the only secure terminal in the district"), hiding from a man in a long coat, owes Jake a tab, sings a terrible ballad about data. Topics: are you okay, who's in there, how long, the humming; "Sorry. Wrong door." ends it. Muffled yellow text.
- tests/helpers/treeChecks.ts: shared integrity checks (links, reachability, a way out from every node, unique ids, at most 9 choices) used by K-7's and the voice's trees.
- Checked in game: Talk on the door walks over and opens "OCCUPIED! ...Who's asking?" with five options; the humming branch and ballad play and return to the menu.
- Revised after feedback: no "Something else." steps or filler menu lines. Every answer goes straight back to the main topics (withTopics): follow-up questions first, then the other topics minus the one just asked. Tree checks now also forbid "Something else" options and require the way out to be at most one choice away.
