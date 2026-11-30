---
id: task-49
title: Animated neon and lights in Jake's Bar
status: Done
assignee:
  - '@claude'
created_date: '2026-11-30 23:05'
labels: []
dependencies: []
---

## Description

The street and shop have animated neon (pulsing, buzzing, broken, fluorescent); the bar's lights were static.

## Acceptance Criteria

- [x] The bar's signs and lights glow and animate like the other stages' neon
- [x] Floor reflections animate in step with the light they reflect
- [x] Every bar light rectangle contains neon pixels and sits inside the bar's background

## Implementation Plan

1. Map which bar pixels count as neon
2. Define bar signs, segments and behaviours, with reflections sharing seeds
3. Widen the sign bounds test to each stage's width
4. Check in game

## Implementation Notes

- neonSigns.ts: ten bar signs in the 1708x768 background area. JAKE'S per letter (pulse, with a buzzing 'S) plus its floor reflection; EXIT (pulse); WC (buzz); the two bar lamps (one pulse, one fluorescent flicker) with their floor pools; the counter's cyan LED strip (steady pulse; it flickered at first, changed after feedback); the jukebox (pulse) and its reflection; a sign across the street seen through the doorway, with its reflection; the neon outside both windows. The pink neon outside (doorway and windows) only pulses: after feedback it no longer cuts out (it was broken/buzz at first).
- A reflection is a segment with the same behaviour and seed as its light, so they flicker together (tested).
- tests/neonSigns.test.ts checks bounds against each stage's own width (the bar is 1708). Every bar rectangle was checked to contain neon pixels in bar.png (32-552 each).
- Checked in game: the signs, lamps, LED strip, doorway neon and floor reflections glow over the background; flicker timing not observable in the slow pane.
- Added the two booth-table candles with a new "candle" behaviour: quick, irregular wavering with an occasional brief gutter, never going out (tested: always above 0.6, always moving within a second).
