import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DialogueManager,
  metFlag,
  type DialogueTree,
} from "../src/DialogueTree.ts";

const node = (id: string) => ({ id, npcText: id, responses: [] });
const tree = (returnNodeId?: string): DialogueTree => ({
  npcId: "someone",
  startNodeId: "first",
  returnNodeId,
  nodes: { first: node("first"), again: node("again") },
});

test("the first meeting starts at the start, later ones at the return node", () => {
  const manager = new DialogueManager();
  manager.registerDialogueTree(tree("again"));
  const at = { x: 0, y: 0 };
  assert.equal(manager.startDialogue("someone", at)?.id, "first");
  assert.equal(manager.getFlag(metFlag("someone")), true);
  assert.equal(manager.startDialogue("someone", at)?.id, "again");
});

test("without a return node, every conversation starts at the start", () => {
  const manager = new DialogueManager();
  manager.registerDialogueTree(tree());
  const at = { x: 0, y: 0 };
  manager.startDialogue("someone", at);
  assert.equal(manager.startDialogue("someone", at)?.id, "first");
});
