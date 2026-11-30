---
id: task-21
title: Create bouncer NPC for cyberpunk stage
status: Done
assignee:
  - '@claude'
created_date: '2025-08-08 13:42'
labels:
  - npc
  - bouncer
  - cyberpunk
dependencies:
  - task-19
  - task-20
priority: low
---

## Description

Add a specific bouncer NPC positioned in front of the bar door in the cyberpunk stage as a concrete implementation and test of the NPC system features

## Acceptance Criteria

- [x] Bouncer NPC appears beside the bar door on the street, in Jake's old spot
- [x] Bouncer has his own look: huge build, shaved head, mirrored shades, earpiece, long coat
- [x] Bouncer has lines when talked to and mutters ambient lines on his own
- [x] Bouncer scales with the street's perspective like the other NPCs
- [x] Walking in and out of the bar door still works with him beside it

(Re-scoped when built: the bouncer doesn't gate the bar yet. Allowing or refusing entry would be its own task.)

## Implementation Plan

1. Bouncer character design (same grid sizes as Jake)
2. Replace Jake on the street with the bouncer
3. Update lines that assumed Jake was outside; point the Shift+B debug walk at the bouncer
4. Tests, check in game

## Implementation Notes

- src/sprites/designs.ts: BOUNCER_DESIGN (sprite type "bouncer"): shaved head with a scalp shine, wraparound mirrored shades (blinkSwap glints the lenses), a green earpiece on his left, long dark coat with a high collar over a black shirt and gold badge, red band across the back. Coat lifted a shade after review so he doesn't vanish on the dark street.
- StageManager: the street's Jake entry is now the bouncer at (756, 659), facing left, with Talk lines (one asks after "a skinny guy with a cable habit") and ambient lines.
- The restroom voice's "Jake's outside" branch now asks about the new bouncer: "Big guy? Long coat? Mirrored shades?" (the bouncer matches).
- Shift+B walks the bouncer (keymap, Game, keyboard-shortcuts.md).
- Checked in game: the bouncer stands by the bar door and muttered an ambient line; entering the bar works.
