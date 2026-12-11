import { test } from "node:test";
import assert from "node:assert/strict";
import {
  K7_GREETING_LINES,
  MECH_STORE_STAGE_ID,
  K7_COUNTER_SPOT,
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
  const moves: string[] = [];
  const cut = {
    walk: async (path: { x: number; y: number }[]) =>
      void moves.push(`walk ${path.map((p) => `${p.x},${p.y}`).join(" ")}`),
    face: (f: string) => void moves.push(`face ${f}`),
    npcSay: async (_id: string, line: string) => void said.push(line),
    say: async (line: string) => void said.push(line),
    setFlag: (k: string, v: unknown) => void (flags[k] = v),
  } as unknown as Cutscene;
  await scene.play(cut);
  const ended: Record<string, unknown> = {};
  scene.end(
    {
      setFlag: (k: string, v: unknown) => void (ended[k] = v),
      placePlayer: (p: { x: number; y: number }) =>
        void (ended.at = `${p.x},${p.y}`),
      facePlayer: (f: string) => void (ended.facing = f),
    } as unknown as CutsceneHost,
    false,
  );
  return { said, flags, ended, moves };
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

test("he walks up to the counter and faces K-7 before the scan", async () => {
  const scene = k7GreetingScene(["chip"], { respirator: true, drone: false });
  assert.ok(scene);
  const { moves, said, ended } = await play(scene);
  const spot = `${K7_COUNTER_SPOT.x},${K7_COUNTER_SPOT.y}`;
  assert.deepEqual(moves, [`walk ${spot}`, "face left"]);
  assert.equal(said[0], K7_GREETING_LINES.detect);
  // Skipped or not, he ends at the counter facing K-7.
  assert.equal(ended.at, spot);
  assert.equal(ended.facing, "left");
});

test("the counter spot is where you stand to talk to K-7", () => {
  const src = readFileSync("src/StageManager.ts", "utf8");
  assert.match(src, /interactionPoint: \{ \.\.\.K7_COUNTER_SPOT \}/);
});

test("the counter spot is close enough to hand things over, facing K-7", () => {
  const k7 = { x: 435, y: 525 }; // behind the counter
  const dx = k7.x - K7_COUNTER_SPOT.x;
  const dy = k7.y - K7_COUNTER_SPOT.y;
  assert.ok(Math.hypot(dx, dy) < 140, "within arm's reach across the counter");
  assert.ok(K7_COUNTER_SPOT.y >= 613, "on the shop floor");
  // faceTowards picks left when the gap is wider than it is tall.
  assert.ok(Math.abs(dx) > Math.abs(dy) && dx < 0);
});
