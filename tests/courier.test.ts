import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Cutscene,
  runCutscene,
  type CutsceneHost,
  type CutsceneScript,
} from "../src/cutscene/Cutscene.ts";
import { DialogueManager } from "../src/DialogueTree.ts";
import { RESTROOM_VOICE_TREE } from "../src/dialogues/restroomVoice.ts";
import { COUPLER_ITEM_ID, createCouplerItem } from "../src/items/coupler.ts";
import { RESPIRATOR_ITEM_ID } from "../src/items/respirator.ts";
import {
  COURIER_FLAGS,
  COURIER_ID_SCENE,
  COURIER_OVERLAYS,
  CRATE,
  CRATE_PIXEL,
  CRATE_SIZE,
  courierOverlays,
  crateOutcome,
  crateScene,
  JOLT_EFFECT,
  K7_STATUS_LINES,
  k7RespiratorScene,
  k7StatusLine,
  PLUG_SCENE,
  sampleOutcome,
  sampleScene,
  socketOutcome,
} from "../src/scenes/courier.ts";
import {
  buildBowlArt,
  buildCouplerArt,
  buildCrateArt,
  buildSocketArt,
  PROP_PIXEL,
} from "../src/sprites/courierArt.ts";

/** Plays a scene (or skips it) from some flags, and reports the result. */
async function play(
  script: CutsceneScript,
  held: string[] = [],
  skip = false,
  start: Record<string, unknown> = {},
) {
  const flags = new Map<string, unknown>(Object.entries(start));
  const items = new Set(held);
  const effects: string[] = [];
  const said: string[] = [];
  const nothing = () => {};
  const host: CutsceneHost = {
    setInputLocked: nothing,
    after: (_ms, fn) => void setImmediate(fn),
    readingTime: () => 0,
    playerSay: (line) => said.push(line),
    npcSay: (_id, line) => said.push(line),
    voiceSay: (line) => said.push(line),
    hideSpeech: nothing,
    walkPlayer: nothing,
    isPlayerMoving: () => false,
    stopPlayer: nothing,
    placePlayer: nothing,
    facePlayer: nothing,
    walkNpc: nothing,
    isNpcMoving: () => false,
    showOverlay: nothing,
    hideOverlay: nothing,
    addItem: (id) => items.add(id),
    removeItem: (id) => items.delete(id),
    effect: (id) => effects.push(id),
    setFlag: (key, value) => flags.set(key, value),
  };
  let cut: Cutscene | undefined;
  const run = runCutscene(host, script, (c) => (cut = c));
  if (skip) cut!.skip();
  await run;
  return { flags, items: [...items], effects, said };
}

const flagsOf =
  (...set: string[]) =>
  (key: string) =>
    set.includes(key) ? true : undefined;

test("free samples: chipped customers only, one each", async () => {
  assert.equal(sampleOutcome(false, false), "no-chip");
  assert.equal(sampleOutcome(true, false), "take");
  assert.equal(sampleOutcome(true, true), "again");
  for (const skip of [false, true]) {
    const { items, flags } = await play(sampleScene(true, false), [], skip);
    assert.deepEqual(items, [COUPLER_ITEM_ID]);
    assert.equal(flags.get(COURIER_FLAGS.sample), true);
  }
  const refused = await play(sampleScene(false, false));
  assert.deepEqual([refused.items, refused.flags.size], [[], 0]);
  const again = await play(sampleScene(true, true));
  assert.deepEqual(again.items, []);
});

test("the coupler goes into the socket and stays there", async () => {
  for (const skip of [false, true]) {
    const { items, flags } = await play(PLUG_SCENE, [COUPLER_ITEM_ID], skip);
    assert.deepEqual(items, []);
    assert.equal(flags.get(COURIER_FLAGS.plugged), true);
  }
  assert.equal(socketOutcome(flagsOf()), "empty");
  assert.equal(socketOutcome(flagsOf(COURIER_FLAGS.plugged)), "enter");
  // Plugged in, it always takes him back in, even after the handover.
  assert.equal(
    socketOutcome(flagsOf(COURIER_FLAGS.plugged, COURIER_FLAGS.id)),
    "enter",
  );
});

test("plugging in links to his tag chip", async () => {
  const { said } = await play(PLUG_SCENE, [COUPLER_ITEM_ID]);
  assert.match(said.join(" "), /neck|chip/i);
  assert.match(said.join(" "), /THE LOOV/);
});

test("threatened with NUKE, the courier dumps his ID on the player", async () => {
  const { flags, effects, said } = await play(COURIER_ID_SCENE);
  assert.equal(flags.get(COURIER_FLAGS.id), true);
  assert.deepEqual(effects, [JOLT_EFFECT]);
  assert.match(said[0], /nuke/i, "it starts with the threat");
  assert.match(said.join(" "), /left arm/);
  assert.match(said.join(" "), /412 overdue deliveries/);
  const skipped = await play(COURIER_ID_SCENE, [], true);
  assert.equal(skipped.flags.get(COURIER_FLAGS.id), true);
});

