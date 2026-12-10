---
id: task-111
title: Haven gate pans right only near the screen edge
status: Done
assignee:
  - '@claude'
created_date: '2026-12-10'
updated_date: '2026-12-10 11:31'
labels:
  - location
  - camera
dependencies:
  - task-110
---

## Description

Wide rooms pan as soon as the brush walks past the middle of the screen, which gives away early that the Haven gate goes on to the right. Here the view should hold until the brush is nearly at the screen's edge, by the foreground pillar, without changing how any other room pans.

## Acceptance Criteria

- [x] At the Haven gate, walking right pans the view only when the brush is close to the right edge of the screen (just before the pillar)
- [x] Panning left at the Haven gate, and panning in every other room, works as before
- [x] Entering another room after the gate gives that room the usual panning

## Implementation Plan

1. Let a stage set its own pan edges in the camera, defaulting to the middle band
2. Set the gate's right edge just before the pillar
3. Camera and gate tests; check in game

## Implementation Notes

Rooms can now choose where on the screen the camera starts to pan; the Haven gate pans right only near the edge.

- camera.ts: a new PanEdges { left?, right? } (fractions of the screen). Camera.reset takes the stage's edges, replacing them every time, so a room without edges gets the usual middle band back. follow() uses an edge when given and the middle band otherwise. Nothing else changes.
- Stage.cameraPanAt is optional, and Game.resetCamera passes the current stage's setting.
- Haven gate: cameraPanAt { right: HAVEN_PAN_RIGHT_AT = 0.88 }, so walking right pans at screen x ~901, just before the pillar at 944. Panning left is unchanged.
- Tests: holding until the edge then panning; left pans as usual; the next stage without edges pans as usual; the gate's edge sits just before the pillar.
- Checked in game: walking right across the first screen holds the view until the brush is by the pillar, then it pans with the brush passing behind the pillar.
- Files: src/navigation/camera.ts, src/Stage.ts, src/Game.ts, src/stages/havenGateStage.ts, tests/camera.test.ts, tests/havenGate.test.ts.
