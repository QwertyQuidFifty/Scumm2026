import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildRespiratorArt,
  RESPIRATOR_COLS,
  RESPIRATOR_ROWS,
} from "../src/sprites/respiratorArt.ts";

test("the respirator icon is symmetric and fits an inventory slot", () => {
  const art = buildRespiratorArt(4);
  assert.equal(art.rows.length, RESPIRATOR_ROWS);
  assert.ok(RESPIRATOR_COLS * 4 <= 80 && RESPIRATOR_ROWS * 4 <= 80);
  for (const row of art.rows) {
    assert.equal(row.length, RESPIRATOR_COLS);
    for (const key of row) {
      if (key !== ".") assert.ok(art.palette[key], `unknown key ${key}`);
    }
    // Same shape on both sides (shading may differ).
    const shape = [...row].map((c) => (c === "." ? "." : "#")).join("");
    assert.equal(shape, [...shape].reverse().join(""));
  }
});
