import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GEAR_FITTED_FLAG,
  K7_FIT_LINES,
  k7FitScene,
} from "../src/scenes/k7Greeting.ts";
import type { Cutscene, CutsceneHost } from "../src/cutscene/Cutscene.ts";

const ALL = ["chip", "respirator", "drone"] as const;

test("K-7 fits nothing until all three spots are punched", () => {
  assert.equal(k7FitScene([], false), undefined);
  assert.equal(k7FitScene(["chip"], false), undefined);
  assert.equal(k7FitScene(["chip", "respirator"], false), undefined);
  assert.equal(k7FitScene(["chip", "drone"], false), undefined);
});

test("with the voucher complete, K-7 fits both, once", async () => {
  assert.equal(k7FitScene(ALL, true), undefined, "already fitted");
  const scene = k7FitScene(ALL, false);
  assert.ok(scene);
  const said: string[] = [];
  const flags: Record<string, unknown> = {};
  let fittedAt = -1;
  const cut = {
    npcSay: async (_id: string, line: string) => void said.push(line),
    say: async (line: string) => void said.push(line),
    setFlag: (k: string, v: unknown) => {
      flags[k] = v;
      if (k === GEAR_FITTED_FLAG) fittedAt = said.length;
    },
  } as unknown as Cutscene;
  await scene.play(cut);
  assert.equal(said[0], K7_FIT_LINES.complete);
  assert.ok(said.includes(K7_FIT_LINES.respirator));
  assert.ok(said.includes(K7_FIT_LINES.filters));
  assert.equal(said.at(-1), K7_FIT_LINES.done);
  // He changes partway through, not at the very end.
  assert.ok(fittedAt > 0 && fittedAt < said.length);
  assert.equal(flags[GEAR_FITTED_FLAG], true);

  const ended: Record<string, unknown> = {};
  scene.end(
    {
      setFlag: (k: string, v: unknown) => void (ended[k] = v),
    } as unknown as CutsceneHost,
    true,
  );
  assert.equal(ended[GEAR_FITTED_FLAG], true, "a skip still fits it");
});