test("the crate opens for the courier's ID only, once", async () => {
  assert.equal(crateOutcome(flagsOf()), "no-id");
  assert.equal(crateOutcome(flagsOf("voucher_chip")), "public");
  assert.equal(crateOutcome(flagsOf(COURIER_FLAGS.id)), "open");
  assert.equal(
    crateOutcome(flagsOf(COURIER_FLAGS.id, COURIER_FLAGS.crate)),
    "empty",
  );
  for (const skip of [false, true]) {
    const scene = crateScene(flagsOf(COURIER_FLAGS.id));
    const { items, flags } = await play(scene, [], skip);
    assert.deepEqual(items, [RESPIRATOR_ITEM_ID]);
    assert.equal(flags.get(COURIER_FLAGS.crate), true);
  }
  for (const outcome of [flagsOf(), flagsOf("voucher_chip")]) {
    const { items, flags } = await play(crateScene(outcome));
    assert.deepEqual([items, flags.size], [[], 0]);
  }
});

test("the scenery follows the flags", () => {
  const shown = (flag: (key: string) => unknown) =>
    courierOverlays(flag)
      .filter((o) => o.visible)
      .map((o) => o.id)
      .sort();
  assert.deepEqual(
    shown(flagsOf()),
    [COURIER_OVERLAYS.crateShut, COURIER_OVERLAYS.socket].sort(),
  );
  assert.deepEqual(
    shown(flagsOf(COURIER_FLAGS.plugged, COURIER_FLAGS.crate)),
    [COURIER_OVERLAYS.crateOpen, COURIER_OVERLAYS.plugged].sort(),
  );
});

test("K-7 punches for the respirator once, after the chip", async () => {
  const now = await play(k7RespiratorScene(["chip"]), [RESPIRATOR_ITEM_ID]);
  assert.equal(now.flags.get("voucher_respirator"), true);
  assert.deepEqual(now.items, [RESPIRATOR_ITEM_ID]); // he keeps it
  for (const redeemed of [[], ["chip", "respirator"]]) {
    const { flags } = await play(k7RespiratorScene(redeemed));
    assert.equal(flags.size, 0);
  }
});

test("K-7 says where the voucher stands, in any order", () => {
  assert.equal(k7StatusLine(["chip"]), K7_STATUS_LINES.chipOnly);
  assert.equal(k7StatusLine(["chip", "drone"]), K7_STATUS_LINES.noRespirator);
  assert.equal(k7StatusLine(["chip", "respirator"]), K7_STATUS_LINES.noDrone);
  assert.equal(
    k7StatusLine(["chip", "respirator", "drone"]),
    K7_STATUS_LINES.all,
  );
});

test("the courier talks respirator until he has handed over his ID", () => {
  const offered = (flags: string[]) => {
    const manager = new DialogueManager();
    manager.registerDialogueTree(RESTROOM_VOICE_TREE);
    for (const flag of flags) manager.setFlag(flag, true);
    manager.startDialogue(RESTROOM_VOICE_TREE.npcId, { x: 0, y: 0 });
    return manager.getAvailableResponses().map((r) => r.id);
  };
  assert.ok(offered([]).includes("rv_ask_respirator"));
  assert.ok(!offered([]).includes("rv_ask_courier"));
  assert.ok(!offered([COURIER_FLAGS.id]).includes("rv_ask_respirator"));
  assert.ok(offered([COURIER_FLAGS.id]).includes("rv_ask_courier"));
});

test("the art is whole grids in the palette, and the icon fits a slot", () => {
  const at = { x: 100, y: 200 };
  const props = [
    buildCrateArt(false, at),
    buildCrateArt(true, at),
    buildSocketArt(false, at),
    buildSocketArt(true, at),
    buildBowlArt(at),
  ];
  for (const art of [...props, buildCouplerArt()]) {
    for (const row of art.rows) {
      assert.equal(row.length, art.rows[0].length);
      for (const c of row) assert.ok(c === "." || art.palette[c], c);
    }
  }
  for (const art of props) {
    // On the backgrounds' grid, without the icons' black outline colour.
    assert.equal(art.pixelSize, PROP_PIXEL);
    for (const { color } of Object.values(art.palette)) {
      assert.notEqual(color, 0x14161c);
    }
  }
  // The crate and the bowl stand on their feet.
  const crate = buildCrateArt(false, at);
  assert.equal(crate.y + crate.rows.length * PROP_PIXEL, at.y);
  // Further up the street it's drawn smaller, still standing on its foot.
  const far = buildCrateArt(false, CRATE, CRATE_PIXEL);
  assert.equal(far.pixelSize, CRATE_PIXEL);
  assert.equal(far.y + far.rows.length * CRATE_PIXEL, CRATE.y);
  assert.equal(far.rows[0].length * CRATE_PIXEL, CRATE_SIZE.w);
  const icon = buildCouplerArt();
  assert.ok(icon.rows[0].length * icon.pixelSize <= 80);
  assert.ok(icon.rows.length * icon.pixelSize <= 80);
  assert.equal(createCouplerItem().id, COUPLER_ITEM_ID);
});
