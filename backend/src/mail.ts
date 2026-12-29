import { Resend } from "resend";

const escape = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Emails a copy of a submission. The submission is already saved, so a failure is only logged. */
export async function notify(subject: string, rows: [string, string][], replyTo?: string): Promise<void> {
  const { RESEND_API_KEY, CONTACT_TO_EMAIL, MAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) return;
  try {
    const { error } = await new Resend(RESEND_API_KEY).emails.send({
      from: MAIL_FROM || "Neh Sewa <onboarding@resend.dev>",
      to: CONTACT_TO_EMAIL.split(",").map((s) => s.trim()),
      subject: subject.replace(/[\r\n]+/g, " "),
      text: rows.map(([label, value]) => `${label}: ${value || "-"}`).join("\n"),
      html: `<table cellpadding="8" style="font-family:Arial,sans-serif;font-size:14px">${rows
        .map(
          ([label, value]) =>
            `<tr><td style="color:#5e4a3b;vertical-align:top">${escape(label)}</td><td style="white-space:pre-wrap">${escape(value || "-")}</td></tr>`,
        )
        .join("")}</table>`,
      ...(replyTo ? { replyTo } : {}),
    });
    if (error) console.error("[mail]", error.message);
  } catch (err) {
    console.error("[mail]", err);
  }
}
