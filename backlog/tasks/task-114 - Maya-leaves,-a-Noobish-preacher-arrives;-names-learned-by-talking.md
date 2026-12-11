---
id: task-114
title: 'Maya leaves, a Noobish preacher arrives; names learned by talking'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-10'
updated_date: '2026-12-10 15:28'
labels:
  - story
  - dialogue
dependencies:
  - task-113
---

## Description

Story and dialogue polish on the street and in the bar. Maya moves on once the brush takes Jake's parcels (she turns up somewhere else later), and a preacher of the Noobs takes her spot. People's names should only be known once they've said them, Jake's reboot-labs jibe is for the first meeting only, and names should appear in the action bar the way they are written, not all in lowercase.

## Acceptance Criteria

- [x] Maya and Jake are shown by what they look like (a street vendor, the bartender) until the brush has talked to them; from then on by name, and each introduces themself in their first conversation
- [x] Jake makes his "fresh out of the reboot labs" remark only the first time; later conversations open with a different greeting
- [x] Names in the action bar keep their capitals (Maya, Jake, Unit K-7, POST 7 hut); item names are still in lowercase
- [x] Once the brush has Jake's parcels, Maya is gone from the street, and a Noobish preacher stands in her spot
- [x] The preacher has a look of their own, a short dialogue (the Noob faith, the Noob town, the parcel for it, where Maya went) and ambient lines; their name is also learned by talking

## Implementation Plan

1. Stop lowercasing names in the action bar (items keep lowercase)
2. NPCData.unknownName, shown until met; Maya and Jake introduce themselves
3. Jake gets a return greeting
4. NPCs can appear or leave with a story flag; Maya leaves with the delivery job
5. The preacher: design, dialogue tree, NPC, ambient lines, give reactions
6. Tests; check in game

## Implementation Notes

Maya now leaves once the brush takes Jake's parcels, and Brother Tutorial, a Noobish preacher, takes her corner. People's names are learned by talking. Jake's reboot jibe is first-meeting only, and the action bar keeps capitals.

- src/npcPresence.ts (pure, tested):
  - presentNPCs filters a room's people by requiresFlag and goneWithFlag. StageManager uses it when loading NPCs.
  - shownName gives unknownName until the met flag is set; the met flag is set by any dialogue tree.
- NPCData gains unknownName, requiresFlag and goneWithFlag. Game.npcName() is used for hover text, Use-with, give refusals and the can't-do line.
- Maya ('street vendor') and Jake ('bartender', renamed from 'Jake the Bartender') say their names in their first conversation.
- Jake has a return node, jake_hello, that can still ask about the reboot labs.
- ActionBar no longer lowercases object or NPC names. Item names in 'Use X with' stay lowercase.
- Maya has goneWithFlag delivery_job. The job needs her drone first, so nothing is lost when she goes.
- The preacher (id noob-preacher, spriteType preacher):
  - PREACHER_DESIGN: propeller beanie and green starter robe, with a distinct silhouette.
  - Dialogue in src/dialogues/preacher.ts: the faith, the Noob town, the Noob parcel (when carried), where Maya went, and leave.
  - Ambient lines and give reactions.
- Tests: tests/npcPresence.test.ts. The sprite tests cover the new design automatically.
- Checked in game: on the slot 3 save the street shows the preacher. The bar shows 'preacher' until he speaks, then 'Brother Tutorial'.
- Files: src/npcPresence.ts, src/NPC.ts, src/StageManager.ts, src/Game.ts, src/ActionBar.ts, src/stages/barStage.ts, src/dialogues/jake.ts, src/dialogues/preacher.ts, src/sprites/designs.ts, src/giving.ts, tests/npcPresence.test.ts.
