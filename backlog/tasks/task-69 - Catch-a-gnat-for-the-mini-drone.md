---
id: task-69
title: Catch a gnat for the mini drone
status: Done
assignee: []
created_date: '2026-12-04'
updated_date: '2026-12-04'
labels: []
dependencies: []
---

## Description

K-7 points the player to Maya for the voucher's mini drone. There should be a funny puzzle to get it.

## Acceptance Criteria

- [x] Gnats swarm under the blue sign on the street
- [x] Maya explains what she needs and hints how to get it
- [x] Without a pill, a gnat bites and goes back to the light; none ever leaves to report him
- [x] Maya turns off the gnat's pull to the light
- [x] After a pill, the gnat that bites falls asleep and can be picked up
- [x] The meds' label hints at this, and the bottle never runs out
- [x] Maya turns the gnat into a drone, and K-7 punches the voucher for it
- [x] Progress survives saving, loading and leaving the street
- [x] Skipping any scene still leaves the right result

## Implementation Plan

1. Scenes, lines and flags as pure data, with tests
2. Art and a layer that draws the gnats
3. Taking a pill, reaching for gnats, picking one up
4. Maya's topics, K-7's punch, saves

## Implementation Notes

- `src/scenes/gnats.ts`: scenes, lines, and progress kept as flags, so saves need nothing new. Tested in `tests/gnats.test.ts`.
- `src/dialogues/mayaDrone.ts`: Maya's topics. `src/items/gnat.ts` and `src/sprites/gnatArt.ts`: the gnat and drone.
- `src/GnatLayer.ts` draws the swarm, the bite and the sleeping gnat.
- Taking a pill: Use the meds twice, Use them on the player, or Open them.
- Cutscenes can now take an item away (`give`) and play an effect (`effect`).
- The player keeps the drone after K-7 punches the voucher.
