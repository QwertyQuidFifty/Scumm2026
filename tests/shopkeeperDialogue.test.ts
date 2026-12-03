import { test } from "node:test";
import assert from "node:assert/strict";
import { SHOPKEEPER_TREE } from "../src/dialogues/shopkeeper.ts";
import { DialogueManager } from "../src/DialogueTree.ts";
import { checkDialogueTree } from "./helpers/treeChecks.ts";

checkDialogueTree("K-7", SHOPKEEPER_TREE);

test("K-7: the voucher and golden key topics only appear when carrying them", () => {
  const greeting = SHOPKEEPER_TREE.nodes[SHOPKEEPER_TREE.startNodeId].responses;
  const voucher = greeting.find((r) => r.nextNodeId === "k7_voucher");
  assert.deepEqual(voucher?.conditions, [
    { type: "inventory", key: "voucher" },
    { type: "flag", key: "voucher_chip", value: undefined },
  ]);
  const golden = greeting.find((r) => r.nextNodeId === "k7_golden_key");
  assert.deepEqual(golden?.conditions, [
    { type: "inventory", key: "golden-key" },
  ]);
});

test("K-7: the chip swaps the voucher topic for the other two, until redeemed", () => {
  const offered = (flags: string[]) => {
    const manager = new DialogueManager();
    manager.registerDialogueTree(SHOPKEEPER_TREE);
    for (const flag of flags) manager.setFlag(flag, true);
    manager.startDialogue(SHOPKEEPER_TREE.npcId);
    return manager
      .getAvailableResponses(new Set(["voucher"]))
      .map((r) => r.nextNodeId)
      .filter((id) =>
        ["k7_voucher", "k7_respirator", "k7_drone"].includes(id ?? ""),
      );
  };
  assert.deepEqual(offered([]), ["k7_voucher"]);
  assert.deepEqual(offered(["voucher_chip"]), ["k7_respirator", "k7_drone"]);
  assert.deepEqual(offered(["voucher_chip", "voucher_respirator"]), [
    "k7_drone",
  ]);
  assert.deepEqual(
    offered(["voucher_chip", "voucher_respirator", "voucher_drone"]),
    [],
  );
});
