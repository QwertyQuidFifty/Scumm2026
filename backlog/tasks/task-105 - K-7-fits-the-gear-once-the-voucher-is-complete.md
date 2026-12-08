---
id: task-105
title: K-7 fits the gear once the voucher is complete
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 18:00'
updated_date: '2026-12-08 11:48'
labels:
  - courier
dependencies: []
---

## Description

The player's look currently changes the moment he picks up the respirator or the drone. It should instead be a moment: once all three spots on the voucher are punched, K-7 fits both items on him, and only then does he show them.

## Acceptance Criteria

- [x] Carrying the respirator or drone doesn't change his look by itself
- [x] When the voucher's third spot is punched (by handing an item over or on walking into the shop), K-7 fits the respirator round his neck and the drone in his pocket, in a short scene
- [x] His look changes during that scene and stays changed, including after loading a save
- [x] If the voucher is already complete but the gear hasn't been fitted, K-7 fits it the next time he walks into the shop or hands K-7 something
- [x] The fitting happens only once

## Implementation Plan

1. Pure k7FitScene(redeemed, fitted) in scenes/k7Greeting.ts: undefined unless all three perks are punched and not yet fitted; sets a gear_fitted flag
2. Game: after K-7's give scenes and the shop greeting, play the fitting if it's due
3. updatePlayerGear shows the gear from the fitted flag instead of the inventory
4. Tests, play-test

## Implementation Notes

k7FitScene(redeemed, fitted) in src/scenes/k7Greeting.ts plays only once all three voucher perks are punched and the new gear_fitted flag isn't set: K-7 fits both items ('the mouthpiece is sold separately', which explains why it's only a collar), setting the flag partway so his look changes during the scene, and in end() so a skip still fits them. Game.playThenFit plays it after K-7's give scenes (and any other give scene, harmlessly) and after the shop greeting, so a voucher completed before this change gets fitted on the next visit. updatePlayerGear now dresses him from the flag rather than the inventory; the flag is a dialogue flag, so saves keep it. Tests in tests/k7Fit.test.ts; story.md updated.
