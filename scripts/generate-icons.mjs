// 生成 PlayNest 图标与 OG 图片（无第三方依赖，纯 Node zlib + PNG 编码）
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const OUTPUT_DIR = path.join(process.cwd(), "public");

const BRAND = [0x7c / 255, 0x5c / 255, 0xfc / 255];
const AQUA = [0x22 / 255, 0xd3 / 255, 0xee / 255];
const NIGHT = [0x0b / 255, 0x10 / 255, 0x20 / 255];
const INK = [0xf4 / 255, 0xf7 / 255, 0xff / 255];

const crcTable = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let crc = -1;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = crcTable[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([length, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }

  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];

/** 圆角矩形内判定（u,v 归一化 0..1） */
function inRoundRect(u, v, radius) {
  const rx = Math.min(radius, 0.5);
  const dx = Math.min(u, 1 - u);
  const dy = Math.min(v, 1 - v);
  if (dx >= rx || dy >= rx) return true;
  const ox = rx - dx;
  const oy = rx - dy;
  return ox * ox + oy * oy <= rx * rx;
}

function inRoundedBar(nx, ny, halfW, halfH, r) {
  const dx = Math.abs(nx) - (halfW - r);
  const dy = Math.abs(ny) - (halfH - r);
  if (dx <= 0 && dy <= 0) return true;
  const ax = Math.max(dx, 0);
  const ay = Math.max(dy, 0);
  return ax * ax + ay * ay <= r * r;
}

function insideMark(u, v, half) {
  const nx = (u - 0.5) / half;
  const ny = (v - 0.5) / half;
  const inBarV = inRoundedBar(nx, ny, 0.2, 0.94, 0.09);
  const inBarH = inRoundedBar(nx, ny, 0.94, 0.2, 0.09);
  const dotA = (nx - 0.62) ** 2 + (ny + 0.56) ** 2 <= 0.24 ** 2;
  const dotB = (nx - 0.66) ** 2 + (ny - 0.46) ** 2 <= 0.18 ** 2;
  return { inBarV, inBarH, dotA, dotB };
}

function iconSample(u, v, { maskable }) {
  const radius = maskable ? 0 : 0.225;
  if (!maskable && !inRoundRect(u, v, radius)) return [0, 0, 0, 0];

  // 背景渐变：左上紫 → 右下青
  const t = Math.min(1, Math.max(0, (u * 0.6 + v * 0.7) / 1.3));
  let color = mix(BRAND, AQUA, t * 0.92);
  // 顶部高光
  const glow = Math.max(0, 1 - Math.hypot(u - 0.3, v - 0.15) * 1.6);
  color = mix(color, [1, 1, 1], glow * 0.22);

  const half = maskable ? 0.3 : 0.355;
  const mark = insideMark(u, v, half);

  if (mark.inBarV || mark.inBarH) {
    color = mix(color, INK, 0.96);
  } else if (mark.dotA) {
    color = mix(color, NIGHT, 0.5);
  } else if (mark.dotB) {
    color = mix(color, INK, 0.9);
  }
  return [color[0], color[1], color[2], 1];
}

function render(size, sampleFn, samples = 3) {
  const buf = Buffer.alloc(size * size * 4);
  const step = 1 / samples;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < samples; sy += 1) {
        for (let sx = 0; sx < samples; sx += 1) {
          const u = (x + (sx + 0.5) * step) / size;
          const v = (y + (sy + 0.5) * step) / size;
          const [cr, cg, cb, ca] = sampleFn(u, v);
          r += cr * ca;
          g += cg * ca;
          b += cb * ca;
          a += ca;
        }
      }
      const total = samples * samples;
      const alpha = a / total;
      const index = (y * size + x) * 4;
      if (alpha > 0) {
        buf[index] = Math.round((r / a) * 255);
        buf[index + 1] = Math.round((g / a) * 255);
        buf[index + 2] = Math.round((b / a) * 255);
      }
      buf[index + 3] = Math.round(alpha * 255);
    }
  }
  return encodePng(size, size, buf);
}

