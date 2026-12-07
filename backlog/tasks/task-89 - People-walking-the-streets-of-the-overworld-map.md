---
id: task-89
title: People walking the streets of the overworld map
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07 18:00'
updated_date: '2026-12-07 15:12'
labels: []
dependencies: []
---

## Description

On the map the player is the only thing moving, which makes the city feel empty. A few other tiny figures going about their business along the streets would make it feel inhabited. For now they are just background life: they can't be talked to or used.

## Implementation Plan

1. Pure model (navigation/mapWalkers.ts): people on the route network who walk to random spots, pause, head into places and fade out; new people fade in at the places
2. MapWalkersLayer: draw them with the street passers-by's looks at the map scale, depth-sorted, never interactive
3. Stage setting with the places people come and go, created on entering the map and removed on leaving
4. Tests, check in game, notes

## Acceptance Criteria

- [x] A handful of tiny figures, the player's size on the map, walk along the map's streets and paths
- [x] They keep to the walking routes, never crossing buildings or entering the Haven
- [x] They walk slower than the player and pause now and then before setting off somewhere else
- [x] They look different from the player so he is easy to pick out
- [x] They come out of the places on the map (Spawn Point, the Haven gate, Noob town, the scrapyard, the roads off the edges) and disappear into them, with new people appearing to take their place
- [x] Clicking or hovering on one does nothing: clicks go through to the map as before

## Implementation Notes

People now come and go on the map: about six walk the routes, come out of the places and go into them.

- **`src/navigation/mapWalkers.ts`** (pure): walkers on the `RouteNetwork` at 20–32 units a second (the player does 180). After each walk they either stop at a random spot along the routes for 1.5–6 s, or (45% of the time) head for a "door" and fade out there. Whenever there's room, a new person fades in at a random door after 2–7 s. On entering the map, six are already scattered over the routes.
- **Doors** (`MAP_DOORS` in `overworldLayout.ts`): Spawn Point, the Haven gate, Noob town, the scrapyard, and the three roads off the map's edges.
- **`src/MapWalkersLayer.ts`:** draws them with the street passers-by's generated looks, at the map's scale (the player's size), with walk frames paced to their speed. Their sprites have `eventMode: "none"` and aren't known to the click or hover code, so they can't be clicked or hovered.
- **Wiring:** `Stage.mapWalkers: { doors }` is set on the overworld. `Game.syncMapWalkers` creates the layer on entering such a stage and removes it on leaving. The looks are generated once and shared.
- **Changes after first look:** they were too quick (50–80 units a second), so I slowed them down. They now come out of and go into the places, which added a criterion.
- **Tests:** `tests/mapWalkers.test.ts`.

## Manual test

1. Open the map. A handful of tiny people should be on the streets, slower than the player.
2. Watch a while. They stop and set off again, and every now and then one walks into a place (Spawn Point, the Haven gate, the scrapyard, Noob town or a road off the edge) and fades out. New people fade in at those places.
3. Click on or near one: the player just walks there, and nothing else happens.
4. Go to the street: nobody from the map should be there.

