import { test } from "node:test";
import assert from "node:assert/strict";
import { RouteNetwork } from "../src/navigation/routes.ts";

const P = (x: number, y: number) => ({ x, y });

// A plus-shaped crossing joined only by a T: the vertical street's middle
// point lies on the horizontal one.
const plus = () =>
  new RouteNetwork([
    [P(0, 100), P(200, 100)],
    [P(100, 0), P(100, 100), P(100, 200)],
  ]);

test("routes: a click anywhere walks to the nearest point on a route", () => {
  const net = plus();
  assert.deepEqual(net.nearest(P(150, 130)), P(150, 100));
  assert.deepEqual(net.nearest(P(90, 180)), P(100, 180));
});

test("routes: along one street is a straight walk", () => {
  const path = plus().findPath(P(10, 100), P(60, 120))!;
  assert.deepEqual(path, [P(60, 100)]);
});

test("routes: turning a corner goes through the junction, not across the block", () => {
  const net = plus();
  assert.equal(net.getSegments().length, 4, "the T-junction splits the street");
  const path = net.findPath(P(10, 100), P(100, 20))!;
  assert.deepEqual(path, [P(100, 100), P(100, 20)]);
});

test("routes: starting off the network steps onto it first", () => {
  const path = plus().findPath(P(30, 140), P(180, 100))!;
  assert.deepEqual(path, [P(30, 100), P(100, 100), P(180, 100)]);
});

test("routes: takes the shorter way round a loop", () => {
  // A square block with streets on all four sides.
  const net = new RouteNetwork([
    [P(0, 0), P(100, 0), P(100, 100), P(0, 100), P(0, 0)],
  ]);
  const path = net.findPath(P(10, 0), P(0, 80))!;
  assert.deepEqual(path, [P(0, 0), P(0, 80)]);
});

test("routes: streets that don't connect can't be reached", () => {
  const net = new RouteNetwork([
    [P(0, 0), P(100, 0)],
    [P(0, 200), P(100, 200)],
  ]);
  assert.equal(net.findPath(P(10, 0), P(50, 210)), null);
});
