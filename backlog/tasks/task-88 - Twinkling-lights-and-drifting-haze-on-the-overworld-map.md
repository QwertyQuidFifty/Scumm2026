---
id: task-88
title: Twinkling lights and drifting haze on the overworld map
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07 18:00'
updated_date: '2026-12-07 15:08'
labels: []
dependencies: []
---

## Description

The overworld map is a still picture, so the city looks dead. A night city seen from above should glimmer: street lights and neon that twinkle, and smog drifting over the rooftops, so the map feels alive while he walks across it.

## Acceptance Criteria

- [x] Lights painted on the map (street lights and neon) twinkle, each in its own time rather than all together
- [x] The twinkling sits exactly on the painted lights and keeps to the map's chunky pixel look
- [x] Patches of haze drift slowly across the map, over the city and under the player
- [x] The haze is faint enough that streets, places and the player stay easy to see
- [x] The animation only runs on the map; other scenes are unchanged

## Implementation Plan

1. Pure module: find light blobs in the map picture, and a per-light twinkle curve (sparkles, a few broken lights)
2. Pure module: tileable dithered haze mask
3. MapAmbienceLayer: light overlays and two drifting haze layers, created by StageManager for the map only, drawn above the background and below characters
4. Tests, check in game, notes

## Implementation Notes

The map's painted lights twinkle and two layers of haze drift over it, in whole art pixels.

- **Lights** (`src/effects/mapLights.ts`, pure): bright, saturated art pixels (lamps, neon, the Haven's lit windows) are grouped into blobs, about 140 on the current picture. Each has a faint slow shimmer and now and then a sparkle with a one-pixel star; about 8% are broken and stutter out for a while. Timing comes from a hash of the light's seed, so lights never twinkle together and it's the same on every run.
- **Haze** (`src/effects/haze.ts`, pure): tileable value noise, dithered with a Bayer matrix into three thicknesses, so it wraps without a seam and keeps the pixel look.
- **`src/effects/MapAmbienceLayer.ts`:** finds the lights in the background texture itself, so the overlays sit exactly on the painted pixels. Draws additive pixel squares (dark ones for broken lights) and two haze tiling sprites that drift at different speeds and snap to the art-pixel grid.
- **Wiring:** a `mapAmbience` stage flag, set on the overworld. `StageManager` creates the layer for that stage only: lights above the background and haze above them, both below the characters. It updates with the other background effects and is removed on leaving.
- **Tests:** `tests/mapAmbience.test.ts`.

## Manual test

1. Open the map: from the street, or load a save on it.
2. Watch for a few seconds. Lamps and neon should glint at different moments, now and then with a small star, and the odd street light should flicker out.
3. Faint purple patches of haze should drift slowly east, under the player and over the streets, with the streets still readable.
4. Go back to the street or the bar: they should look as before.

