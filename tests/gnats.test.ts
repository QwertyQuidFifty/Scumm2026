import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Cutscene,
  runCutscene,
  type CutsceneHost,
  type CutsceneScript,
} from "../src/cutscene/Cutscene.ts";
import { DialogueManager } from "../src/DialogueTree.ts";
import {
  MAYA_DRONE_NODES,
  MAYA_DRONE_TOPICS,
} from "../src/dialogues/mayaDrone.ts";
import {
  createDroneItem,
  createGnatItem,
  DRONE_ITEM_ID,
  GNAT_ITEM_ID,
} from "../src/items/gnat.ts";
import { createMedsItem } from "../src/items/meds.ts";
import {
  biteScene,
  BITE_EFFECT,
  DOZE_EFFECT,
  DRONE_EFFECT,
  GNAT_FLAGS,
  k7DroneScene,
  K7_DRONE_LINES,
  MAYA_DRONE_LINES,
  MAYA_DRONE_SCENE,
  TEST_SPOTS,
  takePill,
  ASLEEP_POSE,
  DOZE_MS,
  dozeFlight,
  LANDING,
  STING_MS,
} from "../src/scenes/gnats.ts";
import { buildDroneArt, buildGnatArt } from "../src/sprites/gnatArt.ts";
import { checkDialogueTree } from "./helpers/treeChecks.ts";

