---
id: task-92
title: The dozy gnat falls and sleeps in the shape it flew
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 11:00'
labels: []
dependencies: []
---

## Description

When a drugged gnat dozes off, it spirals down and then suddenly turns into a much bigger gnat on the ground. That jump in size looks wrong. It should fall to the ground as the same little gnat it was in the air, and lie there asleep.

## Implementation Plan

1. Pure flight path for the dozing gnat that ends exactly where and how the sleeping gnat lies
2. Draw the sleeping gnat as the same speck, at the same size, tipped over with its eye dark
3. Test the path; check the fall and the pick-up in the game

## Acceptance Criteria

- [x] The dozing gnat keeps the same shape and size from the bite to lying asleep on the ground
- [x] It visibly falls the last bit to the ground and lies there tipped over, looking asleep
- [x] There is no jump in position, size or shape when it lands
- [x] The sleeping gnat can still be picked up as before

## Implementation Notes

The sleeping gnat is now the same speck as the flying one, so it no longer grows when it lands.

- **`src/scenes/gnats.ts`:**
  - `GNAT_SCALE` and `ASLEEP_POSE` (on the ground, tipped 0.45 rad).
  - `dozeFlight(t, neck)`: the spiral down, now starting smoothly from his neck, then a drop straight to the ground that tips it over. It ends exactly on the resting pose.
- **`src/GnatLayer.ts`:**
  - The biter follows `dozeFlight`, rotation included.
  - The sleeping gnat is drawn with the same `buildSpeck` (given a dark eye), at the same scale and pose, instead of the larger pixel-art gnat. That art is still used for the inventory icon.
- **Click area:** the sleeping gnat's click area is unchanged, so it's as easy to pick up as before.
- **Tests:** `tests/gnats.test.ts` checks that the path starts at his neck, has no jumps, and ends on the resting pose by the landing spot.

## Manual test

1. On the street before a gnat is caught, take a pill, then Get the gnats while he still looks drugged.
2. The gnat that bit him should spiral down, drop the last bit and tip over, staying the same small size, and lie there with a dark eye.
3. Get the sleeping gnat: "Got you. Sweet dreams, you little vampire."
