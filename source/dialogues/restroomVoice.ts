/**
 * Whoever is locked in the bar's restroom: K-7's courier, nine days late
 * with the respirator, hiding from the bouncer (whose new arm he got wrong,
 * twice). He's jacked into the hand dryer ("the only secure terminal in the
 * district") and would rather live in there than come out. You only ever
 * hear him through the door, so his lines are a muffled yellow rather than
 * NPC green. Asked about the respirator, he hints at the dryer's service
 * socket (see scenes/courier.ts).
 *
 * Every answer goes straight back to the main topics, one of which leaves.
 * Pure data, so it can be checked in Node.
 */
import type { DialogueResponse, DialogueTree } from "../DialogueTree";
import { COURIER_FLAGS } from "../scenes/courier.ts";

/** The restroom door object in the bar: talking to it talks to the voice. */
export const RESTROOM_DOOR_ID = "restroom-door";

const TOPICS: DialogueResponse[] = [
  {
    id: "rv_ask_ok",
    text: "Are you okay in there?",
    nextNodeId: "rv_ok",
  },
  { id: "rv_ask_who", text: "Who's in there?", nextNodeId: "rv_who" },
  {
    id: "rv_ask_respirator",
    text: "K-7 sent me for my respirator.",
    nextNodeId: "rv_respirator",
    conditions: [{ type: "flag", key: COURIER_FLAGS.id, value: undefined }],
  },
  {
    id: "rv_ask_courier",
    text: "So I'm a courier now?",
    nextNodeId: "rv_courier",
    conditions: [{ type: "flag", key: COURIER_FLAGS.id, value: true }],
  },
  {
    id: "rv_ask_how_long",
    text: "How long have you been in there?",
    nextNodeId: "rv_how_long",
  },
  {
    id: "rv_ask_humming",
    text: "Was that... humming?",
    nextNodeId: "rv_humming",
  },
  { id: "rv_leave", text: "Sorry. Wrong door.", nextNodeId: "rv_bye" },
];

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

export const RESTROOM_VOICE_TREE: DialogueTree = {
  npcId: RESTROOM_DOOR_ID,
  textColor: 0xffd870,
  startNodeId: "rv_occupied",
  nodes: {
    rv_occupied: {
      id: "rv_occupied",
      npcText: "OCCUPIED! ...Who's asking?",
      responses: TOPICS,
    },

    rv_ok: {
      id: "rv_ok",
      npcText:
        "Define okay. The tap works, and I'm jacked into the hand dryer. It's the only secure terminal in the district.",
      responses: withTopics(
        [
          {
            id: "rv_ask_dryer",
            text: "The hand dryer is a terminal?",
            nextNodeId: "rv_dryer",
          },
        ],
        "rv_ok",
      ),
    },
    rv_dryer: {
      id: "rv_dryer",
      npcText:
        "No firmware updates since the war. Nobody hacks a hand dryer. Which is exactly why I'm in one. Figuratively.",
      responses: withTopics([], "rv_ok"),
    },

    rv_who: {
      id: "rv_who",
      npcText:
        "Nobody. A courier. An EX-courier. A paying customer. Tell Jake I'll pay on Tuesday.",
      responses: withTopics(
        [
          {
            id: "rv_say_bouncer",
            text: "There's a new bouncer on the door, by the way.",
            nextNodeId: "rv_bouncer",
          },
        ],
        "rv_who",
      ),
    },
    rv_bouncer: {
      id: "rv_bouncer",
      npcText: "A bouncer? Since when? ...Big guy? Long coat? Mirrored shades?",
      responses: [
        {
          id: "rv_say_nobody",
          text: "No. Just a regular bouncer.",
          nextNodeId: "rv_relief",
        },
        {
          id: "rv_say_yes",
          text: "Long coat, mirrored shades. That's him.",
          nextNodeId: "rv_panic",
        },
      ],
    },
    rv_relief: {
      id: "rv_relief",
      npcText: "Good. Great. I'll give it another hour. Or six.",
      responses: withTopics([], "rv_who"),
    },
    rv_panic: {
      id: "rv_panic",
      npcText: "That's him. That's HIM. Okay. Okay. New plan: I live here now.",
      responses: withTopics(
        [
          {
            id: "rv_joking",
            text: "I'm joking. He's just a bouncer.",
            nextNodeId: "rv_not_funny",
          },
        ],
        "rv_who",
      ),
    },
    rv_not_funny: {
      id: "rv_not_funny",
      npcText: "Not funny. My heart rate is on a public dashboard, you know.",
      responses: withTopics([], "rv_who"),
    },

    rv_respirator: {
      id: "rv_respirator",
      npcText:
        "It's in my crate, on the dolly, up the street from the bar. Where HE can see it. Only my courier ID opens it, and I am not coming out.",
      responses: withTopics(
        [
          {
            id: "rv_ask_pass",
            text: "Can't you pass me the ID?",
            nextNodeId: "rv_pass",
          },
        ],
        "rv_respirator",
      ),
    },
    rv_pass: {
      id: "rv_pass",
      npcText:
        "Under the door? It's a chip, not a flyer. If something were plugged into the dryer's service socket out there, I could reach you. But nobody carries couplers.",
      responses: withTopics([], "rv_respirator"),
    },
    rv_courier: {
      id: "rv_courier",
      npcText:
        "Congratulations. Don't open any parcels addressed to a man in a long coat. Or any parcels. Or the door.",
      responses: withTopics([], "rv_courier"),
    },

    rv_how_long: {
      id: "rv_how_long",
      npcText:
        "What time is it? No, don't tell me. Time is a corporate construct. Like plumbing.",
      responses: withTopics([], "rv_how_long"),
    },

    rv_humming: {
      id: "rv_humming",
      npcText: "No. ...Yes. The acoustics in here are incredible.",
      responses: [
        { id: "rv_go_on", text: "Go on, then.", nextNodeId: "rv_ballad" },
        {
          id: "rv_please_dont",
          text: "Please don't.",
          nextNodeId: "rv_critic",
        },
      ],
    },
    rv_ballad: {
      id: "rv_ballad",
      npcText:
        "~ Ohhh my data, my beautiful daaaata, you're encrypted in my heart... ~",
      responses: withTopics([], "rv_humming"),
    },
    rv_critic: {
      id: "rv_critic",
      npcText: "Everyone's a critic.",
      responses: withTopics([], "rv_humming"),
    },

    rv_bye: {
      id: "rv_bye",
      npcText:
        "Close the door on your way out! ...Wait. It is closed. Good. Keep it that way.",
      responses: [], // ends the conversation
    },
  },
};
