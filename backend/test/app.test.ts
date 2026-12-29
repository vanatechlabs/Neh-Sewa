import "dotenv/config";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { createApp } from "../src/app.js";
import { saveAdmin } from "../src/auth.js";
import { loadConfig } from "../src/config.js";
import { openDb, type Db } from "../src/db.js";
import { items } from "../src/items.js";

const KEY = "k".repeat(40);
let db: Db;
let base = "";
let cookie = "";
let close = () => {};
let ip = 0;
/** Keys sent to the stand-in website that records refresh requests. */
const refreshes: unknown[] = [];

before(async () => {
  assert.ok(process.env.MONGODB_URI, "Set MONGODB_URI in .env to run the tests");
  // A database of its own, deleted at the end. The real one is never touched.
  db = await openDb(process.env.MONGODB_URI, `nehsewa_test_${Date.now()}`);
  await saveAdmin(db, "Owner@example.com", "correct horse");
  const website = http.createServer((req, res) => {
    refreshes.push(req.headers["x-internal-key"]);
    res.end();
  });
  await new Promise<void>((r) => website.listen(0, r));
  const config = loadConfig({
    MONGODB_URI: process.env.MONGODB_URI,
    INTERNAL_API_KEY: KEY,
    WEBSITE_URL: `http://127.0.0.1:${(website.address() as AddressInfo).port}`,
  });
  const server = createApp(config, db).listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => {
    server.close();
    website.close();
    website.closeAllConnections();
  };
});
after(async () => {
  close();
  await db?.drop();
  await db?.close();
});

const form = (name: string, body: BodyInit, headers: Record<string, string> = {}) =>
  fetch(`${base}/api/forms/${name}`, {
    method: "POST",
    body,
    headers: { "x-internal-key": KEY, "x-client-ip": `10.0.0.${++ip}`, ...headers },
  });
