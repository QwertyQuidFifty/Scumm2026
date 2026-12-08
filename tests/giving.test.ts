import { test } from "node:test";
import { DESTINATIONS, parcelItemId } from "../src/items/parcels.ts";
import assert from "node:assert/strict";
import { GIVE_REACTIONS, giveReaction, refusalLine } from "../src/giving.ts";
import { MEDS_ITEM_ID } from "../src/items/meds.ts";
import { VOUCHER_ITEM_ID } from "../src/items/voucher.ts";

test("people react to particular items in their own words", () => {
  const r = giveReaction("bartender", "Jake", VOUCHER_ITEM_ID);
  assert.ok(r.npcLine && r.npcLine.length > 0);
  assert.equal(r.playerLine, undefined);
});

test("anything else gets the default refusal from the player", () => {
  const r = giveReaction("bartender", "Jake", "golden-key");
  assert.deepEqual(r, { playerLine: refusalLine("Jake") });
  assert.equal(refusalLine("Jake"), "I don't think Jake wants that.");
});

test("every reaction is for an item the player can hold, and says something", () => {
  const items = new Set([
    MEDS_ITEM_ID,
    VOUCHER_ITEM_ID,
    "golden-key",
    "dozy-gnat",
    "mini-drone",
    ...DESTINATIONS.map(parcelItemId),
  ]);
  for (const [npc, byItem] of Object.entries(GIVE_REACTIONS)) {
    for (const [item, reaction] of Object.entries(byItem)) {
      assert.ok(items.has(item), `${npc}: unknown item ${item}`);
      assert.ok(reaction.npcLine || reaction.playerLine, `${npc}: ${item}`);
    }
  }
});
