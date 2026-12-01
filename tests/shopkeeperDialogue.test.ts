import { test } from "node:test";
import assert from "node:assert/strict";
import { SHOPKEEPER_TREE } from "../src/dialogues/shopkeeper.ts";
import { checkDialogueTree } from "./helpers/treeChecks.ts";

checkDialogueTree("K-7", SHOPKEEPER_TREE);

test("K-7: the voucher and golden key topics only appear when carrying them", () => {
  const greeting = SHOPKEEPER_TREE.nodes[SHOPKEEPER_TREE.startNodeId].responses;
  const voucher = greeting.find((r) => r.nextNodeId === "k7_voucher");
  assert.deepEqual(voucher?.conditions, [
    { type: "inventory", key: "voucher" },
  ]);
  const golden = greeting.find((r) => r.nextNodeId === "k7_golden_key");
  assert.deepEqual(golden?.conditions, [
    { type: "inventory", key: "golden-key" },
  ]);
});
