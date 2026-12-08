import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FILTH_STEP_LINES,
  FilthSteps,
  filthUnderfoot,
} from "../src/scenes/looVFilth.ts";
import {
  VR_LAYOUT,
  VR_OFFSET_Y,
  VR_PIXEL,
  type VrRect,
} from "../src/stages/vrRestroomLayout.ts";
import { VR_FILTH, VR_ARRIVAL } from "../src/stages/vrRestroomStage.ts";

/** The middle of a shape, in world units. */
const middle = (r: VrRect) => ({
  x: ((r.x0 + r.x1 + 1) / 2) * VR_PIXEL,
  y: VR_OFFSET_Y + ((r.y0 + r.y1 + 1) / 2) * VR_PIXEL,
});

test("each smiley shape is underfoot when he stands on it", () => {
  for (const [key, id] of Object.entries(VR_FILTH)) {
    const r = VR_LAYOUT[key as keyof typeof VR_FILTH];
    const at = middle(r);
    assert.equal(filthUnderfoot(at.x, at.y), id, key);
  }
});

test("clear floor, and the arrival spot, aren't filth", () => {
  assert.equal(filthUnderfoot(VR_ARRIVAL.x, VR_ARRIVAL.y), undefined);
  const puddle = middle(VR_LAYOUT.puddle);
  assert.equal(filthUnderfoot(puddle.x + 80, puddle.y), undefined);
});

test("he speaks once per step onto a shape, not while standing on it", () => {
  const steps = new FilthSteps();
  const puddle = middle(VR_LAYOUT.puddle);
  const towel = middle(VR_LAYOUT.towel);
  assert.equal(steps.step(puddle.x + 80, puddle.y), undefined);
  assert.equal(steps.step(puddle.x, puddle.y), FILTH_STEP_LINES[0]);
  assert.equal(steps.step(puddle.x + 2, puddle.y), undefined, "still on it");
  assert.equal(steps.step(puddle.x + 80, puddle.y), undefined, "off it");
  assert.equal(steps.step(puddle.x, puddle.y), FILTH_STEP_LINES[1]);
  assert.equal(steps.step(towel.x, towel.y), FILTH_STEP_LINES[2]);
  steps.reset();
  assert.equal(steps.step(towel.x, towel.y), FILTH_STEP_LINES[0], "cycles");
});

test("the first thing he says is the one asked for", () => {
  assert.match(
    FILTH_STEP_LINES[0],
    /^Gross\. I mean, I know it's virtual, but/,
  );
});
