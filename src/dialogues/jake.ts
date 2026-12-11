/**
 * Jake, who runs the bar. He has nothing to do with the voucher errands,
 * so he points past them: once the player has the basics, he might have
 * work for someone nobody can trace, and once he has, Jake hands out the
 * delivery job (scenes/jakeJob.ts). He also knows the neighbourhood: this
 * is the Wilds, near the edge of a government haven, and the Noobs live
 * further out (see backlog/docs/world.md). Those are hints only, not paths
 * the player can take.
 *
 * Pure data, so it can be checked in Node.
 */
import type {
  DialogueCondition,
  DialogueResponse,
  DialogueTree,
} from "../DialogueTree";
import { voucherFlag, type VoucherPerk } from "../items/voucher.ts";
import { DELIVERY_JOB_FLAG } from "../items/parcels.ts";
import {
  JAKE_DELIVERIES_SCENE_ID,
  JAKE_JOB_SCENE_ID,
} from "../scenes/jakeJob.ts";

export const JAKE_ID = "bartender";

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

const jobTaken: DialogueCondition = {
  type: "flag",
  key: DELIVERY_JOB_FLAG,
  value: true,
};
const noJobYet: DialogueCondition = {
  type: "flag",
  key: DELIVERY_JOB_FLAG,
  value: undefined,
};

/**
 * Asking for work: one of these shows, depending on the voucher and the
 * job. (The chip is always in by now: the bouncer only lets chipped people
 * in.)
 */
export const JAKE_WORK_TOPICS: DialogueResponse[] = [
  {
    id: "jake_ask_work",
    text: "Got any work going?",
    nextNodeId: "jake_work_not_yet",
    conditions: [notYet("respirator")],
  },
  {
    id: "jake_ask_work_drone",
    text: "Got any work going?",
    nextNodeId: "jake_work_not_yet",
    conditions: [redeemed("respirator"), notYet("drone")],
  },
  {
    id: "jake_ask_work_ready",
    text: "I've got the basics now. Chip, lungs, drone. About that work.",
    nextNodeId: "jake_job_offer",
    conditions: [
      redeemed("chip"),
      redeemed("respirator"),
      redeemed("drone"),
      noJobYet,
    ],
  },
  {
    id: "jake_ask_deliveries",
    text: "About those deliveries...",
    scene: JAKE_DELIVERIES_SCENE_ID,
    conditions: [jobTaken],
  },
];

const TAKE_JOB: DialogueResponse = {
  id: "job_deal",
  text: "Deal.",
  scene: JAKE_JOB_SCENE_ID,
};
const THINK_ABOUT_IT: DialogueResponse = {
  id: "job_later",
  text: "Let me think about it.",
  nextNodeId: "jake_job_later",
};

const DRINK: DialogueResponse = {
  id: "order_drink",
  text: "I'll have whatever's strongest.",
  nextNodeId: "jake_drink_order",
};
const LEAVE: DialogueResponse = {
  id: "leave",
  text: "Just looking around, thanks.",
  nextNodeId: "jake_leave_response",
};
const MORE_ABOUT_HERE: DialogueResponse[] = [
  {
    id: "ask_haven",
    text: "Opt in to what?",
    nextNodeId: "jake_haven",
  },
  {
    id: "ask_noobs",
    text: "Who else lives out here?",
    nextNodeId: "jake_noobs",
  },
  {
    id: "ask_corpo",
    text: "And the corporations?",
    nextNodeId: "jake_corpo_info",
  },
  {
    id: "ask_gangs",
    text: "Gangs sound dangerous.",
    nextNodeId: "jake_gang_info",
  },
  {
    id: "end_city_talk",
    text: "I'll keep all that in mind.",
    nextNodeId: "jake_advice_thanks",
  },
];

