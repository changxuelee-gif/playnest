import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Map([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
]);

const MAGIC: Array<{ mime: string; test: (buf: Uint8Array) => boolean }> = [
  { mime: "image/png", test: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { mime: "image/jpeg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  {
    mime: "image/webp",
    test: (b) =>
      b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45,
  },
];

export function uploadDir() {
  const dir = process.env.UPLOAD_DIR || path.join(process.cwd(), "data", "uploads");
  return path.resolve(dir);
}

export async function saveUpload(file: File) {
  if (!ALLOWED.has(file.type)) {
    return { ok: false as const, error: "仅支持 PNG / JPEG / WEBP 图片" };
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    return { ok: false as const, error: "图片大小需在 5MB 以内" };
  }
  const buffer = new Uint8Array(await file.arrayBuffer());
  const magic = MAGIC.find((m) => m.mime === file.type);
  if (!magic || !magic.test(buffer)) {
    return { ok: false as const, error: "文件内容与图片类型不符" };
  }
  const dir = uploadDir();
  await fs.mkdir(dir, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${ALLOWED.get(file.type)}`;
  await fs.writeFile(path.join(dir, name), buffer);
  return { ok: true as const, url: `/api/uploads/${name}` };
}

export async function readUpload(name: string) {
  if (!/^[A-Za-z0-9._-]+$/.test(name)) return null;
  const dir = uploadDir();
  const full = path.join(dir, name);
  if (!full.startsWith(dir + path.sep)) return null;
  try {
    const data = await fs.readFile(full);
    const ext = name.split(".").pop()?.toLowerCase();
    const type =
      ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : ext === "jpg" ? "image/jpeg" : "application/octet-stream";
    return { data, type };
  } catch {
    return null;
  }
}
