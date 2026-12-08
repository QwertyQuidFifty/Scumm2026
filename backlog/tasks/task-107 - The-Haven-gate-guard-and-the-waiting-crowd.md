---
id: task-107
title: The Haven gate guard and the waiting crowd
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08'
updated_date: '2026-12-08 14:06'
labels:
  - location
dependencies:
  - task-83
---

## Description

At the official Haven gate, everyone is waiting and nobody gets anywhere. The guard he can talk to is an overzealous newbie who toes the party line hard, and the idea of someone inside the Haven ordering a delivery from outside genuinely baffles him. He won't take the parcel.

## Acceptance Criteria

- [x] A crowd of people (and the odd vehicle) wait around the official gate, with idle lines when looked at or talked to
- [x] The newbie guard at the intake booth can be talked to: he recites the Haven's opt-in line, assumes a smooth-skinned stranger has come to opt in, and is incredulous that anyone inside would order from outside
- [x] Offering him the parcel gets a firm refusal; the parcel stays in the inventory
- [x] Something he says points toward the other gate further along the wall

## Implementation Plan

1. Sprites: the newbie intake guard (young face, oversized white Haven cap and uniform, sleeves over his hands), and three waiting: a lifer in a blanket (processing since March), a woman with her whole life in a suitcase (painted beside her), and the supply truck's driver whose permits keep expiring. Two armoured gate guards reuse the existing white-armour guard.
2. Newbie dialogue tree: opt-in pitch on sight, queue, his four days in the job, the delivery (incredulous: nobody inside needs anything from outside), the other way in (he blurts out Post 7, then takes it back).
3. Giving him the Haven parcel: firm refusal; it stays in the inventory.
4. Crowd and gate guards placed with talk and ambient lines.
5. Tests; play-test.

## Implementation Notes

Peopled the official Haven gate.

- src/sprites/designs.ts: four new designs: havenNewbie (oversized white cap and uniform, sleeves over his hands), lifer (blanket, grey beard), traveller (headscarf, long coat), trader (wide hat, glowing permit in hand). The two gate guards reuse the white-armour guard.
- src/dialogues/havenNewbie.ts: his tree (opt-in pitch on sight, the queue, his four days and the handbook, the delivery that baffles him, Post 7 slipping out); registered in Game.
- src/giving.ts: offering him any parcel gets a refusal (the Haven one firmly); nothing is removed. The driver has a line for it too.
- src/stages/havenGateStage.ts: HAVEN_GATE_NPCS (newbie, two guards, three waiting) with talk and ambient lines.
- Suitcase painted beside the traveller (layout rect + art).
- tests/havenNewbie.test.ts; giving.test.ts now allows the parcels; story.md updated.
