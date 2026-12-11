import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isTouchPointer, tapOutcome } from "../src/input/touch.ts";
import {
  MOUSE_CHOICES,
  TOUCH_FONT,
  TOUCH_MAX_SHARE,
  rowAt,
  touchChoices,
} from "../src/dialogueLayout.ts";

const maya = { id: "maya" };
const crate = { id: "crate" };

test("first tap shows what it is, a second tap on it acts", () => {
  assert.equal(tapOutcome(undefined, maya, false), "arm");
  assert.equal(tapOutcome(maya, maya, false), "act");
});

test("tapping something else, or the floor, starts over", () => {
  assert.equal(tapOutcome(maya, crate, false), "arm");
  assert.equal(tapOutcome(maya, undefined, false), "click");
});

test("with a verb or an item chosen, one tap acts as a click", () => {
  assert.equal(tapOutcome(undefined, maya, true), "click");
  assert.equal(tapOutcome(maya, maya, true), "click");
});

test("exits and map places, whose default is to walk there, go in one tap", () => {
  assert.equal(tapOutcome(undefined, crate, false, true), "click");
});

test("fingers and styluses are touch; a mouse is not", () => {
  assert.ok(isTouchPointer("touch"));
  assert.ok(isTouchPointer("pen"));
  assert.ok(!isTouchPointer("mouse"));
});

test("touch choices use the biggest text that fits, never below the mouse size", () => {
  const fits = touchChoices(() => 100, 768);
  assert.equal(fits.fontSize, TOUCH_FONT.largest);
  assert.ok(fits.fontSize > MOUSE_CHOICES.fontSize);
  assert.ok(fits.wrap);
  // Shrinks while the rows would cover too much of the screen.
  const room = 768 * TOUCH_MAX_SHARE;
  const shrunk = touchChoices((size) => size * 15, 768);
  assert.ok(shrunk.fontSize < TOUCH_FONT.largest);
  assert.ok(shrunk.fontSize * 15 <= room);
  const tiny = touchChoices(() => 10_000, 768);
  assert.equal(tiny.fontSize, TOUCH_FONT.smallest);
});

test("rows of different heights are found by y", () => {
  const tops = [10, 60, 150];
  const heights = [50, 90, 40];
  assert.equal(rowAt(tops, heights, 5), -1);
  assert.equal(rowAt(tops, heights, 10), 0);
  assert.equal(rowAt(tops, heights, 149), 1);
  assert.equal(rowAt(tops, heights, 189), 2);
  assert.equal(rowAt(tops, heights, 190), -1);
});

const source = (path: string) => readFileSync(path, "utf8");

test("a choice is picked on release, only on the row pressed", () => {
  const ui = source("src/DialogueUI.ts");
  // Pressing only marks the row; nothing is chosen on pointerdown.
  const down = ui.slice(ui.indexOf('text.on("pointerdown"'));
  assert.doesNotMatch(
    down.slice(0, down.indexOf("});")),
    /selectCurrentResponse/,
  );
  assert.match(ui, /pressed >= 0 && pressed !== responseIndex/);
});

test("touch players get a Skip button during cutscenes", () => {
  const game = source("src/Game.ts");
  assert.match(game, /className = "skip-button"/);
  assert.match(game, /this\.cutscene\?\.skip\(\)/);
  assert.match(game, /isTouchUi\(\)\)\s*this\.skipButton\.hidden = false/);
  assert.match(source("public/style.css"), /\.skip-button\[hidden\]/);
});

test("finger taps go through the tap logic; mouse clicks don't", () => {
  const input = source("src/InputManager.ts");
  assert.match(
    input,
    /isTouchPointer\(this\.lastPointerType\) && this\.onTapCallback/,
  );
});
