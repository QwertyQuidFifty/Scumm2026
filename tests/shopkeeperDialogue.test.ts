import { test } from "node:test";
import assert from "node:assert/strict";
import { SHOPKEEPER_TREE } from "../src/dialogues/shopkeeper.ts";
import { checkDialogueTree } from "./helpers/treeChecks.ts";

checkDialogueTree("K-7", SHOPKEEPER_TREE);

test("K-7: item topics only appear when carrying the item", () => {
  const greeting = SHOPKEEPER_TREE.nodes[SHOPKEEPER_TREE.startNodeId].responses;
  const keycard = greeting.find((r) => r.nextNodeId === "k7_keycard");
  const golden = greeting.find((r) => r.nextNodeId === "k7_golden_key");
  assert.deepEqual(keycard?.conditions, [
    { type: "inventory", key: "keycard" },
  ]);
  assert.deepEqual(golden?.conditions, [
    { type: "inventory", key: "golden-key" },
  ]);
});
