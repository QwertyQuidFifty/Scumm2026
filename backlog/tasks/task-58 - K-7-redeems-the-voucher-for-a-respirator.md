---
id: task-58
title: K-7 redeems the voucher for a respirator
status: Done
assignee:
  - '@claude'
created_date: '2026-12-01 13:15'
updated_date: '2026-12-01 13:25'
labels: []
dependencies: []
---

## Description

Giving the voucher to K-7 in the shop is the first step of the story: K-7 punches it and hands over a respirator straight away. He doesn't get it fitted here (that happens somewhere else, later), so it goes in the inventory.

## Acceptance Criteria

- [x] Giving the voucher to K-7 plays a short scene in which K-7 punches the voucher and hands over a respirator, which goes in the inventory with its own icon and Look line
- [x] The voucher shows the respirator as redeemed and giving it to K-7 again gets a different line
- [x] K-7's dialogue and ambient lines fit the voucher instead of assuming credits

## Implementation Plan

Respirator item with pixel icon; a pure scene module for K-7 taking the voucher (punch, hand over the respirator, fitting not included) and a short line when it is given again; Game runs it from the give table and refreshes the voucher; K-7's ambient lines and a voucher topic in its tree

## Implementation Notes

- src/scenes/k7Voucher.ts: K-7 scans the voucher and the player, punches it (flag voucher_respirator), hands over the respirator and explains fitting isn't included ("Elsewhere."); the end state makes a skip do the same. Given again, K-7 says the other two aren't authorised yet.
- src/items/respirator.ts + src/sprites/respiratorArt.ts: the Respirator item (mirrored grey half-mask with glowing filters). Per the change of plan it is not shown on the sprite.
- The cutscene runner gained setFlag (host sets the dialogue flag; Game refreshes the voucher on it). K-7 gained a voucher topic (only while carrying it) and an ambient line about vouchers instead of credits-only.
- Tests: tests/k7Voucher.test.ts; shopkeeper dialogue test. Checked in game: the scene plays, the respirator appears, the voucher reads as punched, and a second give gets the not-yet line.
