import type { NextRequest } from "next/server";
import { istTimestamp, reply, sameOrigin } from "@/lib/api";
import { sendMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { whatsappUrl } from "@/lib/utils";
import { fieldErrors, volunteerSchema } from "@/lib/validations";

const INTEREST_LABELS = {
  ann: "Ann Daan drives",
  vastra: "Vastra Daan night drives",
  gau: "Gau Seva mornings",
  packing: "Sorting and packing",
  media: "Photos and social media",
} as const;

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return reply({ ok: false, error: "spam" }, 403);

  const limit = rateLimit(`volunteer:${clientIp(request.headers)}`, 5);
  if (!limit.ok)
    return reply({ ok: false, error: "rate_limited" }, 429, { "Retry-After": String(limit.retryAfter) });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return reply({ ok: false, error: "validation" }, 400);
  }

  if (typeof body.website === "string" && body.website.length > 0) return reply({ ok: true });

  const parsed = volunteerSchema.safeParse({ ...body, website: "" });
  if (!parsed.success) {
    return reply({ ok: false, error: "validation", fields: fieldErrors(parsed.error) }, 422);
  }
  const data = parsed.data;

  const mail = await sendMail({
    subject: `New volunteer: ${data.name} (${data.city})`,
    rows: [
      ["Name", data.name],
      ["Phone / WhatsApp", data.phone],
      ["City", data.city],
      ["Interests", data.interests.map((i) => INTEREST_LABELS[i]).join(", ")],
      ["Availability", data.availability],
      ["Message", data.message],
      ["Consent to contact", "Yes"],
      ["Language", body.lang === "hi" ? "Hindi" : "English"],
      ["Received", istTimestamp()],
    ],
  });

  if (!mail.ok) {
    const summary = `Namaste! I want to volunteer with Neh Seva.\nName: ${data.name}\nPhone: ${data.phone}\nCity: ${data.city}`;
    return reply({ ok: false, error: "server", whatsapp: whatsappUrl(summary) ?? undefined }, 502);
  }
  return reply({ ok: true });
}
