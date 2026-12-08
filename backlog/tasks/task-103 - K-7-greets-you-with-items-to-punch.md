---
id: task-103
title: K-7 greets you with items to punch
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 16:00'
updated_date: '2026-12-08 10:44'
labels:
  - courier
dependencies: []
---

## Description

Getting the voucher punched for the respirator and the drone means guessing that you have to use the item or the voucher on K-7, which is awkward. K-7 is a scanner-happy shop android: it should notice the merchandise as you walk in and start the redemption itself.

## Acceptance Criteria

- [x] Entering the Mech Store carrying the respirator and/or drone that hasn't been punched yet, K-7 speaks up and redeems it, punching the voucher
- [x] Carrying both, K-7 deals with both in one go
- [x] Nothing happens on entry when there's nothing new to punch (or before the player has been chipped)
- [x] Using the items or voucher on K-7 still works as before

## Implementation Plan

1. Pure k7GreetingScene(redeemed, carrying) in scenes/k7Greeting.ts: undefined when nothing to punch, else an opener then the respirator and/or drone redemption, setting the flags
2. Game plays it after a stage transition into the Mech Store
3. Tests, play-test

## Implementation Notes

New pure module src/scenes/k7Greeting.ts: perksToRedeem(redeemed, carrying) and k7GreetingScene, which returns undefined when there's nothing to punch (or no chip yet), otherwise K-7's opener followed by the existing respirator and/or drone redemption lines, setting the voucher flags as each is punched and again in end() for skips. Game.greetOnArrival plays it after any ordinary stage transition into the Mech Store (stage id test-indoor). The use-item/voucher-on-K-7 paths are unchanged. Tests in tests/k7Greeting.test.ts; story.md updated.
