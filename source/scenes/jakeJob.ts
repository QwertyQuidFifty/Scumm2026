/**
 * Jake's delivery job: handing over the three parcels, and reminding him
 * which are still to go. Played from Jake's conversation (the responses
 * name these scenes; see dialogues/jake.ts).
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { CutsceneScript } from "../cutscene/Cutscene";
import {
  DELIVERY_JOB_FLAG,
  DESTINATIONS,
  PARCELS,
  parcelItemId,
  type Destination,
} from "../items/parcels.ts";
import { TRAVEL_FLAG } from "../stages/overworldStage.ts";

const JAKE = "bartender";

/** Scene ids that Jake's dialogue responses can name. */
export const JAKE_JOB_SCENE_ID = "jake-job";
export const JAKE_DELIVERIES_SCENE_ID = "jake-deliveries";

export const JAKE_JOB_LINES = {
  wait: "Good lad. Wait there.",
  haven: "One for the Haven gate.",
  noobs: "One for the Noobs.",
  scrapyard: "One for the scrapyard.",
  road: "Road out's past the far end of the street. Try to beat your record.",
  record: "Nought for four hundred and twelve. Hard to do worse.",
  spirit: "That's the spirit.",
};

/** Jake hands over the parcels: the job is on, and he can leave town. */
export const JAKE_JOB_SCENE: CutsceneScript = {
  name: JAKE_JOB_SCENE_ID,
  async play(cut) {
    const L = JAKE_JOB_LINES;
    await cut.npcSay(JAKE, L.wait);
    await cut.wait(700);
    for (const to of DESTINATIONS) {
      cut.receive(parcelItemId(to));
      await cut.npcSay(JAKE, L[to]);
    }
    await cut.npcSay(JAKE, L.road);
    await cut.say(L.record);
    await cut.npcSay(JAKE, L.spirit);
  },
  end(host) {
    for (const to of DESTINATIONS) host.addItem(parcelItemId(to));
    host.setFlag(DELIVERY_JOB_FLAG, true);
    host.setFlag(TRAVEL_FLAG, true);
  },
};

const list = (places: string[]): string =>
  places.length === 1
    ? places[0]
    : `${places.slice(0, -1).join(", ")} and ${places[places.length - 1]}`;

/** What Jake says about the deliveries still to go. */
export function remainingLine(remaining: Destination[]): string {
  const places = remaining.map((to) => PARCELS[to].place);
  if (remaining.length === 0) {
    return "All three gone? Hang on, I'll want to hear that from them first.";
  }
  if (remaining.length === DESTINATIONS.length) {
    const all = list(places);
    return `All three, still? ${all[0].toUpperCase()}${all.slice(1)}. They don't deliver themselves, kid. Far end of the street.`;
  }
  if (remaining.length === 1) {
    return `Just ${places[0]} left. Look at you, nearly a professional.`;
  }
  return `Still ${list(places)} to go. Chop chop.`;
}

/** Jake reminds him which parcels are still to be delivered. */
export function jakeDeliveriesScene(remaining: Destination[]): CutsceneScript {
  return {
    name: JAKE_DELIVERIES_SCENE_ID,
    async play(cut) {
      await cut.npcSay(JAKE, remainingLine(remaining));
    },
    end() {},
  };
}
