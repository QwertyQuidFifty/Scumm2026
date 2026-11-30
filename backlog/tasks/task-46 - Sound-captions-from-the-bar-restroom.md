---
id: task-46
title: Sound captions from the bar restroom
status: Done
assignee:
  - '@claude'
created_date: '2026-11-29 15:03'
labels: []
dependencies: []
---

## Description

The bar feels empty; noises from behind the restroom door suggest someone is in there and invite the player to investigate.

## Acceptance Criteria

- [x] Things in a scene can make noises now and then shown as sound captions in their own colour
- [x] The bar restroom produces flushes humming running taps and the like above its door
- [x] Captions only appear while the source is on screen and nothing else is being said
- [x] Talking to the source quiets it for a while

## Implementation Plan

1. Stage.ambientSources (id, caption position, lines, colour)
2. Game schedules each with AmbientChatter, one speaker at a time, only while on screen
3. Restroom source in the bar
4. Check in game

## Implementation Notes

- Stage.AmbientSource: id (matches an object), caption position, lines, colour. Game keeps an AmbientChatter per stage+source (seeded), shows a due line only when nothing else is being said, no conversation is open, the scene is uncovered and the source is on screen (otherwise it waits and retries). NPC lines take priority in the same frame.
- Bar restroom: six captions (*FLUSH*, *off-key humming*, the tap, the hand dryer, muttering, knocking on the pipes) in pale blue above the WC sign. Its Look/Open/Use lines now hint someone is inside.
- Ending a conversation with a source postpones its noises.
- positionAboveCharacter lifts text 100px above a character's position, so sources pass y + 100 (caught in testing: the first captions sat near the ceiling).
- Tests in tests/restroomVoice.test.ts. Checked in game: the first noise came once the restroom end was on screen; then the dryer and a flush.
