import { test } from "node:test";
import assert from "node:assert/strict";
import {
  HAVEN_FLOOR_Y,
  HAVEN_H,
  HAVEN_LAYOUT,
  HAVEN_PIXEL,
  HAVEN_W,
} from "../src/stages/havenGateLayout.ts";
import {
  HAVEN_ARRIVAL,
  HAVEN_FLOOR_BOTTOM,
  HAVEN_FLOOR_TOP,
  HAVEN_GATE_RESPONSES,
  HAVEN_GATE_STAGE_ID,
  HAVEN_GATE_TRANSITIONS,
  HAVEN_ROAD_OUT_ID,
  NEWBIE_AT,
  createHavenGateStage,
} from "../src/stages/havenGateStage.ts";
import {
  MAP_PLACES,
  OVERWORLD_STAGE_ID,
  createOverworldStage,
} from "../src/stages/overworldStage.ts";
import { renderHavenGate } from "../tools/havenGate/havenGateArt.ts";

const stage = createHavenGateStage();
const SCREEN_W = 1024;

const onFloor = (p: { x: number; y: number }): boolean =>
  p.x >= 16 &&
  p.x <= stage.backgroundWidth - 16 &&
  p.y >= HAVEN_FLOOR_TOP &&
  p.y <= HAVEN_FLOOR_BOTTOM;

test("the Haven gate is four screens wide and walkable end to end", () => {
  assert.equal(stage.backgroundWidth, HAVEN_W * HAVEN_PIXEL);
  assert.ok(stage.backgroundWidth >= 4 * SCREEN_W);
  const xs = stage.walkableArea.map((p) => p.x);
  assert.ok(Math.min(...xs) <= 16);
  assert.ok(Math.max(...xs) >= stage.backgroundWidth - 16);
  assert.ok(onFloor(stage.characterStartPosition));
  assert.ok(onFloor(HAVEN_ARRIVAL));
});

test("every feature sits inside the picture, with a spot to stand on the floor", () => {
  for (const [name, r] of Object.entries(HAVEN_LAYOUT)) {
    assert.ok(r.x0 >= 0 && r.x1 < HAVEN_W && r.x0 < r.x1, name);
    assert.ok(r.y0 >= 0 && r.y1 < HAVEN_H && r.y0 < r.y1, name);
  }
  for (const object of stage.objects) {
    const spot = stage.interactionPoints?.get(object.id);
    assert.ok(spot, `${object.id} has an interaction point`);
    assert.ok(onFloor(spot), `${object.id}'s spot is on the floor`);
  }
});

test("everything in the scene can be looked at", () => {
  for (const object of stage.objects) {
    assert.ok(HAVEN_GATE_RESPONSES[object.id]?.look, object.id);
  }
});

test("all three parts of the scene are there: official gate, wall, real gate", () => {
  const ids = stage.objects.map((o) => o.id);
  for (const id of [
    "haven-vehicle-gate",
    "haven-turnstiles",
    "haven-booth",
    "haven-poster-left",
    "haven-poster-right",
    "haven-side-door",
    "haven-hut",
    "haven-fire-drum",
  ]) {
    assert.ok(ids.includes(id), id);
  }
  // In order along the wall, each on its own screen.
  const screen = (r: { x0: number; x1: number }): number =>
    Math.floor((((r.x0 + r.x1) / 2) * HAVEN_PIXEL) / SCREEN_W);
  assert.equal(screen(HAVEN_LAYOUT.vehicleGate), 0);
  assert.equal(screen(HAVEN_LAYOUT.posterRight), 2);
  assert.equal(screen(HAVEN_LAYOUT.sideDoor), 3);
});

test("nothing grim along the wall is in view from the intake guard", () => {
  // The camera keeps the player in the middle: standing by the guard,
  // you see half a screen either side.
  for (const name of ["graffiti", "streetlight", "bin", "puddle"] as const) {
    const r = HAVEN_LAYOUT[name];
    assert.ok(
      r.x0 * HAVEN_PIXEL - NEWBIE_AT.x > SCREEN_W,
      `${name} is out of sight of the gate`,
    );
  }
});

test("walking to the gate on the map comes here, and the road out goes back", () => {
  const map = createOverworldStage();
  const place = map.objects.find((o) => o.id === MAP_PLACES.havenGate);
  assert.equal(place?.defaultAction, "walk");

  const into = HAVEN_GATE_TRANSITIONS.find(
    (t) => t.fromStageId === OVERWORLD_STAGE_ID,
  );
  assert.equal(into?.triggerObjectId, MAP_PLACES.havenGate);
  assert.equal(into?.toStageId, HAVEN_GATE_STAGE_ID);
  assert.deepEqual(into?.targetPosition, HAVEN_ARRIVAL);

  const out = HAVEN_GATE_TRANSITIONS.find(
    (t) => t.fromStageId === HAVEN_GATE_STAGE_ID,
  );
  assert.equal(out?.triggerObjectId, HAVEN_ROAD_OUT_ID);
  assert.equal(out?.toStageId, OVERWORLD_STAGE_ID);
  const road = stage.objects.find((o) => o.id === HAVEN_ROAD_OUT_ID);
  assert.equal(road?.defaultAction, "walk");
  assert.ok(road && road.position.x === 0, "the road is at the left edge");
});

test("the code-drawn art renders the whole scene, the same every time", () => {
  const a = renderHavenGate();
  assert.equal(a.length, HAVEN_W * HAVEN_H * 3);
  assert.deepEqual(renderHavenGate(), a);

  const px = (x: number, y: number): number[] => {
    const i = (y * HAVEN_W + x) * 3;
    return [a[i], a[i + 1], a[i + 2]];
  };
  const bright = (x: number, y: number): number =>
    px(x, y).reduce((s, v) => s + v, 0);
  // The booth's window is lit white; the fire glows orange; the night sky
  // is dark.
  const b = HAVEN_LAYOUT.booth;
  assert.ok(bright((b.x0 + b.x1) >> 1, b.y0 + 18) > 600);
  const f = HAVEN_LAYOUT.fireDrum;
  const [r, , bl] = px((f.x0 + f.x1) >> 1, f.y0 - 4);
  assert.ok(r > 200 && bl < 120, "the fire is orange");
  let sky = 0;
  for (let x = 0; x < HAVEN_W; x++) sky += bright(x, 0);
  assert.ok(sky / HAVEN_W < 60, "the sky is dark");
  // The ground starts where the layout says.
  assert.ok(bright(380, HAVEN_FLOOR_Y + 20) < 300);
});
