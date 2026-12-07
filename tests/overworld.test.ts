import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAP_SCALE,
  MAP_SPAWN_POINT_ID,
  MAP_SPAWN_SPOT,
  createOverworldStage,
  mapWalkableArea,
} from "../src/stages/overworldStage.ts";
import {
  HAVEN_GATE,
  HAVEN_WALL,
  MAP_H,
  MAP_OFFSET_Y,
  MAP_PIXEL,
  MAP_W,
  ROUTES,
  SPAWN_POINT_AREA,
} from "../src/stages/overworldLayout.ts";
import { unlockedObjects } from "../src/stages/lockedObjects.ts";
import { pointInPolygon } from "../src/navigation/pathfinding.ts";
import { RouteNetwork } from "../src/navigation/routes.ts";
import {
  HAVEN,
  MAP_H as ART_H,
  MAP_LAYOUT,
  MAP_W as ART_W,
  NOOB_LANDS,
  depthInside,
} from "../tools/overworld/placeholderLayout.ts";
import { renderMap } from "../tools/overworld/mapArt.ts";

test("locked objects only appear once their flag is set", () => {
  const place = (id: string, requiresFlag?: string) => ({
    id,
    name: id,
    position: { x: 0, y: 0 },
    width: 1,
    height: 1,
    description: id,
    defaultAction: "walk" as const,
    requiresFlag,
  });
  const objects = [place("home"), place("far", "map_far")];
  const ids = (flags: string[]) =>
    unlockedObjects(objects, (k) => flags.includes(k)).map((o) => o.id);
  assert.deepEqual(ids([]), ["home"]);
  assert.deepEqual(ids(["map_far"]), ["home", "far"]);
});

test("map: the repainted picture, a little wider than the screen", () => {
  const stage = createOverworldStage();
  assert.equal(stage.backgroundWidth, MAP_W);
  assert.equal(stage.backgroundHeight, 768);
  assert.ok(MAP_W > 1024, "scrolls sideways");
  assert.equal(MAP_W % MAP_PIXEL, 0);
  assert.equal(MAP_W / MAP_H, 1.5, "the painting's 3:2, uncropped");
});

test("map: he arrives at Spawn Point, on a street, tiny", () => {
  const stage = createOverworldStage();
  const net = new RouteNetwork(ROUTES);
  const onStreet = net.nearest(MAP_SPAWN_SPOT);
  assert.ok(
    Math.hypot(onStreet.x - MAP_SPAWN_SPOT.x, onStreet.y - MAP_SPAWN_SPOT.y) <
      2,
  );
  assert.ok(pointInPolygon(MAP_SPAWN_SPOT, stage.walkableArea));
  const spawn = stage.objects.find((o) => o.id === MAP_SPAWN_POINT_ID)!;
  const s = MAP_SPAWN_SPOT;
  assert.ok(s.x > spawn.position.x && s.x < spawn.position.x + spawn.width);
  assert.ok(s.y > spawn.position.y && s.y < spawn.position.y + spawn.height);
  assert.ok(MAP_SCALE * 144 <= 8 * MAP_PIXEL, "a few dots on the map");
});

test("map: Spawn Point is just outside the Haven gate", () => {
  const a = SPAWN_POINT_AREA;
  const near = Math.hypot(
    HAVEN_GATE.x - Math.min(Math.max(HAVEN_GATE.x, a.x0), a.x1),
    HAVEN_GATE.y - Math.min(Math.max(HAVEN_GATE.y, a.y0), a.y1),
  );
  assert.ok(near < 30);
});

test("map: every street joins up, and none goes into the Haven", () => {
  const net = new RouteNetwork(ROUTES);
  const area = mapWalkableArea();
  for (const route of ROUTES) {
    for (const p of route) {
      // On the map (edge points may sit on the border) and outside the wall.
      const q = {
        x: Math.min(Math.max(p.x, 1), MAP_W - 1),
        y: Math.min(Math.max(p.y, 1), MAP_H - 1),
      };
      assert.ok(pointInPolygon(q, area), `${p.x},${p.y} is in the Haven`);
      assert.ok(
        net.findPath(MAP_SPAWN_SPOT, p) !== null,
        `${p.x},${p.y} can't be reached from Spawn Point`,
      );
    }
  }
  const haven = { x: (HAVEN_WALL[0].x + MAP_W) / 2, y: MAP_OFFSET_Y + 20 };
  assert.ok(!pointInPolygon(haven, area));
});

test("map: walking across the city follows the streets", () => {
  const net = new RouteNetwork(ROUTES);
  // From Spawn Point to the Noob huts in the far south-west.
  const huts = ROUTES[3][ROUTES[3].length - 1];
  const path = net.findPath(MAP_SPAWN_SPOT, huts)!;
  assert.ok(path.length > 4, "turns several corners");
  const last = path[path.length - 1];
  assert.ok(Math.hypot(last.x - huts.x, last.y - huts.y) < 2);
});

test("map: places line up with the picture, drawn under the action bar", () => {
  const stage = createOverworldStage();
  const ys = [...ROUTES.flat(), ...HAVEN_WALL, ...stage.walkableArea!].map(
    (p) => p.y,
  );
  assert.equal(Math.min(...ys), MAP_OFFSET_Y, "top edge of the picture");
  assert.ok(Math.max(...ys) <= MAP_OFFSET_Y + MAP_H);
  // The north road comes in from the picture's top edge.
  assert.equal(ROUTES[1][0].y, MAP_OFFSET_Y);
});

test("placeholder picture: right size, same every time, dark Noob lands, bright Haven, quiet scrapyard", () => {
  const a = renderMap();
  assert.equal(a.length, ART_W * ART_H * 3);
  assert.deepEqual(renderMap(), a);
  const brightness = (x0: number, x1: number, y0: number, y1: number) => {
    let sum = 0;
    let n = 0;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const i = (y * ART_W + x) * 3;
        sum += a[i] + a[i + 1] + a[i + 2];
        n++;
      }
    }
    return sum / n;
  };
  const noobs = brightness(0, 30, 166, 192);
  const sprawl = brightness(60, 170, 20, 140);
  const haven = brightness(226, 256, 0, 24);
  const { x0, x1, y0, y1 } = MAP_LAYOUT.scrapyard;
  const scrapyard = brightness(x0, x1 + 1, y0, y1 + 1);
  assert.ok(noobs < sprawl, "the Noob lands are darker than the sprawl");
  assert.ok(haven > sprawl * 2, "the Haven is lit up");
  assert.ok(scrapyard < sprawl * 1.3, "the scrapyard doesn't stand out");
  assert.ok(
    depthInside(HAVEN, 250, 5) > 0 && depthInside(NOOB_LANDS, 5, 187) > 0,
  );
});
