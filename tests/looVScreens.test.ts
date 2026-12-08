import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AD_FLICKER_MS,
  AD_GAP_MAX_MS,
  AD_GAP_MIN_MS,
  AD_HOLD_MS,
  MIRROR_ADS,
  MIRROR_AD_MAX_CHARS,
  MIRROR_AD_MAX_LINES,
  TICKER_MESSAGES,
  TICKER_SPEED,
  TICKER_TEXT,
  mirrorAdShowing,
  mirrorStart,
  mirrorStep,
  tickerX,
} from "../src/effects/looVScreens.ts";
import {
  PIXEL_FONT,
  PIXEL_GLYPH_H,
  pixelTextCells,
  pixelTextWidth,
} from "../src/sprites/pixelFont.ts";
import { VR_LAYOUT } from "../src/stages/vrRestroomLayout.ts";
import {
  VR_OBJECTS,
  VR_RESPONSES,
  createVrRestroomStage,
} from "../src/stages/vrRestroomStage.ts";

const fixed = (v: number) => () => v;

test("the font has every character the screens use", () => {
  const used = TICKER_TEXT + MIRROR_ADS.flat().join("");
  for (const ch of new Set(used)) assert.ok(PIXEL_FONT[ch], `missing ${ch}`);
  for (const [ch, glyph] of Object.entries(PIXEL_FONT)) {
    assert.equal(glyph.length, PIXEL_GLYPH_H, ch);
    for (const row of glyph) assert.match(row, /^[X.]{3}$/, ch);
  }
});

test("text cells sit inside the text's width", () => {
  const cells = pixelTextCells("LOOV 2");
  const w = pixelTextWidth("LOOV 2");
  assert.ok(cells.length > 0);
  for (const [x, y] of cells) {
    assert.ok(x >= 0 && x < w && y >= 0 && y < PIXEL_GLYPH_H);
  }
});

test("the ticker welcomes you, then admits it's unlicensed and abandoned", () => {
  assert.match(TICKER_MESSAGES[0], /WELCOME TO THE LOOV/);
  const rest = TICKER_MESSAGES.slice(1).join(" ");
  assert.match(rest, /NOT LICENSED/);
  assert.match(rest, /UPDATES ARE NO LONGER AVAILABLE/);
  for (const m of TICKER_MESSAGES) assert.ok(TICKER_TEXT.includes(m));
});

test("the ticker scrolls right to left and loops", () => {
  const view = 128;
  assert.equal(tickerX(0, view), view);
  assert.ok(tickerX(1000, view) < tickerX(0, view));
  assert.equal(tickerX(1000, view), view - TICKER_SPEED);
  const loopMs = ((pixelTextWidth(TICKER_TEXT) + view) / TICKER_SPEED) * 1000;
  // Just before looping the text has left the window on the left...
  assert.ok(tickerX(loopMs - 50, view) + pixelTextWidth(TICKER_TEXT) <= 1);
  // ...then it enters from the right again.
  assert.equal(tickerX(loopMs, view), view);
});

test("ads fit in the mirror", () => {
  const m = VR_LAYOUT.mirror;
  const innerW = m.x1 - m.x0 - 1;
  const innerH = m.y1 - m.y0 - 1;
  assert.ok(MIRROR_ADS.length >= 5);
  for (const ad of MIRROR_ADS) {
    assert.ok(ad.length >= 1 && ad.length <= MIRROR_AD_MAX_LINES);
    for (const line of ad) {
      assert.ok(line.length <= MIRROR_AD_MAX_CHARS, line);
      assert.ok(pixelTextWidth(line) <= innerW, line);
    }
  }
  assert.ok(MIRROR_AD_MAX_LINES * PIXEL_GLYPH_H + 3 * 2 <= innerH);
});

test("the mirror starts plain and the first ad comes after a random gap", () => {
  const early = mirrorStart(0, fixed(0));
  const late = mirrorStart(0, fixed(0.999));
  assert.equal(early.ad, null);
  assert.equal(early.until, AD_GAP_MIN_MS);
  assert.ok(late.until > AD_GAP_MAX_MS - 100 && late.until <= AD_GAP_MAX_MS);
  assert.equal(mirrorStep(early, AD_GAP_MIN_MS - 1, fixed(0)), early);
});

test("an ad holds for a few seconds, then the mirror goes plain again", () => {
  const plain = mirrorStart(0, fixed(0));
  const ad = mirrorStep(plain, AD_GAP_MIN_MS, fixed(0.5));
  assert.notEqual(ad.ad, null);
  assert.equal(ad.until - ad.start, AD_HOLD_MS);
  const after = mirrorStep(ad, ad.until, fixed(0.5));
  assert.equal(after.ad, null);
  assert.equal(after.last, ad.ad);
  assert.ok(after.until - after.start >= AD_GAP_MIN_MS);
});

test("the same ad never shows twice in a row", () => {
  for (const r of [0, 0.2, 0.5, 0.8, 0.999]) {
    for (let last = 0; last < MIRROR_ADS.length; last++) {
      const plain = { ad: null, last, start: 0, until: 0 };
      const next = mirrorStep(plain, 0, fixed(r));
      assert.notEqual(next.ad, last);
      assert.ok(
        next.ad !== null && next.ad >= 0 && next.ad < MIRROR_ADS.length,
      );
    }
  }
});

test("an ad flickers in and out and holds steady between", () => {
  const ad = { ad: 0, last: null, start: 0, until: AD_HOLD_MS };
  const flickerIn = Array.from({ length: AD_FLICKER_MS / 10 }, (_, i) =>
    mirrorAdShowing(ad, i * 10),
  );
  assert.ok(flickerIn.includes(true) && flickerIn.includes(false));
  for (let t = AD_FLICKER_MS; t <= AD_HOLD_MS - AD_FLICKER_MS; t += 100) {
    assert.equal(mirrorAdShowing(ad, t), true);
  }
  const flickerOut = Array.from({ length: AD_FLICKER_MS / 10 }, (_, i) =>
    mirrorAdShowing(ad, AD_HOLD_MS - AD_FLICKER_MS + 5 + i * 10),
  );
  assert.ok(flickerOut.includes(true) && flickerOut.includes(false));
  assert.equal(mirrorAdShowing({ ...ad, ad: null }, 1000), false);
});

test("only the LooV has the screens, and its look lines mention them", () => {
  assert.equal(createVrRestroomStage().looVScreens, true);
  assert.match(VR_RESPONSES[VR_OBJECTS.banner].look ?? "", /unlicensed/i);
  assert.match(VR_RESPONSES[VR_OBJECTS.mirror].look ?? "", /ads/i);
});
