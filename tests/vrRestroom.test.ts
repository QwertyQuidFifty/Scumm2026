import { test } from "node:test";
import assert from "node:assert/strict";
import { DialogueManager } from "../src/DialogueTree.ts";
import { VR_COURIER_TREE } from "../src/dialogues/vrCourier.ts";
import {
  COURIER_FLAGS,
  COURIER_ID_SCENE_ID,
  DRYER_SOCKET_ID,
} from "../src/scenes/courier.ts";
import { CHARACTER_DESIGNS } from "../src/sprites/designs.ts";
import { BAR_STAGE_ID, createBarStage } from "../src/stages/barStage.ts";
import {
  VR_FLOOR_Y,
  VR_H,
  VR_LAYOUT,
  VR_PIXEL,
  VR_W,
} from "../src/stages/vrRestroomLayout.ts";
import {
  BAR_PORT_SPOT,
  COURIER_AVATAR_ID,
  createVrRestroomStage,
  LOG_IN,
  LOG_OUT,
  LOG_OUT_ID,
  VR_ARRIVAL,
  VR_FILTH,
  VR_RESPONSES,
  VR_RESTROOM_STAGE_ID,
} from "../src/stages/vrRestroomStage.ts";
import { renderVrRestroom } from "../tools/vrRestroom/vrArt.ts";
import { NUKE_KNOWN_FLAG } from "../src/scenes/looverse.ts";
import { checkDialogueTree } from "./helpers/treeChecks.ts";

checkDialogueTree("courier avatar", VR_COURIER_TREE);

const stage = createVrRestroomStage();
type P = { x: number; y: number };
const inBox = (p: P, area: P[]) => {
  const xs = area.map((a) => a.x);
  const ys = area.map((a) => a.y);
  return (
    p.x >= Math.min(...xs) &&
    p.x <= Math.max(...xs) &&
    p.y >= Math.min(...ys) &&
    p.y <= Math.max(...ys)
  );
};

test("the layout fits the picture", () => {
  for (const [name, r] of Object.entries(VR_LAYOUT)) {
    assert.ok(r.x0 >= 0 && r.x1 < VR_W, name);
    assert.ok(r.y0 >= 0 && r.y1 < VR_H, name);
    assert.ok(r.x0 < r.x1 && r.y0 < r.y1, name);
  }
  assert.equal(stage.backgroundWidth, VR_W * VR_PIXEL);
  assert.equal(stage.backgroundHeight, VR_H * VR_PIXEL);
});

test("the picture is the art size and mostly pastel-bright", () => {
  const rgb = renderVrRestroom();
  assert.equal(rgb.length, VR_W * VR_H * 3);
  let sum = 0;
  for (const v of rgb) sum += v;
  assert.ok(sum / rgb.length > 200, "a bright room, unlike the bar");
});

test("he arrives on the floor, and the courier's avatar stands on it", () => {
  assert.ok(inBox(VR_ARRIVAL, stage.walkableArea));
  const avatar = stage.npcs?.find((n) => n.id === COURIER_AVATAR_ID);
  assert.ok(avatar, "the courier's avatar is in the room");
  assert.ok(inBox(avatar.position, stage.walkableArea));
  assert.ok(inBox(avatar.interactionPoint!, stage.walkableArea));
  assert.ok(CHARACTER_DESIGNS[avatar.spriteType!], "his look exists");
});

test("logging in and out joins the port and the virtual restroom", () => {
  assert.equal(LOG_IN.fromStageId, BAR_STAGE_ID);
  assert.equal(LOG_IN.toStageId, VR_RESTROOM_STAGE_ID);
  assert.equal(LOG_IN.triggerObjectId, DRYER_SOCKET_ID);
  assert.deepEqual(LOG_IN.targetPosition, VR_ARRIVAL);
  assert.equal(LOG_OUT.fromStageId, VR_RESTROOM_STAGE_ID);
  assert.equal(LOG_OUT.toStageId, BAR_STAGE_ID);
  assert.ok(stage.objects.some((o) => o.id === LOG_OUT_ID));
  // Back where he stood to plug in.
  const bar = createBarStage();
  assert.deepEqual(
    LOG_OUT.targetPosition,
    bar.interactionPoints?.get(DRYER_SOCKET_ID),
  );
  assert.ok(inBox(BAR_PORT_SPOT, bar.walkableArea));
});

test("everything in the room can be looked at", () => {
  for (const object of stage.objects)
    assert.ok(VR_RESPONSES[object.id]?.look, object.id);
  assert.ok(VR_RESPONSES[COURIER_AVATAR_ID]?.look);
});

test("he refuses his keys until threatened with NUKE, then hands them over", () => {
  const offered = (flags: string[]) => {
    const manager = new DialogueManager();
    manager.registerDialogueTree(VR_COURIER_TREE);
    for (const flag of flags) manager.setFlag(flag, true);
    manager.startDialogue(COURIER_AVATAR_ID, { x: 0, y: 0 });
    return manager.getAvailableResponses();
  };
  const ids = (flags: string[]) => offered(flags).map((r) => r.id);

  // At first: asking gets nothing, and no conversation hands anything over.
  const first = offered([]);
  assert.ok(first.some((r) => r.id === "vc_ask_keys"));
  assert.ok(!first.some((r) => r.id === "vc_threaten"));
  assert.ok(
    first.every((r) => r.scene === undefined),
    "no handover yet",
  );
  for (const node of ["vc_keys", "vc_respirator"]) {
    const text = VR_COURIER_TREE.nodes[node].npcText;
    assert.doesNotMatch(text, /\b(courier|crate|here you go|take)\b/i, node);
  }

  // Knowing about NUKE, the threat appears and plays the handover.
  const threat = offered([NUKE_KNOWN_FLAG]).find((r) => r.id === "vc_threaten");
  assert.equal(threat?.scene, COURIER_ID_SCENE_ID);
  assert.match(threat!.text, /nuke/i);

  // Once he has the keys, no more asking or threatening.
  const after = ids([NUKE_KNOWN_FLAG, COURIER_FLAGS.id]);
  for (const gone of ["vc_threaten", "vc_ask_keys", "vc_ask_respirator"])
    assert.ok(!after.includes(gone), gone);
  assert.ok(after.includes("vc_ask_courier"));
});

test("only light scenes box the dialogue choices", async () => {
  assert.equal(stage.lightBackground, true);
  const { createOverworldStage } = await import(
    "../src/stages/overworldStage.ts"
  );
  for (const dark of [createBarStage(), createOverworldStage()])
    assert.notEqual(dark.lightBackground, true, dark.id);
});

test("the filth lies smiling on the floor, out of everyone's way", () => {
  const { puddle, towel, mess, stallTwo } = VR_LAYOUT;
  for (const r of [puddle, towel, mess]) {
    assert.ok(r.y0 >= VR_FLOOR_Y, "on the floor, not the wall");
    assert.ok(r.x1 < stallTwo.x0 || r.x0 > stallTwo.x1, "not under the avatar");
  }
  // Painted on the floor: nothing to walk round.
  assert.equal(stage.obstacles?.length ?? 0, 0);
  for (const id of Object.values(VR_FILTH)) {
    assert.ok(
      stage.objects.some((o) => o.id === id),
      id,
    );
    assert.match(
      VR_RESPONSES[id]?.look ?? "",
      /real/i,
      `${id} says what it really is`,
    );
    assert.ok(VR_RESPONSES[id]?.get, `${id} can't be picked up`);
    assert.ok(inBox(stage.interactionPoints!.get(id)!, stage.walkableArea), id);
  }
});
