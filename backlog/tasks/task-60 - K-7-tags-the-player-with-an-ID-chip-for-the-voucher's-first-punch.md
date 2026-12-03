---
id: task-60
title: K-7 tags the player with an ID chip for the voucher's first punch
status: Done
assignee: []
created_date: '2026-12-02 23:59'
updated_date: '2026-12-03 00:05'
labels: []
dependencies: []
---

## Description

The story changes: the voucher's first item is a generic public ID chip, which K-7 injects into the player like tagging an animal, so he can get around in public. The respirator moves to second place and the brain implant leaves the voucher.

## Acceptance Criteria

- [x] The voucher covers an ID chip, a respirator and a mini drone, in that order
- [x] Giving K-7 the voucher injects an ID chip into the player and punches the voucher's first spot; nothing is added to the inventory
- [x] Giving the voucher again gets K-7's not-yet-authorised line
- [x] Skipping K-7's scene still leaves the player chipped and the voucher punched

## Implementation Plan

1. Reorder the voucher perks (chip, respirator, drone) and update its Look text
2. Rewrite K-7's voucher scene: tag the player, set the chip flag, no item
3. Stop handing over the respirator (keep its item and art for later)
4. Update tests and the story doc

## Implementation Notes

The voucher's perks are now chip, respirator, drone (punch spots in that order) and its Look text follows. K-7's voucher scene (src/scenes/k7Voucher.ts) scans the player, staples a generic public ID chip into him and punches the first spot by setting `voucher_chip` (exported as CHIP_FLAG); nothing goes in the inventory, and skipping still sets the flag. Game no longer hands out the respirator and picks the again scene once chipped. The respirator item and art stay for a later quest (its art test moved to tests/respiratorArt.test.ts). Story doc updated.

Played in game: the tagging scene, the punched voucher, no new item, and the again line. Skipping is covered by a unit test only.
