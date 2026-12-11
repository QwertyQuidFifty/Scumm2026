/**
 * Giving: there is no Give verb, so the player gives an item by selecting
 * it with Use and using it with a person. This table says how people react
 * to particular items. Nothing changes hands unless a scene says so (e.g.
 * K-7 redeeming the voucher, played by Game). Anything not listed gets the
 * default refusal.
 *
 * Pure data, so it can be checked in Node.
 */

export interface GiveReaction {
  /** What the person says back (in their colour). */
  npcLine?: string;
  /** What the player says (instead of, or before, the person's reply). */
  playerLine?: string;
}

/** Reactions by person id, then item id. */
export const GIVE_REACTIONS: Record<string, Record<string, GiveReaction>> = {
  bartender: {
    "dozy-gnat": {
      npcLine: "No pets. Especially not ones that drink more than my regulars.",
    },
    "anti-rejection-meds": {
      npcLine:
        "Keep your pills, pal. I don't serve those and I don't take them.",
    },
    voucher: {
      npcLine:
        "A K-7 voucher? I pour drinks, I don't bolt on parts. Try the Mech Store.",
    },
  },
  "jukebox-heavy": {
    "anti-rejection-meds": {
      npcLine: "There is very little of me left to reject.",
    },
    voucher: {
      npcLine: "Is it valid for jukebox repairs? Then no.",
    },
  },
  "stool-regular": {
    "anti-rejection-meds": {
      npcLine: "Pills? I run on diesel, kid.",
    },
    voucher: {
      npcLine: "Had one of those. Spent it on the neck. Regret the neck.",
    },
  },
  bouncer: {
    "dozy-gnat": { npcLine: "Keep that thing away from my neck." },
    "anti-rejection-meds": {
      npcLine: "Bribing me with pharmaceuticals? Cute. No.",
    },
    voucher: {
      npcLine: "Not a ticket in. Move along, smoothskin.",
    },
  },
  "street-vendor": {
    "anti-rejection-meds": {
      npcLine: "I'll pass. Those knock out anything with a pulse. Or a needle.",
    },
    "mini-drone": {
      npcLine: "It's yours now. No returns, no refunds, no leash.",
    },
    voucher: {
      npcLine:
        "Starter cybernetics? That's a Mech Store voucher. K-7 takes those. I take credits.",
    },
  },
  "noob-preacher": {
    "parcel-noobs": {
      playerLine: "This one's for your town.",
      npcLine:
        "Not for me to open, child. Unboxing is sacred. Carry it to the town yourself.",
    },
    voucher: {
      npcLine: "A voucher for upgrades? Tear it up! You're perfect as you are.",
    },
    "mini-drone": {
      npcLine: "A flying gadget. How very endgame. Put it away.",
    },
  },
  "haven-newbie": {
    "parcel-haven": {
      playerLine: "Could you take this in for me?",
      npcLine:
        "No! Put it away! Unscanned, unlicensed, from OUTSIDE? I could lose my cap for this.",
    },
    "parcel-noobs": {
      npcLine: "That's not even for in here. That's for... trees?",
    },
    "parcel-scrapyard": {
      npcLine: "Did that just clink? Please step back from the booth.",
    },
  },
  "haven-trader": {
    "parcel-haven": {
      npcLine:
        "Put it in my truck? Friend, my truck hasn't been in for a week. Your parcel would just be waiting in a nicer box.",
    },
  },
  shopkeeper: {
    "dozy-gnat": {
      npcLine:
        "That is one of ours. Was. I do not work on gnats. Others, whom I will not name, might.",
    },
    "anti-rejection-meds": {
      npcLine:
        "Biological maintenance supplies. Not my department. Please keep them away from the merchandise.",
    },
  },
};

/** The line when someone doesn't want what they're offered. */
export const refusalLine = (name: string) =>
  `I don't think ${name} wants that.`;

/** How a person reacts to being offered an item. */
export function giveReaction(
  npcId: string,
  npcName: string,
  itemId: string,
): GiveReaction {
  return (
    GIVE_REACTIONS[npcId]?.[itemId] ?? { playerLine: refusalLine(npcName) }
  );
}
