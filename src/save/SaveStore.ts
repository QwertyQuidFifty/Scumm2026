/**
 * Saved games in the browser's storage: the autosave and the slots.
 *
 * Storage can be missing, full or blocked, so nothing here throws for
 * that: writing says whether it worked, and reading finds nothing.
 */
import {
  parseSave,
  SaveError,
  serializeSave,
  type SavedGame,
} from "./saveFormat.ts";

export type SlotId = "auto" | "slot1" | "slot2" | "slot3";
export const MANUAL_SLOTS: SlotId[] = ["slot1", "slot2", "slot3"];
export const ALL_SLOTS: SlotId[] = ["auto", ...MANUAL_SLOTS];

export type SlotContents =
  | { kind: "empty" }
  | { kind: "save"; save: SavedGame }
  | { kind: "unusable"; reason: string };

export type StorageLike = Pick<Storage, "getItem" | "setItem">;

const keyFor = (slot: SlotId) => `scumm2026.save.${slot}`;

export class SaveStore {
  private readonly storage: () => StorageLike;

  /** `storage` is a function because just reaching for it can throw. */
  constructor(storage: () => StorageLike) {
    this.storage = storage;
  }

  read(slot: SlotId): SlotContents {
    let text: string | null;
    try {
      text = this.storage().getItem(keyFor(slot));
    } catch {
      return { kind: "empty" };
    }
    if (text === null) return { kind: "empty" };
    try {
      return { kind: "save", save: parseSave(text) };
    } catch (error) {
      const reason = error instanceof SaveError ? error.message : String(error);
      return { kind: "unusable", reason };
    }
  }

  /** Whether the save was kept. */
  write(slot: SlotId, save: SavedGame): boolean {
    try {
      this.storage().setItem(keyFor(slot), serializeSave(save));
      return true;
    } catch {
      return false;
    }
  }

  /** Whether anything (usable or not) has been saved. */
  hasAny(): boolean {
    return ALL_SLOTS.some((slot) => this.read(slot).kind !== "empty");
  }
}
