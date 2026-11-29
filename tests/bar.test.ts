import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderBar } from "../tools/bar/barArt.ts";
import { encodePng } from "../tools/png.ts";
import {
  BAR_H,
  BAR_LAYOUT,
  BAR_PIXEL,
  BAR_W,
  artRectPolygon,
  artRowBottom,
} from "../src/stages/barLayout.ts";
import {
  BAR_ARRIVAL,
  BAR_FLOOR_TOP,
  BAR_RESPONSES,
  createBarStage,
} from "../src/stages/barStage.ts";
import { NavMesh } from "../src/navigation/pathfinding.ts";

const stage = createBarStage();

test("the committed bar.png is exactly what the generator paints", () => {
  const fresh = encodePng(BAR_W, BAR_H, renderBar());
  const committed = readFileSync("public/assets/bar.png");
  assert.ok(
    Buffer.from(fresh).equals(committed),
    "bar.png is out of date: run npm run gen:bar",
  );
});

test("the bar is two screens wide at the game's pixel size", () => {
  assert.equal(stage.backgroundWidth, 2048);
  assert.equal(stage.backgroundHeight, 768);
  assert.equal(BAR_W * BAR_PIXEL, stage.backgroundWidth);
});

test("painting is deterministic", () => {
  assert.deepEqual(renderBar(), renderBar());
});

test("characters stand in front of the stools, never among them", () => {
  assert.ok(BAR_FLOOR_TOP > artRowBottom(BAR_LAYOUT.stoolBaseY));
  for (const p of stage.walkableArea) {
    assert.ok(p.y >= BAR_FLOOR_TOP && p.y <= 808);
  }
});

test("every interaction spot and the arrival point are on the floor", () => {
  const mesh = new NavMesh({ walkable: stage.walkableArea, obstacles: [] });
  assert.ok(mesh.isWalkable(BAR_ARRIVAL));
  for (const [id, p] of stage.interactionPoints ?? []) {
    assert.ok(mesh.isWalkable(p), `${id} at (${p.x}, ${p.y})`);
  }
  for (const object of stage.objects) {
    assert.ok(
      stage.interactionPoints?.has(object.id),
      `${object.id} has a spot`,
    );
  }
});

test("click areas match the picture and sit inside the room", () => {
  const door = stage.objects.find((o) => o.id === "bar-exit")!;
  assert.deepEqual(door.polygon, artRectPolygon(BAR_LAYOUT.entrance));
  for (const object of stage.objects) {
    for (const p of object.polygon ?? []) {
      assert.ok(p.x >= 0 && p.x <= stage.backgroundWidth, object.id);
      assert.ok(p.y >= 40 && p.y <= 40 + stage.backgroundHeight, object.id);
    }
  }
});

test("everything in the bar has something to say when looked at", () => {
  for (const object of stage.objects) {
    assert.ok(BAR_RESPONSES[object.id]?.look, `${object.id} look`);
  }
});

test("the street door is open onto the street, and the JAKE'S sign glows pink", () => {
  const px = renderBar();
  const at = (x: number, y: number) => [
    ...px.subarray((y * BAR_W + x) * 3, (y * BAR_W + x) * 3 + 3),
  ];
  // Through the doorway: the pink neon sign across the street.
  const e = BAR_LAYOUT.entrance;
  let streetNeon = 0;
  for (let y = e.y0; y <= e.y1; y++) {
    for (let x = e.x0; x <= e.x1; x++) {
      const [r, g, b] = at(x, y);
      if (r > 200 && b > 150 && g < 120) streetNeon++;
    }
  }
  assert.ok(streetNeon > 10, `doorway shows the street (${streetNeon})`);
  // Somewhere in the sign box is bright pink neon.
  let pink = 0;
  const s = BAR_LAYOUT.sign;
  for (let y = s.y0; y <= s.y1; y++) {
    for (let x = s.x0; x <= s.x1; x++) {
      const [pr, pg, pb] = at(x, y);
      if (pr > 200 && pb > 150 && pg < 120) pink++;
    }
  }
  assert.ok(pink > 50, `only ${pink} pink pixels`);
});
