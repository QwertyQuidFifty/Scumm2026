---
id: task-100
title: Scrolling ticker on the LooV banner
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08 14:00'
updated_date: '2026-12-08 03:23'
labels:
  - courier
dependencies: []
---

## Description

The LooV's WELCOME banner is static. It should feel like a cheap, abandoned corporate product: a scrolling ticker that welcomes you and then admits the software is unlicensed and no longer supported or updated.

## Acceptance Criteria

- [x] The LooV banner shows text scrolling right to left in the same blocky pixel style as the rest of the room, clipped to the banner
- [x] The ticker cycles through a welcome plus several messages about the product being unlicensed, out of support or no longer updatable, then loops
- [x] Looking at the banner reflects the ticker rather than a fixed welcome sign
- [x] The ticker only exists in the LooV and is removed when leaving it

## Implementation Plan

1. Move the 3x5 pixel font into a shared src module with a full A-Z, 0-9 and punctuation set; the room art uses it too
2. Pure module looVScreens.ts: ticker messages, scroll offset, mirror ad scheduler driven by a random function
3. Blank the banner text in the generated art
4. LooVScreensLayer drawing the ticker (and later the mirror), created by StageManager when a stage sets looVScreens
5. Update banner look line, tests, story doc

## Implementation Notes

Banner text is now a runtime ticker drawn by LooVScreensLayer (src/effects/LooVScreensLayer.ts) over the blank banner in the regenerated art. Messages and scroll maths live in the pure module src/effects/looVScreens.ts (TICKER_MESSAGES, tickerX). The 3x5 font moved to src/sprites/pixelFont.ts with a full A-Z/0-9/punctuation set, shared with tools/vrRestroom/vrArt.ts; N was redrawn so it no longer reads as M (also fixes the NUKE sign). Stage gets a looVScreens flag; StageManager creates/updates/destroys the layer like the map ambience. Banner look line updated; tests in tests/looVScreens.test.ts.