const json = { "Content-Type": "application/json" };
const admin = (url: string, method = "GET", body?: unknown) =>
  fetch(`${base}/api/admin${url}`, {
    method,
    headers: { cookie, "x-admin-request": "1", ...(body ? json : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
const contact = { name: "Asha", phone: "+91 98765 43210", subject: "Hello", message: "I would like to help." };
const donation = (over: Record<string, string> = {}) => {
  const f = new FormData();
  const fields = {
    cause: "ann", items: '{"meal":2,"fake":9}', extra: "25", name: "Asha", phone: "9876543210",
    city: "Delhi", utr: "123456789012", anonymous: "false", ...over,
  };
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};
const png = () => sharp({ create: { width: 40, height: 20, channels: 3, background: "red" } }).png().toBuffer();

test("prices match the website", () => {
  const file = fileURLToPath(new URL("../../frontend/src/data/donations.ts", import.meta.url));
  const source = fs.readFileSync(file, "utf8");
  const list = [...source.matchAll(/^ {4}id: "([^"]+)",[\s\S]*?^ {4}price: (\d+),/gm)];
  assert.deepEqual(
    Object.fromEntries(list.map((m) => [m[1], Number(m[2])])),
    Object.fromEntries(Object.entries(items).map(([id, i]) => [id, i.price])),
  );
});

test("production needs a shared key", () => {
  assert.throws(() => loadConfig({ NODE_ENV: "production", MONGODB_URI: "x" }), /INTERNAL_API_KEY/);
  assert.throws(() => loadConfig({}), /MONGODB_URI/);
});

test("the admin is closed without signing in, and blocks forged changes", async () => {
  for (const url of ["/me", "/summary", "/submissions/donation", "/content/hisaab", "/submissions/1/screenshot"]) {
    assert.equal((await admin(url)).status, 401, url);
  }
  assert.equal((await admin("/content/hisaab", "POST", {})).status, 401);
  assert.equal((await admin("/upload", "POST")).status, 401);
  const forged = await fetch(`${base}/api/admin/login`, { method: "POST", headers: json, body: "{}" });
  assert.equal(forged.status, 403);
});

test("sign in", async () => {
  assert.equal((await admin("/login", "POST", { email: "owner@example.com", password: "wrong" })).status, 401);
  assert.equal((await admin("/login", "POST", { email: "nobody@example.com", password: "wrong" })).status, 401);
  const res = await admin("/login", "POST", { email: "OWNER@example.com", password: "correct horse" });
  assert.equal(res.status, 200);
  const set = res.headers.get("set-cookie") ?? "";
  assert.match(set, /HttpOnly/);
  cookie = set.split(";")[0]!;
  assert.deepEqual(await (await admin("/me")).json(), { email: "owner@example.com" });
});

test("forms: key, validation, bots and saving", async () => {
  const body = JSON.stringify(contact);
  assert.equal((await form("contact", body, { ...json, "x-internal-key": "no" })).status, 403);
  const bad = await form("contact", JSON.stringify({ ...contact, phone: "12" }), json);
  assert.deepEqual(await bad.json(), { ok: false, error: "validation", fields: { phone: "phone" } });
  assert.equal((await form("contact", "{broken", json)).status, 400);
  assert.equal((await form("contact", JSON.stringify({ ...contact, website: "x" }), json)).status, 200);
  assert.equal((await form("contact", body, json)).status, 200);
  const list = await (await admin("/submissions/contact")).json();
  assert.equal(list.total, 1);
  assert.equal(list.rows[0].data.phone, "9876543210");

  const volunteer = { name: "Ravi", phone: "9876543210", city: "Delhi", interests: ["ann"], availability: "weekends", consent: true };
  assert.equal((await form("volunteer", JSON.stringify(volunteer), json)).status, 200);
  assert.equal((await form("volunteer", JSON.stringify({ ...volunteer, consent: false }), json)).status, 422);
});

test("forms are rate limited per visitor", async () => {
  const send = () => form("contact", JSON.stringify({ ...contact, website: "x" }), { ...json, "x-client-ip": "1.1.1.1" });
  for (let i = 0; i < 5; i++) assert.equal((await send()).status, 200);
  assert.equal((await send()).status, 429);
});

test("donation: server total, private screenshot, duplicate UTR, status", async () => {
  const withShot = donation();
  withShot.set("screenshot", new Blob([new Uint8Array(await png())], { type: "image/png" }), "p.png");
  assert.equal((await form("donation", withShot)).status, 200);
  assert.equal((await form("donation", donation())).status, 200);
  assert.equal((await form("donation", donation({ utr: "12" }))).status, 422);
  assert.equal((await form("donation", donation({ items: "{}", extra: "0" }))).status, 422);
  const fake = donation();
  fake.set("screenshot", new Blob(["<script>"], { type: "image/png" }), "p.png");
  assert.deepEqual((await (await form("donation", fake)).json()).fields, { screenshot: "fileType" });

  const { rows, total } = await (await admin("/submissions/donation")).json();
  assert.equal(total, 2);
  assert.equal(rows[0].data.total, 125);
  assert.equal(rows[0].duplicateUtr, true);
  const first = rows[1];
  const [shot] = await db.files.find({ "metadata.private": true }).toArray();
  assert.equal((await fetch(`${base}/uploads/${shot!.filename}`)).status, 404, "screenshots are not public");
  assert.equal((await admin(`/submissions/${first.id}/screenshot`)).headers.get("content-type"), "image/webp");
  assert.equal((await admin(`/submissions/${first.id}`, "PATCH", { status: "nonsense" })).status, 422);
  assert.equal((await admin(`/submissions/${first.id}`, "PATCH", { status: "verified" })).status, 200);
  assert.equal((await (await admin("/submissions/donation?status=verified&q=1234")).json()).total, 1);
  assert.equal((await (await admin("/submissions/donation?q=.*")).json()).total, 0);
  // A query operator in the address is ignored, not passed to MongoDB.
  assert.equal((await (await admin("/submissions/donation?status[$ne]=pending")).json()).total, 2);
  const summary = await (await admin("/summary")).json();
  assert.equal(summary.verifiedTotal, 125);
  assert.equal(summary.donations, 1);
  assert.equal((await admin(`/submissions/${first.id}`, "DELETE")).status, 200);
  assert.equal((await db.files.find({ "metadata.private": true }).toArray()).length, 0);
});

test("content: upload, drafts stay hidden, publishing shows it", async () => {
  const upload = async (bytes: Uint8Array<ArrayBuffer>) => {
    const f = new FormData();
    f.set("file", new Blob([bytes]), "x");
    return fetch(`${base}/api/admin/upload`, { method: "POST", body: f, headers: { cookie, "x-admin-request": "1" } });
  };
  assert.equal((await upload(new TextEncoder().encode("<html><script>"))).status, 422);
  const photo = await (await upload(new Uint8Array(await png()))).json();
  assert.equal(photo.width, 40);
  assert.equal((await fetch(base + photo.url)).headers.get("content-type"), "image/webp");
  const part = await fetch(base + photo.url, { headers: { range: "bytes=0-3" } });
  assert.equal(part.status, 206);
  assert.equal(await part.text(), "RIFF");

  const text = { en: "Fodder", hi: "चारा" };
  const item = { cause: "gau", src: photo.url, width: 40, height: 20, alt: text, caption: text, consent: true };
  const publicGallery = async () => (await (await fetch(`${base}/api/content`)).json()).gallery;
  assert.equal((await admin("/content/gallery", "POST", { data: { ...item, src: "http://evil/x.webp" } })).status, 422);
  assert.equal((await admin("/content/gallery", "POST", { data: { ...item, consent: false } })).status, 422);
  const { fields } = await (await admin("/content/gallery", "POST", { data: {} })).json();
  assert.equal(fields.src, "Upload a photo");
  assert.equal(fields["caption.en"], "Write this in English");
  assert.doesNotMatch(JSON.stringify(fields), /Invalid input: expected (string|object)/);
  assert.equal((await admin("/content/gallery", "POST", { data: item })).status, 200);
  assert.deepEqual(await publicGallery(), []);
  const [{ id }] = await (await admin("/content/gallery")).json();
  assert.equal((await admin(`/content/gallery/${id}`, "PUT", { data: item, published: true })).status, 200);
  assert.equal((await publicGallery())[0].type, "image");
  assert.deepEqual(refreshes, [KEY, KEY]);
  assert.equal((await admin("/content/nope")).status, 404);
  assert.equal((await admin("/content/gallery/not-an-id", "PUT", { data: item })).status, 404);
  assert.equal((await admin(`/content/work/${id}`, "DELETE")).status, 404);
  assert.equal((await admin(`/content/gallery/${id}`, "DELETE")).status, 200);

  const entry = { date: "2026-12-01", kind: "out", cause: "ann", title: text, amount: 500, quantity: 10, impact: "meals" };
  assert.equal((await admin("/content/hisaab", "POST", { data: entry, published: true })).status, 200);
  assert.equal((await admin("/content/hisaab", "POST", { data: { ...entry, kind: "in" } })).status, 422);
  assert.equal((await (await admin("/summary")).json()).spent, 500);
});

test("donation record: written by hand, filters, totals, donor history, spreadsheet", async () => {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const entry = { name: "=Meera", phone: "98111 22333", city: "Pune", total: 501, cause: "gau", method: "cash", date: "2026-01-05" };
  const { fields } = await (await admin("/donations", "POST", { date: "2999-01-01", phone: "1" })).json();
  assert.deepEqual(Object.keys(fields).sort(), ["cause", "date", "method", "name", "phone", "total"]);
  assert.equal((await admin("/donations", "POST", entry)).status, 200);
  assert.equal((await admin("/donations", "POST", { ...entry, total: 99, date: today, utr: "400123456789" })).status, 200);

  const list = async (q: string) => (await admin(`/submissions/donation?${q}`)).json();
  assert.equal((await list("q=meera")).total, 2);
  assert.equal((await list("q=meera&from=2026-01-05&to=2026-01-05")).total, 1);
  assert.equal((await list("q=meera&to=2026-01-04")).total, 0);
  assert.equal((await list("cause=vastra")).total, 0);
  assert.equal((await list("q=meera")).rows[0].data.total, 99, "newest first");

  const stats = await (await admin("/donations/stats?q=meera")).json();
  assert.deepEqual(stats, { verified: 600, verifiedCount: 2, pending: 0, pendingCount: 0, donors: 1 });
  assert.equal((await (await admin("/donations/donor/9811122333")).json()).length, 2);

  const res = await admin("/donations/export?q=meera");
  assert.match(res.headers.get("content-disposition") ?? "", /attachment.*\.csv/);
  const csv = await res.text();
  assert.equal(csv.trim().split("\r\n").length, 3);
  assert.match(csv, /"'=Meera"/, "a name cannot run as a formula");
  assert.match(csv, /"=""400123456789"""/);
  const signedOut = await fetch(`${base}/api/admin/donations/export`);
  assert.equal(signedOut.status, 401);
});

test("blog: drafts, publishing rules, safe text, one language, web address", async () => {
  const p = (text: string, marks?: unknown) => ({ type: "paragraph", content: [{ type: "text", text, marks }] });
  const link = (href: string) => [{ type: "link", attrs: { href, onclick: "x" } }];
  const empty = { title: "", excerpt: "", body: null };
  const draft = { date: "2026-12-29", category: "guide", en: { ...empty, title: "It's a Test: Cows & Care!" }, hi: empty };
  const posts = async () => (await (await fetch(`${base}/api/content`)).json()).blog;

  assert.equal((await (await admin("/content/blog", "POST", { data: { ...draft, en: empty } })).json()).fields.title, "Write a title");
  const saved = await (await admin("/content/blog", "POST", { data: draft })).json();
  assert.equal(saved.slug, "its-a-test-cows-care");
  assert.deepEqual(await posts(), []);
  const early = await (await admin(`/content/blog/${saved.id}`, "PUT", { data: draft, published: true })).json();
  assert.deepEqual(Object.keys(early.fields).sort(), ["body", "cover"]);
  assert.equal((await admin("/content/blog", "POST", { data: draft })).status, 422, "address is taken");

  const body = {
    type: "doc",
    content: [
      p("Good", link("https://example.org")),
      p("Bad", link("javascript:alert(1)")),
      { type: "iframe", attrs: { src: "https://evil" } },
      { type: "image", attrs: { src: "https://evil/x.png" } },
      { type: "tip", content: [{ type: "text", text: "Keep water nearby" }] },
    ],
  };
  const ready = { ...draft, slug: saved.slug, cover: "/uploads/00000000-aaaa.webp", en: { ...draft.en, body } };
  assert.equal((await admin(`/content/blog/${saved.id}`, "PUT", { data: ready, published: true })).status, 200);
  const [post] = await posts();
  assert.equal(post.title.hi, post.title.en, "the missing language shows the other");
  assert.equal(post.excerpt.en, "Good Bad Keep water nearby");
  assert.deepEqual(post.doc.en.content.map((n: { type: string }) => n.type), ["paragraph", "paragraph", "tip"]);
  assert.doesNotMatch(JSON.stringify(post), /javascript|evil|onclick/);
  assert.equal((await admin(`/content/blog/${saved.id}`, "DELETE")).status, 200);
});

test("sign out ends the session", async () => {
  assert.equal((await admin("/logout", "POST")).status, 200);
  assert.equal((await admin("/me")).status, 401);
});
