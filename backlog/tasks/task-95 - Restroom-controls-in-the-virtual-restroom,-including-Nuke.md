---
id: task-95
title: 'Restroom controls in the virtual restroom, including Nuke'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 12:00'
updated_date: '2026-12-08 02:28'
labels:
  - courier
dependencies:
  - task-94
---

## Description

Inside the virtual restroom the player can operate the room's fittings remotely, the way staff deal with whoever left a hot mess. The headline control is "Nuke": a full deep clean of the restroom. Nuke is the courier's weak spot, but it can't actually be fired; it needs admin rights the player doesn't have, so it only works as a threat.

## Acceptance Criteria

- [x] The virtual restroom has a few operable fittings (for example lights, flush, hand dryer, air freshener), each with a funny response when used, and the courier's avatar reacts to some of them
- [x] There is a clearly labelled Nuke control (deep clean) that can be looked at and used
- [x] Using Nuke is refused for lack of admin rights, with a line that makes clear what nuking the room would do to anyone inside
- [x] Looking at or trying Nuke sets a flag that the player knows about it
- [x] Tests cover the controls' responses and the Nuke flag

## Implementation Plan

1. Add a light switch, an air freshener and a NUKE console to the LooVerse art and layout (mirror and sinks made narrower)
2. Pure scenes in src/scenes/looverse.ts: lights (room dims briefly), flush (stall 1), dryer, freshener; the avatar reacts; Nuke refused for lack of admin rights, setting a flag
3. Route Use/Look on those objects in Game
4. Tests; play-test in the browser

## Implementation Notes

LooVerse's fittings now work, and there's a NUKE console that can only be a threat.

- Art/layout: added a light switch (by LOG OUT), an air freshener (above the dryer) and a NUKE console (hazard stripes, NUKE, big red button under glass, locked keyhole) between the dryer and stall 1; mirror and sinks made narrower to fit. Font gained N and K.
- src/scenes/looverse.ts (pure): looverseScene(objectId, action, flag) picks the scene. Use: lights (click, the room dims for 1.6 s via a new LIGHTS_OUT_EFFECT, the avatar complains), stall 1 flush, dryer roar, freshener spray, each with an avatar reaction. NUKE: Use refuses for lack of admin rights, warns it 'sterilises the room and everything in it', and the avatar nervously checks the player hasn't got admin; Look reads the label. Either sets NUKE_KNOWN_FLAG ('nuke_known'); trying again just says 'GUEST. STILL GUEST.'
- Game: useLooverseThing joins the object-action chain; lightsOut() lays a dark box over the room (under speech and the panel).
- Shortened the NUKE warning after play-testing so its caption stays clear of the banner.
- Tests: tests/looverse.test.ts (each fitting plays and the avatar reacts, fallbacks, NUKE refusal/warning/flag incl. skipped, Look sets the flag, controls laid out clear of each other).
- Played in the browser: lights out with the avatar's line on top, NUKE refusal, warning and avatar reaction.
