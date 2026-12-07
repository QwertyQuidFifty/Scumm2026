---
id: task-81
title: Overworld map for travelling beyond Spawn Point
status: Done
assignee: []
created_date: '2026-12-06'
updated_date: '2026-12-06'
labels: [overworld]
dependencies: [task-78]
---

## Description

The game so far never leaves Spawn Point. The next chapter sends the player to other parts of the Wilds, so he needs a way to leave and come back: an overworld map, Monkey Island style, where he picks a destination. Which places are on it depends on story progress.

## Acceptance Criteria

- [x] Once travel is unlocked (a story flag), walking off the far, shadowed end of the street opens the overworld map
- [x] Before travel is unlocked, walking there gets a line from the player instead (he's not leaving without a reason)
- [x] On the map a tiny version of him walks between places, Monkey Island style; Spawn Point brings him back to the far end of the street
- [x] Places on the map can be locked behind story flags: a locked place can't be hovered or clicked. (Spawn Point is the only place for now; the others arrive with their own rooms.)
- [x] The map's picture shows a section of the city: the Haven behind a big wall in one corner, Spawn Point near that wall, the sprawl of the Wilds, a scrapyard, and a darker Noobish corner with real nature
- [x] The picture is code-drawn pixel art, used in the game as a placeholder, and also exported for repainting (like the bar)
- [x] Saving on the map and loading it back works like any other room

## Implementation Plan

1. Code-drawn map picture (`tools/overworld/mapArt.ts`): 256x192 art pixels, drawn 4x; write the game asset and an export copy
2. A map room: tiny player, walkable land up to the Haven wall, Spawn Point as a place that walks back to the street
3. Objects can require a flag to appear (used by map places)
4. A "road out" at the street's far end: blocked with a line until travel is unlocked, otherwise to the map
5. Tests (locking, the gate, the map's layout), lint, build; try it in the game

## Implementation Notes

- **The picture:** `tools/overworld/mapArt.ts` is code-drawn pixel art, 256x192, drawn 4x, using material ramps with ordered dithering like the bar. It shows:
  - the Haven in the north-east corner, a bright grid with parks behind a curved wall with one lit gate;
  - Spawn Point just west of the gate, a knot of neon;
  - the sprawl of the Wilds, dark blocks with roads and street lights;
  - a small, dim scrapyard in the south-east of the city;
  - the darker Noob lands in the south-west corner, with woods, hills, the river and huts with warm lamps.
- **Regenerating:** `npm run overworld` wrote `public/assets/overworld.png`, the in-game placeholder, and `exports/overworld/overworld-code-drawn-1024x768.png`, the copy to repaint. (Since task-87 the game uses the repainted map, and this writes to `exports/` only.)
- **Positions:** shared in `stages/overworldLayout.ts`.
- **The map room:** `stages/overworldStage.ts`.
  - The player is drawn at a fixed scale of about 24 units (6 art pixels) tall, and can walk everywhere outside the Haven wall.
  - Spawn Point is a place: walking to it goes back to the far end of the street.
  - The Haven can be looked at but isn't a destination yet.
- **The road out:** the street's existing "city in distance" spot triggers a transition to the map. `Game` holds it back with "I'm not wandering off into the Wilds without a reason. Or a map." until `travel_unlocked` is set.
- **Locked places:** objects can carry `requiresFlag`. `stages/lockedObjects.ts` filters them when a room loads, and `StageManager.setFlagCheck` asks the dialogue flags. No place uses it yet.
- **Changed criteria:** at the start of the task, the map became a room with a tiny walking player, Monkey Island style, instead of a pop-up with a cancel button. Saving on it works like any other room.
- **Tests:** `tests/overworld.test.ts` covers locking, arrival on walkable land, the wall blocking walking, and the picture being deterministic, the Haven and Noob lands staying corners, a darker Noob corner, a bright Haven and a scrapyard that doesn't stand out.
- **Checked in the game:**
  - Blocked without the flag.
  - With the flag: to the map, walked about, hover shows "Walk to Spawn Point", and back to the street's far end.
  - Loaded a save made on the map.
- **Second version:** the first map had the Haven and the Noob lands along whole edges. They are now quarter-ellipse corners (`HAVEN`, `NOOB_LANDS` and `depthInside()` in `overworldLayout.ts`), and the scrapyard is smaller and dimmer. The first version's images are kept in `exports/overworld/v1-edges/` (only the images: the code was redrawn in place before it was committed).
- **Side streets:** narrow lanes branch off the main roads, square to the city grid and sometimes turning a corner, so the city reads as streets rather than a grid of blocks. The repaint brief is in `exports/overworld/PROMPT.md`.
