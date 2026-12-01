---
id: task-56
title: Turn the package into a three-punch voucher
status: Done
assignee:
  - '@claude'
created_date: '2026-12-01 13:15'
updated_date: '2026-12-01 13:25'
labels: []
dependencies: []
---

## Description

What the voice hands the player in the opening is a voucher for three basic cybernetics (respirator, mini drone, brain implant), not a package. It stays in the inventory and is punched as each one is redeemed.

## Acceptance Criteria

- [x] The opening hands over a Voucher (with its own icon) instead of the package
- [x] Looking at the voucher lists the three cybernetics and which have been redeemed
- [x] The voucher can be punched as cybernetics are redeemed and its icon shows the punches

## Implementation Plan

Voucher art (ticket with three punch spots) and a voucher item module whose description and icon follow which perks are redeemed; the opening hands it over instead of the package; package files removed; inventory can refresh an item in place

## Implementation Notes

- src/items/voucher.ts: the Voucher, good for respirator / mini drone / brain implant. Which are redeemed is kept as dialogue flags (voucher_<perk>); Look lists the three and which are punched. src/sprites/voucherArt.ts: a cream ticket with a pink header and three punch spots, punched ones holes.
- The opening hands over the voucher (the package item, its art and test are removed). InventorySystem gained replaceItem (redraw an item in place) and hasItem.
- Tests: tests/voucher.test.ts (art, punches, wording); cutscene tests updated. Checked in game: Look before and after K-7 punches it.
