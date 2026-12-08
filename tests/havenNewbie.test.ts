import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  HAVEN_NEWBIE_ID,
  HAVEN_NEWBIE_TREE,
} from "../src/dialogues/havenNewbie.ts";
import { giveReaction } from "../src/giving.ts";
import { parcelItemId } from "../src/items/parcels.ts";
import {
  HAVEN_FLOOR_BOTTOM,
  HAVEN_FLOOR_TOP,
  HAVEN_GATE_NPCS,
  createHavenGateStage,
} from "../src/stages/havenGateStage.ts";
import { CHARACTER_DESIGNS } from "../src/sprites/designs.ts";

const tree = HAVEN_NEWBIE_TREE;
const node = (id: string) => {
  const n = tree.nodes[id];
  assert.ok(n, `node ${id}`);
  return n;
};
const allText = Object.values(tree.nodes)
  .map((n) => n.npcText)
  .join(" ");

test("the newbie's tree is whole: every answer leads somewhere real", () => {
  assert.equal(tree.npcId, HAVEN_NEWBIE_ID);
  node(tree.startNodeId);
  node(tree.returnNodeId!);
  for (const n of Object.values(tree.nodes)) {
    for (const r of n.responses) {
      if (r.nextNodeId) node(r.nextNodeId);
    }
  }
  assert.deepEqual(node("hn_bye").responses, []);
});

test("he recites the opt-in line and takes a stranger for an applicant", () => {
  const hello = node("hn_hello").npcText;
  assert.match(hello, /opt in/i);
  assert.match(hello, /safe/i);
  assert.match(node("hn_optin").npcText, /keeps you safe/);
});

test("asking about the delivery needs the parcel, and baffles him", () => {
  const ask = node("hn_hello").responses.find(
    (r) => r.nextNodeId === "hn_delivery",
  );
  assert.deepEqual(ask?.conditions, [
    { type: "inventory", key: parcelItemId("haven") },
  ]);
  assert.match(
    node("hn_baffled").npcText,
    /nobody in the Haven needs anything from outside/i,
  );
  assert.match(node("hn_no").npcText, /Absolutely not/);
  // Talking never takes the parcel off him.
  for (const n of Object.values(tree.nodes)) {
    for (const r of n.responses) assert.equal(r.removeItem, undefined);
  }
});

test("offering him the parcel gets a firm refusal and it stays with you", () => {
  const reaction = giveReaction(
    HAVEN_NEWBIE_ID,
    "intake guard",
    parcelItemId("haven"),
  );
  assert.match(reaction.npcLine ?? "", /^No!/);
  // Giving only changes hands through a scene; none is set up for him.
  const game = readFileSync("src/Game.ts", "utf8");
  assert.ok(!/HAVEN_NEWBIE_ID}?:\$?\{?parcel/.test(game));
  assert.ok(game.includes("registerDialogueTree(HAVEN_NEWBIE_TREE)"));
});

test("he lets slip the other gate, Post 7", () => {
  assert.match(node("hn_post7").npcText, /Post 7/);
  const askWall = node("hn_other").responses.find(
    (r) => r.nextNodeId === "hn_post7",
  );
  assert.ok(askWall);
  assert.match(allText, /Forget Post 7/);
});

test("a crowd waits at the official gate, on the floor, each with lines", () => {
  const stage = createHavenGateStage();
  assert.equal(stage.npcs, HAVEN_GATE_NPCS);
  const ids = HAVEN_GATE_NPCS.map((n) => n.id);
  assert.ok(ids.includes(HAVEN_NEWBIE_ID));
  assert.ok(HAVEN_GATE_NPCS.length >= 5);
  const onFloor = (p: { x: number; y: number }) =>
    p.y >= HAVEN_FLOOR_TOP &&
    p.y <= HAVEN_FLOOR_BOTTOM &&
    p.x > 16 &&
    p.x < stage.backgroundWidth - 16;
  for (const npc of HAVEN_GATE_NPCS) {
    assert.ok(CHARACTER_DESIGNS[npc.spriteType!], `${npc.id} sprite`);
    assert.ok(onFloor(npc.position), `${npc.id} stands on the floor`);
    assert.ok(onFloor(npc.interactionPoint!), `${npc.id} can be reached`);
    // Everyone else answers with lines when talked to.
    if (npc.id !== HAVEN_NEWBIE_ID) assert.ok(npc.dialogues?.length, npc.id);
    // All on the official gate's screen.
    assert.ok(npc.position.x < 1600, `${npc.id} is at the official gate`);
  }
  const people = HAVEN_GATE_NPCS.filter((n) => n.spriteType !== "guard");
  assert.ok(
    people.every((n) => n.ambientLines?.length),
    "idle lines",
  );
});
