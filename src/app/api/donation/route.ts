import type { NextRequest } from "next/server";
import { donationItems, getItem } from "@/data/donations";
import { getServiceByCause } from "@/data/services";
import { istTimestamp, reply, sameOrigin } from "@/lib/api";
import { sendMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { formatINR, whatsappUrl } from "@/lib/utils";
import {
  checkImageFile,
  donationSchema,
  donationTotal,
  fieldErrors,
  MAX_FILE_BYTES,
  sniffImage,
} from "@/lib/validations";

const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return reply({ ok: false, error: "spam" }, 403);

  const limit = rateLimit(`donation:${clientIp(request.headers)}`, 5);
  if (!limit.ok)
    return reply({ ok: false, error: "rate_limited" }, 429, { "Retry-After": String(limit.retryAfter) });

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_FILE_BYTES + 256 * 1024) {
    return reply({ ok: false, error: "file", fields: { screenshot: "fileSize" } }, 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply({ ok: false, error: "validation" }, 400);
  }

  // Honeypot: bots fill every field. Pretend all is well and drop it.
  if (String(form.get("website") ?? "").length > 0) return reply({ ok: true });

  let items: Record<string, number> = {};
  try {
    const raw = JSON.parse(String(form.get("items") ?? "{}")) as Record<string, unknown>;
    for (const [id, qty] of Object.entries(raw)) {
      if (getItem(id) && typeof qty === "number") items[id] = qty;
    }
  } catch {
    items = {};
  }

  const parsed = donationSchema.safeParse({
    cause: String(form.get("cause") ?? ""),
    items,
    extra: Number(form.get("extra") ?? 0),
    name: String(form.get("name") ?? ""),
    phone: String(form.get("phone") ?? ""),
    email: String(form.get("email") ?? ""),
    city: String(form.get("city") ?? ""),
    message: String(form.get("message") ?? ""),
    anonymous: form.get("anonymous") === "true",
    utr: String(form.get("utr") ?? ""),
    website: "",
  });
  if (!parsed.success) {
    return reply({ ok: false, error: "validation", fields: fieldErrors(parsed.error) }, 422);
  }
  const data = parsed.data;

  // Optional screenshot: type, size and real file signature.
  let attachment: { filename: string; content: Buffer; contentType: string } | undefined;
  const file = form.get("screenshot");
  if (file instanceof File && file.size > 0) {
    const quick = checkImageFile(file);
    if (quick) return reply({ ok: false, error: "file", fields: { screenshot: quick } }, 422);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = sniffImage(bytes);
    if (!kind) return reply({ ok: false, error: "file", fields: { screenshot: "fileType" } }, 422);
    attachment = {
      filename: `payment-${data.utr}.${EXT[kind]}`,
      content: Buffer.from(bytes),
      contentType: kind,
    };
  }

  const cause = getServiceByCause(data.cause).title.en;
  const total = donationTotal(data.items, data.extra);
  // A reference the donor sees on the thank-you screen (letters, digits and dashes only).
  const ref = String(form.get("ref") ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 24);
  const lines = donationItems
    .filter((item) => (data.items[item.id] ?? 0) > 0)
    .map(
      (item) =>
        `${item.name.en} × ${data.items[item.id]} = ${formatINR(item.price * (data.items[item.id] ?? 0), "en")}`,
    );
  const lang = form.get("lang") === "hi" ? "Hindi" : "English";

  const mail = await sendMail({
    subject: `Donation details: ${formatINR(total, "en")} · ${cause} · UTR ${data.utr}${ref ? ` · ${ref}` : ""}`,
    intro: "Check this UTR in the bank account before confirming on WhatsApp. It is NOT verified yet.",
    rows: [
      ["Status", "Waiting for you to check the bank account"],
      ["Reference", ref || "—"],
      ["Main sewa", cause],
      ["Items", lines.join("\n") || "—"],
      ["Extra amount", formatINR(data.extra, "en")],
      ["Total", formatINR(total, "en")],
      ["UTR", data.utr],
      ["Name", `${data.name}${data.anonymous ? " (keep private)" : ""}`],
      ["Phone / WhatsApp", data.phone],
      ["Email", data.email],
      ["City", data.city],
      ["Message", data.message],
      ["Screenshot", attachment ? "Attached" : "Not added"],
      ["Language", lang],
      ["Received", istTimestamp()],
    ],
    replyTo: data.email || undefined,
    attachments: attachment ? [attachment] : undefined,
  });

  if (!mail.ok) {
    const summary = `Namaste! Donation details for Neh Sewa.\nCause: ${cause}\nTotal: ${formatINR(total, "en")}\nUTR: ${data.utr}\nName: ${data.name}\nPhone: ${data.phone}\nCity: ${data.city}`;
    return reply({ ok: false, error: "server", whatsapp: whatsappUrl(summary) ?? undefined }, 502);
  }
  return reply({ ok: true });
}
