import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildPackageArt,
  PACKAGE_COLS,
  PACKAGE_ROWS,
} from "../src/sprites/packageArt.ts";

const art = buildPackageArt(4); // as in the inventory

test("the package art is a fixed grid that fits an inventory slot", () => {
  assert.equal(art.rows.length, PACKAGE_ROWS);
  for (const row of art.rows) assert.equal(row.length, PACKAGE_COLS);
  assert.ok(PACKAGE_COLS * art.pixelSize <= 80); // 90px slots
  assert.ok(PACKAGE_ROWS * art.pixelSize <= 80);
});

test("every key in the package art is in its palette", () => {
  for (const row of art.rows) {
    for (const key of row) {
      if (key !== ".") assert.ok(art.palette[key], `unknown key ${key}`);
    }
  }
});

test("the package is outlined, shaded and taped", () => {
  const all = art.rows.join("");
  assert.ok(all.includes("o"), "outline");
  assert.ok(all.includes("T") && all.includes("t"), "tape");
  const shades = new Set([...all].filter((k) => "1234".includes(k)));
  assert.ok(shades.size >= 3, `${shades.size} wrap shades`);
  // Opaque: the icon reads clearly on the slot.
  for (const key of Object.keys(art.palette)) {
    assert.equal(art.palette[key].alpha, 1);
  }
});
