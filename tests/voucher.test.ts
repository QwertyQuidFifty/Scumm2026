import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildVoucherArt,
  PUNCH_SPOTS,
  VOUCHER_COLS,
  VOUCHER_ROWS,
} from "../src/sprites/voucherArt.ts";
import {
  createVoucherItem,
  VOUCHER_PERKS,
  voucherDescription,
  voucherFlag,
} from "../src/items/voucher.ts";

test("the voucher icon is a fixed grid that fits an inventory slot", () => {
  const art = buildVoucherArt([false, false, false], 4);
  assert.equal(art.rows.length, VOUCHER_ROWS);
  for (const row of art.rows) assert.equal(row.length, VOUCHER_COLS);
  assert.ok(VOUCHER_COLS * art.pixelSize <= 80); // 90px slots
  assert.ok(VOUCHER_ROWS * art.pixelSize <= 80);
  const all = art.rows.join("");
  for (const key of new Set(all)) {
    if (key !== ".") assert.ok(art.palette[key], `unknown key ${key}`);
  }
});

test("a punched spot is a hole through the card; the others are rings", () => {
  const art = buildVoucherArt([true, false, false]);
  const at = ([x, y]: [number, number]) => art.rows[y][x];
  assert.equal(at(PUNCH_SPOTS[0]), ".", "punched through");
  assert.equal(at(PUNCH_SPOTS[1]), "C", "intact");
  assert.equal(at(PUNCH_SPOTS[2]), "C", "intact");
  const [x, y] = PUNCH_SPOTS[1];
  assert.equal(art.rows[y][x - 1], "g", "dashed ring");
});

test("one punch spot per perk", () => {
  assert.equal(PUNCH_SPOTS.length, VOUCHER_PERKS.length);
});

test("Look lists the three cybernetics and which are punched", () => {
  const fresh = voucherDescription([]);
  for (const p of VOUCHER_PERKS) assert.ok(fresh.includes(p.name));
  assert.match(fresh, /Nothing punched yet/);

  const one = voucherDescription(["respirator"]);
  assert.match(one, /respirator is punched/);
  assert.match(one, /mini drone and brain implant still to come/);

  const all = voucherDescription(["respirator", "drone", "implant"]);
  assert.match(all, /punched clean through three times/);
});

test("the voucher item follows what has been redeemed", () => {
  const item = createVoucherItem(["respirator"]);
  assert.equal(item.name, "Voucher");
  assert.equal(item.description, voucherDescription(["respirator"]));
  const [x, y] = PUNCH_SPOTS[0];
  assert.equal(item.iconArt!.rows[y][x], ".");
  assert.equal(voucherFlag("respirator"), "voucher_respirator");
});
