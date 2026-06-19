#!/usr/bin/env node
// Generates placeholder PNG icons for the Note Markdown Editor extension.
// Pure Node: builds PNG bytes from raw RGB pixels + zlib deflate.
// No external deps. Run: node tools/gen-icons.js

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const OUT_DIR = path.join(__dirname, "..", "icons");

const BG = [74, 144, 217];      // blue
const FG = [255, 255, 255];     // white page
const LINE = [74, 144, 217];    // text lines (same as bg)

function makePNG(size) {
  const width = size;
  const height = size;
  const bytesPerPixel = 3;
  const rowSize = width * bytesPerPixel;
  // Each scanline prefixed with filter byte (0 = None).
  const raw = Buffer.alloc((rowSize + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (rowSize + 1)] = 0; // filter byte
    for (let x = 0; x < width; x++) {
      const px = x * bytesPerPixel;
      const off = y * (rowSize + 1) + 1 + px;
      const color = pixelAt(x, y, size);
      raw[off] = color[0];
      raw[off + 1] = color[1];
      raw[off + 2] = color[2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;   // bit depth
  ihdr[9] = 2;   // color type RGB
  ihdr[10] = 0;  // compression
  ihdr[11] = 0;  // filter
  ihdr[12] = 0;  // interlace

  const idat = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pixelAt(x, y, size) {
  const s = size;
  // Page rectangle: inset 25% horizontally, 20% top/bottom.
  const left = Math.round(s * 0.25);
  const right = Math.round(s * 0.75);
  const top = Math.round(s * 0.20);
  const bottom = Math.round(s * 0.80);
  if (x < left || x >= right || y < top || y >= bottom) return BG;
  // Draw 2-3 text lines inside the page.
  const lineH = Math.max(1, Math.round(s * 0.08));
  const gap = Math.max(1, Math.round(s * 0.10));
  const textLeft = left + Math.max(1, Math.round(s * 0.06));
  const textRight = right - Math.max(1, Math.round(s * 0.06));
  for (let i = 0; i < 3; i++) {
    const ly = top + Math.round(s * 0.12) + i * (lineH + gap);
    if (y >= ly && y < ly + lineH && x >= textLeft && x < textRight) {
      return LINE;
    }
  }
  return FG;
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const size of [16, 32, 48]) {
  const png = makePNG(size);
  const out = path.join(OUT_DIR, `note-${size}.png`);
  fs.writeFileSync(out, png);
  console.log(`wrote ${out} (${png.length} bytes)`);
}
