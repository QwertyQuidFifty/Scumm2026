/**
 * The newbie at the Haven's Intake booth: four days into the job, knows
 * the handbook by heart, and toes the line hard. A smooth-skinned stranger
 * can only be here to opt in. That someone inside might want something
 * from outside is beyond him: the Haven has everything; that's the point.
 * He won't take the parcel, but he can't help mentioning Post 7.
 *
 * Every answer goes straight back to the main topics, one of which leaves.
 * Pure data, so it can be checked in Node.
 */
import type { DialogueResponse, DialogueTree } from "../DialogueTree";
import { parcelItemId } from "../items/parcels.ts";

export const HAVEN_NEWBIE_ID = "haven-newbie";

const TOPICS: DialogueResponse[] = [
  {
    id: "hn_ask_delivery",
    text: "I've got a delivery for someone inside.",
    nextNodeId: "hn_delivery",
    conditions: [{ type: "inventory", key: parcelItemId("haven") }],
  },
  { id: "hn_ask_optin", text: "What's opting in?", nextNodeId: "hn_optin" },
  {
    id: "hn_ask_queue",
    text: "Why is everyone waiting?",
    nextNodeId: "hn_queue",
  },
  {
    id: "hn_ask_other",
    text: "Is there any other way in?",
    nextNodeId: "hn_other",
  },
  {
    id: "hn_ask_job",
    text: "How long have you worked here?",
    nextNodeId: "hn_job",
  },
  { id: "hn_leave", text: "I'll think about it.", nextNodeId: "hn_bye" },
];

/** Follow-ups first, then the other topics, leaving out the one asked. */
const withTopics = (
  followUps: DialogueResponse[] = [],
  asked?: string,
): DialogueResponse[] => [
  ...followUps,
  ...TOPICS.filter((t) => t.nextNodeId !== asked),
];

export const HAVEN_NEWBIE_TREE: DialogueTree = {
  npcId: HAVEN_NEWBIE_ID,
  startNodeId: "hn_hello",
  returnNodeId: "hn_again",
  nodes: {
    hn_hello: {
      id: "hn_hello",
      npcText:
        "Welcome to Haven Intake! Safety is a choice! You've come to opt in. I can tell. Look at you: barely a cybernetic on you. You're perfect.",
      responses: TOPICS,
    },
    hn_again: {
      id: "hn_again",
      npcText:
        "You're back! Ready to opt in? Take a number. Any number. They're all six to eight months.",
      responses: TOPICS,
    },

    hn_optin: {
      id: "hn_optin",
      npcText:
        "You hand in your implants, your devices and your past, and the Haven keeps you safe. Forever! Clean air, clean water, clean records. Processing takes six to eight months.",
      responses: withTopics(
        [
          {
            id: "hn_ask_past",
            text: "Hand in my past?",
            nextNodeId: "hn_past",
          },
        ],
        "hn_optin",
      ),
    },
    hn_past: {
      id: "hn_past",
      npcText:
        "It's in the handbook. Section four: Your Past Is Not Safe. We keep it somewhere safe. ...Section four is a bit confusing, honestly.",
      responses: withTopics([], "hn_optin"),
    },

    hn_queue: {
      id: "hn_queue",
      npcText:
        "Processing! Every applicant is processed thoroughly and fairly, in the order received. That gentleman is being processed very thoroughly. Since March.",
      responses: withTopics([], "hn_queue"),
    },

    hn_job: {
      id: "hn_job",
      npcText:
        "Four days! Best four days of my life. I know the whole handbook by heart. Section one: the Haven is safe. Section two: outside is not.",
      responses: withTopics(
        [
          {
            id: "hn_ask_uniform",
            text: "Nice hat.",
            nextNodeId: "hn_hat",
          },
        ],
        "hn_job",
      ),
    },
    hn_hat: {
      id: "hn_hat",
      npcText:
        "Thank you! It's one size. I'll grow into it. The handbook says we all grow into the Haven.",
      responses: withTopics([], "hn_job"),
    },

    hn_delivery: {
      id: "hn_delivery",
      npcText: "A delivery. From... outside. For someone... inside?",
      responses: [
        { id: "hn_say_yes", text: "That's right.", nextNodeId: "hn_baffled" },
      ],
    },
    hn_baffled: {
      id: "hn_baffled",
      npcText:
        "But nobody in the Haven needs anything from outside. We have everything in here. That's the whole point. It's on the posters!",
      responses: [
        {
          id: "hn_say_ordered",
          text: "Somebody in there ordered it.",
          nextNodeId: "hn_ordered",
        },
      ],
    },
    hn_ordered: {
      id: "hn_ordered",
      npcText:
        "Then somebody has made a mistake, and mistakes get reported. I'll have to log this. ...There's no form for this. Why is there no form for this?",
      responses: [
        {
          id: "hn_ask_leave",
          text: "Can't I just leave it with you?",
          nextNodeId: "hn_no",
        },
      ],
    },
    hn_no: {
      id: "hn_no",
      npcText:
        "Absolutely not! Nothing goes through Intake but applicants. Unscanned items go in the incinerator, and that one says DO NOT SCAN. That's two problems.",
      responses: withTopics([], "hn_delivery"),
    },

    hn_other: {
      id: "hn_other",
      npcText:
        "Another way in? There's one gate. This gate. The Haven is perfectly sealed.",
      responses: withTopics(
        [
          {
            id: "hn_ask_wall",
            text: "What about further along the wall?",
            nextNodeId: "hn_post7",
          },
        ],
        "hn_other",
      ),
    },
    hn_post7: {
      id: "hn_post7",
      npcText:
        "Post 7 is a decommissioned maintenance access and is not in use. Nobody goes to Post 7. Especially not with unscanned parcels. ...I'm not supposed to say Post 7. Forget Post 7.",
      responses: withTopics([], "hn_other"),
    },

    hn_bye: {
      id: "hn_bye",
      npcText: "Stay safe! Or, better still, opt in!",
      responses: [], // ends the conversation
    },
  },
};
