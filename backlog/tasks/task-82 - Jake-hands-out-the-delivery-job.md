---
id: task-82
title: Jake hands out the delivery job
status: Done
assignee: ['@claude']
created_date: '2026-12-06'
updated_date: '2026-12-07'
labels: [story]
dependencies: [task-80, task-81]
---

## Description

With the basics done, Jake has work for him. The courier dumped his whole identity on the player's chip, so as far as anyone can tell he is a courier, with 412 overdue deliveries. Jake needs three parcels delivered under an ID nobody can trace: one to the Haven gate, one to a Noob starter town, one to a gang's scrapyard. This is what lets him leave Spawn Point.

## Acceptance Criteria

- [x] Once all three voucher cybernetics are redeemed, asking Jake about work starts the job instead of the teaser
- [x] Jake gives him three parcels (inventory items, each labelled with where it goes) and jokes about his courier record
- [x] Taking the job unlocks travel, and puts the Haven gate, the Noob starter town and the scrapyard on the map
- [x] Asking Jake again while parcels are left reminds him which deliveries remain
- [x] The job and the parcels survive saving and loading

## Implementation Plan

1. Let a dialogue response end the conversation and play a scene (so Jake can hand things over and list what's left)
2. Three parcel items (Haven gate, Noob starter town, scrapyard), each with its own label and art, plus the job and delivery flags
3. Jake's work topic with all three basics: the job offer (his courier record, the three drops) ending in a hand-over scene that gives the parcels, unlocks travel and sets the job flag
4. Once the job is taken, asking about work plays a reminder listing the parcels still in his inventory
5. The three places on the map, locked behind the job flag (look-only until their rooms exist)
6. Parcels saved and loaded like other items; tests; try it in the game

## Implementation Notes

- **Scenes from conversations:** a `DialogueResponse` can now name a `scene`. Choosing it ends the conversation and plays the scene registered under that id (`Game.dialogueScenes`), so Jake can hand things over and talk about the current inventory.
- **Parcels** (`items/parcels.ts`, art in `sprites/parcelArt.ts`): three items, one per destination, each a taped box with its own label colour and a description saying where it goes. Also `DELIVERY_JOB_FLAG` (`delivery_job`) and `deliveredFlag(to)` (`delivered_<to>`) for the delivery tasks. Open/use/get on a parcel get lines of their own. They're in `itemMakers`, so they save and load like other items; the job is a flag, so it does too.
- **Jake** (`dialogues/jake.ts`): with all three basics and no job yet, the work topic leads to the offer: he's the courier now, 412 overdue deliveries and a skull for a rating, but untraceable; three drops; pay on completion. "Deal." (before or after asking about pay) plays `JAKE_JOB_SCENE` (`scenes/jakeJob.ts`): Jake hands the parcels over one by one and jokes about the record; it sets the job flag and `travel_unlocked`. "Let me think about it" leaves it for later. The old "not ready" teaser is gone.
- **Reminder:** once the job is taken, "About those deliveries..." plays a line built from the parcels still in his inventory (all three, two, one; none left gets a holding line until Jake pays out).
- **Map:** the Haven gate, the Noob town and the scrapyard are objects on the map with `requiresFlag: delivery_job`, each with a look line and a spot on a route to walk to. They are look-only until their rooms exist.
- **Docs:** `story.md` describes the job; `world.md` drops the open question about what Jake gives him next.
- **Tests:** `tests/jakeJob.test.ts` (the hand-over gives three parcels and sets both flags, played or skipped; distinct parcels; the reminder lists exactly what's left; the places are hidden until the job and sit on routes) and `tests/jakeDialogue.test.ts` (the work topic leads to the offer, both "Deal." routes play the hand-over, and after the job it's the reminder).
- **Checked in the game:** with all three basics, took the job through the conversation; the parcels appeared one by one with their labels; asking again gave the reminder. On a saved game on the map with the job, the parcels came back and the scrapyard and gate were on the map, with walking to the gate arriving beside it.

## How to test manually

1. Play to the point where all three voucher items are redeemed (or load such a save), go into the bar and talk to Jake.
2. Pick "I've got the basics now..." and go through the offer; say "Deal.". Jake hands over three parcels; they show in the inventory with blue, green and orange labels.
3. Talk to him again: "About those deliveries..." lists all three.
4. Leave the bar and walk to the far end of the street: the map opens instead of the "not wandering off" line. Hover the gate by the Haven wall, the scrapyard lot and the huts in the woods: each is named. Look at each for its line.
5. Save, reload: the parcels and the places on the map are still there.
