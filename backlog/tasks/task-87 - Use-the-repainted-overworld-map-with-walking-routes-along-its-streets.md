---
id: task-87
title: 'Use the repainted overworld map, with walking routes along its streets'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07 13:17'
labels: []
dependencies: []
---

## Description

The overworld map has been repainted by an image generator. Bring it into the game on the same pixel grid as the other scenes, fit the map room to the new picture, and keep the tiny player on the streets and paths instead of walking over buildings, the way Monkey Island's map works.

## Acceptance Criteria

- [x] The game shows the repainted map
- [x] reduced to the game's 4-unit pixel grid with dithering like the bar
- [x] The whole picture is kept: the map scrolls sideways as the player walks
- [x] The Haven wall and Spawn Point on the map match where they are in the new picture
- [x] The player only walks along the streets and Noob paths; clicking anywhere walks to the nearest point on them
- [x] Walking between Spawn Point and the street still works in both directions
- [x] The code-drawn map generator stays available as a fallback

## Implementation Plan

1. Shrink and dither the painting with the bar's process, keeping the whole 3:2 picture (a map a little wider than the screen, so it scrolls)
2. Trace the Haven wall, gate, Spawn Point and the streets and paths from the picture
3. Add walking along a network of routes, used by stages that have routes
4. Rebuild the map room on the new picture; keep the code-drawn map as a fallback
5. Tests, checks, and walk it in the game

## Implementation Notes

- **Picture:** `tools/overworld/dither_generated.py` (`npm run overworld:dither`) turns `tools/overworld/source/overworld-generated.webp` into `public/assets/overworld.png` at 288x192 art pixels (1152x768 in the game). The shrink-and-dither step is now `dither_to_grid()` in the bar's script, shared by both; the bar's picture comes out byte-for-byte the same. Nothing is cropped: the map is 3:2, so it scrolls sideways a little with the existing camera.
- **Layout:** `src/stages/overworldLayout.ts` now holds positions traced from the painting, in world units: the Haven wall's outer foot, the gate, Spawn Point's area and spot, the scrapyard lot, and the routes. These started as 27 (every main road and side street); after playing it they were cut to five, like the paths on an adventure game map: the gate road through Spawn Point and west over the river, the road down from the north, the road south-east past the scrapyard, and the path into the Noob woods with the footbridge. The tables are in picture units and moved down by `MAP_OFFSET_Y` (40) on export, because the picture is drawn under the action bar; without it every route sat 40 units north of its street. Clicks on the verb and inventory panel are no longer read as clicks on the stage (`Game.isOnPanel`): the map is wider than the screen, so the panel's x was still on its floor and clicking an item walked him east.
- **Routes:** `src/navigation/routes.ts` (`RouteNetwork`) joins routes where a point of one lies on another, snaps a click to the nearest route point and finds the shortest way with Dijkstra. Unconnected routes return no path. `Stage.routes` turns it on; `CharacterController.moveTo` uses it instead of the nav mesh when set (the walkable area, everything but the Haven, still decides which clicks are walks). Shift+W also draws the routes.
- **Map room:** `overworldStage.ts` uses the new size, the traced Haven polygon and Spawn Point area. Locking, the travel flag and the transitions are unchanged.
- **Fallback:** the code-drawn generator stays (`npm run overworld`), now writing to `exports/overworld/` only, with its layout moved to `tools/overworld/placeholderLayout.ts`.
- **Tests:** `tests/routes.test.ts` (snapping, straight walks, corners through junctions, stepping onto the network, loops, unconnected streets) and `tests/overworld.test.ts` (picture size, Spawn Point on a street by the gate, every route point reachable and outside the Haven, a cross-city walk turning corners, plus the placeholder picture).
- **Checked in the game:** loaded on the map, walked from Spawn Point to the Noob woods and on to the south-east (the debug route follows the streets), walked to Spawn Point back to the street, and from the street's far end back onto the map.
