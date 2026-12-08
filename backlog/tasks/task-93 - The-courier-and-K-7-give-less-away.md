---
id: task-93
title: The courier and K-7 give less away
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 12:00'
updated_date: '2026-12-08 02:07'
labels:
  - courier
dependencies: []
---

## Description

The restroom courier puzzle is solved by being told the answer. K-7 says outright that the courier is hiding in a toilet, and the voice behind the restroom door volunteers that he is the courier, that his crate is outside, that he has a courier ID, and even hints at the service socket. The player should have to work it out. K-7 should only say how long the delivery has been sitting outside, and the man in the restroom should be evasive.

## Acceptance Criteria

- [x] K-7's lines about the respirator and the courier no longer mention the bar's restroom, a toilet or hiding; they still say how many days the delivery has been outside
- [x] Through the door, the occupant does not say he is the courier, and does not mention the crate, a courier ID or keys
- [x] Through the door, the occupant gives no hint about the port, the hand dryer, sockets or couplers
- [x] The occupant still answers with in-character excuses, "occupied" and humming, and the conversation can be ended as before
- [x] Dialogue tests cover the removed giveaways

## Implementation Plan

1. K-7: keep only the days the crate has been outside; drop the toilet/hiding message
2. Restroom voice: deny being the courier, deflect the respirator, drop the dryer terminal and socket hints
3. Tests for the removed giveaways; update story doc

## Implementation Notes

Took the giveaways out of the courier puzzle's dialogue.

- K-7 (respirator topic, voucher scene, status lines) now only says the crate has been sitting outside the bar for nine days; no mention of the restroom, a toilet or hiding. 'How would I know the courier?' now describes him (uniform, crate, nine days late) instead of quoting his toilet message.
- The restroom voice no longer says he's a courier, mentions the crate or ID, or hints at the hand dryer/service socket/couplers. Asked about the respirator he denies everything; a new follow-up ('You sound a lot like a courier.') gets him to plead privacy. Removed nodes rv_dryer and rv_pass.
- The post-ID 'So I'm a courier now?' topic is unchanged.
- Tests: restroomVoice.test.ts checks no giveaway words in any pre-ID line; shopkeeperDialogue.test.ts checks K-7's lines never mention the restroom and still give the nine days. Dropped the old socket-hint assertion in courier.test.ts.
- story.md updated.

Note: until task 94-96 land, the existing coupler-in-socket path still works but nothing in dialogue hints at it.
