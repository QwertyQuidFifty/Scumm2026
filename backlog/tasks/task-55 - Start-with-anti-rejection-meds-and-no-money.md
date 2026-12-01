---
id: task-55
title: Start with anti-rejection meds and no money
status: Done
assignee:
  - '@claude'
created_date: '2026-12-01 13:15'
updated_date: '2026-12-01 13:25'
labels: []
dependencies: []
---

## Description

The protagonist has just had a full reboot (see backlog/docs/story.md): he owns nothing but his anti-rejection meds. The placeholder test items (key card, credits, data pad) go, and dialogue that assumes he can pay is changed to fit having no money.

## Acceptance Criteria

- [x] The inventory starts with only the anti-rejection meds which have their own icon and Look line
- [x] The key card / credits / data pad test items are gone along with their responses
- [x] No dialogue lets the player pay for something; where paying was offered he admits he has no money

## Implementation Plan

Meds item with pixel icon and Look/Use lines; start the inventory with it and drop the test items and their responses; take the pay options out of Jake's and Maya's trees

## Implementation Notes

- src/items/meds.ts + src/sprites/medsArt.ts: Anti-rejection Meds with an amber-vial icon; Game.giveStartingInventory gives only these (addTestInventoryItems and the key card / credits / data pad items, their responses and their use-with lines are gone; K-7's keycard topic too).
- Look on an inventory item now falls back to the item's description (it used to say "I can't look the ..." for items without a response).
- Money: Jake's drink order only offers "I don't have any credits... I was rebooted this morning" (his reply calls him a smoothskin); Maya's data chip offers no payment and both answers go to a new maya_no_credits node (the old too_expensive pointed at a missing node).
- backlog/docs/story.md: the premise (compromised, full reboot, smoothskin), the voucher's three cybernetics, no money.
- Tests: tests/medsArt.test.ts; shopkeeper test updated. Checked in game: the inventory starts with the meds (and the voucher after the opening).
