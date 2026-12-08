import { test } from "node:test";
import assert from "node:assert/strict";
import {
  JACK_LINES,
  JACK_PHASES,
  JACK_SWAP_MS,
  JACK_TOTAL_MS,
  jackFrame,
} from "../src/effects/jackIn.ts";
import { LOG_IN, LOG_OUT } from "../src/stages/vrRestroomStage.ts";

test("it takes about a second and a half", () => {
  assert.ok(JACK_TOTAL_MS >= 1300 && JACK_TOTAL_MS <= 1800, `${JACK_TOTAL_MS}`);
  assert.equal(JACK_SWAP_MS, JACK_PHASES.breakUp + JACK_PHASES.connect);
});

test("going in: break up, dark while it types, swap, white flash", () => {
  const start = jackFrame("in", 0);
  assert.deepEqual([start.noise, start.dark, start.swapped], [0, 0, false]);
  const breaking = jackFrame("in", JACK_PHASES.breakUp * 0.5);
  assert.ok(breaking.noise > 0.3 && breaking.dark === 0);
  const typing = jackFrame("in", JACK_PHASES.breakUp + 100);
  assert.equal(typing.dark, 1, "the swap happens under full dark");
  assert.ok(JACK_LINES.in.startsWith(typing.text) && typing.text.length > 0);
  const typed = jackFrame("in", JACK_SWAP_MS - 1);
  assert.equal(typed.text, JACK_LINES.in);
  assert.equal(typed.swapped, false);
  const flash = jackFrame("in", JACK_SWAP_MS);
  assert.equal(flash.swapped, true);
  assert.ok(flash.flash > 0.9 && flash.dark === 0);
  const end = jackFrame("in", JACK_TOTAL_MS);
  assert.deepEqual([end.flash, end.noise, end.done], [0, 0, true]);
});

test("coming out runs the other way: the real scene comes up out of the noise", () => {
  assert.equal(jackFrame("out", JACK_SWAP_MS - 1).text, JACK_LINES.out);
  const back = jackFrame("out", JACK_SWAP_MS + 1);
  assert.equal(back.flash, 0);
  assert.ok(back.dark > 0.9 && back.noise > 0.9);
  const end = jackFrame("out", JACK_TOTAL_MS);
  assert.deepEqual([end.dark, end.noise, end.done], [0, 0, true]);
});

test("it never shows two things at once it shouldn't", () => {
  for (const dir of ["in", "out"] as const)
    for (let t = 0; t <= JACK_TOTAL_MS; t += 25) {
      const f = jackFrame(dir, t);
      for (const v of [f.noise, f.dark, f.flash]) assert.ok(v >= 0 && v <= 1);
      assert.ok(!(f.flash > 0 && f.dark > 0), "flash and dark never mix");
      assert.equal(f.swapped, t >= JACK_SWAP_MS);
    }
});

test("logging into and out of the LooV jacks in and out", () => {
  assert.equal(LOG_IN.jack, "in");
  assert.equal(LOG_OUT.jack, "out");
});
