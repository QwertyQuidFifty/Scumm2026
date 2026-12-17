---
id: task-123
title: Parallax for the Haven gate
status: Done
assignee:
  - '@claude'
created_date: '2026-12-15'
labels:
  - stage
  - haven
  - art
dependencies:
  - task-120
---

## Description

The Haven's city rises far behind its wall, but the painting pans as one flat picture, so the towers seem stuck to the top of the wall. The city should slide past more slowly than the wall, so it reads as being a long way off, as the scrapyard's distance now does.

## Acceptance Criteria

- [x] As the view pans, the city over the wall moves more slowly than the wall and everything in front of it
- [x] The official gate, its floodlights, the lamps on the wall and the buildings at the far right move with the wall, with no holes or ghost copies behind them
- [x] Over POST 7, where the wall is broken lower, the razor wire in the gap moves with the wall, and the city slides past behind its coils
- [x] The watchtowers' blinking beacons stay on the towers
- [x] The rest of the Haven gate looks and behaves as before

## Implementation Plan

1. Cut the painting at the wall's top edge: the city behind it goes in its own picture, with the gaps left by the gate and the far-right buildings filled from city elsewhere
2. Pan the city with the backdrops added for the scrapyard
3. Let signs painted on a backdrop be drawn on it and pan with it, for the beacons

## Implementation Notes

The Haven's city now pans at 80% of the wall's speed.

- **Art** (tools/havenGate/dither_generated.py): after dithering, the painting is cut at the wall's top edge. The gate's pillars, lintel, floodlights and cables, the lamps on the wall, and the buildings at the far right stay in front. Within the floodlights' cones only the bright pixels stay in front, so the city shows through where they're faint. haven-gate.png is now see-through above the wall. The new haven-gate-city.png has the gaps behind the gate filled from city further along. The watchtowers count as part of the city: they're behind the wall.
- **Far right:** the buildings by POST 7 are cut out along their stepped roofline. Along the top few rows only the dark roof stays in front, so the city's towers show above it.
- **Razor wire:** over POST 7 the wall is broken lower, with wire strung in the gap. Only the wire's dark coils and the post the wall broke off at stay in front. The city behind them is carried down from just above.
- **Game:** the stage lists the city as a backdrop, using the backdrop support added for the scrapyard.
- **Beacons:** signs can now be painted on a backdrop (`backdrop` on a sign). Those signs are drawn from the backdrop's picture and pan with it, so the beacons stay on their towers.
- **Previews:** tools/havenGate/foreground.py lays the city under its preview.
- Tests check the city is complete, the wall is solid, the sky over the wall is open, the gate stands in front, and the sign test reads each sign from its own picture.
