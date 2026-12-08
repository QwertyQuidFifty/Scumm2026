/**
 * Unit K-7, the Mech Store's shopkeeper android: dry, literal and still
 * opening the store every day for an owner who hasn't been back in over a
 * year.
 *
 * Every answer goes straight back to the main topics, one of which
 * leaves. Some topics only appear when you carry the right thing (the
 * voucher, the golden key). Once you have the ID chip, the voucher topic
 * gives way to the respirator and the drone, until you have those.
 *
 * Pure data, so it can be checked in Node.
 */
import type {
  DialogueCondition,
  DialogueResponse,
  DialogueTree,
} from "../DialogueTree";
import { voucherFlag, type VoucherPerk } from "../items/voucher.ts";

export const SHOPKEEPER_ID = "shopkeeper";

const redeemed = (perk: VoucherPerk): DialogueCondition => ({
  type: "flag",
  key: voucherFlag(perk),
  value: true,
});
/** An unset flag: no value. */
const notYet = (perk: VoucherPerk): DialogueCondition => ({
  type: "flag",
  key: voucherFlag(perk),
  value: undefined,
});

/** The topics you can raise, offered at the start and after each answer. */
const TOPICS: DialogueResponse[] = [
  { id: "k7_ask_stock", text: "What do you sell?", nextNodeId: "k7_stock" },
  {
    id: "k7_ask_owner",
    text: "Who runs this place?",
    nextNodeId: "k7_owner",
  },
  {
    id: "k7_ask_robot",
    text: "What's the story with the big robot in the corner?",
    nextNodeId: "k7_big_robot",
  },
  {
    id: "k7_ask_voucher",
    text: "Someone gave me this voucher and said you'd take care of the rest.",
    nextNodeId: "k7_voucher",
    conditions: [
      { type: "inventory", key: "voucher" },
      notYet("chip"), // K-7 has it covered after that
    ],
  },
  {
    id: "k7_ask_respirator",
    text: "Any sign of my respirator?",
    nextNodeId: "k7_respirator",
    conditions: [redeemed("chip"), notYet("respirator")],
  },
  {
    id: "k7_ask_drone",
    text: "About that drone...",
    nextNodeId: "k7_drone",
    conditions: [redeemed("chip"), notYet("drone")],
  },
  {
    id: "k7_ask_golden_key",
    text: "Can you tell me anything about this golden key?",
    nextNodeId: "k7_golden_key",
    conditions: [{ type: "inventory", key: "golden-key" }],
  },
  { id: "k7_leave", text: "Just browsing.", nextNodeId: "k7_bye" },
];

/** Back to the topics. */
/**
 * After an answer, the conversation goes straight back to the main topics
 * (no "Something else." step): any follow-up questions come first, then
 * the other topics, leaving out the one just asked.
 */
const withTopics = (
  followUps: DialogueResponse[] = [],
  asked?: string,
): DialogueResponse[] => [
  ...followUps,
  ...TOPICS.filter((t) => t.nextNodeId !== asked),
];

