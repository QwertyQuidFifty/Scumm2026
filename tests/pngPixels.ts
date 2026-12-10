/**
 * Read an 8-bit, non-interlaced RGB or RGBA PNG into RGBA pixels, so tests
 * can look at the game's pictures without a browser.
 */
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";

export function readPng(path: string): {
  pixels: Uint8Array;
  width: number;
  height: number;
} {
  const file = readFileSync(path);
  const width = file.readUInt32BE(16);
  const height = file.readUInt32BE(20);
  if (file[24] !== 8) throw new Error(`${path}: not 8-bit`);
  const channels = { 2: 3, 6: 4 }[file[25]];
  if (!channels) throw new Error(`${path}: not RGB or RGBA`);
  if (file[28] !== 0) throw new Error(`${path}: interlaced`);
  const idat: Buffer[] = [];
  for (let at = 8; at < file.length; ) {
    const length = file.readUInt32BE(at);
    const type = file.toString("ascii", at + 4, at + 8);
    if (type === "IDAT") idat.push(file.subarray(at + 8, at + 8 + length));
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const rows = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let i = 0; i < stride; i++) {
      const x = raw[y * (stride + 1) + 1 + i];
      const a = i >= channels ? rows[y * stride + i - channels] : 0;
      const b = y > 0 ? rows[(y - 1) * stride + i] : 0;
      const c =
        i >= channels && y > 0 ? rows[(y - 1) * stride + i - channels] : 0;
      const p = a + b - c;
      const pa = Math.abs(p - a);
      const pb = Math.abs(p - b);
      const pc = Math.abs(p - c);
      const paeth = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      const add = [0, a, b, (a + b) >> 1, paeth][filter];
      rows[y * stride + i] = (x + add) & 255;
    }
  }
  if (channels === 4) return { pixels: rows, width, height };
  const pixels = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    pixels.set(rows.subarray(i * 3, i * 3 + 3), i * 4);
    pixels[i * 4 + 3] = 255;
  }
  return { pixels, width, height };
}
