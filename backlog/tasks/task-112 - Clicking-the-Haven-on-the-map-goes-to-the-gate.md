---
id: task-112
title: Clicking the Haven on the map goes to the gate
status: Done
assignee:
  - '@claude'
created_date: '2026-12-10'
updated_date: '2026-12-10 11:36'
labels:
  - map
dependencies:
  - task-111
---

## Description

There is no way inside the Haven yet, but players naturally click the Haven itself on the map rather than its small gate. Until the inside can be reached, clicking the Haven should take the brush to the Haven gate.

## Acceptance Criteria

- [x] Once the gate is open to the player, clicking anywhere on the Haven on the map walks there and arrives at the Haven gate, in the gap
- [x] Before the gate is open to the player, clicking the Haven behaves as before (it is only looked at)
- [x] The gate's own spot on the map still works as before

## Implementation Plan

1. Add a map object over the Haven, unlocked with the gate, that walks to it
2. Add its transition to the gate
3. Test; check in game

## Implementation Notes

Until the inside of the Haven can be reached, clicking the Haven on the map takes the brush to the gate.

- overworldStage.ts: a new MAP_HAVEN_TO_GATE_ID object, 'the Haven', with the Haven's own outline. It defaults to walk and is locked behind the delivery-job flag, like the gate place.
  - It sits after the plain Haven and before the gate in the list, so it wins clicks on the Haven once unlocked, while the gate keeps its own spot.
  - Its walk spot is the gate's, and it reuses the Haven's look, open and use lines.
  - Before the job, it is hidden and the plain Haven (look) answers as before.
- havenGateStage.ts: a second transition into the gate, from this object to HAVEN_ARRIVAL, facing up.
- To remove when the inside opens: the object, its responses entry and the transition.
- Test: same outline and flag as the gate, walk, the click order, the same walk spot, and a transition to the gate's arrival.
- Checked in game: hovering the Haven reads 'Walk to the Haven', and clicking it arrives at the gate in the gap.
- Files: src/stages/overworldStage.ts, src/stages/havenGateStage.ts, tests/havenGate.test.ts.
