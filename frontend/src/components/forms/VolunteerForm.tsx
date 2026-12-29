"use client";

import { useState } from "react";
import { useForm, type DefaultValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, CircleAlert, LoaderCircle, MessageSquare, Phone, UserRound } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import type { ApiResult } from "@/types";
import { cn, whatsappUrl } from "@/lib/utils";
import {
  AVAILABILITY,
  INTERESTS,
  toErrorKey,
  volunteerSchema,
  type VolunteerData,
  type VolunteerInput,
} from "@/lib/validations";
import { Checkbox, Field } from "./Field";
import { Failure, Success } from "./Success";

const INTEREST_KEYS = {
  ann: "interestAnn",
  vastra: "interestVastra",
  gau: "interestGau",
  packing: "interestPacking",
  media: "interestMedia",
} as const;

const AVAILABILITY_KEYS = {
  weekdays: "availWeekdays",
  weekends: "availWeekends",
  evenings: "availEvenings",
  flexible: "availFlexible",
} as const;

// Availability and consent start empty on purpose: the visitor must choose them.
const DEFAULTS: DefaultValues<VolunteerInput> = {
  name: "",
  phone: "",
  city: "",
  interests: [],
  message: "",
  website: "",
};

export function VolunteerForm() {
  const t = useTranslations("volunteer");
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
  } = useForm<VolunteerInput, unknown, VolunteerData>({
    resolver: zodResolver(volunteerSchema),
    mode: "onTouched",
    defaultValues: DEFAULTS,
  });

  const err = (m?: string) => (m ? te(toErrorKey(m)) : undefined);
  const fallback = () => {
    const v = getValues();
    return whatsappUrl(
      `Namaste! I want to volunteer with Neh Sewa.\nName: ${v.name}\nPhone: ${v.phone}\nCity: ${v.city}`,
    );
  };

  const onSubmit = async (data: VolunteerData) => {
    setStatus("sending");
    setFailure(null);
    try {
      const res = await fetch("/api/volunteer", {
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
        for (const [field, key] of Object.entries(json.fields)) {
          setError(field as keyof VolunteerInput, { message: key });
        }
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

  const chip =
    "inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-[0.95rem] font-semibold transition-colors has-[:checked]:border-maroon has-[:checked]:bg-maroon has-[:checked]:text-ivory has-[:focus-visible]:shadow-glow";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5" aria-busy={status === "sending"}>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="volunteer-website">Website</label>
        <input id="volunteer-website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <Field
        label={t("name")}
        autoComplete="name"
        icon={<UserRound />}
        error={err(errors.name?.message)}
        {...register("name")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label={t("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          icon={<Phone />}
          error={err(errors.phone?.message)}
          {...register("phone")}
        />
        <Field
          label={t("city")}
          autoComplete="address-level2"
          icon={<Building2 />}
          error={err(errors.city?.message)}
          {...register("city")}
        />
      </div>

      <fieldset aria-describedby={errors.interests ? "interests-error" : undefined}>
        <legend className="font-bold text-ink">{t("interests")}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {INTERESTS.map((value) => (
            <label
              key={value}
              className={cn(
                chip,
                errors.interests ? "border-maroon/50" : "border-ink/15 text-ink hover:border-ink/40",
              )}
            >
              <input type="checkbox" value={value} className="sr-only" {...register("interests")} />
              {t(INTEREST_KEYS[value])}
            </label>
          ))}
        </div>
        {errors.interests && (
          <p
            id="interests-error"
            role="alert"
            className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-maroon"
          >
            <CircleAlert aria-hidden="true" className="size-4" />
            {err(errors.interests.message ?? errors.interests.root?.message)}
          </p>
        )}
      </fieldset>

      <fieldset aria-describedby={errors.availability ? "availability-error" : undefined}>
        <legend className="font-bold text-ink">{t("availability")}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {AVAILABILITY.map((value) => (
            <label
              key={value}
              className={cn(
                chip,
                errors.availability ? "border-maroon/50" : "border-ink/15 text-ink hover:border-ink/40",
              )}
            >
              <input type="radio" value={value} className="sr-only" {...register("availability")} />
              {t(AVAILABILITY_KEYS[value])}
            </label>
          ))}
        </div>
        {errors.availability && (
          <p
            id="availability-error"
            role="alert"
            className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-maroon"
          >
            <CircleAlert aria-hidden="true" className="size-4" />
            {err(errors.availability.message)}
          </p>
        )}
      </fieldset>

      <Field
        as="textarea"
        label={t("message")}
        optional
        icon={<MessageSquare />}
        error={err(errors.message?.message)}
        {...register("message")}
      />
      <Checkbox label={t("consent")} error={err(errors.consent?.message)} {...register("consent")} />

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
