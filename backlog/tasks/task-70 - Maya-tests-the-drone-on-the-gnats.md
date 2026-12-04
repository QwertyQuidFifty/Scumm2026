---
id: task-70
title: Maya tests the drone on the gnats
status: Done
assignee: []
created_date: '2026-12-04'
updated_date: '2026-12-04'
labels: []
dependencies: []
---

## Description

Maya's drone scene ended on a drunk-drone joke that didn't fit. She should know about moth mode and switch it off, and the two of them should try the new drone out on the swarm, so the player sees what it does.

## Acceptance Criteria

- [x] Maya switches off moth mode while making the drone; the drunk and sideways lines are gone
- [x] Maya and the player walk over to the gnats, and the drone flies out and shoots one down
- [x] Maya tells him to keep it in his front pocket
- [x] Maya stays by the gnats until he leaves the street, and talking to her there works; she is back at her stall next time
- [x] The swarm stays one gnat short once the drone exists, including after loading a save
- [x] Skipping the scene still swaps the gnat for the drone

## Implementation Plan

1. Rewrite Maya's scene: moth mode, walk to the gnats, test flight, pocket
2. Draw the drone's flight and the falling gnat in the gnat layer
3. Interaction points follow NPCs who have moved; NPCs no longer move their stage's data
4. Tests, story doc, check in game

## Implementation Notes

Maya's drone scene no longer has the drunk drone. She switches off moth mode as she snips the snitch wire, then says "let's see if it bites back": both walk over to the swarm, the drone flies out of his pocket and shoots one gnat down, and she tells him to keep it in his front pocket.

- `scenes/gnats.ts`: new lines, `TEST_SPOTS`, `DRONE_EFFECT` / `DRONE_MS` / `ZAP_MS`; K-7's scan now reports "one confirmed kill".
- `GnatLayer.ts`: the test flight (rise, fly to the swarm, cyan shot, the gnat spins to the ground, back to the pocket). Once the drone exists the swarm is one gnat short, so loading a save keeps it that way.
- `NPC.ts`: NPCs copy their stage data, so walking about no longer moves them for good. Maya is back at her stall next time the street loads. Interaction points move with an NPC, so talking to Maya by the gnats works.
- Skipping the scene skips the walk and the flight; the swap still happens and the swarm is still one short.
- Tests: the scene's walks, effect and lines. Checked in the game.
