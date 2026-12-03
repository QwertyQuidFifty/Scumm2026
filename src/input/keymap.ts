/**
 * Every keyboard shortcut in the game, in one place.
 *
 * Keys are written as InputManager reports them: the lower-case key name
 * ("w", "arrowup", "enter", " "), with "shift+" in front of a letter typed
 * with Shift. Plain letters are for playing; debug and testing tools all
 * live on Shift+letter so they can never take a verb's key.
 *
 * Add a shortcut here (and to backlog/docs/keyboard-shortcuts.md, which a
 * test keeps in step with this file) rather than checking keys elsewhere.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */

export type VerbAction = "walk" | "talk" | "use" | "get" | "look" | "open";

export type DebugCommand =
  | "navDebug"
  | "lightDebug"
  | "moveRandomNpc"
  | "moveMaya"
  | "moveBouncer"
  | "dialogueFlags";

export interface Shortcut<T> {
  key: string;
  command: T;
  description: string;
}

/** Verb shortcuts, active whenever no dialogue is open. */
export const VERB_SHORTCUTS: Shortcut<VerbAction>[] = [
  { key: "w", command: "walk", description: "Walk to" },
  { key: "t", command: "talk", description: "Talk to" },
  { key: "u", command: "use", description: "Use" },
  { key: "g", command: "get", description: "Get" },
  { key: "l", command: "look", description: "Look at" },
  { key: "o", command: "open", description: "Open" },
];

/** Debug and testing tools. */
export const DEBUG_SHORTCUTS: Shortcut<DebugCommand>[] = [
  {
    key: "shift+w",
    command: "navDebug",
    description: "Show the walkable area, obstacles and current route",
  },
  {
    key: "shift+l",
    command: "lightDebug",
    description: "Show the light zones",
  },
  {
    key: "shift+n",
    command: "moveRandomNpc",
    description: "Walk a random NPC to a random nearby spot",
  },
  {
    key: "shift+m",
    command: "moveMaya",
    description: "Walk Maya to (500, 650) on the street",
  },
  {
    key: "shift+b",
    command: "moveBouncer",
    description: "Walk the bouncer to (600, 680) on the street",
  },
  {
    key: "shift+d",
    command: "dialogueFlags",
    description: "Log the dialogue flags to the console",
  },
];

export type SystemCommand = "skipOrMenu";

/** Shortcuts that work in any situation. */
export const SYSTEM_SHORTCUTS: Shortcut<SystemCommand>[] = [
  {
    key: "escape",
    command: "skipOrMenu",
    description: "Skip a scene, or open and close the menu",
  },
];

/** Keys the dialogue choices use while a conversation is open (they win). */
export const DIALOGUE_SHORTCUTS: Shortcut<string>[] = [
  { key: "arrowup", command: "previous", description: "Previous response" },
  { key: "w", command: "previous", description: "Previous response" },
  { key: "arrowdown", command: "next", description: "Next response" },
  { key: "s", command: "next", description: "Next response" },
  { key: "enter", command: "choose", description: "Choose the response" },
  { key: " ", command: "choose", description: "Choose the response" },
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({
    key: String(n),
    command: String(n),
    description: `Choose response ${n}`,
  })),
];

/** The key name InputManager reports for a keyboard event. */
export function keyName(key: string, shiftKey: boolean): string {
  const name = key.toLowerCase();
  return shiftKey && /^[a-z]$/.test(name) ? `shift+${name}` : name;
}

export function systemCommandFor(key: string): SystemCommand | undefined {
  return SYSTEM_SHORTCUTS.find((s) => s.key === key)?.command;
}

export function verbFor(key: string): VerbAction | undefined {
  return VERB_SHORTCUTS.find((s) => s.key === key)?.command;
}

export function debugCommandFor(key: string): DebugCommand | undefined {
  return DEBUG_SHORTCUTS.find((s) => s.key === key)?.command;
}

/** How a key is written for people: "W", "Shift+W", "↑", "Enter", "Space". */
export function keyLabel(key: string): string {
  const special: Record<string, string> = {
    arrowup: "↑",
    arrowdown: "↓",
    enter: "Enter",
    escape: "Esc",
    " ": "Space",
  };
  if (special[key]) return special[key];
  if (key.startsWith("shift+")) return `Shift+${key.slice(6).toUpperCase()}`;
  return key.toUpperCase();
}
