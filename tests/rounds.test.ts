import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ROUNDS_PAUSE_MS,
  Rounds,
  type Stop,
} from "../src/navigation/rounds.ts";
import { seededRandom } from "../src/IdleAnimation.ts";
import { JAKE_ROUNDS, createBarStage } from "../src/stages/barStage.ts";
import { BAR_COUNTER } from "../src/effects/walkBehinds.ts";

const STOPS: Stop[] = [
  { x: 100, y: 50, facings: ["up"] },
  { x: 200, y: 50, facings: ["left", "right"] },
  { x: 300, y: 50, facings: ["up", "left"] },
];

test("rounds: waits at a spot, then moves to a different one", () => {
  const rounds = new Rounds(STOPS, seededRandom(1), 1);
  assert.equal(rounds.next(0), null);
  assert.equal(rounds.next(ROUNDS_PAUSE_MS[0] - 1), null);
  let previous = rounds.current();
  for (let i = 0; i < 50; i++) {
    const t = i * 100_000;
    const stop = rounds.next(t + ROUNDS_PAUSE_MS[1]);
    assert.ok(stop, "moves on after the longest pause");
    assert.notEqual(stop, previous);
    const facing = rounds.arrived(t + ROUNDS_PAUSE_MS[1]);
    assert.ok(stop.facings.includes(facing), "faces one of the spot's ways");
    previous = stop;
  }
});

test("rounds: holding stops them setting off", () => {
  const rounds = new Rounds(STOPS, seededRandom(2));
  rounds.next(0);
  rounds.hold(60_000);
  assert.equal(rounds.next(59_999), null);
  assert.ok(rounds.next(60_000));
});

test("rounds: a single spot never moves", () => {
  const rounds = new Rounds([STOPS[0]], seededRandom(3));
  assert.equal(rounds.next(1e9), null);
});

test("Jake's spots are behind the counter; he stops facing in or out", () => {
  const stage = createBarStage();
  const jake = stage.npcs?.find((n) => n.id === "bartender");
  assert.ok(jake?.rounds?.length && jake.rounds.length > 1);
  const xs = BAR_COUNTER.polygon.map((p) => p.x);
  for (const stop of JAKE_ROUNDS) {
    assert.ok(stop.x > Math.min(...xs) + 60 && stop.x < Math.max(...xs) - 60);
    assert.ok(stop.y < stage.walkableArea[0].y, "off the floor, behind it");
    assert.ok(
      stop.facings.every((f) => f === "down" || f === "up"),
      "never stops sideways",
    );
    assert.ok(stop.facings.includes("up"), "sometimes turns to the shelves");
  }
  assert.ok(
    JAKE_ROUNDS.some((s) => s.x === jake.position.x && s.y === jake.position.y),
    "he starts on one of them",
  );
});
