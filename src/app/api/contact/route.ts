import type { NextRequest } from "next/server";
import { istTimestamp, reply, sameOrigin } from "@/lib/api";
import { sendMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { whatsappUrl } from "@/lib/utils";
import { contactSchema, fieldErrors } from "@/lib/validations";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return reply({ ok: false, error: "spam" }, 403);

  const limit = rateLimit(`contact:${clientIp(request.headers)}`, 5);
  if (!limit.ok)
    return reply({ ok: false, error: "rate_limited" }, 429, { "Retry-After": String(limit.retryAfter) });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return reply({ ok: false, error: "validation" }, 400);
  }

  if (typeof body.website === "string" && body.website.length > 0) return reply({ ok: true });

  const parsed = contactSchema.safeParse({ ...body, website: "" });
  if (!parsed.success) {
    return reply({ ok: false, error: "validation", fields: fieldErrors(parsed.error) }, 422);
  }
  const data = parsed.data;

  const mail = await sendMail({
    subject: `Website message: ${data.subject}`,
    rows: [
      ["Name", data.name],
      ["WhatsApp", data.phone],
      ["Email", data.email || "-"],
      ["Subject", data.subject],
      ["Message", data.message],
      ["Language", body.lang === "hi" ? "Hindi" : "English"],
      ["Received", istTimestamp()],
    ],
  });

  if (!mail.ok) {
    const summary = `Namaste! ${data.subject}\n\n${data.message}\n\n— ${data.name}, ${data.phone}`;
    return reply({ ok: false, error: "server", whatsapp: whatsappUrl(summary) ?? undefined }, 502);
  }
  return reply({ ok: true });
}
