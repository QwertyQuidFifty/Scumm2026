---
id: task-44
title: NPCs say ambient lines without being talked to
status: Done
assignee:
  - '@claude'
created_date: '2026-11-29 14:04'
labels: []
dependencies: []
---

## Description

The android shopkeeper's lines only came out when you talked to it. Shopkeepers and regulars feel more alive muttering to themselves now and then, and it frees Talk for a real conversation.

## Acceptance Criteria

- [x] An NPC with ambient lines says one a few seconds after you arrive and then every so often at a random gap
- [x] Lines never interrupt other speech or an open conversation and wait for a good moment instead of being skipped
- [x] The same line never comes twice in a row
- [x] After a conversation the NPC holds off before muttering again
- [x] Unit K-7's four lines are now ambient

## Implementation Plan

1. Pure seeded AmbientChatter scheduler with tests
2. NPCData.ambientLines; NPC owns a chatter; NPCManager picks one speaker at a time
3. Game shows a due line only when nothing else is said and no conversation is open; postpone after conversations
4. Move K-7's lines and check in game

## Implementation Notes

- src/AmbientChatter.ts: first line after 4s, then a random 11-19s gap; lines in shuffled rounds with no repeat across rounds; if it is not a good moment the line retries after 1.5s; seeded per NPC id; postpone() for after conversations.
- NPCData.ambientLines (separate from dialogues, which remain the Talk fallback for NPCs without a tree). NPC.ambientLine()/postponeChatter(); NPCManager.nextAmbientLine() lets one NPC speak at a time and skips walking NPCs.
- Game.updateAmbientChatter(): speaks only when no conversation is open, the speech bubble is free and the scene is not covered; NPC green text above the head with the talk animation for the reading time. endDialogue postpones that NPC's chatter.
- K-7's four lines moved to ambientLines.
- Tests: tests/ambientChatter.test.ts. Checked in game: K-7 spoke 4s after entering the shop and again 13s later, stayed quiet during the conversation.
