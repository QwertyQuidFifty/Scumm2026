import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMedsArt, MEDS_COLS, MEDS_ROWS } from "../src/sprites/medsArt.ts";

const art = buildMedsArt(4); // as in the inventory

test("the meds icon is a fixed grid that fits an inventory slot", () => {
  assert.equal(art.rows.length, MEDS_ROWS);
  for (const row of art.rows) assert.equal(row.length, MEDS_COLS);
  assert.ok(MEDS_COLS * art.pixelSize <= 80); // 90px slots
  assert.ok(MEDS_ROWS * art.pixelSize <= 80);
});

test("the vial is outlined, capped, labelled with a red cross, pills inside", () => {
  const all = art.rows.join("");
  for (const key of new Set(all)) {
    if (key !== ".") assert.ok(art.palette[key], `unknown key ${key}`);
  }
  for (const key of ["o", "W", "O", "L", "r", "p"]) {
    assert.ok(all.includes(key), `has ${key}`);
  }
});
