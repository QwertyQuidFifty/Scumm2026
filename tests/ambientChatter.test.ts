import { test } from "node:test";
import assert from "node:assert/strict";
import { AmbientChatter, DEFAULT_CHATTER } from "../src/AmbientChatter.ts";

const LINES = ["one", "two", "three", "four"];

/** Run for `ms` at 10 fps; returns [time, line] for each line said. */
function run(
  chatter: AmbientChatter,
  ms: number,
  canSpeak: (t: number) => boolean = () => true,
): [number, string][] {
  const said: [number, string][] = [];
  for (let t = 0; t <= ms; t += 100) {
    const line = chatter.update(t, canSpeak(t));
    if (line) said.push([t, line]);
  }
  return said;
}

test("the first line comes a few seconds after arriving", () => {
  const said = run(new AmbientChatter(LINES, 1), 20000);
  assert.ok(said.length > 0);
  const first = said[0][0];
  assert.ok(first >= DEFAULT_CHATTER.firstDelayMs, `first at ${first}`);
  assert.ok(first < DEFAULT_CHATTER.firstDelayMs + 200);
});

test("lines are spaced by a random gap in the allowed range", () => {
  const said = run(new AmbientChatter(LINES, 2), 200000);
  const gaps = said.slice(1).map(([t], i) => t - said[i][0]);
  assert.ok(gaps.length > 5);
  for (const g of gaps) {
    assert.ok(g >= DEFAULT_CHATTER.minGapMs - 100, `gap ${g}`);
    assert.ok(g <= DEFAULT_CHATTER.maxGapMs + 100, `gap ${g}`);
  }
  assert.ok(new Set(gaps).size > 1, "gaps vary");
});

test("every line gets said, never the same one twice in a row", () => {
  const said = run(new AmbientChatter(LINES, 3), 400000).map(([, l]) => l);
  assert.deepEqual(new Set(said), new Set(LINES));
  for (let i = 1; i < said.length; i++) assert.notEqual(said[i], said[i - 1]);
});

test("a due line waits for a good moment instead of being skipped", () => {
  // Someone else is talking from 3s to 9s.
  const busy = (t: number) => t < 3000 || t > 9000;
  const said = run(new AmbientChatter(LINES, 4), 12000, busy);
  assert.equal(said.length, 1);
  assert.ok(said[0][0] > 9000 && said[0][0] < 9000 + 1600, `at ${said[0][0]}`);
});

test("postponing holds off for at least a full gap", () => {
  const chatter = new AmbientChatter(LINES, 5);
  chatter.update(0, true);
  chatter.postpone(3000);
  assert.ok(chatter.nextDue()! >= 3000 + DEFAULT_CHATTER.minGapMs);
});

test("the same seed chatters the same way; no lines, no chatter", () => {
  assert.deepEqual(
    run(new AmbientChatter(LINES, 6), 100000),
    run(new AmbientChatter(LINES, 6), 100000),
  );
  assert.deepEqual(run(new AmbientChatter([], 6), 100000), []);
});
