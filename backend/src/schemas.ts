import { z } from "zod";
import { blogSchema } from "./blog.js";
import { donationTotal, MAX_AMOUNT, MAX_QTY, MIN_AMOUNT } from "./items.js";

/* ───────── Website forms. Messages are the website's `form.errors.*` keys. ───────── */

const name = z.string("name").trim().min(2, "name").max(80, "name");
const phone = z
  .string("phone")
  .trim()
  .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+?91|0)(?=[6-9]\d{9}$)/, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "phone"));
const city = z.string("city").trim().min(2, "city").max(60, "city");
const message = z.string().trim().max(1000, "messageLong").default("");
const email = z.union([z.literal(""), z.email("email").max(120, "email")], "email").default("");
const lang = z.enum(["en", "hi"]).catch("en");

export const contactSchema = z.object({
  name,
  phone,
  email,
  subject: z.string("subject").trim().min(3, "subject").max(120, "subject"),
  message: z.string("message").trim().min(10, "message").max(1000, "message"),
  lang,
});

export const volunteerSchema = z.object({
  name,
  phone,
  city,
  interests: z.array(z.enum(["ann", "vastra", "gau", "packing", "media"]), "interests").min(1, "interests"),
  availability: z.enum(["weekdays", "weekends", "evenings", "flexible"], "availability"),
  message,
  consent: z.literal(true, "consent"),
  lang,
});

export const donationSchema = z
  .object({
    cause: z.enum(["ann", "vastra", "gau"], "cause"),
    items: z.record(z.string(), z.number().int().min(0).max(MAX_QTY)),
    extra: z.coerce.number("amount").int("amount").min(0, "amount").max(MAX_AMOUNT, "amount").default(0),
    name,
    phone,
    email,
    city,
    message,
    anonymous: z.boolean(),
    utr: z
      .string("utr")
      .transform((v) => v.replace(/\s/g, ""))
      .pipe(z.string().regex(/^\d{12}$/, "utr")),
    ref: z
      .string()
      .default("")
      .transform((v) => v.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24)),
    lang,
  })
  .superRefine((data, ctx) => {
    const total = donationTotal(data.items, data.extra);
    if (total < MIN_AMOUNT || total > MAX_AMOUNT) {
      ctx.addIssue({ code: "custom", path: ["extra"], message: "amount" });
    }
  });

/* ───────── Content edited in the admin ───────── */

const both = z.preprocess(
  (v) => v ?? {},
  z.object({
    en: z.string("Write this in English").trim().min(1, "Write this in English").max(600),
    hi: z.string("Write this in Hindi").trim().min(1, "Write this in Hindi").max(600),
  }),
);
const cause = z.enum(["ann", "vastra", "gau"], "Choose a sewa");
const date = z.iso.date("Choose a date");
/** Only files uploaded through the admin. */
const file = (ext: string, label: string) =>
  z.string(`Upload ${label}`).regex(new RegExp(`^/uploads/[a-f0-9-]+\\.(${ext})$`), `Upload ${label}`);
const photo = file("webp", "a photo");
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === "" || v === null ? undefined : v), schema.optional());

export const contentSchemas = {
  blog: blogSchema,
  hisaab: z
    .object({
      date,
      kind: z.enum(["in", "out"], "Choose received or spent"),
      cause: z.enum(["ann", "vastra", "gau", "general"], "Choose a sewa"),
      title: both,
      amount: z.number("Enter the amount").int("Use whole rupees").min(1, "Enter the amount").max(10_000_000),
      quantity: optional(z.number().int().min(1).max(100_000)),
      impact: optional(z.enum(["meals", "blankets", "clothes", "cowDays"])),
      billUrl: optional(file("webp|pdf", "a bill photo or PDF")),
    })
    .superRefine((d, ctx) => {
      if (d.kind === "in" && (d.quantity || d.impact)) {
        ctx.addIssue({ code: "custom", path: ["quantity"], message: "Only money spent has a quantity or impact" });
      }
      if (Boolean(d.quantity) !== Boolean(d.impact)) {
        ctx.addIssue({ code: "custom", path: ["impact"], message: "Fill in quantity and impact together" });
      }
    }),
  gallery: z.object({
    cause,
    src: photo,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    /** Set for a video; `src` is then its poster. */
    video: optional(file("mp4", "an MP4 video")),
    alt: both,
    caption: both,
    date: optional(date),
    consent: z.literal(true, "Confirm that everyone shown has agreed"),
  }),
  work: z.object({
    cause,
    date,
    place: both,
    title: both,
    src: photo,
    alt: both,
    consent: z.literal(true, "Confirm that everyone shown has agreed"),
  }),
  helpers: z.object({
    name: both,
    role: z.enum(["volunteer", "donor", "receiver", "partner"], "Choose a role"),
    city: both,
    quote: both,
    src: photo,
    video: optional(file("mp4", "an MP4 video")),
    consent: z.literal(true, "Written permission is needed before this can be saved"),
  }),
} as const;

export type ContentType = keyof typeof contentSchemas;
export const isContentType = (v: unknown): v is ContentType =>
  typeof v === "string" && Object.hasOwn(contentSchemas, v);

/** Zod issues as { field: first message }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[issue.path.join(".") || "form"] ??= issue.message;
  return out;
}
