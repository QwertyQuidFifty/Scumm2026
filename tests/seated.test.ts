import { test } from "node:test";
import assert from "node:assert/strict";
import { FRAME_NAMES, TRANSPARENT } from "../src/sprites/compositor.ts";
import {
  PLATE_BOTTOM_ROW,
  SEATED_DESIGNS,
  SHIN_TOP_ROW,
} from "../src/sprites/seated.ts";
import {
  BAR_FLOOR_TOP,
  JAKE_BEHIND_BAR,
  createBarStage,
} from "../src/stages/barStage.ts";
import { BAR_COUNTER } from "../src/effects/walkBehinds.ts";
import { NavMesh } from "../src/navigation/pathfinding.ts";

const design = SEATED_DESIGNS.stoolRegular;
const frame = (name: string) =>
  design.frames.up.find((f) => f.name === name)!.data;

test("every frame is 32x48 and uses only palette colours", () => {
  assert.deepEqual(
    design.frames.up.map((f) => f.name),
    FRAME_NAMES,
  );
  for (const { data } of design.frames.up) {
    assert.equal(data.length, 48);
    for (const row of data) {
      assert.equal(row.length, 32);
      for (const c of row) assert.ok(c === TRANSPARENT || c in design.palette);
    }
  }
});

test("the regular never turns round, whichever way they are asked to face", () => {
  for (const d of ["down", "left", "right"] as const)
    assert.deepEqual(design.frames[d], design.frames.up);
});

test("the stool's seat shows between the hips and the shins", () => {
  const empty = (r: number) => /^0+$/.test(frame("idle")[r]);
  assert.ok(!empty(PLATE_BOTTOM_ROW));
  assert.ok(empty(PLATE_BOTTOM_ROW + 2));
  assert.ok(!empty(SHIN_TOP_ROW));
});

test("sipping, talking and sighing each look different from sitting still", () => {
  for (const name of ["talk1", "talk2", "talk3", "sigh"])
    assert.notDeepEqual(frame(name), frame("idle"), name);
});

test("the regular sits in front of the counter, clear of Jake", () => {
  const stage = createBarStage();
  const regular = stage.npcs!.find((n) => n.id === "stool-regular")!;
  assert.ok(regular.seated);
  assert.ok(regular.spriteType! in SEATED_DESIGNS);
  assert.ok(regular.position.y > BAR_COUNTER.depthY);
  assert.ok(regular.position.y < BAR_FLOOR_TOP, "the player passes in front");
  assert.ok(Math.abs(regular.position.x - JAKE_BEHIND_BAR.x) > 150);
  const mesh = new NavMesh({ walkable: stage.walkableArea, obstacles: [] });
  assert.ok(mesh.isWalkable(regular.interactionPoint!));
  assert.ok(regular.dialogues!.length && regular.ambientLines!.length);
});
