---
id: task-94
title: The door port opens a virtual restroom
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 12:00'
updated_date: '2026-12-08 02:21'
labels:
  - courier
dependencies:
  - task-93
---

## Description

The port outside the restroom door is the building's remote control for the room: staff use it to run things inside without going in. Plugging the neural coupler into it links to the chip the player was tagged with and drops him into a virtual restroom, a cheesy, bright "corporate metaverse" copy of the grimy real one. His avatar can walk around in there, and the courier's avatar is visible inside, holed up.

## Acceptance Criteria

- [x] Using the neural coupler on the port outside the restroom door opens the virtual restroom, with a short line about the coupler talking to his tag chip
- [x] The virtual restroom is its own scene with a clean pastel, low-detail metaverse look that clearly contrasts with the real bar
- [x] The player's avatar can walk around the virtual restroom with the normal verbs and cursor
- [x] The courier's avatar is in the virtual restroom and can be looked at and talked to
- [x] The player can log out and return to the real bar outside the restroom door, standing where he was
- [x] Plugging in again later takes him straight back in; the coupler stays in the port as now
- [x] Saving and loading inside or after the virtual restroom keeps the player's progress

## Implementation Plan

1. Code-drawn pastel LooVerse restroom background (tools generator -> public/assets/vr-restroom.png) with its layout
2. Virtual restroom stage: floor, LOG OUT door, stalls, sinks, mirror, dryer, banner; transition back to the port in the bar
3. Port: plugging the coupler links to the tag chip and logs him in; using the plugged port logs him in again
4. Courier avatar NPC (pastel courier design) with its own dialogue; the existing ID handover moves into it for now
5. Tests for layout, stage, port outcomes and dialogue; play-test incl. save/load

## Implementation Notes

Plugging the coupler into the restroom's service port now logs the player into LooVerse, a pastel corporate-metaverse copy of the restroom, with the courier's avatar inside.

- Art: tools/vrRestroom/vrArt.ts draws public/assets/vr-restroom.png (256x192, drawn 4x; npm run vr-restroom): pastel tiles, checkered floor, WELCOME TO LOOVERSE banner, glowing LOG OUT door, mirror, sinks, smiley hand dryer, stalls 1 and 2. Positions shared through src/stages/vrRestroomLayout.ts.
- Stage: src/stages/vrRestroomStage.ts (virtual-restroom): floor, lookable fittings (VR_RESPONSES), the courier's avatar (new pastel courierAvatar design, a recolour of the courier) in front of stall 2 with idle lines, and LOG OUT back to the bar at the port, facing it. LOG_IN is played by Game rather than registered, so clicking the port doesn't walk him in before it's plugged.
- Port: the socket is now the restroom's 'service port' (name and lines). PLUG_SCENE: the port beeps, his neck beeps back, TAG CHIP DETECTED... WELCOME TO LOOVERSE, then Game logs him in. Using the plugged port says WELCOME BACK and logs him in again (socketOutcome is now empty | enter; the old 'fused' answer is gone).
- Courier avatar dialogue (src/dialogues/vrCourier.ts): evasive (restroom ambience, a free skin). Deviation, to keep the game completable until the threat is built: 'K-7 sent me for my respirator' still plays the old willing ID handover, now spoken by the avatar in LooVerse.
- Fix found while testing: the dialogue choice box used Pixi v7 drawing calls that draw nothing in v8, so choices had no backing; unreadable on LooVerse's light floor. Now drawn with the v8 API (a dark box under choices everywhere).
- Tests: tests/vrRestroom.test.ts (layout, art, positions, transitions, looks, avatar dialogue); courier.test.ts updated; the silhouette test exempts the avatar recolour.
- Played through in the browser: plug in, LooVerse, talk, handover, log out to the port, use the port to go back in, and loading an autosave made in LooVerse.
