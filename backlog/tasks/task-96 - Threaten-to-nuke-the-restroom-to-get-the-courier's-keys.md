---
id: task-96
title: Threaten to nuke the restroom to get the courier's keys
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 12:00'
updated_date: '2026-12-08 02:40'
labels:
  - courier
dependencies:
  - task-95
---

## Description

The courier won't hand over his "keys" (his courier ID, which opens the crate outside) just because he's asked. Once the player has found the Nuke control, he can threaten to nuke the restroom while the courier is in it. The courier, who can't tell the threat is empty, caves and hands over his keys. This replaces the current scene where he gives the ID away willingly.

## Acceptance Criteria

- [x] Talking to the courier's avatar, he admits nothing at first and refuses to hand over his keys when asked
- [x] After the player knows about Nuke, a threat option appears in the conversation with the courier's avatar
- [x] Choosing the threat makes the courier panic and hand over his keys; the player gets the courier ID and the existing crate puzzle continues from there
- [x] The old willing handover of the courier ID is removed
- [x] The threat option is gone once the keys are handed over
- [x] Tests cover the order: refusal, then threat only after Nuke is known, then handover
- [x] backlog/docs/story.md describes the new courier puzzle
- [x] The virtual restroom is called the LooV wherever it is named (banner, port, stage name, lines)
- [x] Speech and dialogue choices are readable on the LooV's light background

## Implementation Plan

1. Rename LooVerse to the LooV in the art, lines, stage name, comments and story (requested alongside this task)
2. Courier avatar: denies everything and refuses to hand over his keys; no handover from the respirator topic
3. Threat topic once the NUKE is known: he panics and hands over his keys (rewritten ID scene); gone after the handover
4. Tests for the order; play-test; story doc

## Implementation Notes

The courier now only gives up his keys when threatened with NUKE; LooVerse is renamed the LooV.

- src/dialogues/vrCourier.ts: new topics 'Hand over your courier keys.' (he's ambience, ambience has no keys) and 'K-7 sent me for my respirator.' (never heard of one); neither hands anything over. 'Hand over your keys, or I nuke the restroom.' appears only with nuke_known and no courier ID yet, and plays the handover; asking, the respirator topic and the threat all go once he has the ID.
- src/scenes/courier.ts: COURIER_ID_SCENE rewritten as the threat: 'You ARE a guest. Right?' / 'Want to find out?' / panic, then the bouncer and left-arm story, the jolt, 412 overdue deliveries, 'don't touch that button!'. The old willing handover is gone. The crate puzzle is unchanged (still keyed on courier_id).
- Rename (asked with this task): banner WELCOME TO THE LOOV (font gained H), port says WELCOME TO THE LOOV!, stage name 'The LooV', lines, comments and story.md. Code names (looverse.ts etc.) unchanged.
- Readability on the light room, found while play-testing: speech outline 2px -> 4px round (all speech), and the dialogue box is now cleared while the other person talks (it showed as an empty dark box since the previous task's fix).
- Tests: vrRestroom.test.ts checks the order (refusal, no handover, threat only once NUKE is known, everything gone after); courier.test.ts checks the handover starts with the threat.
- Played in the browser: refusal, NUKE, threat, panic, handover, and the topics afterwards.
