---
id: task-79
title: Jake works his way along the counter
status: Done
assignee: []
created_date: '2026-12-05'
updated_date: '2026-12-05'
labels: []
dependencies: []
---

## Description

Jake stands in one spot behind his bar, always facing the room, which makes him look like a cardboard cutout. A bartender should be busy: moving along the counter, mostly facing the room but now and then turning to the shelves behind him.

## Acceptance Criteria

- [x] Every few seconds Jake walks left or right to another spot behind the counter, staying behind it
- [x] Where he stops he mostly faces the room, sometimes turns his back to the shelves, and never stands sideways (sideways only while walking)
- [x] When the player clicks on him he stops where he is and turns to face them; he stays put during a conversation and while saying a line
- [x] Talking to him, giving him things and looking at him still work wherever he is along the counter

## Implementation Plan

1. A small pure scheduler for "rounds": a list of stops, a pause at each, a facing on arrival; seeded so tests repeat
2. NPCs with stops follow it when idle (walking behind the counter, outside the floor); hold it while talking, in a conversation or when the player heads to them
3. Clicking an NPC on rounds stops them and turns them to face the player
4. Give Jake stops along his counter; tests, lint, build; watch him in the game

## Implementation Notes

- New `navigation/rounds.ts` (pure, seeded): `Rounds` picks a different spot after a 4–9 s pause, a facing from the spot's list on arrival, and can be held.
- `NPC.ts`: NPCs with `rounds` set off when idle, walking straight there even off the floor. They face the way they walk, then the spot's facing on arrival. They don't set off while saying a line. `attend()` stops them where they are and turns them to the room; `holdRounds()` delays them. The interaction point already moved with the NPC.
- `Game.ts`: clicking an NPC (either click) calls `attend` before working out where to stand. Rounds are held during conversations, a pending NPC action and cutscenes (`NPCManager.holdRounds`).
- `stages/barStage.ts`: `JAKE_ROUNDS` has three spots behind the counter (x 440, 620, 790), each facing down twice as often as up. Changed during the work at the user's request: the first version faced the shelves or along the bar, never the room.
- `tests/rounds.test.ts`: the scheduler, holding, and Jake's spots (behind the counter, off the floor, only down or up).
- Checked in the game: Jake walks between spots, side-on while walking. Clicking Talk on him mid-walk stopped him, the player walked to him, and he stayed put facing the player through the conversation.
