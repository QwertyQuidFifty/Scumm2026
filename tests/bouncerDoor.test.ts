import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Cutscene,
  runCutscene,
  type CutsceneHost,
} from "../src/cutscene/Cutscene.ts";
import {
  barDoorOutcome,
  BOUNCER_ID,
  BOUNCER_LET_IN_FLAG,
  BOUNCER_LINES,
  BOUNCER_REFUSE_SCENE,
  BOUNCER_SCAN_SCENE,
} from "../src/scenes/bouncerDoor.ts";
import { K7_VOUCHER_LINES } from "../src/scenes/k7Voucher.ts";

/** Runs scenes instantly and records what they do. */
function host() {
  const log: string[] = [];
  const flags = new Map<string, unknown>();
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
    facePlayer: (f) => log.push(`face ${f}`),
    walkNpc: () => {},
    isNpcMoving: () => false,
    showOverlay: () => {},
    hideOverlay: () => {},
    addItem: (id) => log.push(`receive ${id}`),
    setFlag: (key, value) => {
      flags.set(key, value);
      log.push(`flag ${key}`);
    },
  };
  return { h, log, flags };
}

test("no chip, no entry; chipped is scanned once, then walks in", () => {
  assert.equal(barDoorOutcome(false, false), "refuse");
  assert.equal(barDoorOutcome(false, true), "refuse");
  assert.equal(barDoorOutcome(true, false), "scan");
  assert.equal(barDoorOutcome(true, true), "enter");
});

test("without a chip the bouncer turns the player away, and spots the reboot", async () => {
  const { h, log, flags } = host();
  await runCutscene(h, BOUNCER_REFUSE_SCENE);
  const L = BOUNCER_LINES;
  assert.deepEqual(log, [
    "face right",
    `${BOUNCER_ID}: ${L.holdIt}`,
    `${BOUNCER_ID}: ${L.noChip}`,
    `${BOUNCER_ID}: ${L.reboot}`,
    `player: ${L.roughNight}`,
    `${BOUNCER_ID}: ${L.getChipped}`,
  ]);
  assert.equal(flags.size, 0, "not let in");
  assert.match(L.reboot, /reboot/i);
});

test("chipped, the bouncer scans the player in, even if skipped", async () => {
  const { h, log, flags } = host();
  await runCutscene(h, BOUNCER_SCAN_SCENE);
  assert.ok(log.includes(`${BOUNCER_ID}: ${BOUNCER_LINES.scanned}`));
  assert.equal(flags.get(BOUNCER_LET_IN_FLAG), true);

  const skipped = host();
  let cut: Cutscene | undefined;
  const run = runCutscene(skipped.h, BOUNCER_SCAN_SCENE, (c) => (cut = c));
  cut!.skip();
  await run;
  assert.equal(skipped.flags.get(BOUNCER_LET_IN_FLAG), true);
});

test("the player never owns up to the reboot", () => {
  const playerLines = [
    BOUNCER_LINES.roughNight,
    K7_VOUCHER_LINES.between,
    K7_VOUCHER_LINES.ow,
    K7_VOUCHER_LINES.pet,
  ];
  for (const line of playerLines) {
    assert.doesNotMatch(line, /\bI (was|got|am|'ve been) reboot/i);
  }
  assert.match(K7_VOUCHER_LINES.bearer, /reboot labs/);
});
