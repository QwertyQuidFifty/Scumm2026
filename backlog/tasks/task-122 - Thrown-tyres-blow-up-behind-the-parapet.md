---
id: task-122
title: Thrown tyres blow up behind the parapet
status: Done
assignee:
  - '@claude'
created_date: '2026-12-14'
labels:
  - scrapyard
  - effects
dependencies:
  - task-120
---

## Description

What the gang lobs up from the scrapyard lands in front of the wall and sandbags and fizzles out, which looks wrong and makes the gang seem harmless. It should drop behind the wall and go off there.

## Acceptance Criteria

- [x] Things lobbed from the yard drop out of sight behind the wall and sandbags, never in front of them
- [x] A moment after each one drops, an explosion rises up from behind the wall where it fell
- [x] The explosion stays behind the wall, the things on the overpass and the people
- [x] The rest of the battle is unchanged, except that no explosion has a cut-off square edge

## Implementation Plan

1. Aim the throws below the parapet's top and draw them behind the overpass all the way down
2. After a delay, start a blast there that climbs above the wall, then turns to smoke
3. Check it in the tests and in the game

## Implementation Notes

What the gang lobs now falls behind the wall and goes off there.

- **Throws** (effects/siegeBattle.ts): tyres are aimed below the parapet's top instead of at it. 450 ms after one lands, a blast marked `rising` starts at that spot, in place of the old sparks.
- **Drawing** (effects/SiegeBattleLayer.ts): tyres are always drawn behind the overpass, so the wall hides them. A rising blast climbs into view as it burns, throws up bits, and turns to smoke.
- Explosions were being cut off at their radius, though their billows go past it, so big ones had straight edges. Fixed for all of them.
- A test follows every tyre: out of sight when it lands, then a blast at the same spot after a pause.
- Looked at frame by frame by running the drawing code over the painting; the browser pane wasn't drawing at the time, so it hasn't been watched in the game.
