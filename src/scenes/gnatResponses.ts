/** What the player says about the gnats (reaching for them plays a scene). */
import type { ActionType } from "../CommandPanel";
import { FALLEN_GNAT_ID, GNATS_ID } from "./gnats.ts";

export const GNAT_RESPONSES: Record<
  string,
  Partial<Record<ActionType, string>>
> = {
  [GNATS_ID]: {
    look: "Tiny drones, buzzing under the blue sign. One of them is polishing its needle.",
    talk: "They're only interested in my insides.",
  },
  [FALLEN_GNAT_ID]: {
    look: "A gnat, asleep in the gutter. I've been there.",
    talk: "Shh. It's sleeping.",
    use: "I should pick it up first.",
    open: "It's only useful in one piece.",
  },
};
