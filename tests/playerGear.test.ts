import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildCharacterFrames,
  TRANSPARENT,
} from "../src/sprites/compositor.ts";
import { PLAYER_DESIGN } from "../src/sprites/designs.ts";
import {
  NO_GEAR,
  gearKey,
  playerDesignWith,
} from "../src/sprites/playerGear.ts";

const framesWith = (respirator: boolean, drone: boolean) =>
  buildCharacterFrames(playerDesignWith({ respirator, drone }));
const frame = (
  frames: ReturnType<typeof buildCharacterFrames>,
  dir: "down" | "up" | "left" | "right",
  name: string,
) => frames[dir].find((f) => f.name === name)!.data.join("\n");

test("with no gear he looks exactly as before", () => {
  assert.deepEqual(
    buildCharacterFrames(playerDesignWith(NO_GEAR)),
    buildCharacterFrames(PLAYER_DESIGN),
  );
});

test("each set of gear has its own key", () => {
  const keys = [
    [false, false],
    [true, false],
    [false, true],
    [true, true],
  ].map(([respirator, drone]) => gearKey({ respirator, drone }));
  assert.equal(new Set(keys).size, 4);
});

test("the respirator shows as a collar from every side, talking or not", () => {
  const f = framesWith(true, false);
  for (const dir of ["down", "up", "left", "right"] as const) {
    for (const name of ["idle", "walk1", "talk1", "blink"]) {
      assert.match(frame(f, dir, name), /[Mm]/, `${dir} ${name}`);
    }
  }
  assert.doesNotMatch(frame(f, "down", "idle"), /D/);
});

test("the respirator leaves the face alone (it's not over his mouth)", () => {
  const plain = framesWith(false, false).down.find((x) => x.name === "talk1")!;
  const geared = framesWith(true, false).down.find((x) => x.name === "talk1")!;
  // Every pixel that changed is collar (or its outline, where there was
  // nothing before), and the mouth is still there.
  geared.data.forEach((row, y) =>
    [...row].forEach((c, x) => {
      const was = plain.data[y][x];
      if (c === was) return;
      if (c === "K") assert.equal(was, TRANSPARENT, `${x},${y}`);
      else assert.match(c, /[MmVF]/, `${x},${y}`);
    }),
  );
  assert.match(geared.data.join(""), /r/);
});

test("the drone is a light in his front pocket, unseen from behind", () => {
  const f = framesWith(false, true);
  for (const dir of ["down", "left", "right"] as const) {
    assert.match(frame(f, dir, "idle"), /D/, dir);
  }
  assert.doesNotMatch(frame(f, "up", "idle"), /D/);
  assert.doesNotMatch(frame(f, "down", "idle"), /M/);
});

test("every pixel of the geared frames has a colour", () => {
  const design = playerDesignWith({ respirator: true, drone: true });
  const frames = buildCharacterFrames(design);
  for (const dir of Object.values(frames))
    for (const f of dir)
      for (const row of f.data)
        for (const c of row)
          if (c !== TRANSPARENT) assert.ok(c in design.palette, c);
});

test("the collar dips at the middle, over the coat, without an outline", () => {
  const data = framesWith(true, false).down.find(
    (x) => x.name === "idle",
  )!.data;
  const vRows = data.flatMap((row, y) => (row.includes("V") ? [y] : []));
  const dip = Math.max(...vRows);
  assert.ok(dip > Math.min(...vRows), "the dip is below the vents");
  // The dip's light sits in collar pixels, not in a black outline.
  const row = data[dip];
  const x = row.indexOf("V");
  assert.match(row[x - 1], /[Mm]/);
  assert.notEqual(data[dip - 1][x], "K");
});
