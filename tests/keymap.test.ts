import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  DEBUG_SHORTCUTS,
  DIALOGUE_SHORTCUTS,
  SYSTEM_SHORTCUTS,
  VERB_SHORTCUTS,
  debugCommandFor,
  keyLabel,
  keyName,
  verbFor,
} from "../src/input/keymap.ts";

test("no two game shortcuts share a key", () => {
  const keys = [...VERB_SHORTCUTS, ...DEBUG_SHORTCUTS, ...SYSTEM_SHORTCUTS].map(
    (s) => s.key,
  );
  assert.equal(new Set(keys).size, keys.length, keys.join(", "));
});

test("debug tools are all on Shift+letter, so they never take a verb", () => {
  for (const s of DEBUG_SHORTCUTS) {
    assert.match(s.key, /^shift\+[a-z]$/, s.key);
  }
  for (const s of VERB_SHORTCUTS) assert.match(s.key, /^[a-z]$/, s.key);
});

test("W and L choose Walk and Look; Shift+W and Shift+L are the debug views", () => {
  assert.equal(verbFor("w"), "walk");
  assert.equal(verbFor("l"), "look");
  assert.equal(debugCommandFor("w"), undefined);
  assert.equal(debugCommandFor("l"), undefined);
  assert.equal(debugCommandFor("shift+w"), "navDebug");
  assert.equal(debugCommandFor("shift+l"), "lightDebug");
});

test("key names come out the way the keymap writes them", () => {
  assert.equal(keyName("w", false), "w");
  assert.equal(keyName("W", true), "shift+w");
  assert.equal(keyName("ArrowUp", false), "arrowup");
  assert.equal(keyName("Enter", true), "enter");
  assert.equal(keyName("1", true), "1");
});

test("the shortcuts page lists every shortcut", () => {
  const doc = readFileSync("backlog/docs/keyboard-shortcuts.md", "utf8");
  for (const s of [
    ...VERB_SHORTCUTS,
    ...DEBUG_SHORTCUTS,
    ...SYSTEM_SHORTCUTS,
  ]) {
    assert.ok(
      doc.includes(`| \`${keyLabel(s.key)}\` | ${s.description} |`),
      `missing ${keyLabel(s.key)}`,
    );
  }
  for (const s of DIALOGUE_SHORTCUTS) {
    if (/^[1-9]$/.test(s.key)) continue; // listed as "1 to 9"
    assert.ok(doc.includes(`\`${keyLabel(s.key)}\``), keyLabel(s.key));
  }
});
