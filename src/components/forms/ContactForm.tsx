"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, MessageSquare, Phone, Tag, UserRound } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import type { ApiResult } from "@/types";
import { whatsappUrl } from "@/lib/utils";
import { contactSchema, toErrorKey, type ContactData, type ContactInput } from "@/lib/validations";
import { Field } from "./Field";
import { Failure, Success } from "./Success";

const DEFAULTS: ContactInput = { name: "", phone: "", subject: "", message: "", website: "" };

export function ContactForm() {
  const t = useTranslations("contact");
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6" aria-busy={status === "sending"}>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          label={t("name")}
          autoComplete="name"
          icon={<UserRound />}
          error={err(errors.name?.message)}
          {...register("name")}
        />
        <Field
          label={t("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          icon={<Phone />}
          error={err(errors.phone?.message)}
          {...register("phone")}
        />
      </div>
      <Field
        label={t("subject")}
        icon={<Tag />}
        error={err(errors.subject?.message)}
        {...register("subject")}
      />
      <Field
        as="textarea"
        label={t("message")}
        rows={6}
        icon={<MessageSquare />}
        error={err(errors.message?.message)}
        {...register("message")}
      />

      {status === "error" && failure && (
        <Failure
          title={t("failTitle")}
          detail={failure.detail}
          text={t("failText")}
          whatsapp={failure.whatsapp}
          whatsappLabel={t("failCta")}
        />
      )}

      <Button
        type="submit"
        size="lg"
        disabled={status === "sending"}
        icon={
          status === "sending" ? (
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          ) : undefined
        }
      >
        {status === "sending" ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}
