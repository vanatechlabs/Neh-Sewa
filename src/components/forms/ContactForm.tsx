"use client";

import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, ChevronDown, CircleAlert, LoaderCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { ApiResult } from "@/types";
import { cn, whatsappUrl } from "@/lib/utils";
import { contactSchema, toErrorKey, type ContactData, type ContactInput } from "@/lib/validations";
import { Failure, Success } from "./Success";

const DEFAULTS: ContactInput = { name: "", email: "", phone: "", subject: "", message: "", website: "" };
export const CONTACT_TOPICS = ["general", "donation", "volunteer", "report", "bulk", "other"] as const;

const control =
  "block w-full rounded-lg border bg-white px-3.5 text-[0.92rem] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-soft/60 focus:border-[#c9471a] focus:ring-1 focus:ring-[#c9471a]";

/** Label above the control, with a red asterisk (or "optional") and an inline error. */
function Labelled({
  label,
  required,
  optional,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: string;
  error?: string;
  children: (props: { id: string; describedBy?: string; invalid: boolean }) => React.ReactNode;
}) {
  const id = useId();
  const describedBy = error ? `${id}-error` : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.88rem] font-semibold text-[#2b1710]">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-[#c9471a]">
            *
          </span>
        )}
        {optional && <span className="ml-1 text-[0.78rem] font-normal text-ink-soft">({optional})</span>}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {error && (
        <p
          id={describedBy}
          role="alert"
          className="mt-1 flex items-start gap-1 text-[0.8rem] font-semibold text-maroon"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

/** Contact form: name, optional email, WhatsApp number, topic and message. Emails the owner. */
export function ContactForm() {
  const t = useTranslations("contact");
  const tf = useTranslations("form");
  const te = useTranslations("form.errors");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [failure, setFailure] = useState<{ detail: string; whatsapp: string | null } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    getValues,
    formState: { errors },
  } = useForm<ContactInput, unknown, ContactData>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: DEFAULTS,
  });

  const err = (m?: string) => (m ? te(toErrorKey(m)) : undefined);
  const border = (invalid: boolean) => (invalid ? "border-maroon" : "border-ink/15 hover:border-ink/30");
  const fallback = () => {
    const v = getValues();
    return whatsappUrl(`Namaste! ${v.subject}\n\n${v.message}\n\n— ${v.name}`);
  };

  const onSubmit = async (data: ContactData) => {
    setStatus("sending");
    setFailure(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, lang: locale }),
      });
      const json = (await res.json()) as ApiResult;
      if (json.ok) {
        setStatus("success");
        return;
      }
      if (json.error === "validation" && json.fields) {
        for (const [field, key] of Object.entries(json.fields))
          setError(field as keyof ContactInput, { message: key });
        setStatus("idle");
        return;
      }
      setFailure({
        detail: json.error === "rate_limited" ? te("rateLimited") : te("server"),
        whatsapp: json.whatsapp ?? fallback(),
      });
      setStatus("error");
    } catch {
      setFailure({ detail: te("network"), whatsapp: fallback() });
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <Success
        title={t("successTitle")}
        text={t("successText")}
        action={{
          label: t("again"),
          onClick: () => {
            reset(DEFAULTS);
            setStatus("idle");
          },
        }}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4" aria-busy={status === "sending"}>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Labelled label={t("name")} required error={err(errors.name?.message)}>
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              autoComplete="name"
              placeholder={t("namePlaceholder")}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              className={cn(control, "h-11", border(invalid))}
              {...register("name")}
            />
          )}
        </Labelled>
        <Labelled label={t("email")} optional={tf("optional")} error={err(errors.email?.message)}>
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              type="email"
              autoComplete="email"
              placeholder={t("emailPlaceholder")}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              className={cn(control, "h-11", border(invalid))}
              {...register("email")}
            />
          )}
        </Labelled>
        <Labelled label={t("phone")} required error={err(errors.phone?.message)}>
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder={t("phonePlaceholder")}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              className={cn(control, "h-11", border(invalid))}
              {...register("phone")}
            />
          )}
        </Labelled>
        <Labelled label={t("subject")} required error={err(errors.subject?.message)}>
          {({ id, describedBy, invalid }) => (
            <div className="relative">
              <select
                id={id}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                className={cn(control, "h-11 appearance-none pr-9", border(invalid))}
                {...register("subject")}
              >
                <option value="" disabled>
                  {t("subjectPlaceholder")}
                </option>
                {CONTACT_TOPICS.map((topic) => (
                  <option key={topic} value={t(`topics.${topic}`)}>
                    {t(`topics.${topic}`)}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-soft"
              />
            </div>
          )}
        </Labelled>
      </div>

      <Labelled label={t("message")} required error={err(errors.message?.message)}>
        {({ id, describedBy, invalid }) => (
          <textarea
            id={id}
            rows={4}
            placeholder={t("messagePlaceholder")}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            className={cn(control, "min-h-28 resize-y py-2.5", border(invalid))}
            {...register("message")}
          />
        )}
      </Labelled>

      {status === "error" && failure && (
        <Failure
          title={t("failTitle")}
          detail={failure.detail}
          text={t("failText")}
          whatsapp={failure.whatsapp}
          whatsappLabel={t("failCta")}
        />
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
        <button
          type="submit"
          disabled={status === "sending"}
          className="group inline-flex items-center gap-2 rounded-lg bg-[#c9471a] px-5 py-2.5 text-[0.92rem] font-semibold text-ivory shadow-[0_8px_18px_-10px_rgb(201_71_26/0.85)] transition-colors duration-300 hover:bg-maroon disabled:opacity-70"
        >
          {status === "sending" ? t("submitting") : t("submit")}
          {status === "sending" ? (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          )}
        </button>
        <p className="text-[0.85rem] text-ink-soft">{t("note")}</p>
      </div>
    </form>
  );
}
