---
id: task-61
title: The bouncer only lets chipped people into the bar
status: Done
assignee: []
created_date: '2026-12-02 23:59'
updated_date: '2026-12-03 00:05'
labels: []
dependencies: []
---

## Description

The chip is what lets the player into the bar: without one, the bouncer turns him away; with one, he is scanned and let in.

## Acceptance Criteria

- [x] Walking into the bar without the chip: the bouncer stops the player, who stays on the street
- [x] The first time the chipped player walks in, the bouncer scans him and lets him through
- [x] After that, the chipped player walks straight in
- [x] The bouncer's chat lines no longer say the bar is open to all

## Implementation Plan

1. Add bouncer scenes (turned away, scanned in) as a pure module
2. Gate the street-to-bar transition on the chip flag in Game
3. Update the bouncer's lines
4. Tests for the scenes and the gate decision

## Implementation Notes

New src/scenes/bouncerDoor.ts: `barDoorOutcome(chipped, letIn)` (refuse / scan / enter), a refusal scene and a scan-in scene that sets `bouncer_let_in`. Game checks it when a walk reaches the bar door: refuse plays the scene and leaves the player outside; scan plays the scene, then changes stage; enter goes straight in. The bouncer's "Bar's open" line became "No chip, no entry. House rules." Tests: tests/bouncerDoor.test.ts. Checked in game: walking into the bar unchipped plays the refusal and keeps the player on the street.

Also played in game: scanned in once when chipped, then straight in on the second visit.
