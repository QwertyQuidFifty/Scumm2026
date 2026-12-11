/**
 * Brother Tutorial, a preacher of the Noobs, who takes Maya's corner once
 * she has moved on (when the brush takes Jake's parcels). The Noob faith:
 * life peaks while you're still a beginner, so every upgrade is a step
 * down. A smoothskin is the purest thing he has ever seen.
 *
 * Every answer goes straight back to the main topics, one of which leaves.
 * Pure data, so it can be checked in Node.
 */
import type { DialogueResponse, DialogueTree } from "../DialogueTree";
import { parcelItemId } from "../items/parcels.ts";

export const PREACHER_ID = "noob-preacher";

const TOPICS: DialogueResponse[] = [
  {
    id: "np_ask_faith",
    text: "Level one is the summit?",
    nextNodeId: "np_faith",
  },
  {
    id: "np_ask_town",
    text: "Where do the Noobs live?",
    nextNodeId: "np_town",
  },
  {
    id: "np_ask_parcel",
    text: "I've got a parcel for your town.",
    nextNodeId: "np_parcel",
    conditions: [{ type: "inventory", key: parcelItemId("noobs") }],
  },
  {
    id: "np_ask_maya",
    text: "Wasn't there a tech-seller on this corner?",
    nextNodeId: "np_maya",
  },
  { id: "np_leave", text: "I'll think about it.", nextNodeId: "np_bye" },
];

const others = (id: string) => TOPICS.filter((r) => r.id !== id);

export const PREACHER_TREE: DialogueTree = {
  npcId: PREACHER_ID,
  startNodeId: "np_greeting",
  returnNodeId: "np_hello",
  nodes: {
    np_greeting: {
      id: "np_greeting",
      npcText:
        "Blessed are the beginners! Look at you, smoothskin: no chrome, no scars, not a single upgrade. Level one, and level one is the summit. I am Brother Tutorial.",
      responses: TOPICS,
    },
    np_hello: {
      id: "np_hello",
      npcText: "Welcome back, beginner! Still unpatched? Good. Stay that way.",
      responses: TOPICS,
    },
    np_faith: {
      id: "np_faith",
      npcText:
        "The Prophet teaches that life peaks at the first play. Before the grind, before the meta, before the patch notes. Every skill you learn is a wonder you lose. I learned to tie my shoes once. I regret it daily.",
      responses: others("np_ask_faith"),
    },
    np_town: {
      id: "np_town",
      npcText:
        "Out past the Wilds, where the clocks stopped on launch day. No updates, no sequels, just the starter zone forever. You'd be so welcome. You're practically pure.",
      responses: others("np_ask_town"),
    },
    np_parcel: {
      id: "np_parcel",
      npcText:
        "A package? From outside? Don't tell me what's in it! Unboxing is sacred. Take it to the town yourself. The elders will want to see that face. Such a fresh face.",
      responses: others("np_ask_parcel"),
    },
    np_maya: {
      id: "np_maya",
      npcText:
        "The tech-seller? She packed up her chips and wires and went. Said the corner had got too crowded. I think she meant me. The Prophet forgives her. Her stock was very advanced.",
      responses: others("np_ask_maya"),
    },
    np_bye: {
      id: "np_bye",
      npcText: "Think less! Thinking is how the grind begins.",
      responses: [],
    },
  },
};
