/**
 * Whoever is locked in the bar's restroom: a jumpy netrunner hiding from
 * someone, jacked into the hand dryer ("the only secure terminal in the
 * district"), who would rather live in there than come out. You only ever
 * hear them through the door, so their lines are a muffled yellow rather
 * than NPC green.
 *
 * Every answer goes straight back to the main topics, one of which leaves.
 * Pure data, so it can be checked in Node.
 */
import type { DialogueResponse, DialogueTree } from "../DialogueTree";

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
        "Nobody. A customer. A paying customer. Tell Jake I'll pay on Tuesday.",
      responses: withTopics(
        [
          {
            id: "rv_say_jake_outside",
            text: "Jake's outside, actually.",
            nextNodeId: "rv_jake_outside",
          },
        ],
        "rv_who",
      ),
    },
    rv_jake_outside: {
      id: "rv_jake_outside",
      npcText:
        "Outside? Then who's watching the door? Is there a guy out there in a long coat? Mirrored shades?",
      responses: [
        {
          id: "rv_say_nobody",
          text: "I didn't see anyone like that.",
          nextNodeId: "rv_relief",
        },
        {
          id: "rv_say_yes",
          text: "Yes. He's ordering a drink.",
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
      npcText: "He's WHAT? Okay. Okay. New plan: I live here now.",
      responses: withTopics(
        [
          {
            id: "rv_joking",
            text: "I'm joking. There's nobody.",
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
