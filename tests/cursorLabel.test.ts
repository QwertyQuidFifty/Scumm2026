import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LABEL_GAP,
  labelText,
  placeCursorLabel,
} from "../src/ui/cursorLabelPlacement.ts";
import { createOverworldStage } from "../src/stages/overworldStage.ts";
import { createBarStage } from "../src/stages/barStage.ts";

const BOUNDS = { x0: 0, y0: 40, x1: 1024, y1: 768 };
const SIZE = { width: 160, height: 30 };

test("cursor label: centred just above the pointer", () => {
  const at = placeCursorLabel({ x: 500, y: 400 }, SIZE, BOUNDS);
  assert.equal(at.x, 420);
  assert.equal(at.y + SIZE.height, 400 - LABEL_GAP);
});

test("cursor label: stays fully on screen at the edges", () => {
  const right = placeCursorLabel({ x: 1020, y: 400 }, SIZE, BOUNDS);
  assert.equal(right.x + SIZE.width, 1024);
  const left = placeCursorLabel({ x: 5, y: 400 }, SIZE, BOUNDS);
  assert.equal(left.x, 0);
  const bottom = placeCursorLabel({ x: 500, y: 790 }, SIZE, BOUNDS);
  assert.ok(bottom.y + SIZE.height <= 768);
});

test("cursor label: near the top it goes below the pointer instead", () => {
  const at = placeCursorLabel({ x: 500, y: 60 }, SIZE, BOUNDS);
  assert.ok(at.y >= 40);
  assert.ok(at.y > 60, "below the pointer, not over it");
});

test("cursor label: names are capitalised", () => {
  assert.equal(labelText("the Haven"), "The Haven");
  assert.equal(labelText("Spawn Point"), "Spawn Point");
});

test("cursor label: only the map shows place names at the pointer", () => {
  assert.equal(createOverworldStage().placeNamesAtCursor, true);
  assert.ok(!createBarStage().placeNamesAtCursor);
});
