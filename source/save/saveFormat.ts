/**
 * What a saved game holds, and turning it into text and back.
 *
 * Reading is strict: a save can come from a file the player picked, so
 * anything damaged, foreign or too new is refused with a SaveError before
 * the game in progress is touched.
 *
 * No runtime dependencies, so it can be checked in Node.
 */
import type { Facing } from "../cutscene/Cutscene.ts";
import type { Position } from "../types";

/** Raise this, and add a step to MIGRATIONS, when the format changes. */
export const SAVE_VERSION = 1;
export const SAVE_GAME_ID = "scumm2026";
/** Far bigger than any real save. */
export const MAX_SAVE_LENGTH = 100_000;

export type FlagValue = boolean | string | number;

export interface SavedGame {
  game: typeof SAVE_GAME_ID;
  version: number;
  /** When it was saved, in ms since 1970. */
  savedAt: number;
  stageId: string;
  /** The room's name, for the menu. */
  place: string;
  position: Position;
  facing: Facing;
  flags: Record<string, FlagValue>;
  /** Item ids, in slot order. */
  items: string[];
  /** Objects picked up, by stage. */
  removedObjects: Record<string, string[]>;
  /** Which overlays (doors) show in the current room, by overlay id. */
  overlays: Record<string, boolean>;
}

/** A save that can't be used; the message is for the player. */
export class SaveError extends Error {}

const DAMAGED = "That save is damaged, so it can't be loaded.";
const FOREIGN = "That isn't a save from this game.";
const TOO_NEW =
  "That save is from a newer version of the game. Refresh the page and try again.";

type Raw = Record<string, unknown>;

/** MIGRATIONS[n] turns a version n save into a version n + 1 save. */
const MIGRATIONS: Record<number, (save: Raw) => Raw> = {};

export function serializeSave(save: SavedGame): string {
  return JSON.stringify(save);
}

function isRecord(value: unknown): value is Raw {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStrings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isFlag(value: unknown): value is FlagValue {
  return isBoolean(value) || typeof value === "string" || isNumber(value);
}

function isFacing(value: unknown): value is Facing {
  return (
    value === "left" || value === "right" || value === "up" || value === "down"
  );
}

function recordOf<T>(
  value: unknown,
  ok: (v: unknown) => v is T,
): Record<string, T> {
  if (!isRecord(value) || !Object.values(value).every(ok)) {
    throw new SaveError(DAMAGED);
  }
  return value as Record<string, T>;
}

/** Read a save; throws a SaveError if it can't be used. */
export function parseSave(text: string): SavedGame {
  if (text.length > MAX_SAVE_LENGTH) throw new SaveError(FOREIGN);
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SaveError(DAMAGED);
  }
  if (!isRecord(raw) || raw.game !== SAVE_GAME_ID) throw new SaveError(FOREIGN);
  const { version } = raw;
  if (!isNumber(version) || !Number.isInteger(version) || version < 1) {
    throw new SaveError(DAMAGED);
  }
  if (version > SAVE_VERSION) throw new SaveError(TOO_NEW);
  let save: Raw = raw;
  for (let v = version; v < SAVE_VERSION; v++) save = MIGRATIONS[v](save);

  const { savedAt, stageId, place, position, facing, items } = save;
  if (
    !isNumber(savedAt) ||
    Math.abs(savedAt) > 8.64e15 || // the range of real dates
    typeof stageId !== "string" ||
    typeof place !== "string" ||
    !isRecord(position) ||
    !isNumber(position.x) ||
    !isNumber(position.y) ||
    !isFacing(facing) ||
    !isStrings(items)
  ) {
    throw new SaveError(DAMAGED);
  }
  return {
    game: SAVE_GAME_ID,
    version: SAVE_VERSION,
    savedAt,
    stageId,
    place,
    position: { x: position.x, y: position.y },
    facing,
    flags: recordOf(save.flags, isFlag),
    items: [...new Set(items)],
    removedObjects: recordOf(save.removedObjects, isStrings),
    overlays: recordOf(save.overlays, isBoolean),
  };
}

/** "scumm2026-save-2026-12-03-1405.json" (local time). */
export function saveFileName(savedAt: number): string {
  const d = new Date(savedAt);
  const two = (n: number) => String(n).padStart(2, "0");
  const date = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  return `${SAVE_GAME_ID}-save-${date}-${two(d.getHours())}${two(d.getMinutes())}.json`;
}
