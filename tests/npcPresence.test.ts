import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { presentNPCs, shownName } from "../src/npcPresence.ts";
import { metFlag, DialogueManager } from "../src/DialogueTree.ts";
import { JAKE_TREE } from "../src/dialogues/jake.ts";
import { PREACHER_ID, PREACHER_TREE } from "../src/dialogues/preacher.ts";
import { DELIVERY_JOB_FLAG, parcelItemId } from "../src/items/parcels.ts";
import { giveReaction } from "../src/giving.ts";
import { checkDialogueTree } from "./helpers/treeChecks.ts";

checkDialogueTree("Brother Tutorial", PREACHER_TREE);

const flags =
  (...set: string[]) =>
  (key: string) =>
    set.includes(key);

test("people come and go with story flags", () => {
  const npcs = [
    { id: "always" },
    { id: "maya", goneWithFlag: "job" },
    { id: "preacher", requiresFlag: "job" },
  ];
  const ids = (has: (k: string) => boolean) =>
    presentNPCs(npcs, has).map((n) => n.id);
  assert.deepEqual(ids(flags()), ["always", "maya"]);
  assert.deepEqual(ids(flags("job")), ["always", "preacher"]);
});

test("a name is shown only once you've talked to them", () => {
  const maya = {
    id: "street-vendor",
    name: "Maya",
    unknownName: "street vendor",
  };
  assert.equal(shownName(maya, flags()), "street vendor");
  assert.equal(shownName(maya, flags(metFlag("street-vendor"))), "Maya");
  // Without an unknown name, the name is always shown.
  assert.equal(shownName({ id: "k7", name: "Unit K-7" }, flags()), "Unit K-7");
});

const source = (path: string) => readFileSync(path, "utf8");

test("Maya and Jake go by how they look until met, and say their names", () => {
  const street = source("src/StageManager.ts");
  assert.match(
    street,
    /name: "Maya",\s*unknownName: "street vendor",\s*goneWithFlag: DELIVERY_JOB_FLAG/,
  );
  assert.match(
    source("src/stages/barStage.ts"),
    /name: "Jake",\s*unknownName: "bartender"/,
  );
  assert.match(JAKE_TREE.nodes[JAKE_TREE.startNodeId].npcText, /Name's Jake/);
  assert.match(source("src/Game.ts"), /I'm Maya\./);
  assert.match(
    PREACHER_TREE.nodes.np_greeting.npcText,
    /I am Brother Tutorial/,
  );
});

test("the preacher takes Maya's corner once the delivery job starts", () => {
  const street = source("src/StageManager.ts");
  const at = street.indexOf(`id: PREACHER_ID`);
  const block = street.slice(at, street.indexOf("interactionPoint", at));
  assert.match(block, /requiresFlag: DELIVERY_JOB_FLAG/);
  assert.match(block, /unknownName: "preacher"/);
  assert.match(block, /position: \{ x: 36, y: 712 \}/); // Maya's spot
  assert.match(block, /spriteType: "preacher"/);
  assert.ok(DELIVERY_JOB_FLAG);
});

test("Jake's reboot-labs remark is for the first meeting only", () => {
  const manager = new DialogueManager();
  manager.registerDialogueTree(JAKE_TREE);
  assert.match(
    manager.startDialogue(JAKE_TREE.npcId, { x: 0, y: 0 })!.npcText,
    /reboot labs/,
  );
  manager.endDialogue();
  const again = manager.startDialogue(JAKE_TREE.npcId, { x: 0, y: 0 })!;
  assert.doesNotMatch(again.npcText, /reboot labs/);
});

test("the preacher's parcel topic needs the Noob parcel", () => {
  const topics = (items: string[]) => {
    const manager = new DialogueManager();
    manager.registerDialogueTree(PREACHER_TREE);
    manager.startDialogue(PREACHER_ID, { x: 0, y: 0 });
    return manager.getAvailableResponses(new Set(items)).map((r) => r.id);
  };
  assert.ok(!topics([]).includes("np_ask_parcel"));
  assert.ok(topics([parcelItemId("noobs")]).includes("np_ask_parcel"));
  assert.ok(
    giveReaction(PREACHER_ID, "preacher", parcelItemId("noobs")).npcLine,
  );
});

test("names in the action bar keep their capitals", () => {
  const bar = source("src/ActionBar.ts");
  assert.doesNotMatch(bar, /objectName\.toLowerCase\(\)/);
  assert.doesNotMatch(source("src/Game.ts"), /getName\(\)\.toLowerCase\(\)/);
});
