import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  POST7_HUT_ID,
  POST7_KEEPER_TREE as T,
} from "../src/dialogues/post7Keeper.ts";
import {
  POST7_TALK_AT,
  createHavenGateStage,
} from "../src/stages/havenGateStage.ts";
import { HAVEN_LAYOUT, HAVEN_PIXEL } from "../src/stages/havenGateLayout.ts";
import { hutShadowAt, shadowPixels } from "../src/effects/hutShadow.ts";
import { pointInPolygon } from "../src/navigation/pathfinding.ts";

test("talking to the hut talks to its keeper, who takes him for the caravan", () => {
  assert.equal(T.npcId, POST7_HUT_ID);
  const stage = createHavenGateStage();
  assert.ok(stage.objects.some((o) => o.id === POST7_HUT_ID));
  assert.equal(stage.windowShadow?.objectId, POST7_HUT_ID);
  assert.equal(
    T.nodes[T.startNodeId].npcText,
    "You with the noob caravan!? About time you showed up!",
  );
  assert.ok(T.returnNodeId && T.nodes[T.returnNodeId]);
  const game = readFileSync("src/Game.ts", "utf8");
  assert.match(game, /registerDialogueTree\(POST7_KEEPER_TREE\)/);
});

test("every answer leads somewhere, one leaves, and nothing changes yet", () => {
  const nodes = Object.values(T.nodes);
  const reached = new Set([T.startNodeId, T.returnNodeId]);
  for (const node of nodes) {
    for (const r of node.responses) {
      assert.ok(r.nextNodeId && T.nodes[r.nextNodeId], r.id);
      reached.add(r.nextNodeId);
      assert.equal(r.setFlag, undefined, `${r.id} sets nothing`);
      assert.equal(r.addItem, undefined);
      assert.equal(r.removeItem, undefined);
      assert.equal(r.scene, undefined);
    }
  }
  for (const node of nodes) assert.ok(reached.has(node.id), node.id);
  const ends = nodes.filter((n) => n.responses.length === 0);
  assert.deepEqual(
    ends.map((n) => n.id),
    ["p7_bye"],
  );
  for (const node of nodes.filter((n) => n.responses.length > 0)) {
    assert.ok(
      node.responses.some((r) => r.nextNodeId === "p7_bye"),
      `${node.id} can be left`,
    );
  }
});

test("he talks to the hut from in front of the POST 7 door, facing right", () => {
  const stage = createHavenGateStage();
  const at = stage.interactionPoints?.get(POST7_HUT_ID);
  assert.deepEqual(at, POST7_TALK_AT);
  assert.ok(pointInPolygon(at!, stage.walkableArea), "on the floor");
  const door = HAVEN_LAYOUT.sideDoor;
  assert.ok(at!.x >= door.x0 * HAVEN_PIXEL && at!.x <= door.x1 * HAVEN_PIXEL);
  // Facing goes by the bigger of across and up: across, to the right.
  const hut = stage.objects.find((o) => o.id === POST7_HUT_ID)!;
  const centre = {
    x: hut.position.x + hut.width / 2,
    y: hut.position.y + hut.height / 2,
  };
  const dx = centre.x - at!.x;
  assert.ok(dx > 0 && dx > Math.abs(centre.y - at!.y));
});

test("while it answers, the shadow is at the window, bobbing, no phone", () => {
  const W = HAVEN_LAYOUT.hutWindow;
  let bobs = 0;
  for (let t = 0; t < 600_000; t += 77) {
    const now = hutShadowAt(W, t, true);
    assert.equal(now.doing, "answering");
    assert.ok(now.x >= W.x0 + 2 && now.x <= W.x1 - 2, "in sight");
    bobs += now.bob;
    const pixels = shadowPixels(W, now);
    assert.ok(pixels.length > 20);
    // No hand up at the ear.
    const head = pixels.filter(([, y]) => y <= W.y0 + 1 + now.bob + 3);
    assert.ok(head.every(([x]) => x >= now.x - 1 && x <= now.x + 2));
  }
  assert.ok(bobs > 1000);
  const game = readFileSync("src/Game.ts", "utf8");
  assert.match(game, /this\.stageManager\.setSpeaker\(state\.npcId\)/);
  assert.equal(game.match(/setSpeaker\(undefined\)/g)?.length, 2);
});
