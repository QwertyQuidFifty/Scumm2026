---
id: task-74
title: Move the crate up the street and remove the floor key
status: Done
assignee: []
created_date: '2026-12-05'
updated_date: '2026-12-05'
labels: []
dependencies: [task-73]
---

## Description

The courier's crate stood too close to the bar entrance, crowding the door and the bouncer. The old golden key lying on the street is a leftover that no puzzle uses.

## Acceptance Criteria

- [x] The crate on its dolly stands further up the street on the bar's side (off the floor), clear of the bar door, still in view of the bouncer
- [x] It is drawn smaller and darker there, to match how far away it stands, away from the bar sign's light
- [x] The courier's lines no longer say the crate is right next to the bouncer
- [x] There is no key on the street floor

## Implementation Plan

1. Move the crate up the bar's side of the street, and draw it with smaller pixels there
2. Remove the key object and sprite from the street
3. Reword the "right next to HIM" lines and the story doc
4. Tests, lint; check in the game

## Implementation Notes

- `scenes/courier.ts`: `CRATE` moved from (646, 640) to (604, 612), further back along the bar's side, just off the walkable floor. Overlays don't follow the street's perspective, so the same art is drawn with 2.5-unit pixels (`CRATE_PIXEL`) instead of 4, about how much a person shrinks between the two spots. `CRATE_SIZE` drives the clickable area and the lock's voice; the stand spot is on the floor in front of it. `buildCrateArt` takes an optional pixel size. Its street light in `courierArt.ts` is dimmer (dark violet, faint pink), since it's further from the bar sign.
- Removed the golden key object from the street (`StageManager`, and the default in `ObjectManager`) and its `keyPosition`, so its sprite is no longer drawn. The item and K-7's topic about it stay, so old saves holding the key still work.
- The courier now says the crate is "up the street from the bar. Where HE can see it." `story.md` is updated to match.
- Checked in the game: no key; the crate stands up the street by the buildings, about to scale with the player beside it; Look walks to it and describes it.
