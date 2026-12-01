---
id: task-51
title: 'Opening sequence: out of the cryptic door'
status: Done
assignee:
  - '@claude'
created_date: '2026-11-30 23:42'
labels: []
dependencies: []
---

## Description

The game needs an opening. The player starts by stumbling out of the cryptic door on the right of the street, and a voice inside sends them off with an errand before the door shuts on them.

## Acceptance Criteria

- [x] At the start the cryptic door is drawn open and the player appears in the doorway
- [x] The player says "*cough cough* Where..?"
- [x] A voice from inside the door answers, captioned over the doorway in its own colour, and the player receives a sealed package (shown in the inventory with its own icon)
- [x] The player walks out to the left, turns back to the door and says "But...", then the door shuts and they turn to face the street
- [x] Input is ignored and the verbs and inventory are disabled while it plays
- [x] Esc skips to the end of the sequence, package included
- [x] Afterwards the cryptic door can't be opened by the player and its lines fit having come out of it

## Implementation Plan

1. Open-door art for the cryptic door (overlay, no trigger action)
2. Opening script data (positions, timings) and tests
3. Scripted walk and stop on the character controller
4. Game plays it at start, locks input, Esc skips
5. Update the door's lines; check in game

## Implementation Notes

- src/overlays/crypticDoorway.ts: the cryptic door drawn open, filling its outline (now shared with the click area): dark interior dithered lighter towards a dusty floor, a faint green glow far inside, the ornate leaf swung back with a brass fitting, and see-through dust drifting out over the step. Registered as overlay cryptic-door-open: hidden by default, no trigger action, so it isn't treated as an openable door.
- Pixel resolution: the door art uses the street background's own block size (about 4.15 x 4.74 game units: 6.22 x 6.32 source pixels squeezed from 1536 x 1024 to 1024 x 768) and starts on its grid near the door. PixelArtImage gained an optional pixelHeight; pixel-art overlays are now drawn one texel per art pixel and stretched to size with nearest sampling (fitToSize), so non-square blocks stay crisp.
- src/OpeningSequence.ts: positions and timings (the player is visible in the open doorway from the start for 1.2s, feet in front of the doorway at (908, 700), lowered so the player is a bit bigger, step straight out left to (846, 700), only sideways so the perspective scaling does not change, facing left in the doorway). The script: "*cough cough* Where..?"; the voice's line (green 0x8ae0a8, captioned over the doorway); walk out; turn back; "But..."; the door shuts; face the street. Lines stay up for the usual dialogue display time.
- CharacterController.walkPath() (ignores the walkable floor, for scripted moves; the doorway is a step above the street) and stop().
- StageManager: the street floor gains the cryptic door's step (a strip at the threshold's height in front of the door), so the player ends the sideways exit somewhere they can walk from.
- Game.playOpeningSequence() runs after the game loop starts: disables verbs/inventory/action bar, ignores clicks, hover and keys, no ambient lines; Esc (new system shortcut in keymap.ts and keyboard-shortcuts.md) jumps to the end state.
- src/items/package.ts + src/sprites/packageArt.ts: the Sealed Package item (handed over as the voice speaks, or on skip) with a dithered taped-box icon. There is no Give verb yet, so giving it to K-7 is for later.
- The cryptic door's Look/Use/Open lines now fit having come out of it.
- Plays on every page load (there is no saved game yet).
- Tests: tests/opening.test.ts (start just below the threshold, steps straight out to the left, ends walkable on the street clear of the door, the lines and the voice's caption, short pauses; tests/packageArt.test.ts; door art fills its outline opaquely, dust see-through). Checked in game: full sequence, and Esc skipping it.