export const SHOPKEEPER_TREE: DialogueTree = {
  npcId: SHOPKEEPER_ID,
  startNodeId: "k7_greeting",
  nodes: {
    k7_greeting: {
      id: "k7_greeting",
      npcText:
        "Greetings, organic. Unit K-7, Mech Store retail interface. State your requirement.",
      responses: TOPICS,
    },

    k7_stock: {
      id: "k7_stock",
      npcText:
        "Servos. Optics. Neural jacks. Replacement limbs, left-handed only this week.",
      responses: withTopics(
        [
          {
            id: "k7_ask_left",
            text: "Left-handed only?",
            nextNodeId: "k7_left",
          },
          {
            id: "k7_ask_upgrade",
            text: "How much for an upgrade?",
            nextNodeId: "k7_upgrade",
          },
        ],
        "k7_stock",
      ),
    },
    k7_left: {
      id: "k7_left",
      npcText:
        "There was a supply chain incident. I have been instructed not to discuss the supply chain incident.",
      responses: withTopics(
        [
          {
            id: "k7_ask_incident",
            text: "What supply chain incident?",
            nextNodeId: "k7_incident",
          },
        ],
        "k7_stock",
      ),
    },
    k7_incident: {
      id: "k7_incident",
      npcText: "There was no incident. Your query has been logged.",
      responses: withTopics([], "k7_stock"),
    },
    k7_upgrade: {
      id: "k7_upgrade",
      npcText:
        "Scanning. Current model: unmodified human. Estimated upgrade cost: everything you own. Twice.",
      responses: withTopics(
        [
          {
            id: "k7_ask_instalments",
            text: "Can I pay in instalments?",
            nextNodeId: "k7_instalments",
          },
        ],
        "k7_stock",
      ),
    },
    k7_instalments: {
      id: "k7_instalments",
      npcText:
        "Payment in credits only. Barter protocols disabled. Optimism protocols also disabled.",
      responses: withTopics([], "k7_stock"),
    },

    k7_owner: {
      id: "k7_owner",
      npcText:
        "The owner is away. The owner has been away for 412 days. I continue to open the store. Nobody has told me to stop.",
      responses: withTopics(
        [
          {
            id: "k7_ask_checks",
            text: "Doesn't anyone check on you?",
            nextNodeId: "k7_lonely",
          },
        ],
        "k7_owner",
      ),
    },
    k7_lonely: {
      id: "k7_lonely",
      npcText:
        "Loneliness is not in my firmware. I have, however, rearranged the shelves 3,094 times.",
      responses: withTopics(
        [
          {
            id: "k7_ask_rearranged",
            text: "Do you want me to tell the owner anything?",
            nextNodeId: "k7_message",
          },
        ],
        "k7_owner",
      ),
    },
    k7_message: {
      id: "k7_message",
      npcText:
        "Tell them the shelves are in order. Tell them... the store is open.",
      responses: withTopics([], "k7_owner"),
    },

    k7_big_robot: {
      id: "k7_big_robot",
      npcText:
        "That is Unit M-1. Heavy lifting model. It was switched off for asking too many questions.",
      responses: withTopics(
        [
          {
            id: "k7_ask_questions",
            text: "What kind of questions?",
            nextNodeId: "k7_questions",
          },
        ],
        "k7_big_robot",
      ),
    },
    k7_questions: {
      id: "k7_questions",
      npcText: "Questions like yours.",
      responses: withTopics([], "k7_big_robot"),
    },

    k7_voucher: {
      id: "k7_voucher",
      npcText:
        "I take care of vouchers. Present it: select it, then use it on me. I do not accept verbal vouchers.",
      responses: withTopics([], "k7_voucher"),
    },
    k7_respirator: {
      id: "k7_respirator",
      npcText:
        "Still in transit. The courier's crate has been sitting outside the bar for nine days, locked. I assume the drinks are large.",
      responses: withTopics(
        [
          {
            id: "k7_ask_find_courier",
            text: "How would I know the courier?",
            nextNodeId: "k7_courier",
          },
        ],
        "k7_respirator",
      ),
    },
    k7_courier: {
      id: "k7_courier",
      npcText:
        "Company uniform, company crate, nine days late. His last message: 'Can't talk.' Courier training covers this situation poorly.",
      responses: withTopics([], "k7_respirator"),
    },
    k7_drone: {
      id: "k7_drone",
      npcText:
        "Recalled. I am still forbidden to mention Maya, outside, pink hair. Please do not go and ask her.",
      responses: withTopics(
        [
          {
            id: "k7_ask_gnats",
            text: "What are gnats?",
            nextNodeId: "k7_gnats",
          },
        ],
        "k7_drone",
      ),
    },
    k7_gnats: {
      id: "k7_gnats",
      npcText:
        "Tiny drones. They bite you, read your blood and fly home to report it. They were made to resemble insects. Too well. None has ever got past a street sign.",
      responses: withTopics([], "k7_drone"),
    },
    k7_golden_key: {
      id: "k7_golden_key",
      npcText:
        "Analysing. Brass, hand-cut, pre-network. Whatever it opens does not want to be found by a computer.",
      responses: withTopics([], "k7_golden_key"),
    },

    k7_bye: {
      id: "k7_bye",
      npcText: "Browsing acknowledged. Please do not touch the merchandise.",
      responses: [], // ends the conversation
    },
  },
};
