---
id: task-91
title: The meds show on him and wear off after 30 seconds
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 10:00'
labels: []
dependencies: []
---

## Description

Taking the anti-rejection meds is how the player drugs a gnat: the one that bites him while the meds are in his blood falls asleep. Today the drowsiness lasts until he's bitten, however long that takes, and nothing about him shows it. The meds should show on him, so the player can see the drug working, and they should wear off after 30 seconds. That turns the gnat puzzle into a matter of timing: take the pill, then get bitten before it wears off.

## Implementation Plan

1. Pure module: the meds clock (30 s, eases in and fades out), the drugged look over time, and the time left kept in the save
2. Game: start the clock on a fresh pill, run it only during free play, stop it when bitten, wear off with a line
3. Draw the look on his sprite: a slow sway and droopy nods without moving his real position, a drifting double-vision echo, colours that drift
4. Tests, check in the game, notes

## Acceptance Criteria

- [x] For 30 seconds after taking a pill (until a gnat has been caught; after that the pills are just chalky, as now), his sprite visibly shows the meds working (for example a slow sway, colours that drift, and the odd droopy blink or nod), wherever he walks or stands
- [x] The effect eases in when he takes the pill and fades out at the end of the 30 seconds, rather than switching on and off
- [x] When the 30 seconds are up he says something that makes it clear the meds have worn off
- [x] Bitten by a gnat in that time: the gnat falls asleep, as now, and the effect ends
- [x] Bitten after it has worn off: an ordinary bite, the gnat flies back to the sign
- [x] Taking a pill while the meds are still working gets the "drowsy enough" line and doesn't restart the clock; once they've worn off he can take another
- [x] A game saved while the meds are working loads with the effect running for the time that was left
- [x] Cutscenes, dialogue and the menu don't use up the time

## Implementation Notes

A drowsy pill now works for 30 seconds (cut from the minute first planned, at your request), and he visibly looks drugged while it does. Only a gnat that bites him in that time falls asleep.

- **`src/scenes/medsEffect.ts`** (pure):
  - `MedsClock`: 30 s that ease in over 2.5 s and fade out over the last 4 s.
  - `druggedLook(time, strength)`: a slow uneven sway, a droopy nod every few seconds, a see-through double drifting off to the side, and colours drifting between sickly lilac and green.
  - `medsLeftOnLoad`, the wear-off line, and colour helpers.
- **`Game`:**
  - `takeMeds` starts the clock on a fresh pill only. The "drowsy enough" and "chalky" pills don't restart it.
  - `updateMeds` runs the clock in real time during free play only; cutscenes, dialogue and the menu pause it. It stops the clock if the drowsy flag goes off (a gnat drank the dose). When the time runs out, it clears the flag and he says the wear-off line.
  - The look is drawn without moving him: the sway and nod shift his sprite's pivot, so his real position and click area stay put. The tint is multiplied over the stage lighting. The double is a second sprite just in front of him in the depth order.
- **Saves:** the time left is saved as the `meds_left_ms` flag and resumed on load. An older save that only knew he was drowsy gets a full dose.
- **Gnats:** the gnat logic itself is unchanged. It still reads the drowsy flag, which now turns off when the meds wear off.
- **Fixes and tuning found in play-testing:**
  - The clock first capped each frame at 100 ms like the other animations, so at a low frame rate the 30 s took several minutes. It now allows up to a second per frame.
  - The double was first drawn behind him and barely showed, so it's now in front and drifts further.
- **Docs:** the gnat puzzle in `backlog/docs/story.md` mentions the time limit and the look.
- **Tests:** `tests/medsEffect.test.ts`.

## Manual test

1. On the street before the gnat is caught, pick Use, then the meds, then click him. Over a couple of seconds he should start to sway, nod now and then, turn a sickly lilac or green, and get a see-through double drifting beside him.
2. Use the meds on him again: "I'm drowsy enough", and nothing restarts.
3. Wait about 30 seconds without doing anything else: the effect fades and he says "...And the fog lifts".
4. Pick Get and reach for the gnats: an ordinary bite, and the gnat flies back to the sign.
5. Take another pill, then reach for the gnats within 30 seconds: the gnat yawns and falls asleep, and the effect ends at once.
6. Optional: save during the effect and load it again. It should carry on for the time that was left.

