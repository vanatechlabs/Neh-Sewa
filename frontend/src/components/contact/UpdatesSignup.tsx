"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { whatsappUrl } from "@/lib/utils";

/**
 * "Stay updated": there is no mailing list, so this opens WhatsApp with a
 * ready-made request that includes the visitor's number or email.
 */
export function UpdatesSignup() {
  const t = useTranslations("contactPage");
  const [contact, setContact] = useState("");
  if (!whatsappUrl("")) return null;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = whatsappUrl(t("updatesMessage", { contact: contact.trim() || "-" }));
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-2 rounded-xl bg-white p-1 sm:flex-row">
      <label htmlFor="updates-contact" className="sr-only">
        {t("updatesPlaceholder")}
      </label>
      <input
        id="updates-contact"
        value={contact}
        onChange={(e) => setContact(e.target.value)}
        autoComplete="tel"
        placeholder={t("updatesPlaceholder")}
        className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-[0.9rem] text-ink outline-none placeholder:text-ink-soft/60"
      />
      <button
        type="submit"
        className="group inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#c9471a] px-5 py-2.5 text-[0.9rem] font-semibold text-ivory transition-colors hover:bg-[#e0571f]"
      >
        {t("updatesCta")}
        <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
      </button>
    </form>
  );
}
