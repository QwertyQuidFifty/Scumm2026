/**
 * The courier's avatar in the virtual restroom. In here he can't hide
 * behind a door, but he can still try: he's "restroom ambience", the
 * outfit is "a free skin", and he has no keys, which nobody can have
 * anyway. Once the player knows what the NUKE console does, he can
 * threaten to nuke the restroom with the courier in it; then he panics and
 * hands over his keys, his courier ID (scenes/courier.ts).
 *
 * Every answer goes straight back to the main topics, one of which leaves.
 * Pure data, so it can be checked in Node.
 */
import type { DialogueResponse, DialogueTree } from "../DialogueTree";
import {
  COURIER_AVATAR_ID,
  COURIER_FLAGS,
  COURIER_ID_SCENE_ID,
} from "../scenes/courier.ts";
import { NUKE_KNOWN_FLAG } from "../scenes/looverse.ts";

const NO_ID = {
  type: "flag",
  key: COURIER_FLAGS.id,
  value: undefined,
} as const;

const TOPICS: DialogueResponse[] = [
  { id: "vc_ask_who", text: "Who are you?", nextNodeId: "vc_who" },
  {
    id: "vc_ask_outfit",
    text: "Nice outfit. Very courier.",
    nextNodeId: "vc_outfit",
  },
  {
    id: "vc_ask_respirator",
    text: "K-7 sent me for my respirator.",
    nextNodeId: "vc_respirator",
    conditions: [NO_ID],
  },
  {
    id: "vc_ask_keys",
    text: "Hand over your courier keys.",
    nextNodeId: "vc_keys",
    conditions: [NO_ID],
  },
  {
    id: "vc_threaten",
    text: "Hand over your keys, or I nuke the restroom.",
    conditions: [NO_ID, { type: "flag", key: NUKE_KNOWN_FLAG, value: true }],
    scene: COURIER_ID_SCENE_ID,
  },
  {
    id: "vc_ask_courier",
    text: "So I'm a courier now?",
    nextNodeId: "vc_courier",
    conditions: [{ type: "flag", key: COURIER_FLAGS.id, value: true }],
  },
  {
    id: "vc_ask_place",
    text: "What is this place?",
    nextNodeId: "vc_place",
  },
  { id: "vc_leave", text: "I'll leave you to it.", nextNodeId: "vc_bye" },
];

const withTopics = (asked: string): DialogueResponse[] =>
  TOPICS.filter((t) => t.nextNodeId !== asked);

export const VR_COURIER_TREE: DialogueTree = {
  npcId: COURIER_AVATAR_ID,
  startNodeId: "vc_hello",
  returnNodeId: "vc_again",
  nodes: {
    vc_hello: {
      id: "vc_hello",
      npcText:
        "A guest avatar? This is a staff-only instance! How did you... the port. Nobody ever locks the port.",
      responses: TOPICS,
    },
    vc_again: {
      id: "vc_again",
      npcText: "You again. This is STILL a staff-only instance.",
      responses: TOPICS,
    },
    vc_who: {
      id: "vc_who",
      npcText:
        "I'm the restroom ambience. Part of the experience. *sparkle sparkle*",
      responses: withTopics("vc_who"),
    },
    vc_outfit: {
      id: "vc_outfit",
      npcText:
        "It's a skin. Free with the starter pack. Anyone could be wearing it. Millions of people.",
      responses: withTopics("vc_outfit"),
    },
    vc_respirator: {
      id: "vc_respirator",
      npcText:
        "Respirator? Never heard of one. Breathe through your mouth like everybody else.",
      responses: withTopics("vc_respirator"),
    },
    vc_keys: {
      id: "vc_keys",
      npcText:
        "Keys? I'm ambience. Ambience doesn't have keys. And if it did, which it doesn't, it would keep them. Forever. In here.",
      responses: withTopics("vc_keys"),
    },
    vc_courier: {
      id: "vc_courier",
      npcText:
        "Congratulations. Don't open any parcels addressed to a man in a long coat. Or any parcels.",
      responses: withTopics("vc_courier"),
    },
    vc_place: {
      id: "vc_place",
      npcText:
        "The LooV. The restroom, minus the restroom. Staff come in here to fix things without going in there.",
      responses: withTopics("vc_place"),
    },
    vc_bye: {
      id: "vc_bye",
      npcText: "The LOG OUT door's that way. It glows. You can't miss it.",
      responses: [], // ends the conversation
    },
  },
};
