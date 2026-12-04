import { test } from "node:test";
import { COURIER_RESPONSES } from "../src/scenes/courierResponses.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  BAR_LAYOUT as CODE_LAYOUT,
  BAR_W as CODE_W,
  renderBar,
} from "../tools/bar/barArt.ts";
import {
  BAR_H,
  BAR_LAYOUT,
  BAR_PIXEL,
  BAR_W,
  artRectPolygon,
  artRowBottom,
} from "../src/stages/barLayout.ts";
import { BAR_COUNTER } from "../src/effects/walkBehinds.ts";
import {
  BAR_ARRIVAL,
  BAR_FLOOR_TOP,
  JAKE_BEHIND_BAR,
  BAR_RESPONSES,
  createBarStage,
} from "../src/stages/barStage.ts";
import { NavMesh } from "../src/navigation/pathfinding.ts";

const stage = createBarStage();

/** Width and height from a PNG's header. */
function pngSize(file: string): [number, number] {
  const png = readFileSync(file);
  assert.equal(png.toString("ascii", 1, 4), "PNG");
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
}

test("bar.png is the size the layout describes, at the game's pixel size", () => {
  assert.deepEqual(pngSize("public/assets/bar.png"), [BAR_W, BAR_H]);
  assert.equal(stage.backgroundWidth, BAR_W * BAR_PIXEL);
  assert.equal(stage.backgroundHeight, 768);
});

test("the bar is wider than the screen, so it scrolls", () => {
  assert.ok(stage.backgroundWidth > 1024);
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
    const lines = BAR_RESPONSES[object.id] ?? COURIER_RESPONSES[object.id];
    assert.ok(lines?.look, `${object.id} look`);
  }
});

test("Jake works behind the bar: legs hidden, head and shoulders showing", () => {
  const jake = stage.npcs?.find((n) => n.id === "bartender");
  assert.ok(jake, "Jake is in the bar");
  assert.deepEqual(jake.position, JAKE_BEHIND_BAR);
  // Behind the counter's depth line, so the counter is drawn over him.
  assert.ok(jake.position.y < BAR_COUNTER.depthY);
  // His feet are inside the counter's outline (on screen, 40px lower).
  const top = Math.min(...BAR_COUNTER.polygon.map((p) => p.y)) + 40;
  assert.ok(jake.position.y > top, "feet hidden by the counter");
  // At his smallest (the bar's back scale, 232px tall) his head clears it.
  assert.ok(jake.position.y - 232 < top - 80, "head and shoulders visible");
  // You talk to him from the floor in front of the counter.
  const mesh = new NavMesh({ walkable: stage.walkableArea, obstacles: [] });
  assert.ok(mesh.isWalkable(jake.interactionPoint!));
  assert.ok(jake.ambientLines && jake.ambientLines.length > 0);
});

test("Jake is out of shot when the camera is at the right end of the bar", () => {
  // The view is 1024 wide; at the right end it starts at width - 1024.
  const viewLeft = stage.backgroundWidth - 1024;
  // About 80 wide at most, so his right edge is 40 from his centre.
  assert.ok(JAKE_BEHIND_BAR.x + 40 < viewLeft, `view starts at ${viewLeft}`);
  // Still behind the counter, under his sign.
  const xs = BAR_COUNTER.polygon.map((p) => p.x);
  assert.ok(JAKE_BEHIND_BAR.x > Math.min(...xs) + 40);
});

// The first, code-drawn bar (kept in tools/bar for reference).

test("the code-drawn bar paints the same picture every time", () => {
  assert.deepEqual(renderBar(), renderBar());
});

test("the code-drawn bar's doorway shows the street and JAKE'S glows pink", () => {
  const px = renderBar();
  const at = (x: number, y: number) => [
    ...px.subarray((y * CODE_W + x) * 3, (y * CODE_W + x) * 3 + 3),
  ];
  const count = (r: { x0: number; y0: number; x1: number; y1: number }) => {
    let n = 0;
    for (let y = r.y0; y <= r.y1; y++) {
      for (let x = r.x0; x <= r.x1; x++) {
        const [pr, pg, pb] = at(x, y);
        if (pr > 200 && pb > 150 && pg < 120) n++;
      }
    }
    return n;
  };
  assert.ok(count(CODE_LAYOUT.entrance) > 10, "doorway shows the street");
  assert.ok(count(CODE_LAYOUT.sign) > 50, "pink neon sign");
});
