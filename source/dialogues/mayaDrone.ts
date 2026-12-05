/**
 * Maya on drones and gnats: offered once K-7 has chipped the player, until
 * she has made him a drone. Part of Maya's tree (see Game).
 *
 * Pure data, so it can be checked in Node.
 */
import type { DialogueNode, DialogueResponse } from "../DialogueTree";
import { GNAT_ITEM_ID } from "../items/gnat.ts";
import { voucherFlag } from "../items/voucher.ts";
import { GNAT_FLAGS } from "../scenes/gnats.ts";

export const MAYA_DRONE_TOPICS: DialogueResponse[] = [
  {
    id: "maya_ask_drone",
    text: "Someone very carefully didn't send me to you for a drone.",
    nextNodeId: "maya_drone",
    conditions: [
      { type: "flag", key: voucherFlag("chip"), value: true },
      { type: "flag", key: GNAT_FLAGS.drone, value: undefined },
    ],
  },
  {
    id: "maya_have_gnat",
    text: "I've got a gnat. It's asleep.",
    nextNodeId: "maya_gnat_give",
    conditions: [{ type: "inventory", key: GNAT_ITEM_ID }],
  },
];

const WHERE: DialogueResponse = {
  id: "maya_gnat_where",
  text: "Where do I find a gnat?",
  nextNodeId: "maya_gnat_where",
};
const HOW: DialogueResponse = {
  id: "maya_gnat_how",
  text: "How do I catch one?",
  nextNodeId: "maya_gnat_how",
};
const BYE: DialogueResponse = {
  id: "maya_gnat_bye",
  text: "I'll see what I can do.",
  nextNodeId: "maya_gnat_bye",
};

export const MAYA_DRONE_NODES: Record<string, DialogueNode> = {
  maya_drone: {
    id: "maya_drone",
    npcText:
      "K-7's a sweetheart. Bring me a gnat, alive and in one piece, and I'll turn it into your bodyguard. No charge. I just want to see one up close.",
    responses: [WHERE, HOW, BYE],
  },
  maya_gnat_where: {
    id: "maya_gnat_where",
    npcText:
      "Under the blue sign, past the hotel. Design fault: they're built to pass for real bugs, so they can't leave a light. They bite you, set off home to report, and turn straight back. Good luck for us.",
    responses: [HOW, BYE],
  },
  maya_gnat_how: {
    id: "maya_gnat_how",
    npcText:
      "Nobody can, they're too quick. You'd have to slow one down, and all they ever swallow is blood. Whatever's in you goes into them.",
    responses: [WHERE, BYE],
  },
  maya_gnat_bye: {
    id: "maya_gnat_bye",
    npcText: "Mind your neck, smoothskin.",
    responses: [], // ends the conversation
  },
  maya_gnat_give: {
    id: "maya_gnat_give",
    npcText: "No way. Well, don't just stand there. Hand it over!",
    responses: [], // ends the conversation; Use the gnat on her
  },
};
