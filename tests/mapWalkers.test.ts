import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAP_WALKER_COUNT,
  MapWalkers,
  SPEED_RANGE,
  type MapWalker,
} from "../src/navigation/mapWalkers.ts";
import { RouteNetwork } from "../src/navigation/routes.ts";
import { MAP_DOORS, ROUTES } from "../src/stages/overworldLayout.ts";
import { seededRandom } from "../src/IdleAnimation.ts";

const TYPES = ["punk", "suit"];

function walkers(seed = 1) {
  const w = new MapWalkers(ROUTES, MAP_DOORS, TYPES, seededRandom(seed));
  w.reset();
  return w;
}

const net = new RouteNetwork(ROUTES);
/** Distance from a point to the nearest route. */
const offRoute = (p: { x: number; y: number }) => {
  const q = net.nearest(p);
  return Math.hypot(q.x - p.x, q.y - p.y);
};
/** Distance to the nearest place people come and go. */
const fromDoor = (p: { x: number; y: number }) =>
  Math.min(
    ...MAP_DOORS.map((d) => net.nearest(d)).map((d) =>
      Math.hypot(d.x - p.x, d.y - p.y),
    ),
  );

test("map walkers: a handful of people, scattered over the routes", () => {
  const w = walkers();
  assert.equal(w.people.length, MAP_WALKER_COUNT);
  for (const p of w.people) {
    assert.ok(offRoute(p.position) < 0.5);
    assert.ok(TYPES.includes(p.type));
    assert.equal(p.alpha, 1);
  }
  const xs = new Set(w.people.map((p) => Math.round(p.position.x / 100)));
  assert.ok(xs.size > 1, "not all in one spot");
});

test("map walkers: they keep to the routes as they walk", () => {
  const w = walkers(2);
  for (let t = 0; t < 180_000; t += 50) {
    w.update(50);
    for (const p of w.people) {
      assert.ok(offRoute(p.position) < 0.5, `off the routes at ${t} ms`);
    }
  }
});

test("map walkers: much slower than the player, and they stop now and then", () => {
  const w = walkers(3);
  let stops = 0;
  let moves = 0;
  for (let t = 0; t < 60_000; t += 100) {
    const before = new Map(w.people.map((p) => [p.id, { ...p.position }]));
    w.update(100);
    for (const p of w.people) {
      const b = before.get(p.id);
      if (!b) continue;
      const moved = Math.hypot(p.position.x - b.x, p.position.y - b.y);
      assert.ok(moved <= (SPEED_RANGE[1] * 100) / 1000 + 1e-6);
      if (moved === 0) stops++;
      else moves++;
    }
  }
  assert.ok(SPEED_RANGE[1] * 2 < 90, "the player walks at 90 on the map");
  assert.ok(stops > 0 && moves > 0);
});

test("map walkers: people go into places and vanish, and new ones come out of them", () => {
  const w = walkers(4);
  const seen = new Map<number, MapWalker>();
  const gone: MapWalker[] = [];
  const firstIds = new Set(w.people.map((p) => p.id));
  const arrivals: MapWalker[] = [];
  for (let t = 0; t < 600_000; t += 100) {
    const before = new Set(w.people.map((p) => p.id));
    w.update(100);
    for (const p of w.people) {
      if (!before.has(p.id) && !firstIds.has(p.id)) arrivals.push({ ...p });
      seen.set(p.id, { ...p, position: { ...p.position } });
    }
    const now = new Set(w.people.map((p) => p.id));
    for (const id of before) {
      if (!now.has(id)) gone.push(seen.get(id)!);
    }
    assert.ok(w.people.length <= MAP_WALKER_COUNT);
  }
  assert.ok(gone.length > 3, "people leave");
  assert.ok(arrivals.length > 3, "people arrive");
  for (const p of gone) {
    assert.ok(fromDoor(p.position) < 1, "left at a place");
    assert.ok(p.alpha < 0.2, "faded out first");
  }
  for (const p of arrivals) {
    assert.ok(fromDoor(p.position) < 1, "came out of a place");
    assert.ok(p.alpha < 0.5, "fading in");
  }
  // Everywhere people come and go is used now and then.
  const used = new Set(
    [...gone, ...arrivals].map((p) =>
      MAP_DOORS.findIndex((d) => {
        const q = net.nearest(d);
        return Math.hypot(q.x - p.position.x, q.y - p.position.y) < 1;
      }),
    ),
  );
  assert.ok(used.size >= 4);
});

test("map walkers: they face the way they walk", () => {
  const w = walkers(5);
  let checked = 0;
  for (let t = 0; t < 60_000; t += 50) {
    w.update(50);
    for (const p of w.people) {
      if (p.path.length === 0) continue;
      const next = p.path[0];
      const dx = next.x - p.position.x;
      const dy = next.y - p.position.y;
      if (Math.hypot(dx, dy) < 5) continue;
      const want =
        Math.abs(dx) >= Math.abs(dy)
          ? dx > 0
            ? "right"
            : "left"
          : dy > 0
            ? "down"
            : "up";
      assert.equal(p.facing, want);
      checked++;
    }
  }
  assert.ok(checked > 100);
});
