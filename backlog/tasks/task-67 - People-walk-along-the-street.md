---
id: task-67
title: People walk along the street
status: Done
assignee: []
created_date: '2026-12-03'
updated_date: '2026-12-03'
labels: []
dependencies: []
---

## Description

The street should feel like part of a city, with people passing through it who have somewhere to be.

## Acceptance Criteria

- [x] People appear now and then at either end of the street and walk its length without stopping, at most two at once
- [x] At the far end they shrink and fade out of sight; at the near end they walk off the bottom of the screen
- [x] They step around the player, and pass in front of or behind people correctly
- [x] Clicking one with a verb gets a brush-off or a description without the player walking; Walk ignores them
- [x] None appear in other rooms, set out during scenes, or are saved
- [x] There are four kinds: courier, corporate guard, scrapper and reboot

## Implementation Plan

1. Pure walking rules, with tests
2. A layer that draws them and finds them under the pointer
3. Four designs and their lines
4. Clicks, hover, lighting and room changes in Game

## Implementation Notes

- `src/navigation/passersby.ts` decides where everyone is (timing, lanes through the vanishing point, size, fade, stepping around the player). It is pure and tested in `tests/passersby.test.ts`.
- `src/PassersByLayer.ts` draws them and finds them under the pointer. It is separate from NPCManager, so saves, dialogue and stage reloads never see them.
- `src/passersByLines.ts` holds names, descriptions and brush-offs. Designs are in `src/sprites/designs.ts`.
- `Stage.passersBy` gives the street its path. Game handles clicks, hover, speech that follows the speaker, and lighting.
- Below the floor's front edge they grow only a little and move faster; growing at the floor's rate would keep their heads on screen.
- The hover is rechecked when someone walks out from under a still pointer.
