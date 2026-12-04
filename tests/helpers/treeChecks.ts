import { test } from "node:test";
import assert from "node:assert/strict";
import type { DialogueTree } from "../../src/DialogueTree.ts";

/** Structural checks every dialogue tree should pass. */
export function checkDialogueTree(name: string, tree: DialogueTree): void {
  const nodes = Object.values(tree.nodes);

  test(`${name}: node ids match their keys and the start node exists`, () => {
    for (const [key, node] of Object.entries(tree.nodes)) {
      assert.equal(node.id, key);
    }
    assert.ok(tree.nodes[tree.startNodeId]);
    if (tree.returnNodeId) assert.ok(tree.nodes[tree.returnNodeId]);
  });

  test(`${name}: every response leads to a node that exists`, () => {
    for (const node of nodes) {
      for (const r of node.responses) {
        if (r.nextNodeId) {
          assert.ok(tree.nodes[r.nextNodeId], `${node.id} -> ${r.nextNodeId}`);
        }
      }
    }
  });

  test(`${name}: every node can be reached from the start`, () => {
    const seen = new Set<string>();
    const queue = [tree.startNodeId, tree.returnNodeId ?? tree.startNodeId];
    while (queue.length) {
      const id = queue.shift()!;
      if (seen.has(id)) continue;
      seen.add(id);
      for (const r of tree.nodes[id].responses) {
        if (r.nextNodeId) queue.push(r.nextNodeId);
      }
    }
    assert.deepEqual([...seen].sort(), Object.keys(tree.nodes).sort());
  });

  test(`${name}: from anywhere in the conversation you can get out`, () => {
    // Without any items, only unconditional responses are offered.
    const ends = new Set(
      nodes
        .filter(
          (n) =>
            n.responses.length === 0 || n.responses.some((r) => !r.nextNodeId),
        )
        .map((n) => n.id),
    );
    assert.ok(ends.size > 0);
    for (const start of nodes) {
      const seen = new Set<string>();
      const queue = [start.id];
      let canEnd = false;
      while (queue.length && !canEnd) {
        const id = queue.shift()!;
        if (seen.has(id)) continue;
        seen.add(id);
        if (ends.has(id)) canEnd = true;
        for (const r of tree.nodes[id].responses) {
          if (r.nextNodeId && !r.conditions) queue.push(r.nextNodeId);
        }
      }
      assert.ok(canEnd, `stuck in ${start.id}`);
    }
  });

  test(`${name}: response ids are unique within each node`, () => {
    for (const node of nodes) {
      const ids = node.responses.map((r) => r.id);
      assert.equal(new Set(ids).size, ids.length, node.id);
    }
  });

  test(`${name}: answers go straight back to the topics, no "Something else"`, () => {
    for (const node of nodes) {
      for (const r of node.responses) {
        assert.doesNotMatch(r.text, /something else/i, `${node.id}: ${r.text}`);
      }
    }
  });

  test(`${name}: the way out is never more than one choice away`, () => {
    const ending = (id: string) => {
      const n = tree.nodes[id];
      return n.responses.length === 0 || n.responses.some((r) => !r.nextNodeId);
    };
    const leavesNow = (id: string) =>
      tree.nodes[id].responses.some(
        (r) => !r.conditions && (!r.nextNodeId || ending(r.nextNodeId)),
      );
    for (const node of nodes) {
      if (node.responses.length === 0) continue;
      const ok =
        leavesNow(node.id) ||
        node.responses.every((r) => r.nextNodeId && leavesNow(r.nextNodeId));
      assert.ok(ok, `${node.id}: no quick way out`);
    }
  });

  test(`${name}: no node offers more choices than the number keys reach`, () => {
    for (const node of nodes) assert.ok(node.responses.length <= 9, node.id);
  });
}
