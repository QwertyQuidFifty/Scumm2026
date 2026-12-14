---
id: task-120
title: Parallax for the scrapyard overpass
status: Done
assignee:
  - '@claude'
created_date: '2026-12-14'
labels:
  - stage
  - scrapyard
  - art
dependencies:
  - task-119
---

## Description

The overpass looks down on a yard a long way off, but the whole painting pans as one flat picture. Distant things should slide past more slowly than the deck he walks on, so the drop and the distance can be felt.

## Acceptance Criteria

- [x] As the view pans, the yard moves more slowly than the deck, and the skyline more slowly than the yard
- [x] Everything standing on the overpass (lamp, mast, tent, crane) moves with the deck, with no holes or ghost copies left in the view behind it
- [x] It works both during and after the siege
- [x] The battle's explosions and defenders stay on the spots in the yard they belong to, and things on the overpass hide them
- [x] Other stages look and pan as before

## Implementation Plan

1. Cut the painting into three layers (skyline, yard, overpass) at art-pixel size; fill what the overpass hid from the other half of the painting, and by hand where neither shows it
2. Let a stage list backdrop layers with speeds, and swap its pictures on a flag instead of covering one with another
3. Move the layers from the camera's scroll
4. Draw the battle's far parts between the yard and the overpass, drifting with the yard
5. Test; check both states in the browser across the whole pan

## Implementation Notes

The overpass now pans in three layers: the deck at full speed, the yard at 85% and the skyline at 70%.

- **Art** (tools/scrapyard/dither_generated.py): cuts each half of the painting into overpass, yard and skyline. What the overpass hid comes from the other half where it shows it, otherwise from matching patches of the yard and sky close by. The lamp's beam moves with the lamp. Behind the crane's tower nothing is patched, because the slower layers never pan that far; a faster speed would need it.
- **Stages** (stages/stageBackground.ts): a stage can list `backdrops` with speeds, and `backgroundWhen` swaps all its pictures on a flag. That replaces the overlay that used to cover the siege painting, which couldn't work once the pictures had see-through parts.
- **Movement:** the camera's scroll goes to StageManager.setScroll, which shifts each backdrop. Everything lines up at the stage's left end.
- **Battle:** the yard's targets and defenders drift with the yard. Anything above the parapet's edge is drawn behind the overpass, so the mast and tent hide it.
- Both halves share a palette for the backdrops, so the Haven's towers keep their colour after the siege.
- A test pans across the whole stage in both states and fails if any gap shows.
- Stages without backdrops are drawn as before.
