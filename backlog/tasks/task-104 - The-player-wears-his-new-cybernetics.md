---
id: task-104
title: The player wears his new cybernetics
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 17:00'
updated_date: '2026-12-08 11:01'
labels:
  - courier
dependencies: []
---

## Description

Once the player has the respirator and the mini drone, nothing about him changes on screen. His sprite should show them, so the upgrades feel real: the drone riding in his front pocket and the respirator worn round his neck rather than over his face.

## Acceptance Criteria

- [x] Carrying the mini drone, a small light shows at his front pocket (seen from the front and sides, not from behind)
- [x] Carrying the respirator, he wears it like the item minus its mouthpiece: a collar round his neck with a filter canister and glowing vent either side of the jaw, the mouth and nose left clear
- [x] The gear shows in every pose (walking, talking, blinking, reaching) and from every side it would be visible
- [x] His look updates as soon as he gets (or loses) an item, and is right after loading a save
- [x] Without either item he looks exactly as before

## Implementation Plan

1. playerGear.ts: playerDesignWith(gear) edits PLAYER_DESIGN's grids (collar on the visible neck row and jaw corners; pocket light on the shirt)
2. SpriteGenerator builds and caches sprites per gear set
3. CharacterController.setSprites swaps the set keeping the current frame
4. Game checks the gear each frame and swaps when it changes (covers pickups and loads)
5. Tests, play-test

## Implementation Notes

New pure module src/sprites/playerGear.ts: playerDesignWith(gear) returns PLAYER_DESIGN with its grids edited, so the gear follows every compositor frame. Respirator (redrawn after feedback that a plain collar was too subtle): like the item without its mouthpiece. The front and back head grids are padded two columns each side (they're centred, so the head doesn't move) to fit a dark filter canister with a cyan vent either side of the jaw, joined by a collar on the visible neck row; in profile the near canister sits below the ear and the collar juts under the chin. The chin's middle is untouched so the talking mouth still opens. A second round of feedback (too straight across) added a centre dip: the compositor gained an optional `neckwear` part, drawn after the torso without its own outline, so the collar can curve a pixel or two down over the coat's top edge front, back and side (src/sprites/compositor.ts). Drone: a green light with a dim glow at the shirt pocket (front) and chest (sides), not from behind. SpriteGenerator.generatePlayerSpritesWithRenderer builds and caches sprites per gear set; CharacterController.setSprites swaps sets keeping the current frame; Game.updatePlayerGear checks the inventory each frame and swaps when the set changes, so pickups and loads both update him. No gear gives exactly the old frames. Tests in tests/playerGear.test.ts.
