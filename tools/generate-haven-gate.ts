/**
 * Draws the Haven gate to public/assets/haven-gate.png, at the art size
 * (1024 x 192); the game draws it 4x with crisp pixels. Also writes a
 * 4x copy to exports/haven-gate/ as a reference for an image-generator
 * repaint. Run with: npm run haven-gate
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { HAVEN_H, HAVEN_W } from "../src/stages/havenGateLayout.ts";
import { renderHavenGate } from "./havenGate/havenGateArt.ts";
import { encodePng } from "./png.ts";

const pixels = renderHavenGate();
const png = encodePng(HAVEN_W, HAVEN_H, pixels);
writeFileSync("public/assets/haven-gate.png", png);
console.log(
  `Wrote public/assets/haven-gate.png (${HAVEN_W}x${HAVEN_H}, ${png.length} bytes)`,
);

// A big, crisp copy (nearest neighbour) to hand to an image generator.
const S = 4;
const big = new Uint8Array(HAVEN_W * S * HAVEN_H * S * 3);
for (let y = 0; y < HAVEN_H * S; y++) {
  for (let x = 0; x < HAVEN_W * S; x++) {
    const from = (((y / S) | 0) * HAVEN_W + ((x / S) | 0)) * 3;
    big.set(pixels.subarray(from, from + 3), (y * HAVEN_W * S + x) * 3);
  }
}
mkdirSync("exports/haven-gate", { recursive: true });
const name = `exports/haven-gate/haven-gate-code-drawn-${HAVEN_W * S}x${HAVEN_H * S}.png`;
writeFileSync(name, encodePng(HAVEN_W * S, HAVEN_H * S, big));
console.log(`Wrote ${name}`);

// One screen per section (256 art pixels each), for one prompt apiece.
const SECTIONS = [
  "1-official-gate",
  "2-wall-walk",
  "3-wall-walk",
  "4-real-gate",
];
const SW = HAVEN_W / SECTIONS.length;
SECTIONS.forEach((label, n) => {
  const crop = new Uint8Array(SW * S * HAVEN_H * S * 3);
  for (let y = 0; y < HAVEN_H * S; y++) {
    const row = y * HAVEN_W * S * 3 + n * SW * S * 3;
    crop.set(big.subarray(row, row + SW * S * 3), y * SW * S * 3);
  }
  const file = `exports/haven-gate/haven-gate-${label}-${SW * S}x${HAVEN_H * S}.png`;
  writeFileSync(file, encodePng(SW * S, HAVEN_H * S, crop));
  console.log(`Wrote ${file}`);
});
