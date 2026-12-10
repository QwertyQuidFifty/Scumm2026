---
id: task-109
title: Lighting and animated lights at the Haven gate
status: Done
assignee:
  - '@claude'
created_date: '2026-12-10'
updated_date: '2026-12-09 23:37'
labels:
  - location
  - effects
dependencies:
  - task-107
---

## Description

The repainted Haven gate is a still picture: its lamps, signs, fire and beacons don't move, and the brush and the crowd are drawn at full brightness wherever they stand. The street, shop and bar all have living light and characters tinted by it; the gate should match.

## Acceptance Criteria

- [x] Characters at the gate take on the light where they stand: a cold night ambient, warm pools under the wall lamps, cold white under the gate floodlights, orange firelight by the fire drum, and darker towards the front
- [x] The gate's painted lights animate: the wall lamps glow, one lamp buzzes, the streetlight by the graffiti is failing, the fire drum flickers like a flame, the intake booth's screen and signs flicker now and then
- [x] The red beacons on the watchtowers blink, out of step with each other
- [x] Wet-floor reflections flicker in step with the light they reflect
- [x] Every gate light rectangle sits inside the gate's background and contains lit pixels

## Implementation Plan

1. Map the lit pixels in haven-gate.png
2. Add the gate's light zones to lighting.ts
3. Add the gate's signs and reflections to neonSigns.ts, with a blinking beacon behaviour
4. Tests: zones, beacon timing, bounds; check every rect has lit pixels
5. Check in game

## Implementation Notes

Gave the repainted Haven gate the same living light as the street, shop and bar.

- lighting.ts: HAVEN_LIGHTING (2252 wide). It has a cold blue ambient, white under the gate floodlights, a warm pool under each of the six lamps along the wall plus the streetlight, orange by the fire drum, yellow by the POST 7 hut, and a wide shadow along the front.
- neonSigns.ts: 18 gate lights, with rects given in art pixels through an art() helper.
  - The gate's OPT IN subtitle and its streak on the ground, and the two floodlights.
  - The INTAKE sign, which buzzes, and the booth screen, which flickers like a fluorescent tube.
  - Seven wall lamps with their wet-floor reflections in step. Lamp 5 buzzes; the first lamp has no reflection.
  - The streetlight by the graffiti, which is broken, and the fire drum and its reflection, which use the candle flicker.
  - POST 7, which buzzes, the hut window, and the far floodlight.
- A new 'beacon' behaviour: on for 350ms every 2s, with the phase set by the seed. It's used for the two watchtower beacons, which are half a second apart.
- Tests:
  - A small PNG decoder checks that every gate rect holds lit pixels in haven-gate.png.
  - The beacons blink and are never lit at the same moment; the streetlight is broken, the fire flickers and exactly one lamp buzzes.
  - The gate's lighting is white at the gate, orange by the fire, brighter under a lamp and darker at the front.
- Checked in game: the glows, the failing streetlight, the beacon blink, and the brush dimming between lamps.
- Files: src/effects/lighting.ts, src/effects/neonSigns.ts, tests/lighting.test.ts, tests/neonSigns.test.ts.
