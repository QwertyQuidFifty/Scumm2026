---
id: task-121
title: The siege seen from the map
status: Done
assignee:
  - '@claude'
created_date: '2026-12-14'
labels:
  - overworld
  - scrapyard
  - effects
dependencies:
  - task-119
---

## Description

A corporation is besieging the scrapyard, but from the overworld map the place looks as quiet as everywhere else. The fighting should be visible from up there, so the player sees trouble before walking into it, and sees it stop once the battle is over.

## Acceptance Criteria

- [x] On the map, gunfire, explosions, fires and smoke show in and around the scrapyard while the siege is on
- [x] The effects are gone once the siege is over
- [x] They keep to the scrapyard and the streets beside it, apart from smoke drifting away
- [x] They don't get in the way of clicking the map, and the tiny figures stay visible over them
- [x] The rest of the map looks and behaves as before

## Implementation Plan

1. Put the besiegers, defenders, blast spots and fires on the map picture as points in the map's layout
2. Work out what's showing at any moment from the time alone, as a list of art pixels, so it can be tested
3. Draw it above the map's lights and haze, below the figures, until the siege-over flag is set

## Implementation Notes

The scrapyard is now visibly under siege from the map, until the siege-over flag is set.

- **What shows** (effects/mapBattle.ts): cyan bursts from troops on the streets around the lot, orange shots coming back, explosions of two sizes, and two fires whose smoke leans over the rooftops. It's worked out from the time alone as a list of art pixels, like the close-up battle.
- **Where** (SCRAPYARD_SIEGE in overworldLayout.ts): points on the map picture, so they're easy to move.
- **Drawing** (effects/MapBattleLayer.ts): above the lights and haze, below the figures, and it ignores clicks. A stage switches it on with `mapBattle`.
- It shows before the delivery job too, when the scrapyard isn't yet a place he can go.
- Tests cover who stands where, that everything but smoke stays near the lot, and that it ends on the same flag as the overpass.
