---
id: task-66
title: A regular sits at the bar
status: Done
assignee: []
created_date: '2026-12-03'
updated_date: '2026-12-03'
labels: []
dependencies: []
---

## Description

The bar needs company. Two heavily armoured cyborgs, one on a stool and one by the jukebox, make it feel lived in without being part of any quest.

## Acceptance Criteria

- [x] Someone sits on a stool with their back to us, and never turns round or leaves
- [x] The seated person wears a helmet and heavy plate
- [x] A cyborg in a full combat suit stands by the jukebox, facing it
- [x] They move a little now and then, and say something now and then
- [x] They reply when talked to, and can be looked at and offered things
- [x] They don't hide Jake, and the player walks in front of them
- [x] People can be clicked correctly after the bar has scrolled

## Implementation Plan

1. Draw a seated back view that leaves the painted stool showing
2. Let NPC types use it, and keep seated people from walking
3. Add the regular to the bar, with lines
4. Draw the standing suit and add it by the jukebox
5. Tests

## Implementation Notes

src/sprites/seated.ts draws a seated back view with a gap for the painted stool, used for every direction, so the regular never turns round. `seated` on an NPC stops them walking. The new `heavy` design is a full combat suit, standing by the jukebox. Both have lines, ambient lines and giving reactions.

Fixed on the way: NPC click bounds were in screen coordinates while clicks are in world coordinates, so people were missed once the bar had scrolled.

Tests: tests/seated.test.ts, and the existing design tests cover the heavy. Played in the bar: talking to the heavy with the view scrolled.
