import "server-only";
import { Resend } from "resend";

interface MailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

interface MailInput {
  subject: string;
  /** Rows shown as a two-column table in the email. */
  rows: [label: string, value: string][];
  intro?: string;
  replyTo?: string;
  attachments?: MailAttachment[];
}

export type MailResult = { ok: true } | { ok: false; reason: "not_configured" | "send_failed" };

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderHtml({ subject, rows, intro }: MailInput): string {
  const body = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 14px;border-bottom:1px solid #eee3d2;color:#5e4a3b;font-size:13px;white-space:nowrap;vertical-align:top">${escapeHtml(label)}</td><td style="padding:10px 14px;border-bottom:1px solid #eee3d2;color:#2b1e15;font-size:15px;white-space:pre-wrap">${escapeHtml(value || "—")}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#fbf6ee;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:620px;margin:0 auto;padding:28px">
  <p style="margin:0 0 6px;color:#a84c0c;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:bold">Neh Sewa · नेह सेवा</p>
  <h1 style="margin:0 0 12px;color:#2b1e15;font-size:22px">${escapeHtml(subject)}</h1>
  ${intro ? `<p style="margin:0 0 18px;color:#5e4a3b;font-size:14px">${escapeHtml(intro)}</p>` : ""}
  <table role="presentation" style="width:100%;border-collapse:collapse;background:#ffffff;border-radius:12px;overflow:hidden">${body}</table>
  <p style="margin:18px 0 0;color:#8a7766;font-size:12px">Sent from the website form. Reply to this email to answer the sender (if they gave an email).</p>
</div></body></html>`;
}

function renderText({ subject, rows, intro }: MailInput): string {
  return [subject, intro ?? "", "", ...rows.map(([label, value]) => `${label}: ${value || "—"}`)].join("\n");
}

/**
 * Sends the form details to the owner with Resend.
 * Needs RESEND_API_KEY and CONTACT_TO_EMAIL in .env.local (see .env.example).
 */
export async function sendMail(input: MailInput): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.MAIL_FROM || "Neh Sewa <onboarding@resend.dev>";

  if (!apiKey || !to) {
    console.warn("[mail] RESEND_API_KEY or CONTACT_TO_EMAIL is missing; email not sent.");
    return { ok: false, reason: "not_configured" };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: to.split(",").map((s) => s.trim()),
      subject: input.subject,
      html: renderHtml(input),
      text: renderText(input),
      ...(input.replyTo ? { replyTo: input.replyTo } : {}),
      ...(input.attachments?.length
        ? {
            attachments: input.attachments.map((a) => ({
              filename: a.filename,
              content: a.content,
              contentType: a.contentType,
            })),
          }
        : {}),
    });
    if (error) {
      console.error("[mail] Resend error:", error.message);
      return { ok: false, reason: "send_failed" };
    }
    return { ok: true };
  } catch (err) {
    console.error("[mail] Unexpected error:", err);
    return { ok: false, reason: "send_failed" };
  }
}
