---
id: task-71
title: Maya remarks on his skin only on first meeting
status: Done
assignee: []
created_date: '2026-12-04'
updated_date: '2026-12-04'
labels: []
dependencies: []
---

## Description

Maya greeted the player with "Ooh, look at that skin..." every time he talked to her. It should only happen when they first meet.

## Acceptance Criteria

- [x] The first conversation with Maya opens with the skin remark
- [x] Later conversations open with a short returning greeting
- [x] If he never asked about his skin, he can still ask later, until he has
- [x] Having met her is saved with the game

## Implementation Plan

1. Let dialogue trees name a node for later conversations, using a saved "met" flag
2. Give Maya a returning greeting with the same topics
3. Tests, check in game

## Implementation Notes

- `DialogueTree.ts`: trees can have `returnNodeId`. Starting a dialogue sets the flag `met_<npcId>`, and once that flag is set, later conversations start at the return node. It's an ordinary flag, so it's saved with the game. Trees without a return node behave as before.
- `Game.ts`: Maya's topics are shared by `maya_greeting` (first meeting) and `maya_hello` ("Smoothskin's back! Still got rare tech, if you're buying."). Asking about the skin sets `maya_skin_asked`; on return the option reads "What did you mean about my skin?" until then.
- Tree checks also cover the return node; new `tests/dialogueTree.test.ts`. Checked in game.
