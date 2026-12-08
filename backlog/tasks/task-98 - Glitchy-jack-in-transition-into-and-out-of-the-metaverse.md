---
id: task-98
title: Glitchy jack-in transition into and out of the metaverse
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 13:00'
updated_date: '2026-12-08 03:00'
labels:
  - courier
dependencies: []
---

## Description

Logging into the LooV from the restroom port, and logging out again, is an instant cut, which feels flat for jacking into a virtual world. There should be a proper jack-in moment. It should be reusable, since the game will have other virtual places.

## Acceptance Criteria

- [x] Logging in: the real scene breaks up into scanlines and pixel noise, a 'CONNECTING...' line types out, then the virtual scene fades up from a white flash, in about 1.5 seconds
- [x] Logging out runs the effect the other way round (the virtual scene breaks up, then the real one comes back)
- [x] Clicks are ignored while the transition plays, and the player ends up where he did before
- [x] The transition can be used for any stage change, not just the LooV
- [x] The timing of the effect is covered by tests

## Implementation Plan

1. Pure timeline module (phases and their progress over time) for the jack-in, in and out
2. A Pixi overlay that draws scanlines, pixel noise, the typed CONNECTING... line and the white flash from the timeline
3. Game: stage transitions can name a style; logging in/out of the LooV use jack-in (scene swap hidden at the flash / at the end of the break-up)
4. Tests for the timeline; play-test

## Implementation Notes

Logging into and out of the LooV now plays a glitchy jack-in instead of a cut.

- src/effects/jackIn.ts (pure): jackFrame(direction, t) gives noise, dark, flash, the typed status line and whether the stage should have swapped. Break-up 550 ms (scanlines and noise build, darkening at the end), connect 550 ms (dark, CONNECTING... / DISCONNECTING... types out; the stage swaps at its end), reveal 450 ms (in: a white flash fades off the new scene; out: the real scene comes up out of the dark and noise). 1.55 s in all.
- src/effects/JackInOverlay.ts draws a frame over the game area (scanlines, torn colour strips, pixel blocks, the line) and swallows clicks.
- StageTransition.jack ('in' | 'out'): Game.handleStageTransition plays jackTransition for any transition that sets it; controls are off, saving and ambient lines wait, and loading the stage doesn't eat into the reveal. LOG_IN and LOG_OUT set it.
- Tests: tests/jackIn.test.ts (length, phase order, swap under full dark, out reversed, values in range, the LooV transitions use it).