function ogSample(u, v, aspect) {
  // 深色背景 + 径向辉光
  let color = NIGHT;
  const glow1 = Math.max(0, 1 - Math.hypot((u - 0.18) * aspect, v - 0.1) * 1.5);
  color = mix(color, BRAND, glow1 * 0.45);
  const glow2 = Math.max(0, 1 - Math.hypot((u - 0.9) * aspect, v - 0.95) * 1.4);
  color = mix(color, AQUA, glow2 * 0.28);

  // 左侧标志块
  const cx = 0.16;
  const cy = 0.5;
  const boxW = 0.19;
  const boxH = (boxW * aspect) / 1.9;
  const lu = (u - (cx - boxW / 2)) / boxW;
  const lv = (v - (cy - boxH)) / (boxH * 2);
  if (lu >= 0 && lu <= 1 && lv >= 0 && lv <= 1) {
    const t = Math.min(1, lu * 0.6 + lv * 0.7);
    let panel = mix(BRAND, AQUA, t * 0.92);
    const mark = insideMark(lu, lv, 0.34);
    if (mark.inBarV || mark.inBarH) panel = mix(panel, INK, 0.96);
    else if (mark.dotA) panel = mix(panel, NIGHT, 0.5);
    else if (mark.dotB) panel = mix(panel, INK, 0.9);
    color = panel;
  }

  // 右侧文字占位条：三条圆角横线，模拟标题与副标题
  const bars = [
    { x0: 0.34, x1: 0.82, y0: 0.33, y1: 0.43, alpha: 0.95 },
    { x0: 0.34, x1: 0.68, y0: 0.5, y1: 0.565, alpha: 0.5 },
    { x0: 0.34, x1: 0.58, y0: 0.62, y1: 0.685, alpha: 0.3 },
  ];
  for (const bar of bars) {
    if (u >= bar.x0 && u <= bar.x1 && v >= bar.y0 && v <= bar.y1) {
      const edge = Math.min(
        (u - bar.x0) / 0.012,
        (bar.x1 - u) / 0.012,
        (v - bar.y0) / 0.012,
        (bar.y1 - v) / 0.012,
      );
      if (edge >= 0.5) color = mix(color, INK, bar.alpha);
    }
  }
  return [color[0], color[1], color[2], 1];
}

function icoFromPng(pngBuffer, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry[0] = size >= 256 ? 0 : size;
  entry[1] = size >= 256 ? 0 : size;
  entry[2] = 0;
  entry[3] = 0;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(pngBuffer.length, 8);
  entry.writeUInt32LE(6 + 16, 12);
  return Buffer.concat([header, entry, pngBuffer]);
}

function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const targets = [
    { file: "icon-1024.png", size: 1024, maskable: false },
    { file: "icon-512.png", size: 512, maskable: false },
    { file: "icon-192.png", size: 192, maskable: false },
    { file: "icon-32.png", size: 32, maskable: false },
    { file: "icon-16.png", size: 16, maskable: false },
    { file: "apple-touch-icon-180.png", size: 180, maskable: false },
    { file: "icon-maskable-512.png", size: 512, maskable: true },
    { file: "icon-maskable-192.png", size: 192, maskable: true },
  ];

  for (const target of targets) {
    const samples = target.size <= 32 ? 4 : 3;
    const png = render(target.size, (u, v) => iconSample(u, v, { maskable: target.maskable }), samples);
    fs.writeFileSync(path.join(OUTPUT_DIR, target.file), png);
    console.log(`[icons] ${target.file} (${png.length} bytes)`);
  }

  const favicon32 = render(32, (u, v) => iconSample(u, v, { maskable: false }), 4);
  fs.writeFileSync(path.join(OUTPUT_DIR, "favicon.ico"), icoFromPng(favicon32, 32));
  console.log("[icons] favicon.ico");

  const ogWidth = 1200;
  const ogHeight = 630;
  const aspect = ogWidth / ogHeight;
  const ogBuf = Buffer.alloc(ogWidth * ogHeight * 4);
  for (let y = 0; y < ogHeight; y += 1) {
    for (let x = 0; x < ogWidth; x += 1) {
      const [r, g, b] = ogSample(x / ogWidth, y / ogHeight, aspect);
      const index = (y * ogWidth + x) * 4;
      ogBuf[index] = Math.round(r * 255);
      ogBuf[index + 1] = Math.round(g * 255);
      ogBuf[index + 2] = Math.round(b * 255);
      ogBuf[index + 3] = 255;
    }
  }
  fs.writeFileSync(path.join(OUTPUT_DIR, "og-default.png"), encodePng(ogWidth, ogHeight, ogBuf));
  console.log("[icons] og-default.png");

  const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="PlayNest 游巢">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7C5CFC"/>
      <stop offset="1" stop-color="#22D3EE"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="64" height="64" rx="15" fill="url(#g)"/>
  <rect x="28" y="12" width="8" height="40" rx="2" fill="#F4F7FF"/>
  <rect x="12" y="28" width="40" height="8" rx="2" fill="#F4F7FF"/>
  <circle cx="43" cy="20" r="6" fill="#0B1020" fill-opacity="0.5"/>
  <circle cx="48" cy="42" r="4.5" fill="#F4F7FF" fill-opacity="0.9"/>
</svg>
`;
  fs.writeFileSync(path.join(OUTPUT_DIR, "logo.svg"), logoSvg);
  console.log("[icons] logo.svg");
}

main();
