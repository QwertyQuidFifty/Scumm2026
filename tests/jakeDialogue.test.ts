import { test } from "node:test";
import assert from "node:assert/strict";
import { JAKE_TREE } from "../src/dialogues/jake.ts";
import { DialogueManager } from "../src/DialogueTree.ts";
import { checkDialogueTree } from "./helpers/treeChecks.ts";
import {
  JAKE_DELIVERIES_SCENE_ID,
  JAKE_JOB_SCENE_ID,
} from "../src/scenes/jakeJob.ts";
import { DELIVERY_JOB_FLAG } from "../src/items/parcels.ts";

checkDialogueTree("Jake", JAKE_TREE);

const ALL_BASICS = ["voucher_chip", "voucher_respirator", "voucher_drone"];

/** Where "work" topics lead from the greeting (a node or a scene). */
const workAnswers = (flags: string[]) => {
  const manager = new DialogueManager();
  manager.registerDialogueTree(JAKE_TREE);
  for (const flag of flags) manager.setFlag(flag, true);
  manager.startDialogue(JAKE_TREE.npcId);
  return manager
    .getAvailableResponses(new Set())
    .map((r) => r.scene ?? r.nextNodeId)
    .filter((id) => /^jake_(work|job)|^jake-/.test(id ?? ""));
};

test("Jake: basics first, until all three voucher cybernetics are in", () => {
  assert.deepEqual(workAnswers(["voucher_chip"]), ["jake_work_not_yet"]);
  assert.deepEqual(workAnswers(["voucher_chip", "voucher_respirator"]), [
    "jake_work_not_yet",
  ]);
  assert.deepEqual(workAnswers(["voucher_chip", "voucher_drone"]), [
    "jake_work_not_yet",
  ]);
});

test("Jake: with the basics in, asking about work starts the job", () => {
  assert.deepEqual(workAnswers(ALL_BASICS), ["jake_job_offer"]);
  const n = JAKE_TREE.nodes;
  assert.match(n.jake_job_record.npcText, /four hundred and twelve/);
  // Every way through the offer can take the job, which plays the hand-over.
  const deals = Object.values(n)
    .flatMap((node) => node.responses)
    .filter((r) => r.scene === JAKE_JOB_SCENE_ID);
  assert.ok(deals.length >= 2);
  for (const node of ["jake_job_drops", "jake_job_pay"]) {
    assert.ok(n[node].responses.some((r) => r.scene === JAKE_JOB_SCENE_ID));
  }
});

test("Jake: once the job's taken, work talk is a reminder of what's left", () => {
  assert.deepEqual(workAnswers([...ALL_BASICS, DELIVERY_JOB_FLAG]), [
    JAKE_DELIVERIES_SCENE_ID,
  ]);
});

test("Jake: the Wilds, the Haven and the Noobs, without naming what's undecided", () => {
  const n = JAKE_TREE.nodes;
  assert.match(n.jake_city_info.npcText, /Spawn Point/);
  assert.match(n.jake_city_info.npcText, /Wilds/);
  assert.match(n.jake_city_info.npcText, /opts in/);
  assert.match(n.jake_haven.npcText, /no leaving/i);
  assert.match(n.jake_noobs.npcText, /level one/);
  for (const node of Object.values(n)) {
    assert.doesNotMatch(node.npcText, /xX|1998|prophet named/i);
  }
});
