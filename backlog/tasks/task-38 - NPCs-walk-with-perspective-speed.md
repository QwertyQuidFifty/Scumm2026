---
id: task-38
title: NPCs walk with perspective speed
status: Done
assignee:
  - '@claude'
created_date: '2026-11-29 00:54'
updated_date: '2026-11-29 01:01'
labels: []
dependencies: []
---

## Description

NPCs walked at a constant screen speed in straight lines, ignoring the stage's depth, so a walking NPC would look wrong on the deep street next to the player.

## Acceptance Criteria

- [x] NPC vertical movement runs at the stage's depth speed like the player's
- [x] NPC walking speed scales with the NPC's perspective size
- [x] Stages without perspective keep NPC walking unchanged
- [x] NPCs face the way most of their walking time goes and use the full four-frame walk cycle

## Implementation Plan

1. Share stage walk settings (yFactor + perspective range) from NPCManager to each NPC
2. NPC walks advance per frame using the shared walking helpers
3. Game passes settings on load and stage change
4. Lint, tests, build, check with the M debug key

## Implementation Notes

NPCs now walk with the same depth rules as the player.

- walking.ts: WalkSettings (yFactor + perspective range).
- NPCManager holds one WalkSettings object shared by every NPC (set via setWalkSettings, so NPCs added later pick it up too). Game sets it on load and on stage change from the stage's perspectiveScale and yMovementFactor.
- NPC.moveTo times walks with legSeconds (vertical at the stage's depth speed) and updateMovement advances per frame at speedFactorAt the NPC's current y. NPCs keep their own base speed (120 px/s vs the player's 180).
- NPCs turn to face the way most of the walking time goes (facingFor, the player's rule), keep that facing on arrival, and use the four-frame walk cycle instead of two frames. The walk log now includes the facing.
- Checked with debug keys: Maya's M walk took 5.9s, matching the size-scaled estimate (constant speed was 3.9s); M and B walks face sideways (mostly across), random N walks faced up and down.
