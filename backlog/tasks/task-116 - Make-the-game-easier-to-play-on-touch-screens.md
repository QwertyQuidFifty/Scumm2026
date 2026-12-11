---
id: task-116
title: Make the game easier to play on touch screens
status: Done
assignee:
  - '@claude'
created_date: '2026-12-11'
updated_date: '2026-12-11 13:31'
labels:
  - mobile
  - input
  - dialogue
dependencies:
  - task-115
---

## Description

On a phone there is no hover, no reliable right-click and no Esc key, and the speech choices are small and fire as soon as a finger lands. Touch players should be able to see what they're about to interact with, use an object's default action, pick speech choices comfortably and skip cutscenes. Mouse and keyboard play stays as it is.

## Acceptance Criteria

- [x] With Walk selected and nothing in hand, a first tap on a person, object or passer-by shows its name and lights its default verb without doing anything; a second tap on the same thing does the default action
- [x] Tapping the floor or something else in between cancels that first tap; with another verb or an item selected, one tap acts straight away
- [x] On touch screens the speech choices use bigger text with taller rows, long choices wrap, and every choice stays on screen
- [x] A speech choice is picked when the finger lifts on the row it went down on; sliding off to another row picks nothing
- [x] On touch screens a Skip button appears during cutscenes and skips them like Esc
- [x] With a mouse, clicks, right-clicks, hover and the speech choices behave as before

## Implementation Plan

1. Track whether input is touch (pointer type, coarse pointer on load)
2. Tap logic: pure decision (arm / act / plain click); Game keeps the armed target, uses hover to show it and the right-click path to act
3. DialogueUI: touch layout (bigger font, wrapped rows, shrink to fit); select on release on the pressed row
4. Skip button beside Menu, shown on touch during cutscenes
5. Tests; check at a phone size in the browser

## Implementation Notes

On touch screens: tap once to see what something is and tap again to act. Speech choices are bigger and are picked on release, and a Skip button appears during cutscenes. Mouse play is unchanged.

- src/input/touch.ts (pure):
  - tapOutcome(armed, target, verbChosen, walksThere) returns arm, act or click.
  - isTouchPointer tells a finger or stylus from a mouse.
  - noteInput and isTouchUi track the last pointer used; the starting value comes from (pointer: coarse).
- InputManager records the pointer type on pointerdown. Clicks that come from a finger go to a new tap callback.
- Game.handleCanvasTap:
  - With Walk selected and nothing held, the first tap arms the target and shows it through the hover path (name and default verb).
  - A second tap on the same target takes the right-click path (default action).
  - Anything else is a normal click: the floor, a different target, another verb or a held item. Exits and map places, whose default is Walk, also go in one tap, so travelling doesn't need two taps.
  - Busy states (cutscene, menu, dialogue, panel) fall through to a click.
- src/dialogueLayout.ts and DialogueUI:
  - On touch, choices use the largest font from 34 down to 24 that keeps them within 60% of the screen height, with wrapping and 20px row gaps. Rows can have different heights (rowAt).
  - The mouse layout is unchanged (24px, 25px rows).
  - A choice is no longer picked on pointerdown. The press marks the row, and the release (the canvas click) picks only that row; sliding off picks nothing.
- Skip button: a DOM button beside Menu, shown on touch 500ms into a cutscene. It calls cutscene.skip() and hides when the cutscene ends. On short screens it moves down with the Menu button, through the same CSS rules.
- Tests: tests/touch.test.ts.
- Checked at 844x390 with simulated finger taps:
  - The first tap on Maya showed 'street vendor' without moving; the second walked over and talked.
  - Touch choices were bigger. Sliding from row 1 to row 3 picked nothing, and pressing and releasing on row 1 picked it.
  - Skip appeared beside Menu during the opening and skipped it.
  - A mouse click on Maya still walked straight over.
- Files: src/input/touch.ts, src/dialogueLayout.ts, src/DialogueUI.ts, src/InputManager.ts, src/Game.ts, public/style.css, tests/touch.test.ts.
