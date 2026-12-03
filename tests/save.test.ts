import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_SAVE_LENGTH,
  parseSave,
  SAVE_VERSION,
  SaveError,
  saveFileName,
  serializeSave,
  type SavedGame,
} from "../src/save/saveFormat.ts";
import { SaveStore, type StorageLike } from "../src/save/SaveStore.ts";

const SAVE: SavedGame = {
  game: "scumm2026",
  version: SAVE_VERSION,
  savedAt: new Date(2026, 11, 3, 14, 5).getTime(),
  stageId: "cyberpunk-street",
  place: "Cyberpunk Street",
  position: { x: 846, y: 700 },
  facing: "down",
  flags: { voucher_chip: true, visits: 2, name: "x" },
  items: ["anti-rejection-meds", "voucher"],
  removedObjects: { "cyberpunk-street": ["golden-key"] },
  overlays: { "building-entrance-open-door": true },
};

function memory(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

test("a save comes back exactly as it went in", () => {
  assert.deepEqual(parseSave(serializeSave(SAVE)), SAVE);
});

test("damaged saves are refused", () => {
  const bad: object[] = [
    { version: 0 },
    { version: "1" },
    { savedAt: null },
    { savedAt: 1e300 },
    { stageId: 4 },
    { position: { x: 1 } },
    { position: { x: "1", y: 2 } },
    { facing: "sideways" },
    { items: [1] },
    { items: {} },
    { flags: [] },
    { flags: { a: {} } },
    { flags: undefined },
    { removedObjects: { a: "b" } },
    { overlays: { a: 1 } },
  ];
  for (const change of bad) {
    const text = JSON.stringify({ ...SAVE, ...change });
    assert.throws(() => parseSave(text), SaveError, JSON.stringify(change));
  }
  for (const text of ["", "{", serializeSave(SAVE).slice(0, 80)])
    assert.throws(() => parseSave(text), /damaged/);
});

test("foreign files and newer saves say what is wrong", () => {
  for (const text of ["null", "[]", "3", '{"game":"other"}'])
    assert.throws(() => parseSave(text), /isn't a save from this game/);
  assert.throws(
    () => parseSave(" ".repeat(MAX_SAVE_LENGTH + 1)),
    /isn't a save/,
  );
  const newer = JSON.stringify({ ...SAVE, version: SAVE_VERSION + 1 });
  assert.throws(() => parseSave(newer), /newer version/);
});

test("repeated items and unknown fields are dropped", () => {
  const text = JSON.stringify({ ...SAVE, items: ["a", "a", "b"], extra: 1 });
  const save = parseSave(text);
  assert.deepEqual(save.items, ["a", "b"]);
  assert.equal("extra" in save, false);
});

test("the store keeps slots apart", () => {
  const storage = memory();
  const store = new SaveStore(() => storage);
  assert.equal(store.hasAny(), false);
  assert.equal(store.write("slot2", SAVE), true);
  assert.equal(store.hasAny(), true);
  assert.deepEqual(store.read("slot2"), { kind: "save", save: SAVE });
  assert.deepEqual(store.read("auto"), { kind: "empty" });
});

test("a damaged slot is reported, not thrown", () => {
  const storage = memory();
  storage.data.set("scumm2026.save.auto", "{oops");
  const store = new SaveStore(() => storage);
  assert.equal(store.read("auto").kind, "unusable");
});

test("blocked or full storage never throws", () => {
  const blocked = new SaveStore(() => {
    throw new Error("SecurityError");
  });
  assert.equal(blocked.write("auto", SAVE), false);
  assert.equal(blocked.hasAny(), false);
  const full = new SaveStore(() => ({
    getItem: () => null,
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
  }));
  assert.equal(full.write("auto", SAVE), false);
});

test("save files are named by date and time", () => {
  assert.equal(
    saveFileName(SAVE.savedAt),
    "scumm2026-save-2026-12-03-1405.json",
  );
});
