---
id: task-110
title: Foreground along the bottom of the Haven gate
status: Done
assignee:
  - '@claude'
created_date: '2026-12-10'
updated_date: '2026-12-09 23:58'
labels:
  - location
  - art
dependencies:
  - task-109
---

## Description

Only the bottom corners of the Haven gate have foreground, and the way back to the map is an easily missed strip at the left edge. Dark scenery along most of the bottom of the screen should show plainly where you come in and leave (a gap in it), and should partly hide the walk along the wall towards POST 7, the real entrance on the right, so that end feels tucked away.

## Acceptance Criteria

- [x] Dark foreground scenery (fencing, barriers, rubble) runs most of the way across the bottom of the gate, in the style of the painted corners, and is drawn in front of the characters
- [x] A clear gap in the foreground, facing the official gate, is the way in and out: arriving from the map puts the brush in the gap, and walking into it goes back to the map
- [x] The foreground is tallest towards POST 7, partly hiding people walking that way, while POST 7, its guard hut and the fire drum stay in view
- [x] The crowd and the intake guard aren't hidden by the foreground
- [x] The gap stands out: the floor runs clear through it (no painted rubble) and tall fencing frames it on both sides
- [x] A foreground object taller than the screen stands at the right edge of the first screen, hiding that the scene goes on to the right

## Implementation Plan

1. Generate the foreground as a transparent pixel-art layer (tools/havenGate/foreground.py)
2. Show it as a foreground overlay on the gate
3. Make the gap the road out; arrive there from the map
4. Tests: gap clear, coverage, tall near POST 7, crowd uncovered
5. Check in game

## Implementation Notes

Added dark foreground scenery along most of the bottom of the Haven gate, drawn in front of everyone, with a gap that is now the way in and out.

- tools/havenGate/foreground.py (npm run haven-gate:foreground) draws it in code at art resolution, in the style of the painted corners: near-black silhouettes with a thin rim of light, cold blue warming to orange near the fire drum.
  - Left to right: a torn fence post and THE GAP (art columns 80-124), facing the intake booth.
  - Jersey barriers with faded hazard stripes, low enough to leave the crowd in view.
  - Rubble and a stack of tyres.
  - A tall chain-link fence with barbed wire that rises towards POST 7, its top kept below the fire drum, the boom and the hut.
  - Low rubble up to the painted corner fence.
- It writes public/assets/haven-gate-foreground.png (RGBA, 2252x768) and an export preview.
- The foreground is shown as an always-visible foreground overlay (StageOverlayAssets), above the characters.
- The road out is now the gap ('gap in the fence', walk). Its spot is at the bottom of the floor in the gap. Arriving from the map puts the brush in the gap facing up, towards the gate. The old left-edge exit is gone.
- The new layout constants HAVEN_FOREGROUND_GAP and HAVEN_FOREGROUND_TALL are kept in step with the script.
- Tests:
  - A shared PNG reader, tests/pngPixels.ts, which neonSigns.test now uses too.
  - The foreground's size and overlay settings.
  - Over 75% of the columns are covered, and the gap is fully open and faces the newbie.
  - It is tallest at the fence, hides the feet of anyone walking along the wall there, and leaves POST 7, the hut, the drum and the boom uncovered.
  - No gate NPC's feet are covered.
  - The exit and the arrival are both in the gap.
- Checked in game: the foreground is drawn over the brush, the mesh hides him behind the tall fence, the crowd stays clear, and walking into the gap goes to the map. I didn't re-enter from the map in the browser; the tests cover the arrival spot.
- Files: tools/havenGate/foreground.py, public/assets/haven-gate-foreground.png, src/StageOverlayAssets.ts, src/stages/havenGateLayout.ts, src/stages/havenGateStage.ts, tests/havenGate.test.ts, tests/neonSigns.test.ts, tests/pngPixels.ts, package.json.

Follow-up after feedback (the exit didn't stand out; hide the way on to the right):

- tools/havenGate/dither_generated.py: a new clear_gap step paints the wet floor down through the gap over the painting's rubble mound. Each row copies the ground 18 rows up, so the lamp streaks run on down, dimmed slightly and faded in at the edges. Only the gap region of haven-gate.png changed.
- The gap is now cut through a tall fence: high mesh panels and posts on both sides (top row 114), with the right panel stepping down to the barriers so the lifer stays in view.
- A concrete overpass pillar, taller than the screen, at art columns 236-263 (HAVEN_FOREGROUND_PILLAR), straddles the first screen's right edge. It has flyposters, shuttering joints and rubble at its foot, and no clickable thing is behind it.
- Tests: the gap's sides are much taller than the barriers, the gap floor isn't dark, the pillar is full height and straddles x 1024, and the POST 7 test now ignores the frame and the pillar.
- Checked in game from a slot-3 test save: the brush arrives in the gap facing the gate, the floor runs clear through it, and the pillar fills the right edge of the first screen.

