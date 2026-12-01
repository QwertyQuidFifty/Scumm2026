---
id: task-52
title: Move Jake out of shot at the bar's right end
status: Done
assignee:
  - '@claude'
created_date: '2026-12-01 12:25'
labels: []
dependencies: []
---

## Description

At the right end of the bar the camera showed Jake cut in half by the screen edge. Moving him a little left keeps him behind the counter under his sign, fully out of shot from the right end.

## Acceptance Criteria

- [x] Jake stands behind the counter under the JAKE'S sign
- [x] Jake is fully out of shot when the camera is at the right end of the bar
- [x] Talking to Jake still works from the floor in front of the counter

## Implementation Plan

Move JAKE_BEHIND_BAR from x 700 to 620; add a test that he is out of shot at the right end; check in game

## Implementation Notes

JAKE_BEHIND_BAR (src/stages/barStage.ts) moved from x 700 to 620. The view is 1024 wide, so at the right end of the 1708-wide bar it starts at x 684; Jake (about 80 wide) now ends well before that. Rejected adding black space either side of the background: rooms in this style stop panning at the art's edge. tests/bar.test.ts checks he is out of shot and still behind the counter. Checked in game: under the sign from the left, gone at the right end.
