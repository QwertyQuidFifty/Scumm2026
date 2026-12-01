---
id: task-53
title: 'Cutscene runner, with the opening sequence on it'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-01 12:50'
updated_date: '2026-12-01 12:54'
labels: []
dependencies: []
---

## Description

The opening sequence's building blocks (locking input, Esc to skip, waits, lines, walks, facing, overlays) live inside one Game method, so another cutscene would mean copying them. A shared runner lets any scripted scene be written as a short script, and the opening becomes its first user. Giving items (the Give verb) is left out for now.

## Acceptance Criteria

- [x] A cutscene can be written as a script of steps: wait; the player says a line; an NPC says a line; an off-screen voice says a line at a point in the scene; the player or an NPC walks a path; the player turns to face a direction; an overlay is shown or hidden
- [x] Input is locked while a cutscene plays and unlocked when it ends
- [x] Esc skips a cutscene: remaining steps do nothing and the scene's end state is applied
- [x] The opening sequence is written on the runner and plays and skips exactly as before
- [x] The runner is unit-tested without the game

## Implementation Plan

1. Cutscene runner module (src/cutscene/Cutscene.ts) against a small host interface, so it runs in Node with a fake host
2. Steps: wait, say, voice, npcSay, walk, npcWalk, face, place, show/hide overlay; skipping resolves pending waits and turns later steps into no-ops; an end step always applies the final state
3. Unit tests with a fake host (order, skip, end state, input lock)
4. Game implements the host and runs cutscenes through it (Esc skips, input locked)
5. Rewrite the opening on the runner; check it plays and skips as before

## Implementation Notes

- src/cutscene/Cutscene.ts: the runner. A Cutscene offers steps (wait, say, npcSay, voice, walk, npcWalk, face, place, show/hide overlay, receive item) against a CutsceneHost interface; runCutscene locks input, plays the script, applies its end state (always, skipped or not) and unlocks. Skipping resolves every pending wait at once and turns later steps into no-ops; walks are polled for arrival through the host's timer.
- Game implements the host (cutsceneHost) and plays scenes with playCutscene (Esc skips, Walk reselected after). Game.CUTSCENE_ITEMS maps item ids a scene can hand over to their factories; adding one ignores duplicates.
- The opening is now OPENING_SCENE in src/OpeningSequence.ts (same steps and timings); the old Game.playOpeningSequence is gone. CRYPTIC_DOOR_OVERLAY_ID moved to overlays/crypticDoorway.ts (re-exported from StageOverlayAssets) so the script stays free of Pixi.
- The Give verb is left out, as asked.
- Tests: tests/cutscene.test.ts (fake host with a manual clock: order, waits, walks, skip, input lock, end state; the opening played through and skipped). Docs: backlog/docs/cutscenes.md.
- Checked in game: the opening plays and skips as before.
