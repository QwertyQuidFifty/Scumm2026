---
id: task-115
title: Walk up to K-7's counter before a voucher redemption
status: Done
assignee:
  - '@claude'
created_date: '2026-12-11'
updated_date: '2026-12-11 13:09'
labels:
  - cutscene
  - mech-store
dependencies:
  - task-114
---

## Description

Walking into the Mech Store with a respirator or drone that the voucher hasn't been punched for, K-7 scans and redeems it, but the brush stays by the door and the conversation happens across the room. He should walk up to the counter first, the way he does when you talk to K-7.

## Acceptance Criteria

- [x] Entering the Mech Store with something to redeem, the brush walks to the counter spot and faces K-7 before the scan begins
- [x] Skipping the scene with Esc leaves him at the counter, facing K-7, with the voucher punched as before
- [x] Entering with nothing to redeem, he stays where he comes in

## Implementation Plan

1. Share K-7's counter spot between the stage and the greeting scene
2. Greeting scene: walk to the counter and face K-7 first; its end state puts him there
3. Tests; check in game

## Implementation Notes

When the brush enters the Mech Store with an unpunched respirator or drone, he now walks up to the counter and faces K-7 before the scan.

- k7Greeting.ts:
  - New K7_COUNTER_SPOT (532,616), right up against the counter beside K-7 so he can hand over the voucher and be fitted (moved in from 590,632 after feedback) and K7_COUNTER_FACING ('left').
  - k7GreetingScene starts with cut.walk to the spot and then faces K-7.
  - Its end() places him there facing left, so skipping with Esc leaves him at the counter. The voucher flags are still set as before.
- StageManager: K-7's interactionPoint now uses the same spot, so talking and the greeting put him in the same place.
- No scene means no walk, so entering with nothing to redeem is unchanged. The fit scene follows on at the counter.
- Tests (tests/k7Greeting.test.ts): walk then face before the first line; end position and facing; the interactionPoint shares the spot; the spot is within reach of K-7, on the floor, and faces left.
- Checked in game with a chipped save carrying the respirator: he walked from the door to the counter, faced K-7, then the scan began. Esc left him at the counter with the respirator punched.
