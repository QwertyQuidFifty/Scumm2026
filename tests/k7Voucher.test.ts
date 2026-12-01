import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Cutscene,
  runCutscene,
  type CutsceneHost,
} from "../src/cutscene/Cutscene.ts";
import {
  K7_ID,
  K7_VOUCHER_AGAIN_SCENE,
  K7_VOUCHER_LINES,
  K7_VOUCHER_SCENE,
} from "../src/scenes/k7Voucher.ts";
import { RESPIRATOR_ITEM_ID } from "../src/items/respirator.ts";
import { voucherFlag } from "../src/items/voucher.ts";
import {
  buildRespiratorArt,
  RESPIRATOR_COLS,
  RESPIRATOR_ROWS,
} from "../src/sprites/respiratorArt.ts";

/** Runs scenes instantly and records what they do. */
function host() {
  const log: string[] = [];
  const flags = new Map<string, unknown>();
  const items = new Set<string>();
  const h: CutsceneHost = {
    setInputLocked: () => {},
    after: (_ms, fn) => void setImmediate(fn),
    readingTime: () => 0,
    playerSay: (line) => log.push(`player: ${line}`),
    npcSay: (id, line) => log.push(`${id}: ${line}`),
    voiceSay: () => {},
    hideSpeech: () => {},
    walkPlayer: () => {},
    isPlayerMoving: () => false,
    stopPlayer: () => {},
    placePlayer: () => {},
    facePlayer: () => {},
    walkNpc: () => {},
    isNpcMoving: () => false,
    showOverlay: () => {},
    hideOverlay: () => {},
    addItem: (id) => {
      if (!items.has(id)) log.push(`receive ${id}`);
      items.add(id);
    },
    setFlag: (key, value) => {
      flags.set(key, value);
      log.push(`flag ${key}`);
    },
  };
  return { h, log, flags, items };
}

test("K-7 scans, punches the voucher, hands over a respirator, won't fit it", async () => {
  const { h, log, flags, items } = host();
  await runCutscene(h, K7_VOUCHER_SCENE);
  const L = K7_VOUCHER_LINES;
  assert.deepEqual(log, [
    `${K7_ID}: ${L.scan}`,
    `${K7_ID}: ${L.bearer}`,
    `${K7_ID}: ${L.item}`,
    `flag ${voucherFlag("respirator")}`,
    `receive ${RESPIRATOR_ITEM_ID}`,
    `${K7_ID}: ${L.noFitting}`,
    `player: ${L.where}`,
    `${K7_ID}: ${L.elsewhere}`,
    `flag ${voucherFlag("respirator")}`, // end: already done, harmless
  ]);
  assert.equal(flags.get("voucher_respirator"), true);
  assert.ok(items.has(RESPIRATOR_ITEM_ID));
});

test("skipping K-7's scene still punches the voucher and hands it over", async () => {
  const { h, flags, items } = host();
  let cut: Cutscene | undefined;
  const run = runCutscene(h, K7_VOUCHER_SCENE, (c) => (cut = c));
  cut!.skip();
  await run;
  assert.equal(flags.get("voucher_respirator"), true);
  assert.ok(items.has(RESPIRATOR_ITEM_ID));
});

test("given again, K-7 says the rest aren't available yet", async () => {
  const { h, log, items } = host();
  await runCutscene(h, K7_VOUCHER_AGAIN_SCENE);
  assert.deepEqual(log, [`${K7_ID}: ${K7_VOUCHER_LINES.again}`]);
  assert.equal(items.size, 0);
});

test("the respirator icon is symmetric and fits an inventory slot", () => {
  const art = buildRespiratorArt(4);
  assert.equal(art.rows.length, RESPIRATOR_ROWS);
  assert.ok(RESPIRATOR_COLS * 4 <= 80 && RESPIRATOR_ROWS * 4 <= 80);
  for (const row of art.rows) {
    assert.equal(row.length, RESPIRATOR_COLS);
    for (const key of row) {
      if (key !== ".") assert.ok(art.palette[key], `unknown key ${key}`);
    }
    // Same shape on both sides (shading may differ).
    const shape = [...row].map((c) => (c === "." ? "." : "#")).join("");
    assert.equal(shape, [...shape].reverse().join(""));
  }
});
