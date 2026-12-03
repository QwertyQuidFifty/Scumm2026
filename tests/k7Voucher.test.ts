import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Cutscene,
  runCutscene,
  type CutsceneHost,
} from "../src/cutscene/Cutscene.ts";
import {
  CHIP_FLAG,
  K7_ID,
  K7_VOUCHER_AGAIN_SCENE,
  K7_VOUCHER_LINES,
  K7_VOUCHER_SCENE,
} from "../src/scenes/k7Voucher.ts";
import { voucherFlag } from "../src/items/voucher.ts";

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

test("K-7 scans the player, chips him and punches the voucher; no item", async () => {
  const { h, log, flags, items } = host();
  await runCutscene(h, K7_VOUCHER_SCENE);
  const L = K7_VOUCHER_LINES;
  assert.deepEqual(log, [
    `${K7_ID}: ${L.scan}`,
    `${K7_ID}: ${L.bearer}`,
    `player: ${L.between}`,
    `${K7_ID}: ${L.item}`,
    `player: ${L.ow}`,
    `flag ${CHIP_FLAG}`,
    `${K7_ID}: ${L.tagged}`,
    `player: ${L.pet}`,
    `${K7_ID}: ${L.punch}`,
    `player: ${L.others}`,
    `${K7_ID}: ${L.transit}`,
    `${K7_ID}: ${L.courier}`,
    `${K7_ID}: ${L.recalled}`,
    `player: ${L.soWhere}`,
    `${K7_ID}: ${L.forbidden}`,
    `player: ${L.thanks}`,
    `flag ${CHIP_FLAG}`, // end: already done, harmless
  ]);
  assert.equal(CHIP_FLAG, voucherFlag("chip"));
  assert.equal(flags.get("voucher_chip"), true);
  assert.equal(items.size, 0, "the chip is in him, not in the inventory");
});

test("skipping K-7's scene still chips the player", async () => {
  const { h, flags, items } = host();
  let cut: Cutscene | undefined;
  const run = runCutscene(h, K7_VOUCHER_SCENE, (c) => (cut = c));
  cut!.skip();
  await run;
  assert.equal(flags.get("voucher_chip"), true);
  assert.equal(items.size, 0);
});

test("given again, K-7 repeats both hints", async () => {
  const { h, log, items } = host();
  await runCutscene(h, K7_VOUCHER_AGAIN_SCENE);
  assert.deepEqual(log, [`${K7_ID}: ${K7_VOUCHER_LINES.again}`]);
  assert.match(K7_VOUCHER_LINES.again, /courier.*bar.*Maya/);
  assert.equal(items.size, 0);
});
