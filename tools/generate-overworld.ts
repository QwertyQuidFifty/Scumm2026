/**
 * Draws the code-drawn placeholder overworld map to exports/overworld/, as
 * the art (256 x 192) and 4x. The game uses the repainted map
 * (`npm run overworld:dither`); this placeholder is kept as a fallback:
 * copy overworld-code-drawn-256x192.png over public/assets/overworld.png
 * (and go back to placeholderLayout.ts's positions) to use it again.
 * Run with: npm run overworld
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { MAP_H, MAP_W } from "./overworld/placeholderLayout.ts";
import { renderMap } from "./overworld/mapArt.ts";
import { encodePng } from "./png.ts";

const pixels = renderMap();
mkdirSync("exports/overworld", { recursive: true });
writeFileSync(
  "exports/overworld/overworld-code-drawn-256x192.png",
  encodePng(MAP_W, MAP_H, pixels),
);

const big = new Uint8Array(MAP_W * 4 * MAP_H * 4 * 3);
for (let y = 0; y < MAP_H * 4; y++) {
  for (let x = 0; x < MAP_W * 4; x++) {
    const from = (Math.floor(y / 4) * MAP_W + Math.floor(x / 4)) * 3;
    big.set(pixels.subarray(from, from + 3), (y * MAP_W * 4 + x) * 3);
  }
}
writeFileSync(
  "exports/overworld/overworld-code-drawn-1024x768.png",
  encodePng(MAP_W * 4, MAP_H * 4, big),
);
console.log(
  "Wrote exports/overworld/overworld-code-drawn-{256x192,1024x768}.png",
);
