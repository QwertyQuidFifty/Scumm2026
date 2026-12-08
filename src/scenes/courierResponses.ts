/**
 * What the player says about the courier puzzle's things. Getting a sample,
 * using the socket and opening the crate play scenes instead (see
 * courier.ts), and so do Looks that depend on how far it has got.
 */
import type { ActionType } from "../CommandPanel";
import { CRATE_ID, DRYER_SOCKET_ID, SAMPLE_BOWL_ID } from "./courier.ts";

export const COURIER_RESPONSES: Record<
  string,
  Partial<Record<ActionType, string>>
> = {
  [SAMPLE_BOWL_ID]: {
    look: "A bowl of free samples. The card says 'NEURAL COUPLERS. ONE PER CUSTOMER'.",
    talk: "Hello, free stuff.",
    open: "It's a bowl. It's as open as it gets.",
  },
  [DRYER_SOCKET_ID]: {
    look: "A service port by the restroom door. 'REMOTE FACILITIES ACCESS. STAFF ONLY. FOR HOT MESSES.'",
    talk: "I'm not talking to a port. I have some dignity left.",
    open: "It's a port. It's all holes already.",
  },
  [CRATE_ID]: {
    look: "A delivery crate on a dolly, stencilled 'MECH'. The lock's little screen says 'COURIER ID REQUIRED'.",
    talk: "Hello? Anyone in there? ...Just arms, probably.",
    get: "It's heavier than it looks. And it looks very heavy.",
  },
};

/** Looks that change once things have happened. */
export const COURIER_LATER_LOOKS = {
  plugged:
    "My free coupler, plugged into the restroom's service port. It blinks whenever my neck does.",
  crateOpen: "An open crate full of left arms. Chrome, and all of them left.",
} as const;
