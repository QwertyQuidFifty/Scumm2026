import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EASE_IN_MS,
  FADE_OUT_MS,
  MEDS_MS,
  MedsClock,
  NO_LOOK,
  druggedLook,
  medsLeftOnLoad,
  mix,
  multiply,
} from "../src/scenes/medsEffect.ts";
import { GNAT_FLAGS, GNAT_LINES, takePill } from "../src/scenes/gnats.ts";

test("meds: a pill works for 30 seconds, then wears off once", () => {
  assert.equal(MEDS_MS, 30_000);
  const clock = new MedsClock();
  assert.equal(clock.active, false);
  clock.start();
  let woreOff = 0;
  let t = 0;
  while (t < MEDS_MS - 100) {
    if (clock.tick(100)) woreOff++;
    t += 100;
  }
  assert.ok(clock.active, "still working just before the end");
  if (clock.tick(100)) woreOff++;
  assert.equal(woreOff, 1);
  assert.equal(clock.active, false);
  assert.equal(clock.tick(100), false, "only wears off once");
});

test("meds: the effect eases in, holds, and fades out", () => {
  const clock = new MedsClock();
  clock.start();
  assert.equal(clock.strength(), 0, "nothing the moment it's swallowed");
  clock.tick(EASE_IN_MS / 2);
  const easing = clock.strength();
  assert.ok(easing > 0 && easing < 1);
  clock.tick(EASE_IN_MS);
  assert.equal(clock.strength(), 1);
  clock.tick(MEDS_MS - EASE_IN_MS * 1.5 - FADE_OUT_MS / 2);
  const fading = clock.strength();
  assert.ok(fading > 0 && fading < 1);
  clock.stop();
  assert.equal(clock.strength(), 0);
});

test("meds: a save keeps the time that was left; old saves get a full dose", () => {
  assert.equal(medsLeftOnLoad(true, 12_345), 12_345);
  assert.equal(medsLeftOnLoad(true, undefined), MEDS_MS);
  assert.equal(medsLeftOnLoad(true, 999_999), MEDS_MS);
  assert.equal(medsLeftOnLoad(false, 12_345), 0);
  const clock = new MedsClock();
  clock.resume(12_345);
  assert.equal(clock.remainingMs, 12_345);
});

test("meds: another pill while drowsy says so; once worn off, a fresh pill works again", () => {
  const flags: Record<string, unknown> = {};
  const flag = (k: string) => flags[k];
  const first = takePill(flag);
  assert.equal(first.line, GNAT_LINES.pill);
  flags[GNAT_FLAGS.drowsy] = first.drowsy;
  assert.equal(takePill(flag).line, GNAT_LINES.anotherPill);
  flags[GNAT_FLAGS.drowsy] = false; // worn off
  assert.equal(takePill(flag).line, GNAT_LINES.pill);
  flags[GNAT_FLAGS.caught] = true;
  assert.equal(takePill(flag).drowsy, false, "plain pills after the catch");
});

test("meds: he looks drugged in proportion to the strength, and normal without", () => {
  assert.deepEqual(druggedLook(1234, 0), NO_LOOK);
  let maxSway = 0;
  let nods = 0;
  let maxEcho = 0;
  for (let t = 0; t < 20_000; t += 50) {
    const look = druggedLook(t, 1);
    maxSway = Math.max(maxSway, Math.abs(look.swayX));
    maxEcho = Math.max(maxEcho, Math.abs(look.echoX));
    if (look.nodY > 2) nods++;
    assert.ok(look.echoAlpha > 0 && look.echoAlpha < 0.5, "a faint ghost");
    assert.notEqual(look.tint, 0xffffff);
  }
  assert.ok(maxSway > 3 && maxSway < 8, "a gentle sway");
  assert.ok(maxEcho > 8, "the ghost drifts off to the side");
  assert.ok(nods > 0, "nods now and then");
  const half = druggedLook(5000, 0.5);
  const full = druggedLook(5000, 1);
  assert.ok(Math.abs(half.swayX) < Math.abs(full.swayX) + 1e-9);
});

test("meds: colour helpers", () => {
  assert.equal(mix(0x000000, 0xffffff, 0.5), 0x808080);
  assert.equal(mix(0x123456, 0xabcdef, 0), 0x123456);
  assert.equal(multiply(0xffffff, 0x80c0ff), 0x80c0ff);
  assert.equal(multiply(0x808080, 0x808080), 0x404040);
});
