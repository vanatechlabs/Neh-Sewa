import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { CookieOptions, NextFunction, Request, Response } from "express";
import type { Config } from "./config.js";
import type { Db } from "./db.js";

const derive = promisify<string, Buffer, number, Buffer>(scrypt);
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
export const COOKIE = "nehsewa_admin";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt, 64)).toString("hex")}`;
}

async function checkPassword(password: string, stored: string): Promise<boolean> {
  const [salt = "", hash = ""] = stored.split(":");
  const expected = Buffer.from(hash, "hex");
  const actual = await derive(password, Buffer.from(salt, "hex"), 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** Compared against when the email is unknown, so both cases take equally long. */
const dummy = hashPassword(randomBytes(16).toString("hex"));

/** Creates the admin, or changes the password (and signs out everywhere) when the email exists. */
export async function saveAdmin(db: Db, email: string, password: string): Promise<void> {
  const address = email.trim().toLowerCase();
  await db.admins.updateOne(
    { email: address },
    { $set: { passwordHash: await hashPassword(password) }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true },
  );
  await db.sessions.deleteMany({ email: address });
}

export async function login(db: Db, email: string, password: string): Promise<string | null> {
  const admin = await db.admins.findOne({ email: email.trim().toLowerCase() });
  const ok = await checkPassword(password, admin?.passwordHash ?? (await dummy));
  if (!admin || !ok) return null;
  const token = randomBytes(32).toString("base64url");
  await db.sessions.insertOne({
    _id: sha256(token),
    email: admin.email,
    expiresAt: new Date(Date.now() + SESSION_MS),
  });
  return token;
}

function readToken(req: Request): string | undefined {
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const [key, value] = part.trim().split("=");
    if (key === COOKIE) return value;
  }
  return undefined;
}

export async function logout(db: Db, req: Request): Promise<void> {
  const token = readToken(req);
  if (token) await db.sessions.deleteOne({ _id: sha256(token) });
}

export function cookieOptions(config: Config): CookieOptions {
  return { httpOnly: true, sameSite: "lax", secure: config.production, path: "/api/admin", maxAge: SESSION_MS };
}

/** Lets only a signed-in admin through. */
export function requireAdmin(db: Db) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = readToken(req);
    const session = token && (await db.sessions.findOne({ _id: sha256(token), expiresAt: { $gt: new Date() } }));
    if (!session) {
      res.status(401).json({ ok: false, error: "Please sign in." });
      return;
    }
    res.locals.email = session.email;
    next();
  };
}