export const JAKE_TREE: DialogueTree = {
  npcId: JAKE_ID,
  startNodeId: "jake_greeting",
  returnNodeId: "jake_hello", // the reboot-labs jibe is for the first meeting
  nodes: {
    jake_greeting: {
      id: "jake_greeting",
      npcText:
        "What'll it be, smoothskin? Fresh out of the reboot labs, by the look of you. Name's Jake. This is my bar.",
      responses: [
        {
          id: "ask_reboot_labs",
          text: "Reboot labs? Smoothskin?",
          nextNodeId: "jake_reboot",
        },
        {
          id: "ask_about_city",
          text: "Where exactly am I?",
          nextNodeId: "jake_city_info",
        },
        ...JAKE_WORK_TOPICS,
        DRINK,
        LEAVE,
      ],
    },
    jake_hello: {
      id: "jake_hello",
      npcText: "Smoothskin. What'll it be?",
      responses: [
        {
          id: "ask_reboot_labs_later",
          text: "What did you mean, reboot labs?",
          nextNodeId: "jake_reboot",
        },
        {
          id: "ask_about_city_later",
          text: "Where exactly am I?",
          nextNodeId: "jake_city_info",
        },
        ...JAKE_WORK_TOPICS,
        { ...DRINK, id: "order_drink_later" },
        { ...LEAVE, id: "leave_later" },
      ],
    },
    jake_reboot: {
      id: "jake_reboot",
      npcText:
        "New skin, no chrome, hair like a doll's. Every week they push another one of you out of that door down the street, blinking like a newborn.",
      responses: [
        {
          id: "deny_reboot",
          text: "I think I'd remember being rebooted.",
          nextNodeId: "jake_remember",
        },
      ],
    },
    jake_remember: {
      id: "jake_remember",
      npcText: "Sure you would, kid. Sure you would. So, what'll it be?",
      responses: [
        {
          id: "ask_trouble",
          text: "You look like someone who knows about trouble.",
          nextNodeId: "jake_trouble",
        },
        ...JAKE_WORK_TOPICS,
        { ...DRINK, id: "order_drink_after_reboot" },
        { ...LEAVE, id: "leave_after_reboot" },
      ],
    },
    jake_city_info: {
      id: "jake_city_info",
      npcText:
        "Spawn Point. Arse end of the Wilds. The government's walled itself into the Haven up the road, for anyone who opts in. Out here you look after yourself. The drinks are still cold, though.",
      responses: MORE_ABOUT_HERE,
    },
    jake_haven: {
      id: "jake_haven",
      npcText:
        "The Haven. Sign over everything and they feed you, house you, watch you sleep. Safe as anything. No jobs, no trouble, no leaving. They love a smoothskin: nothing left to wipe.",
      responses: MORE_ABOUT_HERE.filter((r) => r.id !== "ask_haven"),
    },
    jake_noobs: {
      id: "jake_noobs",
      npcText:
        "Noobs. The Noobish, if you're being polite. They live way out, nothing newer than some old game's release day. Their prophet says life peaks while you're still a beginner. They'd love you. You're practically level one.",
      responses: MORE_ABOUT_HERE.filter((r) => r.id !== "ask_noobs"),
    },
    jake_work_not_yet: {
      id: "jake_work_not_yet",
      npcText:
        "Work? Look at you. Get the basics first: a chip, some lungs, something to keep the gnats off. Then come back. I might have something for a guy nobody can trace.",
      responses: [
        {
          id: "ask_why_untraceable",
          text: "Why would anyone want a guy nobody can trace?",
          nextNodeId: "jake_untraceable",
        },
        {
          id: "work_ok",
          text: "Basics first. Got it.",
          nextNodeId: "jake_advice_thanks",
        },
      ],
    },
    jake_untraceable: {
      id: "jake_untraceable",
      npcText:
        "Kid, everyone in the Wilds wants a guy nobody can trace. Gangs, corps, the Haven, the Noobs. You're the most popular nobody on the street. Now go and get your lungs.",
      responses: [],
    },
    jake_job_offer: {
      id: "jake_job_offer",
      npcText:
        "Well, look at you. Nearly a person. So. That courier who dumped his whole life on your chip? Every scanner in the Wilds thinks you're him now.",
      responses: [
        {
          id: "job_so_courier",
          text: "So I'm a courier.",
          nextNodeId: "jake_job_record",
        },
      ],
    },
    jake_job_record: {
      id: "jake_job_record",
      npcText:
        "You're a courier with four hundred and twelve overdue deliveries. Your rating is a little drawing of a skull. But nobody can trace you back to anyone, and that's worth something to me.",
      responses: [
        {
          id: "job_what",
          text: "What's the job?",
          nextNodeId: "jake_job_drops",
        },
      ],
    },
    jake_job_drops: {
      id: "jake_job_drops",
      npcText:
        "Three parcels. One to the Haven gate. One to a Noob starter town out west. One to the gang at the scrapyard. Don't open them. Don't ask what's in them. Don't open them.",
      responses: [
        {
          id: "job_pay",
          text: "And what's in it for me?",
          nextNodeId: "jake_job_pay",
        },
        TAKE_JOB,
        THINK_ABOUT_IT,
      ],
    },
    jake_job_pay: {
      id: "jake_job_pay",
      npcText:
        "Paid when all three are delivered. The first credits of your new life. Spend them here.",
      responses: [
        { ...TAKE_JOB, id: "job_deal_after_pay" },
        { ...THINK_ABOUT_IT, id: "job_later_after_pay" },
      ],
    },
    jake_job_later: {
      id: "jake_job_later",
      npcText: "Don't think too long. Some of these are a bit time-sensitive.",
      responses: [],
    },
    jake_drink_order: {
      id: "jake_drink_order",
      npcText:
        "Coming right up! That'll be 50 credits. Keep your wits about you out there.",
      responses: [
        {
          id: "no_money",
          text: "Ah. I don't seem to have any credits. Or a wallet. Or pockets, come to think of it.",
          nextNodeId: "jake_no_money",
        },
      ],
    },
    jake_trouble: {
      id: "jake_trouble",
      npcText:
        "Trouble finds everyone in the Wilds eventually. Best to keep your head down and your blaster charged.",
      responses: [
        {
          id: "ask_more_trouble",
          text: "What kind of trouble have you seen?",
          nextNodeId: "jake_city_info",
        },
        {
          id: "thanks_advice",
          text: "Thanks for the advice.",
          nextNodeId: "jake_advice_thanks",
        },
      ],
    },
    jake_corpo_info: {
      id: "jake_corpo_info",
      npcText:
        "Corporate executives think they own the place. Out here, maybe they do. They've got private armies and unlimited credits.",
      responses: [
        {
          id: "ask_resistance",
          text: "Anyone fighting back against them?",
          nextNodeId: "jake_gang_info",
        },
        {
          id: "end_corpo_talk",
          text: "Interesting. I'll keep that in mind.",
          nextNodeId: undefined,
        },
      ],
    },
    jake_gang_info: {
      id: "jake_gang_info",
      npcText:
        "The gangs try to carve out territory, but it's mostly just survival. Real resistance would take more organization than they've got.",
      responses: [
        {
          id: "ask_join",
          text: "Maybe someone could organize them?",
          nextNodeId: "jake_organize_response",
        },
        {
          id: "end_gang_talk",
          text: "Sounds rough out there.",
          nextNodeId: undefined,
        },
      ],
    },
    jake_organize_response: {
      id: "jake_organize_response",
      npcText:
        "Hah! You got that kind of death wish? More power to you, kid. Just remember where to get a good drink when you need one.",
      responses: [],
    },
    jake_no_money: {
      id: "jake_no_money",
      npcText:
        "Course you don't. Fresh reboots never do. No credits, no service. Come back when you've got something to trade.",
      responses: [],
    },
    jake_leave_response: {
      id: "jake_leave_response",
      npcText: "Suit yourself. Come back when you need a real drink.",
      responses: [],
    },
    jake_advice_thanks: {
      id: "jake_advice_thanks",
      npcText: "Don't mention it. Stay safe out there, friend.",
      responses: [],
    },
  },
};
