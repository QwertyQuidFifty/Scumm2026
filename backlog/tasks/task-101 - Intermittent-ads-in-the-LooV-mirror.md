---
id: task-101
title: Intermittent ads in the LooV mirror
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

The LooV mirror is just a mirror. To sell the cheap metaverse joke, every so often it should be hijacked by an ad that flickers in over your reflection and then goes away.

## Acceptance Criteria

- [x] At random intervals the LooV mirror flickers into a short ad in the room's pixel style, holds it for a few seconds, then flickers back to a plain mirror
- [x] Ads are picked at random from a set of several jokes, never the same one twice in a row
- [x] Looking at the mirror mentions the ads
- [x] The ads only exist in the LooV and stop when leaving it

## Implementation Plan

1. Ad scheduler in looVScreens.ts: random gap, hold, flicker, no repeats
2. LooVScreensLayer draws the ad over the mirror with scanlines
3. Mirror look line, tests

## Implementation Notes

Mirror ads share LooVScreensLayer with the ticker. looVScreens.ts holds MIRROR_ADS and a small state machine (mirrorStart/mirrorStep/mirrorAdShowing): a plain mirror for 8-20 s at random, then a random ad (never the previous one) for 4.2 s, flickering for 450 ms at each end. The ad is drawn as pixel text on a dark screen with scanlines, centred in the mirror. Mirror look line mentions the ads. Tested in tests/looVScreens.test.ts with a fixed random function.
