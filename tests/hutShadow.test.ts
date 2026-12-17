import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  SPELL_MS,
  hutShadowAt,
  shadowPixels,
  type ShadowDoing,
} from "../src/effects/hutShadow.ts";
import { HAVEN_LAYOUT, HAVEN_PIXEL } from "../src/stages/havenGateLayout.ts";
import { createHavenGateStage } from "../src/stages/havenGateStage.ts";
import { readPng } from "./pngPixels.ts";

const W = HAVEN_LAYOUT.hutWindow;
const HOUR = 60 * 60 * 1000;

test("the window is the lit pane in the hut, in the painting", () => {
  const { pixels, width } = readPng("public/assets/haven-gate.png");
  let lit = 0;
  let all = 0;
  for (let y = W.y0; y <= W.y1; y++) {
    for (let x = W.x0; x <= W.x1; x++) {
      const i = (y * width + x) * 4;
      if (pixels[i] > 180 && pixels[i + 1] > 120) lit++;
      all++;
    }
  }
  assert.ok(lit / all > 0.4, `${lit} of ${all} lit`);
  const H = HAVEN_LAYOUT.hut;
  assert.ok(W.x0 > H.x0 && W.x1 < H.x1 && W.y0 > H.y0 && W.y1 < H.y1);
  const stage = createHavenGateStage();
  assert.deepEqual(stage.windowShadow?.window, W);
  assert.equal(stage.windowShadow?.pixel, HAVEN_PIXEL);
});

test("the shadow never shows outside the window", () => {
  for (let t = 0; t < HOUR; t += 97) {
    for (const [x, y] of shadowPixels(W, hutShadowAt(W, t))) {
      assert.ok(x >= W.x0 && x <= W.x1 && y >= W.y0 && y <= W.y1);
    }
  }
});

test("it talks, sips, stands about and goes away, and moves between", () => {
  const seen = new Map<ShadowDoing, number>();
  const spots = new Set<number>();
  for (let t = 0; t < HOUR; t += SPELL_MS) {
    const { doing, x } = hutShadowAt(W, t + SPELL_MS - 1);
    seen.set(doing, (seen.get(doing) ?? 0) + 1);
    if (doing !== "away") spots.add(x);
  }
  const share = (d: ShadowDoing) => (seen.get(d) ?? 0) / (HOUR / SPELL_MS);
  assert.ok(share("talking") > 0.3, "talks a lot");
  assert.ok(share("sipping") > 0.1);
  assert.ok(share("standing") > 0.2);
  assert.ok(share("away") > 0.04 && share("away") < 0.2, "mostly there");
  assert.ok(spots.size >= 3, "stands in different places");
  for (let t = 0; t < HOUR; t += SPELL_MS) {
    const { doing } = hutShadowAt(W, t + SPELL_MS - 1);
    if (doing !== "away") continue;
    const end = shadowPixels(W, hutShadowAt(W, t + SPELL_MS - 1));
    assert.equal(end.length, 0, "out of sight when away");
  }
});

test("it walks a step at a time, never jumping across", () => {
  let was = hutShadowAt(W, 0).x;
  for (let t = 50; t < HOUR / 4; t += 50) {
    const { x } = hutShadowAt(W, t);
    assert.ok(Math.abs(x - was) <= 1, `jumped from ${was} to ${x} at ${t}`);
    was = x;
  }
});

test("its head bobs while it talks, and only then", () => {
  let bobs = 0;
  for (let t = 0; t < HOUR / 4; t += 40) {
    const now = hutShadowAt(W, t);
    if (now.bob) {
      assert.equal(now.doing, "talking");
      bobs++;
    }
  }
  assert.ok(bobs > 100);
});

test("it's drawn faintly, over the window's glow and under the people", () => {
  const layer = readFileSync("src/effects/HutShadowLayer.ts", "utf8");
  const alpha = Number(/const ALPHA = ([\d.]+)/.exec(layer)?.[1]);
  assert.ok(alpha > 0.2 && alpha < 0.6, `alpha ${alpha}`);
  assert.match(
    readFileSync("src/StageManager.ts", "utf8"),
    /"window-shadow",\s+this\.windowShadow\.container,\s+-998,/,
  );
});

test("it can cross the whole window and back out within one spell", () => {
  const step = Number(
    /const STEP_MS = (\d+)/.exec(
      readFileSync("src/effects/hutShadow.ts", "utf8"),
    )?.[1],
  );
  const widest = W.x1 + 5 - (W.x0 - 5);
  assert.ok(widest * step < SPELL_MS);
});
