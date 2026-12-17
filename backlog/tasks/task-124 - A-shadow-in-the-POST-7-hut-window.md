---
id: task-124
title: A shadow in the POST 7 hut window
status: Done
assignee:
  - '@claude'
created_date: '2026-12-17'
labels:
  - haven
  - effects
dependencies:
  - task-123
---

## Description

The sentry hut by POST 7 has a lit window but nobody in it, so the real way in looks abandoned. A faint shadow of someone inside, going about their shift, makes the hut feel manned and hints there's someone to deal with, without showing who.

## Acceptance Criteria

- [x] A shadow of a person shows in the hut's lit window: head and shoulders, faint enough that it's barely there
- [x] It moves about inside the hut: shifting side to side, sometimes stepping out of sight for a while and coming back
- [x] Every so often it talks, as if on the phone: a hand at its ear and its head bobbing as it speaks; now and then it sips tea
- [x] It never shows outside the window
- [x] The rest of the Haven gate looks and behaves as before

## Implementation Plan

1. Work out what the shadow is doing at any moment from the time alone (where it stands, talking, sipping, away), as art pixels inside the window, so it can be tested
2. Draw it faintly over the window, above the window's glow and below the people
3. Check it in the tests and in the game

## Implementation Notes

There's now a faint shadow of a person in the POST 7 hut's lit window.

- **Behaviour** (effects/hutShadow.ts): time is cut into 4.2-second spells. In each one the shadow is talking on the phone (42%), sipping tea (18%), standing (30%) or away (10%). It walks a pixel at a time to its next spot, or out past either side of the window when it goes away. While talking its head bobs and a hand is held at its ear; while sipping a glass is up at its mouth.
- **Drawing** (effects/HutShadowLayer.ts): head and shoulders cut to the window, dark at 45% opacity. It's drawn over the window's glow and below the people. A stage switches it on with `windowShadow`; the window's spot is `hutWindow` in havenGateLayout.
- It's silent: talking is only seen, and nothing about clicking or talking to the hut has changed.
- Tests cover the window matching the painting, the shadow never leaving it, the mix of what it does, walking without jumps, and bobbing only while talking.
