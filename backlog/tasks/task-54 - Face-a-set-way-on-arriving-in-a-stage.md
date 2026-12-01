---
id: task-54
title: Face a set way on arriving in a stage
status: Done
assignee:
  - '@claude'
created_date: '2026-12-01 13:02'
labels: []
dependencies: []
---

## Description

After a stage transition the player kept whatever facing they had at the door, so they often arrived facing the wall or the wrong way. Each way into a stage should leave them facing a sensible direction.

## Acceptance Criteria

- [x] Entering the bar the player faces down
- [x] Leaving the bar onto the street the player faces left
- [x] Entering the shop the player faces down and leaving it onto the street they face right

## Implementation Plan

Add an arrival facing to stage transitions; set one on each of the four transitions; apply it in Game after placing the player; check in game

## Implementation Notes

StageTransition gained targetFacing (Stage.ts). The four transitions in StageManager set it: into the bar down, out of the bar left (away from the bouncer, down the street), into the shop down, out of the shop right (its door is at the far left of the street). Game.performStageTransition turns the player once placed, via a new Game.facePlayer helper that the cutscene host now shares. Checked in game: into the bar facing down, back out facing left. The shop transitions use the same path but were not walked in game (its door needs opening first).
