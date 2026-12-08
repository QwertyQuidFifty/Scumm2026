import { test } from "node:test";
import assert from "node:assert/strict";
import {
  RESTROOM_DOOR_ID,
  RESTROOM_VOICE_TREE,
} from "../src/dialogues/restroomVoice.ts";
import {
  BAR_RESPONSES,
  RESTROOM_SOUNDS,
  createBarStage,
} from "../src/stages/barStage.ts";
import { checkDialogueTree } from "./helpers/treeChecks.ts";

checkDialogueTree("restroom voice", RESTROOM_VOICE_TREE);

const stage = createBarStage();

test("the voice belongs to the bar's restroom door", () => {
  assert.equal(RESTROOM_VOICE_TREE.npcId, RESTROOM_DOOR_ID);
  assert.ok(stage.objects.some((o) => o.id === RESTROOM_DOOR_ID));
});

test("the voice is heard, not seen: its lines aren't NPC green", () => {
  assert.ok(RESTROOM_VOICE_TREE.textColor !== undefined);
  assert.notEqual(RESTROOM_VOICE_TREE.textColor, 0x00ff00);
});

test("the restroom makes noises from above its door", () => {
  const source = stage.ambientSources?.find((s) => s.id === RESTROOM_DOOR_ID);
  assert.ok(source, "restroom sound source");
  assert.deepEqual(source.lines, RESTROOM_SOUNDS);
  const door = stage.objects.find((o) => o.id === RESTROOM_DOOR_ID)!;
  const top = Math.min(...door.polygon!.map((p) => p.y));
  const left = Math.min(...door.polygon!.map((p) => p.x));
  const right = Math.max(...door.polygon!.map((p) => p.x));
  assert.ok(source.position.y < top, "caption above the door");
  assert.ok(source.position.x > left && source.position.x < right);
  // On screen when the view is scrolled to the far right of the room.
  const screenX = source.position.x - (stage.backgroundWidth - 1024);
  assert.ok(screenX > 40 && screenX < 1024 - 40);
});

test("looking at the door hints that someone's inside", () => {
  assert.match(BAR_RESPONSES[RESTROOM_DOOR_ID].look ?? "", /someone/i);
});

test("through the door he gives nothing away", () => {
  for (const node of Object.values(RESTROOM_VOICE_TREE.nodes)) {
    // Once he has handed over his ID, there's nothing left to hide.
    if (node.id === "rv_courier") continue;
    const text = node.npcText;
    assert.doesNotMatch(
      text,
      /\bcourier\b|\bcrate\b|\bID\b|\bkeys?\b/i,
      node.id,
    );
    assert.doesNotMatch(text, /\bport\b|dryer|socket|coupler/i, node.id);
  }
});
