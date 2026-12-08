import { test } from "node:test";
import assert from "node:assert/strict";
import {
  K7_GREETING_LINES,
  MECH_STORE_STAGE_ID,
  k7GreetingScene,
  perksToRedeem,
} from "../src/scenes/k7Greeting.ts";
import { K7_RESPIRATOR_LINES } from "../src/scenes/courier.ts";
import { K7_DRONE_LINES } from "../src/scenes/gnats.ts";
import { voucherFlag } from "../src/items/voucher.ts";
import type { Cutscene, CutsceneHost } from "../src/cutscene/Cutscene.ts";
import { readFileSync } from "node:fs";

const both = { respirator: true, drone: true };
const none = { respirator: false, drone: false };

/** Plays a scene, recording lines and flags. */
async function play(scene: NonNullable<ReturnType<typeof k7GreetingScene>>) {
  const said: string[] = [];
  const flags: Record<string, unknown> = {};
  const cut = {
    npcSay: async (_id: string, line: string) => void said.push(line),
    say: async (line: string) => void said.push(line),
    setFlag: (k: string, v: unknown) => void (flags[k] = v),
  } as unknown as Cutscene;
  await scene.play(cut);
  const ended: Record<string, unknown> = {};
  scene.end(
    {
      setFlag: (k: string, v: unknown) => void (ended[k] = v),
    } as unknown as CutsceneHost,
    false,
  );
  return { said, flags, ended };
}

test("nothing to say before the chip, or with nothing new to punch", () => {
  assert.deepEqual(perksToRedeem([], both), []);
  assert.equal(k7GreetingScene([], both), undefined);
  assert.equal(k7GreetingScene(["chip"], none), undefined);
  assert.equal(
    k7GreetingScene(["chip", "respirator", "drone"], both),
    undefined,
  );
});

test("carrying the respirator, K-7 redeems it on sight", async () => {
  const scene = k7GreetingScene(["chip"], { respirator: true, drone: false });
  assert.ok(scene);
  const { said, flags, ended } = await play(scene);
  assert.equal(said[0], K7_GREETING_LINES.detect);
  assert.ok(said.includes(K7_RESPIRATOR_LINES.punch));
  assert.ok(!said.includes(K7_DRONE_LINES.punch));
  assert.equal(flags[voucherFlag("respirator")], true);
  assert.equal(ended[voucherFlag("respirator")], true);
  assert.equal(ended[voucherFlag("drone")], undefined);
});

test("carrying both, K-7 punches both in one go", async () => {
  const scene = k7GreetingScene(["chip"], both);
  assert.ok(scene);
  const { said, ended } = await play(scene);
  assert.ok(said.includes(K7_RESPIRATOR_LINES.punch));
  assert.ok(said.includes(K7_GREETING_LINES.more));
  assert.ok(said.includes(K7_DRONE_LINES.punch));
  assert.equal(ended[voucherFlag("respirator")], true);
  assert.equal(ended[voucherFlag("drone")], true);
});

test("an item already punched is skipped", () => {
  assert.deepEqual(perksToRedeem(["chip", "respirator"], both), ["drone"]);
});

test("the shop's stage id is the Mech Store", () => {
  const source = readFileSync("src/StageManager.ts", "utf8");
  assert.match(
    source,
    new RegExp(`id: "${MECH_STORE_STAGE_ID}",\\s+name: "Mech Store"`),
  );
});
