---
id: task-106
title: The player wears a free default skin in the LooV
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 19:00'
updated_date: '2026-12-08 12:33'
labels:
  - courier
dependencies: []
---

## Description

In the LooV the player's avatar looks exactly like him. A cheap corporate metaverse would hand everyone a free default skin, so his avatar should wear one: same build and hair, but a pastel tracksuit in the LooV's colours, which also pairs with the courier's avatar being a reskin.

## Acceptance Criteria

- [x] In the LooV the player wears a pastel default skin (lilac jacket, mint shirt, pale blue trousers, white trainers, the LooV's lilac outline), from every side and in every pose
- [x] The skin doesn't show his real-world gear (respirator, drone)
- [x] Back in the real world he looks as before, with his gear if it's been fitted
- [x] The switch happens during the jack-in/out transition, and loading a save in the LooV shows the skin
- [x] Looking in the LooV mirror mentions the free skin
- [x] Walking onto one of the smiley shapes on the LooV floor makes him react ("Gross. I mean, I know it's virtual, but..."), once per step onto it, not while standing on it

## Implementation Plan

1. Stage flag avatarSkin, set on the LooV
2. playerGear.ts: an avatar option giving the pastel skin palette (and no gear); included in the sprite cache key
3. Game.updatePlayerGear picks the look from the current stage plus the fitted flag
4. Mirror look line; tests; play-test

## Implementation Notes

Stage gains avatarSkin, set on the LooV. playerGear.ts adds AVATAR_SKIN_PALETTE (lilac jacket, mint shirt, pale blue trousers, white trainers, brighter hair, airbrushed skin, the LooV's lilac outline) and an avatar option on PlayerGear: playerDesignWith returns PLAYER_DESIGN recoloured, ignoring the gear, and gearKey gives it its own cache key. Game.updatePlayerGear adds the current stage's avatarSkin to the look, so the swap happens as the stage changes under the jack-in dark, and on loading a save there. The LooV mirror line now mentions the free default skin. Tests added to tests/playerGear.test.ts; story.md updated. Added on request before committing: src/scenes/looVFilth.ts (filthUnderfoot from the shapes' art rects plus a small foot margin; FilthSteps says the next of three lines each time his feet move onto a shape), run each frame in the LooV by Game.updateFilthSteps and shown as player speech unless a cutscene is playing. Tests in tests/looVFilth.test.ts.
