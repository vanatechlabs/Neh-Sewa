import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { Request, Response } from "express";
import sharp from "sharp";
import type { Db } from "./db.js";

export interface Saved {
  url: string;
  kind: "image" | "video" | "pdf";
  width?: number;
  height?: number;
}

/** Thrown when an upload is not a file we accept. */
export class BadFile extends Error {}

/** Re-encodes a photo as WebP, which also removes its location and other hidden details. */
async function toWebp(source: string | Buffer, max: number) {
  try {
    const image = sharp(source, { limitInputPixels: 60_000_000 });
    const { format } = await image.metadata();
    if (!format || !["jpeg", "png", "webp"].includes(format)) throw new BadFile();
    return await image
      .rotate()
      .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new BadFile("This is not a photo we can read. Use JPG, PNG or WebP.");
  }
}

/** Files live in MongoDB (GridFS), so they are there from any computer or server. */
async function store(db: Db, ext: string, contentType: string, body: Readable, isPrivate = false): Promise<string> {
  const name = `${randomUUID()}.${ext}`;
  await pipeline(body, db.files.openUploadStream(name, { metadata: { contentType, private: isPrivate } }));
  return name;
}

/** Checks the real contents of an admin upload and stores it for the website. */
export async function savePublic(db: Db, tempPath: string): Promise<Saved> {
  const handle = await fs.promises.open(tempPath);
  const head = Buffer.alloc(12);
  await handle.read(head, 0, 12, 0);
  await handle.close();

  if (head.subarray(0, 5).toString("latin1") === "%PDF-") {
    const name = await store(db, "pdf", "application/pdf", fs.createReadStream(tempPath));
    return { url: `/uploads/${name}`, kind: "pdf" };
  }
  if (head.subarray(4, 8).toString("latin1") === "ftyp") {
    const name = await store(db, "mp4", "video/mp4", fs.createReadStream(tempPath));
    return { url: `/uploads/${name}`, kind: "video" };
  }
  const { data, info } = await toWebp(tempPath, 2000);
  const name = await store(db, "webp", "image/webp", Readable.from([data]));
  return { url: `/uploads/${name}`, kind: "image", width: info.width, height: info.height };
}

/** Stores a donor's payment screenshot where only signed-in admins can see it. */
export async function saveScreenshot(db: Db, bytes: Buffer): Promise<string> {
  const { data } = await toWebp(bytes, 1800);
  return store(db, "webp", "image/webp", Readable.from([data]), true);
}

const find = (db: Db, name: string) => db.files.find({ filename: name }).limit(1).next();

export async function deleteFile(db: Db, name: string): Promise<void> {
  const file = await find(db, name);
  if (file) await db.files.delete(file._id);
}

/** Sends a stored file. Private files are only sent when the caller asks for a private one. */
export async function sendFile(db: Db, name: string, wantPrivate: boolean, req: Request, res: Response) {
  const file = await find(db, name);
  if (!file || Boolean(file.metadata?.private) !== wantPrivate) {
    res.status(404).json({ ok: false, error: "Not found." });
    return;
  }
  res.set({
    "Content-Type": String(file.metadata?.contentType),
    "Cache-Control": wantPrivate ? "no-store" : "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
  });
  // Phones ask for videos in parts.
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  const start = range ? Number(range[1]) : 0;
  const last = range?.[2] ? Math.min(Number(range[2]), file.length - 1) : file.length - 1;
  if (range && (start >= file.length || start > last)) {
    res.status(416).set("Content-Range", `bytes */${file.length}`).end();
    return;
  }
  if (range) res.status(206).set("Content-Range", `bytes ${start}-${last}/${file.length}`);
  res.set("Content-Length", String(last - start + 1));
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  try {
    await pipeline(db.files.openDownloadStream(file._id, { start, end: last + 1 }), res);
  } catch (err) {
    // The visitor closing the page midway is normal.
    if ((err as { code?: string }).code !== "ERR_STREAM_PREMATURE_CLOSE") throw err;
  }
}
