---
id: task-57
title: Use an item on a person to give it
status: Done
assignee:
  - '@claude'
created_date: '2026-12-01 13:15'
updated_date: '2026-12-01 13:25'
labels: []
dependencies: []
---

## Description

There is no Give verb: giving is done with Use. Selecting an item and using it with an NPC should walk over and offer it, with that NPC's response (or a polite refusal by default).

## Acceptance Criteria

- [x] Selecting an item with Use and clicking an NPC walks to them and offers the item
- [x] An NPC can have its own response to being given a particular item
- [x] Other combinations get a default refusal line and nothing changes hands

## Implementation Plan

Clicking an NPC while an item is selected for Use walks over and gives it; a pure table of NPC reactions per item with a default refusal; special gives (K-7 and the voucher) can run their own scene

## Implementation Notes

- Clicking an NPC while an item is selected with Use walks over and gives it (Game.giveItem): the player holds it out, then either a scene for that give (Game.giveScenes, by npc:item) or the reaction from src/giving.ts, played as a short cutscene. Unlisted combinations get "I don't think <name> wants that." and nothing changes hands.
- src/giving.ts: reactions for Jake, the bouncer, Maya and K-7 to the meds and the voucher.
- Tests: tests/giving.test.ts. Checked in game: giving the voucher to K-7, twice.
