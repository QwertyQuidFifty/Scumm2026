---
id: task-102
title: Player walk speed per stage
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 15:00'
updated_date: '2026-12-08 10:15'
labels: []
dependencies: []
---

## Description

The player walks too slowly in normal scenes and too fast on the overworld map, where the figure is tiny and should feel like it's covering distance. Walk speed should be set per stage.

## Acceptance Criteria

- [x] In normal scenes the player walks about 50% faster than before
- [x] On the overworld map the player walks at about half the previous speed
- [x] The walk animation keeps pace with the new speeds (no sliding or frantic legs)
- [x] Leaving and entering stages, or loading a save, always applies that stage's speed

## Implementation Plan

1. Default player speed 270 (was 180) and a walk frame time that scales with speed, in navigation/walking.ts
2. Optional walkSpeed on Stage; overworld sets 90
3. CharacterController.setMoveSpeed, called by Game on start and every stage change
4. Tests, play-test

## Implementation Notes

Player walk speed is now per stage. PLAYER_WALK_SPEED (270, was 180) and walkFrameMs(speed) live in src/navigation/walking.ts; the walk cycle's frame time scales inversely with speed (250ms at 180) so the legs keep pace. Stage gains an optional walkSpeed; the overworld sets 90 (half the old 180). CharacterController.setMoveSpeed is called by Game on start and on every stage change, alongside the perspective settings, so loads and transitions always pick up the stage's speed. mapWalkers comment/test now compare against the map speed. Test added in tests/walking.test.ts.
