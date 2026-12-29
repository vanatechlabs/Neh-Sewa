import { timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import express, { type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import { z } from "zod";
import { makeSlug, publishProblems, type Blog } from "./blog.js";
import { COOKIE, cookieOptions, login, logout, requireAdmin } from "./auth.js";
import type { Config } from "./config.js";
import { publicContent } from "./content.js";
import { toId, type Db, type SubmissionType } from "./db.js";
import {
  donationsCsv,
  donationStats,
  manualDonation,
  manualDonationSchema,
  submissionFilter,
} from "./donations.js";
import { BadFile, deleteFile, savePublic, saveScreenshot, sendFile } from "./files.js";
import { donationTotal, items } from "./items.js";
import { notify } from "./mail.js";
import { createLimiter } from "./rateLimit.js";
import {
  contactSchema,
  contentSchemas,
  donationSchema,
  fieldErrors,
  isContentType,
  volunteerSchema,
} from "./schemas.js";

const MINUTE = 60_000;
const STATUSES = {
  donation: ["pending", "verified", "rejected"],
  volunteer: ["new", "contacted", "active", "closed"],
  contact: ["new", "replied", "closed"],
} as const satisfies Record<SubmissionType, readonly string[]>;
const isSubmissionType = (v: unknown): v is SubmissionType => typeof v === "string" && Object.hasOwn(STATUSES, v);

export function createApp(config: Config, db: Db) {
  const app = express();
  const limited = createLimiter();
  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxy);
  app.use((_req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    next();
  });

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.get("/uploads/:name", async (req, res) => {
    await sendFile(db, req.params.name, false, req, res);
  });
  app.get("/api/content", async (_req, res) => {
    res.json(await publicContent(db));
  });

  /* ───────── Website forms (called by the website's own server) ───────── */

  const fromWebsite = (req: Request): boolean => {
    const given = Buffer.from(String(req.headers["x-internal-key"] ?? ""));
    const expected = Buffer.from(config.internalKey);
    return expected.length > 0 && given.length === expected.length && timingSafeEqual(given, expected);
  };
  const formGuard = (req: Request, res: Response, next: NextFunction) => {
    const trusted = fromWebsite(req);
    if (config.internalKey && !trusted) {
      res.status(403).json({ ok: false, error: "spam" });
      return;
    }
    // Only the website, which knows the key, may tell us the visitor's address.
    const ip = (trusted && String(req.headers["x-client-ip"] ?? "")) || req.ip;
    const wait = limited(`form:${req.path}:${ip}`, 5, 10 * MINUTE);
    if (wait) {
      res.status(429).set("Retry-After", String(wait)).json({ ok: false, error: "rate_limited" });
      return;
    }
    next();
  };
  const save = (type: SubmissionType, data: Record<string, unknown>, utr?: string, screenshot?: string) =>
    db.submissions.insertOne({
      type,
      status: STATUSES[type][0],
      data,
      note: "",
      utr,
      screenshot,
      createdAt: new Date(),
    });
  /** Bots fill the hidden field. Pretend all is well and drop it. */
  const isBot = (body: unknown) => Boolean((body as { website?: unknown } | undefined)?.website);
  const invalid = (res: Response, error: z.ZodError) =>
    res.status(422).json({ ok: false, error: "validation", fields: fieldErrors(error) });

  app.post("/api/forms/contact", formGuard, express.json({ limit: "20kb" }), async (req, res) => {
    if (isBot(req.body)) return void res.json({ ok: true });
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) return void invalid(res, parsed.error);
    const d = parsed.data;
    await save("contact", d);
    void notify(
      `Website message: ${d.subject}`,
      [["Name", d.name], ["Phone", d.phone], ["Email", d.email], ["Message", d.message]],
      d.email,
    );
    res.json({ ok: true });
  });

  app.post("/api/forms/volunteer", formGuard, express.json({ limit: "20kb" }), async (req, res) => {
    if (isBot(req.body)) return void res.json({ ok: true });
    const parsed = volunteerSchema.safeParse(req.body);
    if (!parsed.success) return void invalid(res, parsed.error);
    const d = parsed.data;
    await save("volunteer", d);
    void notify(`New volunteer: ${d.name} (${d.city})`, [
      ["Name", d.name],
      ["Phone", d.phone],
      ["City", d.city],
      ["Interests", d.interests.join(", ")],
      ["Availability", d.availability],
      ["Message", d.message],
    ]);
    res.json({ ok: true });
  });

  const screenshotUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 3 * 1024 * 1024, files: 1, fields: 20, fieldSize: 20_000 },
  }).single("screenshot");
  app.post("/api/forms/donation", formGuard, screenshotUpload, async (req, res) => {
    if (isBot(req.body)) return void res.json({ ok: true });
    let chosen: Record<string, unknown> = {};
    try {
      const raw = JSON.parse(String(req.body?.items ?? "{}")) as Record<string, unknown>;
      chosen = Object.fromEntries(Object.entries(raw ?? {}).filter(([id]) => Object.hasOwn(items, id)));
    } catch {
      // An unreadable list counts as no items; the amount check below decides.
    }
    const parsed = donationSchema.safeParse({
      ...req.body,
      items: chosen,
      anonymous: req.body?.anonymous === "true",
    });
    if (!parsed.success) return void invalid(res, parsed.error);
    let screenshot: string | undefined;
    if (req.file?.size) {
      try {
        screenshot = await saveScreenshot(db, req.file.buffer);
      } catch (err) {
        if (!(err instanceof BadFile)) throw err;
        return void res.status(422).json({ ok: false, error: "file", fields: { screenshot: "fileType" } });
      }
    }
    const d = parsed.data;
    const total = donationTotal(d.items, d.extra);
    const lines = Object.entries(d.items)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ name: items[id]!.name, qty, price: items[id]!.price }));
    await save("donation", { ...d, items: lines, total, method: "upi" }, d.utr, screenshot);
    void notify(
      `Donation to check: Rs ${total} · UTR ${d.utr}`,
      [
        ["Status", "NOT verified yet. Check the bank account."],
        ["Total", `Rs ${total}`],
        ["UTR", d.utr],
        ["Reference", d.ref],
        ["Items", lines.map((l) => `${l.name} x ${l.qty}`).join("\n")],
        ["Name", d.name + (d.anonymous ? " (keep private)" : "")],
        ["Phone", d.phone],
        ["City", d.city],
        ["Message", d.message],
        ["Screenshot", screenshot ? "See the admin" : "Not added"],
      ],
      d.email,
    );
    res.json({ ok: true });
  });

  /* ───────── Admin ───────── */

  /** Asks the website to show the change now. If it is not running it catches up by itself. */
  const refreshWebsite = async () => {
    try {
      const res = await fetch(`${config.websiteUrl}/api/revalidate`, {
        method: "POST",
        headers: { "X-Internal-Key": config.internalKey },
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) console.warn(`[website] Refresh refused (${res.status}). Is INTERNAL_API_KEY the same on both?`);
    } catch {
      console.warn("[website] Not reachable, so it was not refreshed.");
    }
  };

  const admin = express.Router();
  admin.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && config.adminOrigins.includes(origin)) {
      res.set({
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Headers": "Content-Type, X-Admin-Request",
        "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE",
        Vary: "Origin",
      });
    }
    res.set("Cache-Control", "no-store");
    if (req.method === "OPTIONS") return void res.sendStatus(204);
    // Another site cannot add this header without our permission, so it cannot forge a change.
    if (req.method !== "GET" && req.headers["x-admin-request"] !== "1") {
      return void res.status(403).json({ ok: false, error: "Request blocked." });
    }
    next();
  });
  admin.use(express.json({ limit: "1mb" }));

  admin.post("/login", async (req, res) => {
    const parsed = z.object({ email: z.string().max(120), password: z.string().max(200) }).safeParse(req.body);
    if (!parsed.success) return void res.status(422).json({ ok: false, error: "Enter your email and password." });
    const { email, password } = parsed.data;
    const wait =
      limited(`login:${req.ip}`, 20, 15 * MINUTE) || limited(`login:${email.trim().toLowerCase()}`, 10, 15 * MINUTE);
    if (wait) {
      return void res
        .status(429)
        .json({ ok: false, error: `Too many tries. Wait ${Math.ceil(wait / 60)} minutes and try again.` });
    }
    const token = await login(db, email, password);
    if (!token) return void res.status(401).json({ ok: false, error: "That email or password is not right." });
    res.cookie(COOKIE, token, cookieOptions(config)).json({ ok: true });
  });
  admin.post("/logout", async (req, res) => {
    await logout(db, req);
    res.clearCookie(COOKIE, { ...cookieOptions(config), maxAge: undefined }).json({ ok: true });
  });

  admin.use(requireAdmin(db));

  admin.get("/me", (_req, res) => {
    res.json({ email: res.locals.email });
  });
  admin.get("/summary", async (_req, res) => {
    const count = (type: SubmissionType) => db.submissions.countDocuments({ type, status: STATUSES[type][0] });
    const [donations, volunteers, contacts, verified, money] = await Promise.all([
      count("donation"),
      count("volunteer"),
      count("contact"),
      db.submissions
        .aggregate<{ total: number }>([
          { $match: { type: "donation", status: "verified" } },
          { $group: { _id: null, total: { $sum: "$data.total" } } },
        ])
        .toArray(),
      db.content
        .aggregate<{ _id: "in" | "out"; total: number }>([
          { $match: { type: "hisaab", published: true } },
          { $group: { _id: "$data.kind", total: { $sum: "$data.amount" } } },
        ])
        .toArray(),
    ]);
    const sum = (kind: "in" | "out") => money.find((m) => m._id === kind)?.total ?? 0;
    res.json({
      donations,
      volunteers,
      contacts,
      verifiedTotal: verified[0]?.total ?? 0,
      received: sum("in"),
      spent: sum("out"),
    });
  });

  const PAGE = 50;
  admin.get("/submissions/:type", async (req, res) => {
    const { type } = req.params;
    if (!isSubmissionType(type)) return void res.status(404).json({ ok: false, error: "Not found." });
    const page = Math.max(1, Math.floor(Number(req.query.page)) || 1);
    const filter = submissionFilter(type, req.query);
    const [total, rows] = await Promise.all([
      db.submissions.countDocuments(filter),
      db.submissions
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * PAGE)
        .limit(PAGE)
        .toArray(),
    ]);
    const utrs = rows.flatMap((r) => (r.utr ? [r.utr] : []));
    const repeated = utrs.length
      ? await db.submissions
          .aggregate<{ _id: string }>([
            { $match: { utr: { $in: utrs } } },
            { $group: { _id: "$utr", n: { $sum: 1 } } },
            { $match: { n: { $gt: 1 } } },
          ])
          .toArray()
      : [];
    const duplicates = new Set(repeated.map((r) => r._id));
    res.json({
      total,
      pages: Math.max(1, Math.ceil(total / PAGE)),
      statuses: STATUSES[type],
      rows: rows.map((r) => ({
        id: r._id,
        status: r.status,
        note: r.note,
        createdAt: r.createdAt,
        hasScreenshot: Boolean(r.screenshot),
        duplicateUtr: Boolean(r.utr && duplicates.has(r.utr)),
        data: r.data,
      })),
    });
  });
  const findSubmission = async (value: unknown) => {
    const _id = toId(value);
    return _id && db.submissions.findOne({ _id });
  };
  admin.patch("/submissions/:id", async (req, res) => {
    const row = await findSubmission(req.params.id);
    if (!row) return void res.status(404).json({ ok: false, error: "Not found." });
    const parsed = z
      .object({ status: z.enum(STATUSES[row.type]).optional(), note: z.string().trim().max(1000).optional() })
      .safeParse(req.body);
    if (!parsed.success) return void res.status(422).json({ ok: false, error: "That change is not valid." });
    const { status = row.status, note = row.note } = parsed.data;
    await db.submissions.updateOne({ _id: row._id }, { $set: { status, note } });
    res.json({ ok: true });
  });
  admin.delete("/submissions/:id", async (req, res) => {
    const row = await findSubmission(req.params.id);
    if (!row) return void res.status(404).json({ ok: false, error: "Not found." });
    await db.submissions.deleteOne({ _id: row._id });
    if (row.screenshot) await deleteFile(db, row.screenshot);
    res.json({ ok: true });
  });
  admin.get("/donations/stats", async (req, res) => {
    res.json(await donationStats(db, submissionFilter("donation", req.query)));
  });
  admin.get("/donations/export", async (req, res) => {
    const csv = await donationsCsv(db, submissionFilter("donation", req.query));
    res.attachment("neh-sewa-donations.csv").type("text/csv; charset=utf-8").send(csv);
  });
  /** Everything this person has given before, found by phone number. */
  admin.get("/donations/donor/:phone", async (req, res) => {
    const rows = await db.submissions
      .find({ type: "donation", "data.phone": req.params.phone })
      .sort({ createdAt: -1, _id: -1 })
      .limit(100)
      .toArray();
    res.json(rows.map((r) => ({ id: r._id, status: r.status, createdAt: r.createdAt, total: r.data.total })));
  });
  admin.post("/donations", async (req, res) => {
    const parsed = manualDonationSchema.safeParse(req.body);
    if (!parsed.success) {
      const fields = fieldErrors(parsed.error);
      return void res.status(422).json({ ok: false, error: "Some details need a look.", fields });
    }
    await db.submissions.insertOne(manualDonation(parsed.data));
    res.json({ ok: true });
  });
  admin.get("/submissions/:id/screenshot", async (req, res) => {
    const row = await findSubmission(req.params.id);
    if (!row?.screenshot) return void res.status(404).json({ ok: false, error: "Not found." });
    await sendFile(db, row.screenshot, true, req, res);
  });

  admin.get("/content/:type", async (req, res) => {
    const { type } = req.params;
    if (!isContentType(type)) return void res.status(404).json({ ok: false, error: "Not found." });
    const rows = await db.content.find({ type }).sort({ "data.date": -1, _id: -1 }).toArray();
    res.json(rows.map((r) => ({ id: r._id, published: r.published, updatedAt: r.updatedAt, data: r.data })));
  });
  const saveContent = async (req: Request<{ type: string; id?: string }>, res: Response) => {
    const { type, id } = req.params;
    if (!isContentType(type)) return void res.status(404).json({ ok: false, error: "Not found." });
    const parsed = contentSchemas[type].safeParse(req.body?.data);
    if (!parsed.success) {
      return void res
        .status(422)
        .json({ ok: false, error: "Some details need a look.", fields: fieldErrors(parsed.error) });
    }
    const now = new Date();
    const published = req.body.published === true;
    const { data } = parsed;
    if (type === "blog") {
      const blog = data as Blog;
      const problems = published ? publishProblems(blog) : {};
      if (Object.keys(problems).length) {
        return void res
          .status(422)
          .json({ ok: false, error: "The article is not ready to publish yet.", fields: problems });
      }
      blog.slug = makeSlug(blog);
      if (await db.content.findOne({ type, "data.slug": blog.slug, ...(id ? { _id: { $ne: toId(id)! } } : {}) })) {
        return void res.status(422).json({
          ok: false,
          error: "Another article already uses this web address.",
          fields: { slug: `"${blog.slug}" is taken. Change it a little.` },
        });
      }
    }
    let savedId = id;
    if (id) {
      const _id = toId(id);
      const result = _id && (await db.content.updateOne({ _id, type }, { $set: { data, published, updatedAt: now } }));
      if (!result?.matchedCount) return void res.status(404).json({ ok: false, error: "Not found." });
    } else {
      const result = await db.content.insertOne({ type, data, published, createdAt: now, updatedAt: now });
      savedId = String(result.insertedId);
    }
    await refreshWebsite();
    res.json({ ok: true, id: savedId, slug: (data as Partial<Blog>).slug });
  };
  admin.post("/content/:type", saveContent);
  admin.put("/content/:type/:id", saveContent);
  admin.delete("/content/:type/:id", async (req, res) => {
    const { type } = req.params;
    const _id = toId(req.params.id);
    const result = _id && isContentType(type) && (await db.content.deleteOne({ _id, type }));
    if (!result || !result.deletedCount) return void res.status(404).json({ ok: false, error: "Not found." });
    await refreshWebsite();
    res.json({ ok: true });
  });

  const adminUpload = multer({ dest: os.tmpdir(), limits: { fileSize: 60 * 1024 * 1024, files: 1 } }).single("file");
  admin.post("/upload", adminUpload, async (req, res) => {
    if (!req.file) return void res.status(422).json({ ok: false, error: "Choose a file." });
    try {
      res.json(await savePublic(db, req.file.path));
    } catch (err) {
      if (!(err instanceof BadFile)) throw err;
      res.status(422).json({ ok: false, error: err.message });
    } finally {
      fs.rmSync(req.file.path, { force: true });
    }
  });

  app.use("/api/admin", admin);

  app.use((_req, res) => {
    res.status(404).json({ ok: false, error: "Not found." });
  });
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const isForm = req.path.startsWith("/api/forms/");
    if (err instanceof multer.MulterError) {
      const body = isForm
        ? { ok: false, error: "file", fields: { screenshot: "fileSize" } }
        : { ok: false, error: "That file is too large. The limit is 60 MB." };
      return void res.status(413).json(body);
    }
    const status = (err as { status?: number }).status;
    if (status && status >= 400 && status < 500) {
      return void res.status(status).json({ ok: false, error: isForm ? "validation" : "Bad request." });
    }
    console.error(err);
    res.status(500).json({ ok: false, error: isForm ? "server" : "Something went wrong on the server." });
  });
  return app;
}
