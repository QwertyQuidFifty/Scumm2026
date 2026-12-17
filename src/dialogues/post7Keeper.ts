/**
 * Whoever keeps POST 7, the Haven's back door, seen only as a shadow in
 * the sentry hut's window (effects/hutShadow). They're expecting the Noob
 * caravan: the Noobs, with no modern technology, rely on the Haven's
 * forces for protection, and in exchange bring in food against the
 * Haven's constant shortages. The caravan is late, and the keeper takes
 * the brush for one of them.
 *
 * How he gets in through here is still to be decided (see
 * backlog/docs/story.md); for now the conversation lets nothing happen.
 *
 * Every answer goes straight back to the main topics, one of which leaves.
 * Pure data, so it can be checked in Node.
 */
import type { DialogueResponse, DialogueTree } from "../DialogueTree";
import { parcelItemId } from "../items/parcels.ts";

/** The hut at POST 7: talking to it talks to its keeper. */
export const POST7_HUT_ID = "haven-hut";

const TOPICS: DialogueResponse[] = [
  {
    id: "p7_ask_caravan",
    text: "Noob caravan?",
    nextNodeId: "p7_caravan",
  },
  {
    id: "p7_say_yes",
    text: "Yes. That's me. I'm the caravan.",
    nextNodeId: "p7_yes",
  },
  {
    id: "p7_ask_delivery",
    text: "I've got a delivery for someone inside.",
    nextNodeId: "p7_delivery",
    conditions: [{ type: "inventory", key: parcelItemId("haven") }],
  },
  { id: "p7_ask_who", text: "Who are you?", nextNodeId: "p7_who" },
  { id: "p7_leave", text: "Never mind.", nextNodeId: "p7_bye" },
];

/** Follow-ups first, then the other topics, leaving out the one asked. */
const withTopics = (asked?: string): DialogueResponse[] =>
  TOPICS.filter((t) => t.nextNodeId !== asked);

export const POST7_KEEPER_TREE: DialogueTree = {
  npcId: POST7_HUT_ID,
  // Through the hut's window: the warm colour of its lamp, not NPC green.
  textColor: 0xffc070,
  startNodeId: "p7_hello",
  returnNodeId: "p7_again",
  nodes: {
    p7_hello: {
      id: "p7_hello",
      npcText: "You with the noob caravan!? About time you showed up!",
      responses: TOPICS,
    },
    p7_again: {
      id: "p7_again",
      npcText: "Back again. Still no cart, I'm guessing.",
      responses: TOPICS,
    },

    p7_caravan: {
      id: "p7_caravan",
      npcText:
        "The food run! The Noobs bring grain and eggs, we keep the raiders off their huts. Fair trade. Three days late, mind. There's a queue in there for soup.",
      responses: withTopics("p7_caravan"),
    },
    p7_yes: {
      id: "p7_yes",
      npcText:
        "Then where's the cart? I don't see a cart. I see a kid with a box.",
      responses: withTopics("p7_yes"),
    },
    p7_delivery: {
      id: "p7_delivery",
      npcText:
        "Deliveries come with the caravan. No caravan, no gate. Not my rule. Well. It is my rule.",
      responses: withTopics("p7_delivery"),
    },
    p7_who: {
      id: "p7_who",
      npcText: "Post 7. Night shift. Every shift's the night shift.",
      responses: withTopics("p7_who"),
    },
    p7_bye: {
      id: "p7_bye",
      npcText: "If you see the Noobs, tell them the gate's hungry.",
      responses: [],
    },
  },
};
