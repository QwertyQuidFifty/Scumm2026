---
id: task-99
title: Smiley-faced filth on the LooV floor
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 13:00'
updated_date: '2026-12-08 03:07'
labels:
  - courier
dependencies: []
---

## Description

The LooV shows the restroom the way a facilities brochure would, but the real one is filthy. The filth should still be there in the virtual room, rendered the metaverse way: as cheerful smiley-faced objects on the floor. Looking at them tells the player what they really are.

## Acceptance Criteria

- [x] A few smiley-faced objects sit on the LooV floor: simple pastel shapes (a cube, a triangle, a ball), not drawings of the real filth
- [x] Each can be looked at, and the line says what it really is in the real restroom
- [x] They can't be picked up, with a line saying why
- [x] They don't block the player from walking to the stalls, the console or the LOG OUT door

## Implementation Plan

1. Paint a smiling puddle, paper towel and hot mess on the LooV floor (in the background art, so people walk over them)
2. Make them lookable objects with real-world lines; Get refuses
3. Tests: on the floor, clear of the avatar and the walk to the fittings; every one has look and get lines

## Implementation Notes

The real restroom's filth now sits on the LooV floor as smiley pastel shapes.

- Art (tools/vrRestroom/vrArt.ts): a blue cube, a yellow triangle and a pink ball, each with a smiley face and blush, with a soft floor shadow; painted into the background so people walk over them. Positions in vrRestroomLayout (puddle, towel, mess).
- Stage: lookable objects 'smiley cube', 'smiley triangle', 'smiley ball' (VR_FILTH); Look says what each really is (a puddle, a soggy paper towel, the nine-day-old hot mess), Get refuses. Interaction spots beside them on the floor; no obstacles.
- Changed after review: first drawn as a smiling puddle, towel and swirl; the user wanted abstract shapes instead, so they were redrawn and renamed, and the criteria updated.
- Tests: on the floor, clear of the avatar, no obstacles, every one has real-world look and get lines, spots on the floor.
- Played in the browser: shapes on the floor, Look line.
