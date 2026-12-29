import type { Filter } from "mongodb";
import { z } from "zod";
import type { Db, Submission } from "./db.js";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Midnight in India at the start of that date. */
const startOf = (date: string) => new Date(`${date}T00:00:00+05:30`);

/** Turns the filters of the donations page into a query. Unknown values are ignored. */
export function submissionFilter(type: Submission["type"], query: Record<string, unknown>): Filter<Submission> {
  const text = (key: string) => (typeof query[key] === "string" ? query[key].trim().slice(0, 80) : "");
  const [status, search, cause, from, to] = ["status", "q", "cause", "from", "to"].map(text) as string[];
  const createdAt: { $gte?: Date; $lt?: Date } = {};
  if (from && DAY.test(from)) createdAt.$gte = startOf(from);
  if (to && DAY.test(to)) createdAt.$lt = new Date(startOf(to).getTime() + 24 * 60 * 60 * 1000);
  const like = { $regex: (search ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  return {
    type,
    ...(status ? { status } : {}),
    ...(cause ? { "data.cause": cause } : {}),
    ...(createdAt.$gte || createdAt.$lt ? { createdAt } : {}),
    ...(search
      ? { $or: ["data.name", "data.phone", "data.city", "data.ref", "utr"].map((field) => ({ [field]: like })) }
      : {}),
  };
}

/** Money and people for the donations that match the filters. */
export async function donationStats(db: Db, filter: Filter<Submission>) {
  const [row] = await db.submissions
    .aggregate<Record<"verified" | "verifiedCount" | "pending" | "pendingCount", number> & { donors: string[] }>([
      { $match: filter },
      {
        $group: {
          _id: null,
          ...Object.fromEntries(
            ["verified", "pending"].flatMap((status) => [
              [status, { $sum: { $cond: [{ $eq: ["$status", status] }, "$data.total", 0] } }],
              [`${status}Count`, { $sum: { $cond: [{ $eq: ["$status", status] }, 1, 0] } }],
            ]),
          ),
          // Someone without a phone number is told apart by name.
          donors: {
            $addToSet: {
              $cond: [
                { $eq: ["$status", "verified"] },
                { $cond: [{ $eq: ["$data.phone", ""] }, { $toLower: "$data.name" }, "$data.phone"] },
                "$$REMOVE",
              ],
            },
          },
        },
      },
    ])
    .toArray();
  return {
    verified: row?.verified ?? 0,
    verifiedCount: row?.verifiedCount ?? 0,
    pending: row?.pending ?? 0,
    pendingCount: row?.pendingCount ?? 0,
    donors: row?.donors.length ?? 0,
  };
}

/** A donation the admin writes down: cash, a bank transfer, or UPI sent without the form. */
export const manualDonationSchema = z.object({
  name: z.string("Enter the name").trim().min(2, "Enter the name").max(80),
  phone: z
    .string()
    .trim()
    .default("")
    .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+?91|0)(?=[6-9]\d{9}$)/, ""))
    .pipe(z.string().regex(/^([6-9]\d{9})?$/, "Enter a 10-digit mobile number, or leave it empty")),
  city: z.string().trim().max(60).default(""),
  total: z
    .number("Enter the amount")
    .int("Use whole rupees")
    .min(1, "Enter the amount")
    .max(10_000_000, "Check the amount"),
  cause: z.enum(["ann", "vastra", "gau"], "Choose a sewa"),
  method: z.enum(["cash", "upi", "bank"], "Choose how it was paid"),
  utr: z
    .string()
    .trim()
    .default("")
    .transform((v) => v.replace(/\s/g, ""))
    .pipe(z.string().regex(/^[A-Za-z0-9]{0,30}$/, "Use only letters and numbers")),
  date: z.iso.date("Choose a date").refine((d) => startOf(d) <= new Date(), "The date cannot be in the future"),
  message: z.string().trim().max(1000).default(""),
});

export function manualDonation(d: z.output<typeof manualDonationSchema>): Submission {
  const { date, utr, ...rest } = d;
  const today = new Date();
  // Today's entries keep their time, so the newest stays on top; older ones are put at midday.
  const sameDay = startOf(date).getTime() > today.getTime() - 24 * 60 * 60 * 1000;
  return {
    type: "donation",
    status: "verified",
    data: { ...rest, utr, email: "", items: [], extra: d.total, anonymous: false, ref: "", manual: true },
    note: "",
    utr: utr || undefined,
    createdAt: sameDay ? today : new Date(startOf(date).getTime() + 12 * 60 * 60 * 1000),
  };
}

const CAUSES: Record<string, string> = { ann: "Ann Daan", vastra: "Kapda Daan", gau: "Gau Sewa" };
const METHODS: Record<string, string> = { cash: "Cash", bank: "Bank transfer", upi: "UPI" };

/** One spreadsheet cell. Text that Excel would run as a formula is made harmless. */
function cell(value: unknown): string {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
/** Long numbers are written so that Excel does not shorten them. */
const digits = (value: unknown) => (/^\d+$/.test(String(value ?? "")) ? `"=""${value}"""` : cell(value));

export async function donationsCsv(db: Db, filter: Filter<Submission>): Promise<string> {
  const rows = await db.submissions.find(filter).sort({ createdAt: -1, _id: -1 }).toArray();
  const head = [
    "Date", "Name", "Phone", "Email", "City", "Amount", "Sewa", "Items", "Paid by", "UTR", "Status", "Keep name private", "Message", "Private note", "Reference",
  ];
  const lines = rows.map(({ data: d, createdAt, status, note }) => {
    const items = (d.items as { name: string; qty: number }[] | undefined) ?? [];
    return [
      cell(createdAt.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })),
      cell(d.name),
      digits(d.phone),
      cell(d.email),
      cell(d.city),
      String(Number(d.total) || 0),
      cell(CAUSES[String(d.cause)]),
      cell(items.map((i) => `${i.name} x ${i.qty}`).join(", ")),
      cell(METHODS[String(d.method ?? "upi")]),
      digits(d.utr),
      cell(status),
      cell(d.anonymous ? "Yes" : "No"),
      cell(d.message),
      cell(note),
      cell(d.ref),
    ].join(",");
  });
  // The mark at the start tells Excel the file is UTF-8, so Hindi stays readable.
  return `\uFEFF${[head.map(cell).join(","), ...lines].join("\r\n")}\r\n`;
}
