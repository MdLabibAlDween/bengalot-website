import "server-only";
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";

/** Uploaded files live next to the database (persistent disk), never in /public. */
export const UPLOAD_DIR = path.join(path.dirname(process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "bengalot.db")), "uploads");

const TYPES: Record<string, { ext: string; kind: "image" | "pdf" }> = {
  "image/png": { ext: "png", kind: "image" },
  "image/jpeg": { ext: "jpg", kind: "image" },
  "image/webp": { ext: "webp", kind: "image" },
  "image/gif": { ext: "gif", kind: "image" },
  "application/pdf": { ext: "pdf", kind: "pdf" },
};
export const MAX_UPLOAD = 15 * 1024 * 1024;

function sniff(buf: Buffer): string | null {
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "image/webp";
  if (buf.subarray(0, 4).toString() === "GIF8") return "image/gif";
  if (buf.subarray(0, 5).toString() === "%PDF-") return "application/pdf";
  return null;
}

/** Validates by file signature (not just the extension) and stores with a random name. */
export async function saveUpload(file: File) {
  if (!file || file.size === 0) throw new Error("Choose a file.");
  if (file.size > MAX_UPLOAD) throw new Error("File is larger than 15 MB.");
  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniff(buf);
  if (!mime || !TYPES[mime]) throw new Error("Only PNG, JPG, WEBP, GIF or PDF files are allowed.");
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const name = `${randomBytes(16).toString("hex")}.${TYPES[mime].ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return { fileName: name, mime, kind: TYPES[mime].kind };
}

export function readUpload(fileName: string) {
  if (!/^[a-f0-9]{32}\.(png|jpg|webp|gif|pdf)$/.test(fileName)) return null;
  const p = path.join(UPLOAD_DIR, fileName);
  return fs.existsSync(p) ? fs.readFileSync(p) : null;
}

export function deleteUpload(fileName: string | null) {
  if (!fileName || !/^[a-f0-9]{32}\.\w+$/.test(fileName)) return;
  try { fs.unlinkSync(path.join(UPLOAD_DIR, fileName)); } catch {}
}
