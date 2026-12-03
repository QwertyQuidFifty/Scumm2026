/**
 * Who walks the street, and what they say when bothered (they don't stop).
 * Keys are sprite types. Pure data, so it can be checked in Node.
 */
export interface PasserByText {
  name: string;
  /** What the player says when looking at them. */
  description: string;
  brushOffs: string[];
}

export const PASSERS_BY: Record<string, PasserByText> = {
  courier: {
    name: "courier",
    description: "A courier. Whatever's in that pack is humming.",
    brushOffs: [
      "Can't stop. It's ticking.",
      "You're not on my route.",
      "Late, late, late.",
    ],
  },
  guard: {
    name: "corporate guard",
    description: "White armour, no face. Somebody's private army.",
    brushOffs: [
      "Move along, citizen.",
      "Your existence has been noted.",
      "This conversation is above your clearance.",
    ],
  },
  scrapper: {
    name: "scrapper",
    description: "One arm's bigger than I am. The other one's just tired.",
    brushOffs: [
      "Not now, smoothskin.",
      "Nice fingers. Keep 'em to yourself.",
      "Unless you're selling a kidney, I'm busy.",
    ],
  },
  reboot: {
    name: "lost-looking person",
    description: "Fresh skin, paper gown, no idea where they are. Poor thing.",
    brushOffs: [
      "Is this Tuesday?",
      "Do I know you? Do I know me?",
      "I think I left something. I think it was everything.",
    ],
  },
};

export const PASSER_BY_TYPES = Object.keys(PASSERS_BY);
