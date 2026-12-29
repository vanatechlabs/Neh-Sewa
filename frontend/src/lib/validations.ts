import { z } from "zod";
import { donationItems, MAX_AMOUNT, MAX_QTY, MIN_AMOUNT } from "@/data/donations";
import type { CauseId } from "@/types";

/**
 * Checks the forms in the browser. The backend checks again (backend/src/schemas.ts): keep the rules in step.
 * Error messages are translation keys under `form.errors.*`.
 */
export type ErrorKey =
  | "required"
  | "name"
  | "phone"
  | "email"
  | "city"
  | "subject"
  | "message"
  | "messageLong"
  | "amount"
  | "utr"
  | "fileType"
  | "fileSize"
  | "consent"
  | "interests"
  | "availability"
  | "cause";

const ERROR_KEYS: ErrorKey[] = [
  "required",
  "name",
  "phone",
  "email",
  "city",
  "subject",
  "message",
  "messageLong",
  "amount",
  "utr",
  "fileType",
  "fileSize",
  "consent",
  "interests",
  "availability",
  "cause",
];

export function toErrorKey(message: string | undefined): ErrorKey {
  return ERROR_KEYS.includes(message as ErrorKey) ? (message as ErrorKey) : "required";
}

/** Indian mobile: 10 digits starting 6–9, optional +91 / 91 / 0 prefix, spaces or dashes allowed. */
export function normalisePhone(value: string): string {
  const digits = value.replace(/[\s-]/g, "").replace(/^(\+?91|0)(?=[6-9]\d{9}$)/, "");
  return digits;
}

const name = z.string().trim().min(2, "name").max(80, "name");
const phone = z
  .string()
  .trim()
  .transform(normalisePhone)
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "phone"));
const city = z.string().trim().min(2, "city").max(60, "city");
const optionalMessage = z.string().trim().max(1000, "messageLong").optional().default("");
const email = z
  .union([z.literal(""), z.email("email").max(120, "email")])
  .optional()
  .default("");
/** Hidden field real people never fill. */
const honeypot = z.string().max(0).optional().default("");

export const CAUSES = ["ann", "vastra", "gau"] as const satisfies readonly CauseId[];

/** Total in rupees: every chosen item (from any sewa) plus any extra amount. */
export function donationTotal(items: Record<string, number>, extra: number): number {
  const itemSum = donationItems.reduce(
    (sum, item) => sum + item.price * Math.max(0, Math.floor(items[item.id] ?? 0)),
    0,
  );
  return itemSum + Math.max(0, Math.floor(extra || 0));
}

export const donationSchema = z
  .object({
    cause: z.enum(CAUSES, "cause"),
    items: z.record(z.string(), z.number().int().min(0).max(MAX_QTY)),
    extra: z.number("amount").int("amount").min(0, "amount").max(MAX_AMOUNT, "amount"),
    name,
    phone,
    email,
    city,
    message: optionalMessage,
    anonymous: z.boolean(),
    utr: z
      .string()
      .trim()
      .transform((v) => v.replace(/\s/g, ""))
      .pipe(z.string().regex(/^\d{12}$/, "utr")),
    website: honeypot,
  })
  .superRefine((data, ctx) => {
    const total = donationTotal(data.items, data.extra);
    if (total < MIN_AMOUNT || total > MAX_AMOUNT) {
      ctx.addIssue({ code: "custom", path: ["extra"], message: "amount" });
    }
  });

export type DonationInput = z.input<typeof donationSchema>;
export type DonationData = z.output<typeof donationSchema>;

export const INTERESTS = ["ann", "vastra", "gau", "packing", "media"] as const;
export const AVAILABILITY = ["weekdays", "weekends", "evenings", "flexible"] as const;

export const volunteerSchema = z.object({
  name,
  phone,
  city,
  interests: z.array(z.enum(INTERESTS)).min(1, "interests"),
  availability: z.enum(AVAILABILITY, "availability"),
  message: optionalMessage,
  consent: z.literal(true, "consent"),
  website: honeypot,
});

export type VolunteerInput = z.input<typeof volunteerSchema>;
export type VolunteerData = z.output<typeof volunteerSchema>;

export const contactSchema = z.object({
  name,
  email,
  phone,
  subject: z.string().trim().min(3, "subject").max(120, "subject"),
  message: z.string().trim().min(10, "message").max(1000, "message"),
  website: honeypot,
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;

/* ───────── Screenshot upload ───────── */

export const MAX_FILE_BYTES = 3 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/** Quick check on type and size (client and server). */
export function checkImageFile(file: { type: string; size: number }): ErrorKey | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) return "fileType";
  if (file.size > MAX_FILE_BYTES) return "fileSize";
  return null;
}
