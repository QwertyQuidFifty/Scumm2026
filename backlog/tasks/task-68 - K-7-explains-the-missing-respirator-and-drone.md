---
id: task-68
title: K-7 explains the missing respirator and drone
status: Done
assignee: []
created_date: '2026-12-03'
updated_date: '2026-12-03'
labels: []
dependencies: []
---

## Description

After the chip, players don't know how to get the other two items on the voucher. K-7 should say what went wrong and point the way.

## Acceptance Criteria

- [x] After the chip, K-7 says the respirator's courier went into the bar and never came out
- [x] After the chip, K-7 says the drones were recalled and points to Maya
- [x] Once chipped, the player can ask K-7 about either item until it is redeemed
- [x] Giving K-7 the voucher again repeats both hints

- [x] Every dialogue choice fits on screen

## Implementation Plan

1. Extend the voucher scene and the repeat line
2. Add respirator and drone topics, shown by voucher flags
3. Tests, story doc, check in game

## Implementation Notes

- `src/scenes/k7Voucher.ts`: after the chip, K-7 explains the missing courier and the recalled drones; the repeat line gives both hints.
- `src/dialogues/shopkeeper.ts`: respirator and drone topics, shown by the voucher flags. The voucher topic hides once chipped.
- `src/DialogueUI.ts`: lists of more than six choices ran off the bottom, so long lists now start higher.
- `src/DialogueTree.ts`: a type-only import, so tests can load the DialogueManager.
- K-7 doesn't mention the crate yet, because there isn't one.
