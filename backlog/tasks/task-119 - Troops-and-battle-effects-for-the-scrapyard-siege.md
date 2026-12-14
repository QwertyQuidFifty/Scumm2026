---
id: task-119
title: Troops and battle effects for the scrapyard siege
status: Done
assignee:
  - '@claude'
created_date: '2026-12-14'
labels:
  - stage
  - scrapyard
  - npc
dependencies:
  - task-118
---

## Description

The scrapyard siege is a painted scene with nobody in it. The player should arrive in the middle of a battle: troops at the sandbags, fire going both ways, and people to chat to while it happens. The painting may still be replaced, so everything added here has to be easy to move to a new one.

## Acceptance Criteria

- [x] During the siege there are troops at the sandbags, someone at the mortar and a commander, all of whom can be looked at and talked to
- [x] Laser fire, mortar shells and explosions go into the yard, and the defenders shoot and throw things back
- [x] Fire never draws across the painted things that stand nearer than the yard (mast, tent, lamp, crane)
- [x] Troops and effects are placed only by points in the scrapyard layout, and moving a trooper moves their fire
- [x] Once the siege is over, the troops and the battle are gone

## Implementation Plan

1. Add troop, target and defender points, and the near things fire must avoid, to scrapyardLayout
2. Add trooper, gunner and commander looks by recolouring existing armour designs
3. Work the battle out from the time alone in a Pixi-free module, so it can be tested
4. Draw it in whole art pixels in a layer between the background and the people
5. Add the NPCs; test, then check both states in the browser

## Implementation Notes

The siege now has five people on the deck and a battle going on over the parapet.

- **People** (SCRAPYARD_NPCS in scrapyardStage.ts): three troopers, a mortar gunner and the commander. They have look and talk lines and call things out now and then. The corporation stays unnamed, and nothing is decided about the sabotage puzzle. Their looks recolour the heavy's suit, plus the bouncer with a beret.
- **Battle** (effects/siegeBattle.ts): what's in the air is worked out from the time alone, so there's no state to keep. It has bursts of cyan fire, mortar shells, explosions with smoke, orange return fire and thrown tyres.
- **Drawing** (effects/SiegeBattleLayer.ts): whole art pixels at about 15 frames a second, between the background and the people.
- **Moving it:** every position is in TROOPS and BATTLE in scrapyardLayout.ts. Each shooter only picks targets whose path misses BATTLE.near, the painted things nearer than the yard.
- The battle stops as soon as the siege-over flag is set. The people, like the rest of the stage's siege state, go when the stage next loads.
- The silhouette test in sprites.test.ts now allows the troops to share the heavy's shape.