/** Plays a scene (or skips it), and reports what is left afterwards. */
async function play(script: CutsceneScript, held: string[] = [], skip = false) {
  const flags = new Map<string, unknown>();
  const items = new Set(held);
  const effects: string[] = [];
  const said: string[] = [];
  const walks: string[] = [];
  const nothing = () => {};
  const host: CutsceneHost = {
    setInputLocked: nothing,
    after: (_ms, fn) => void setImmediate(fn),
    readingTime: () => 0,
    playerSay: (line) => said.push(line),
    npcSay: (_id, line) => said.push(line),
    voiceSay: (line) => said.push(line),
    hideSpeech: nothing,
    walkPlayer: (path) => walks.push(`player ${JSON.stringify(path.at(-1))}`),
    isPlayerMoving: () => false,
    stopPlayer: nothing,
    placePlayer: nothing,
    facePlayer: nothing,
    walkNpc: (id, to) => walks.push(`${id} ${JSON.stringify(to)}`),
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
  return { flags, items: [...items], effects, said, walks };
}

test("sober, the gnat bites and gets away: nothing changes", async () => {
  const { flags, effects } = await play(biteScene(false));
  assert.deepEqual(effects, [BITE_EFFECT]);
  assert.equal(flags.size, 0);
});

test("drowsy, the gnat falls asleep and the pill wears off", async () => {
  for (const skip of [false, true]) {
    const { flags, effects } = await play(biteScene(true), [], skip);
    if (!skip) assert.deepEqual(effects, [DOZE_EFFECT]);
    assert.equal(flags.get(GNAT_FLAGS.down), true);
    assert.equal(flags.get(GNAT_FLAGS.caught), true);
    assert.equal(flags.get(GNAT_FLAGS.drowsy), false);
  }
});

test("pills make him drowsy until a gnat has been caught", () => {
  const pill = (flags: string[]) => takePill((k) => flags.includes(k));
  assert.equal(pill([]).drowsy, true);
  assert.equal(pill([GNAT_FLAGS.drowsy]).drowsy, true);
  assert.notEqual(pill([GNAT_FLAGS.drowsy]).line, pill([]).line);
  assert.equal(pill([GNAT_FLAGS.caught]).drowsy, false);
  assert.match(createMedsItem().description, /drowsiness/);
});

test("Maya swaps the gnat for a drone, skipped or not", async () => {
  for (const skip of [false, true]) {
    const { items, flags } = await play(MAYA_DRONE_SCENE, [GNAT_ITEM_ID], skip);
    assert.deepEqual(items, [DRONE_ITEM_ID]);
    assert.equal(flags.get(GNAT_FLAGS.drone), true);
  }
});

test("K-7 punches for the drone once, and only after the chip", async () => {
  const early = await play(k7DroneScene([]));
  assert.deepEqual(early.said, [K7_DRONE_LINES.first]);
  assert.equal(early.flags.size, 0);

  const now = await play(k7DroneScene(["chip"]), [DRONE_ITEM_ID]);
  assert.equal(now.flags.get("voucher_drone"), true);
  assert.deepEqual(now.items, [DRONE_ITEM_ID], "he keeps it");

  const again = await play(k7DroneScene(["chip", "drone"]));
  assert.deepEqual(again.said, [K7_DRONE_LINES.done]);
  assert.equal(again.flags.size, 0);
});

const tree = {
  npcId: "maya",
  startNodeId: "start",
  nodes: {
    start: {
      id: "start",
      npcText: "Hi.",
      responses: [
        ...MAYA_DRONE_TOPICS,
        { id: "bye", text: "Bye.", nextNodeId: "maya_gnat_bye" },
      ],
    },
    ...MAYA_DRONE_NODES,
  },
};
checkDialogueTree("Maya's drone talk", tree);

test("Maya talks drones from the chip until she has made one", () => {
  const offered = (flags: string[], items: string[]) => {
    const manager = new DialogueManager();
    manager.registerDialogueTree(tree);
    for (const flag of flags) manager.setFlag(flag, true);
    manager.startDialogue("maya");
    return manager.getAvailableResponses(new Set(items)).map((r) => r.id);
  };
  assert.deepEqual(offered([], []), ["bye"]);
  assert.deepEqual(offered(["voucher_chip"], []), ["maya_ask_drone", "bye"]);
  assert.ok(offered([], [GNAT_ITEM_ID]).includes("maya_have_gnat"));
  assert.deepEqual(offered(["voucher_chip", GNAT_FLAGS.drone], []), ["bye"]);
});

test("the gnat and drone icons are whole grids that fit a slot", () => {
  for (const art of [buildGnatArt(), buildDroneArt()]) {
    const cols = art.rows[0].length;
    for (const row of art.rows) {
      assert.equal(row.length, cols);
      for (const c of row) assert.ok(c === "." || art.palette[c], c);
    }
    assert.ok(
      cols * art.pixelSize <= 80 && art.rows.length * art.pixelSize <= 80,
    );
  }
  assert.equal(createGnatItem().id, GNAT_ITEM_ID);
  assert.equal(createDroneItem().id, DRONE_ITEM_ID);
});

test("Maya switches moth mode off, then they both try the drone on the swarm", async () => {
  const { effects, said, walks } = await play(MAYA_DRONE_SCENE, [GNAT_ITEM_ID]);
  assert.match(said.join(" "), /moth mode off/);
  assert.ok(said.includes(MAYA_DRONE_LINES.pocket));
  assert.ok(!/drunk|sideways/.test(said.join(" ")));
  assert.deepEqual(walks.sort(), [
    `player ${JSON.stringify(TEST_SPOTS.player)}`,
    `street-vendor ${JSON.stringify(TEST_SPOTS.maya)}`,
  ]);
  assert.deepEqual(effects, [DRONE_EFFECT]);
  // Skipped, nobody goes anywhere and nothing flies.
  const skipped = await play(MAYA_DRONE_SCENE, [GNAT_ITEM_ID], true);
  assert.deepEqual([skipped.walks, skipped.effects], [[], []]);
});

test("gnats: a dozy gnat spirals down from his neck and lands just as it sleeps", () => {
  const neck = { x: 420, y: 580 };
  const start = dozeFlight(STING_MS + 400, neck);
  assert.deepEqual(start, { x: neck.x, y: neck.y, rotation: 0 });
  const end = dozeFlight(DOZE_MS, neck);
  assert.ok(Math.abs(end.x - ASLEEP_POSE.x) < 1e-9);
  assert.ok(Math.abs(end.y - ASLEEP_POSE.y) < 1e-9);
  assert.ok(Math.abs(end.rotation - ASLEEP_POSE.rotation) < 1e-9);
  // Smooth all the way: no jumps from one frame to the next.
  let prev = start;
  for (let t = STING_MS + 400; t <= DOZE_MS; t += 16) {
    const p = dozeFlight(t, neck);
    assert.ok(Math.hypot(p.x - prev.x, p.y - prev.y) < 12, `jump at ${t} ms`);
    prev = p;
  }
  // On the ground, by the spot where it can be picked up.
  assert.ok(Math.abs(ASLEEP_POSE.y - LANDING.y) <= 4);
});
