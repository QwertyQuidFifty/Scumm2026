import { test } from "node:test";
import assert from "node:assert/strict";
import { JAKE_TREE } from "../src/dialogues/jake.ts";
import { DialogueManager } from "../src/DialogueTree.ts";
import { checkDialogueTree } from "./helpers/treeChecks.ts";

checkDialogueTree("Jake", JAKE_TREE);

/** Where "work" topics lead from the greeting, for the given flags. */
const workAnswers = (flags: string[]) => {
  const manager = new DialogueManager();
  manager.registerDialogueTree(JAKE_TREE);
  for (const flag of flags) manager.setFlag(flag, true);
  manager.startDialogue(JAKE_TREE.npcId);
  return manager
    .getAvailableResponses(new Set())
    .map((r) => r.nextNodeId)
    .filter((id) => id?.startsWith("jake_work"));
};

test("Jake: basics first, until all three voucher cybernetics are in", () => {
  assert.deepEqual(workAnswers(["voucher_chip"]), ["jake_work_not_yet"]);
  assert.deepEqual(workAnswers(["voucher_chip", "voucher_respirator"]), [
    "jake_work_not_yet",
  ]);
  assert.deepEqual(workAnswers(["voucher_chip", "voucher_drone"]), [
    "jake_work_not_yet",
  ]);
  assert.deepEqual(
    workAnswers(["voucher_chip", "voucher_respirator", "voucher_drone"]),
    ["jake_work_soon"],
  );
});

test("Jake: the Wilds, the Haven and the Noobs, without naming what's undecided", () => {
  const n = JAKE_TREE.nodes;
  assert.match(n.jake_city_info.npcText, /Spawn Point/);
  assert.match(n.jake_city_info.npcText, /Wilds/);
  assert.match(n.jake_city_info.npcText, /opts in/);
  assert.match(n.jake_haven.npcText, /no leaving/i);
  assert.match(n.jake_noobs.npcText, /level one/);
  for (const node of Object.values(n)) {
    assert.doesNotMatch(node.npcText, /xX|1998|prophet named/i);
  }
});
