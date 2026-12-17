---
id: task-125
title: Talk to whoever is in the POST 7 hut
status: Done
assignee:
  - '@claude'
created_date: '2026-12-17'
labels:
  - haven
  - dialogue
dependencies:
  - task-124
---

## Description

The shadow in the POST 7 hut is the way into the Haven, so the brush needs to be able to talk to them. They mistake him for someone from the Noob caravan, the food run the Haven relies on, which sets up the puzzle of getting in (still to be designed).

## Acceptance Criteria

- [x] Talking to the hut starts a conversation with the person inside, who opens with "You with the noob caravan!? About time you showed up!"
- [x] To talk, the brush walks to the front of the POST 7 gate and faces right, towards the hut
- [x] The shadow in the window talks (head bobbing, no phone) while its lines are showing, and goes back to its own business afterwards
- [x] The conversation can be left, and talking again later gets a shorter greeting
- [x] It doesn't let him in yet: nothing in it changes the story's state
- [x] The Noob caravan and the Haven's food-for-protection deal are in the story notes, with the way in marked as still to decide

## Implementation Plan

1. Write the conversation as a dialogue tree on the hut object, like the voice behind the bar's restroom door
2. Give the hut a spot to stand in front of the POST 7 door, to its left, so he turns right to it
3. Let the window's shadow be told it's speaking, and tell it from the dialogue
4. Add the deal to backlog/docs/story.md

## Implementation Notes

Talking to the POST 7 hut now opens a conversation with its keeper, who takes the brush for the late Noob caravan.

- **Dialogue** (dialogues/post7Keeper.ts): a tree on the hut object, like the voice behind the bar's restroom door, in the window's warm colour.
  - It opens with the user's line. Later visits get "Back again. Still no cart, I'm guessing."
  - Topics: the caravan, claiming to be it, the parcel (only if he has the Haven one), and who they are.
  - Every topic leads back to the others, and "Never mind" leaves. Nothing sets a flag or moves an item.
- **Where he stands:** the hut's interaction point is POST7_TALK_AT, in front of the POST 7 door. The hut's centre is further across than up from there, so he turns right to face it.
- **The shadow:** `windowShadow` now names the object that speaks for it. StageManager.setSpeaker marks the shadow as speaking while one of its lines is showing. It then comes to the window and bobs its head with no phone, and goes back to its routine afterwards.
- **Notes:** the caravan and the food-for-protection deal are in backlog/docs/story.md and world.md, with the way in marked TBC.
- **Tests:** tests/post7Keeper.test.ts.
