import { test } from "node:test";
import assert from "node:assert/strict";
import {
  findLights,
  isLightPixel,
  lightState,
  type MapLight,
} from "../src/effects/mapLights.ts";
import { HAZE_LEVELS, hazeMask } from "../src/effects/haze.ts";

/** A small RGBA picture: dark, with some pixels painted. */
function picture(
  w: number,
  h: number,
  paint: [number, number, [number, number, number]][],
) {
  const px = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) px.set([30, 25, 40, 255], i * 4);
  for (const [x, y, rgb] of paint) px.set([...rgb, 255], (y * w + x) * 4);
  return px;
}

const AMBER: [number, number, number] = [240, 170, 70];
const PINK: [number, number, number] = [230, 80, 160];
const PALE: [number, number, number] = [200, 205, 215];

test("map lights: bright coloured pixels are lights, pale walls and the dark city aren't", () => {
  assert.ok(isLightPixel(...AMBER));
  assert.ok(isLightPixel(...PINK));
  assert.ok(!isLightPixel(...PALE));
  assert.ok(!isLightPixel(30, 25, 40));
});

test("map lights: touching light pixels make one light, centred on the brightest", () => {
  const px = picture(10, 8, [
    [2, 2, AMBER],
    [3, 3, [255, 200, 90]], // touches diagonally, brighter
    [7, 6, PINK],
    [5, 1, PALE],
  ]);
  const lights = findLights(px, 10, 8);
  assert.equal(lights.length, 2);
  const lamp = lights.find((l) => l.pixels.length === 2)!;
  assert.deepEqual(lamp.centre, [3, 3]);
  assert.equal(lamp.color, 0xffc85a);
  assert.notEqual(lights[0].seed, lights[1].seed);
});

const light = (seed: number, broken = false): MapLight => ({
  pixels: [[0, 0]],
  centre: [0, 0],
  color: 0xffffff,
  seed,
  broken,
});

test("map lights: each light sparkles now and then, at its own times", () => {
  const sparkles = (l: MapLight) => {
    const times: number[] = [];
    for (let t = 0; t < 60_000; t += 50) {
      if (lightState(l, t).star > 0) times.push(Math.floor(t / 1000));
    }
    return new Set(times);
  };
  const a = sparkles(light(1));
  const b = sparkles(light(2));
  assert.ok(a.size > 0 && a.size < 30, "sparkles, but not all the time");
  assert.notDeepEqual([...a], [...b], "not in step with another light");
  for (let t = 0; t < 10_000; t += 37) {
    const s = lightState(light(3), t);
    assert.ok(s.boost >= 0 && s.boost <= 1 && s.out === 0);
  }
});

test("map lights: a broken light goes out now and then, and never sparkles", () => {
  let out = 0;
  let on = 0;
  for (let t = 0; t < 60_000; t += 50) {
    const s = lightState(light(5, true), t);
    assert.equal(s.star, 0);
    if (s.out === 1) out++;
    else on++;
  }
  assert.ok(out > 0 && on > 0);
});

test("map lights: the same picture gives the same lights every time", () => {
  const px = picture(6, 6, [
    [1, 1, AMBER],
    [4, 4, PINK],
  ]);
  assert.deepEqual(findLights(px, 6, 6), findLights(px, 6, 6));
});

test("haze: patches with clear sky between, wrapping without a seam", () => {
  const w = 96;
  const h = 64;
  const cell = 32;
  const m = hazeMask(w, h, cell, 3, 0.45);
  const clear = m.filter((v) => v === 0).length;
  assert.ok(clear > 0.3 * m.length && clear < 0.95 * m.length);
  assert.ok(m.every((v) => v >= 0 && v <= HAZE_LEVELS));
  assert.ok(
    m.some((v) => v === HAZE_LEVELS),
    "thick in places",
  );

  // Across the wrap, neighbouring columns and rows are about as alike as
  // neighbours anywhere else.
  const diff = (a: number, b: number) => Math.abs(a - b);
  let seamX = 0;
  let inside = 0;
  for (let y = 0; y < h; y++) {
    seamX += diff(m[y * w + w - 1], m[y * w]);
    inside += diff(m[y * w + w / 2 - 1], m[y * w + w / 2]);
  }
  assert.ok(seamX <= inside * 2 + h / 4, "no seam where it wraps");
  assert.deepEqual(hazeMask(w, h, cell, 3, 0.45), m);
});
