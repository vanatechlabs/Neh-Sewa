"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Copy,
  Hash,
  ImagePlus,
  LoaderCircle,
  Mail,
  MessageSquare,
  Minus,
  Phone,
  Plus,
  Smartphone,
  UserRound,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  donationItems,
  itemsForCause,
  MAX_AMOUNT,
  MAX_QTY,
  MIN_AMOUNT,
  quickAmounts,
} from "@/data/donations";
import { services } from "@/data/services";
import { hasUpi, site } from "@/data/site";
import { Button } from "@/components/ui/Button";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { CauseIcon, ItemIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { SetupHint } from "@/components/ui/SetupHint";
import type { ApiResult, CauseId } from "@/types";
import {
  checkImageFile,
  donationSchema,
  donationTotal,
  toErrorKey,
  type DonationData,
  type DonationInput,
  type ErrorKey,
} from "@/lib/validations";
import {
  causeTone,
  clamp,
  cn,
  formatINR,
  formatNumber,
  toneClasses,
  tx,
  upiUrl,
  whatsappUrl,
} from "@/lib/utils";
import { Checkbox, Field } from "./Field";
import { Stepper } from "./Stepper";
import { Failure, Success } from "./Success";

export interface DonationPreset {
  cause?: CauseId;
  item?: string;
  qty?: number;
}

const STEP_FIELDS = [
  ["cause", "extra", "items"],
  ["name", "phone", "email", "city", "message"],
  ["utr"],
] as const;

function emptyItems(): Record<string, number> {
  return Object.fromEntries(donationItems.map((item) => [item.id, 0]));
}

function presetValues(preset: DonationPreset): DonationInput {
  const items = emptyItems();
  const item = preset.item ? donationItems.find((i) => i.id === preset.item) : undefined;
  if (item) items[item.id] = clamp(preset.qty ?? 1, 1, MAX_QTY);
  return {
    cause: item?.cause ?? preset.cause ?? "vastra",
    items,
    extra: 0,
    name: "",
    phone: "",
    email: "",
    city: "",
    message: "",
    anonymous: false,
    utr: "",
    website: "",
  };
}

/** Reads ?cause=&item=&qty= so cards across the site can open the form pre-filled. */
function presetFromUrl(): DonationPreset | null {
  const params = new URLSearchParams(window.location.search);
  if (!params.has("cause") && !params.has("item")) return null;
  const cause = params.get("cause");
  return {
    cause: cause === "ann" || cause === "vastra" || cause === "gau" ? cause : undefined,
    item: params.get("item") ?? undefined,
    qty: Number(params.get("qty")) || undefined,
  };
}

export function DonationForm({ preset = {} }: { preset?: DonationPreset }) {
  const t = useTranslations("donation");
  const te = useTranslations("form.errors");
  const tc = useTranslations("causes");
  const locale = useLocale();

  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [failure, setFailure] = useState<{ detail: string; whatsapp: string | null } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<ErrorKey | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(0);

  const {
    register,
    control,
    setValue,
    trigger,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<DonationInput, unknown, DonationData>({
    resolver: zodResolver(donationSchema),
    mode: "onTouched",
    defaultValues: presetValues(preset),
  });

  const cause = useWatch({ control, name: "cause" }) as CauseId;
  const items = useWatch({ control, name: "items" }) ?? {};
  const extra = Number(useWatch({ control, name: "extra" })) || 0;
  const name = useWatch({ control, name: "name" });
  const phone = useWatch({ control, name: "phone" });
  const utr = useWatch({ control, name: "utr" });

  const total = donationTotal(cause, items, extra);
  const service = services.find((s) => s.cause === cause);
  const causeName = service ? tx(service.title, locale) : "";
  const lines = itemsForCause(cause)
    .filter((item) => (items[item.id] ?? 0) > 0)
    .map((item) => ({ item, qty: items[item.id] ?? 0 }));
  const payable = total >= MIN_AMOUNT && total <= MAX_AMOUNT;
  const upiLink = payable ? upiUrl(total, t("upiNote", { cause: causeName })) : null;

  const err = (message?: string) =>
    message
      ? te(toErrorKey(message), {
          min: formatNumber(MIN_AMOUNT, locale),
          max: formatNumber(MAX_AMOUNT, locale),
        })
      : undefined;

  const fallbackWhatsapp = () =>
    whatsappUrl(
      `Namaste! Donation details for Neh Seva.\nCause: ${causeName}\nTotal: ${formatINR(total, "en")}\nUTR: ${utr || "-"}\nName: ${name || "-"}\nPhone: ${phone || "-"}`,
    );

  // Apply a preset from the URL once, after hydration (keeps the page static).
  useEffect(() => {
    const fromUrl = presetFromUrl();
    if (fromUrl) reset(presetValues(fromUrl));
  }, [reset]);

  // Move focus to the step heading only when the step actually changes (never on load).
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    stepHeading.current?.focus();
  }, [step]);

  // Free the screenshot preview URL when it changes or the form unmounts.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const setQty = (id: string, qty: number) => {
    setValue(`items.${id}`, clamp(Math.round(qty) || 0, 0, MAX_QTY), { shouldDirty: true });
    if (errors.extra) void trigger("extra");
  };

  const next = async () => {
    const ok = await trigger([...STEP_FIELDS[step]]);
    if (ok) setStep((s) => Math.min(s + 1, 2));
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0] ?? null;
    e.target.value = "";
    if (!chosen) return;
    const problem = checkImageFile(chosen);
    setFileError(problem);
    if (problem) return;
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  };

  const removeFile = () => {
    setFile(null);
    setFileError(null);
    setPreview(null);
  };

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(site.upi.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the ID is visible to copy by hand */
    }
  };

  const onSubmit = async (data: DonationData) => {
    if (fileError) return;
    setStatus("sending");
    setFailure(null);

    const body = new FormData();
    const chosen = Object.fromEntries(
      itemsForCause(data.cause)
        .filter((item) => (data.items[item.id] ?? 0) > 0)
        .map((item) => [item.id, data.items[item.id]]),
    );
    body.set("cause", data.cause);
    body.set("items", JSON.stringify(chosen));
    body.set("extra", String(data.extra));
    body.set("name", data.name);
    body.set("phone", data.phone);
    body.set("email", data.email);
    body.set("city", data.city);
    body.set("message", data.message);
    body.set("anonymous", String(data.anonymous));
    body.set("utr", data.utr);
    body.set("website", data.website);
    body.set("lang", locale);
    if (file) body.set("screenshot", file);

    try {
      const res = await fetch("/api/donation", { method: "POST", body });
      const json = (await res.json()) as ApiResult;
      if (json.ok) {
        setStatus("success");
        return;
      }
      if ((json.error === "validation" || json.error === "file") && json.fields) {
        let firstStep = 2;
        for (const [field, key] of Object.entries(json.fields)) {
          if (field === "screenshot") {
            setFileError(toErrorKey(key));
            continue;
          }
          const stepIndex = STEP_FIELDS.findIndex((fields) => (fields as readonly string[]).includes(field));
          if (stepIndex >= 0) firstStep = Math.min(firstStep, stepIndex);
          setError(field as keyof DonationInput, { message: key });
        }
        setStep(firstStep);
        setStatus("idle");
        return;
      }
      setFailure({
        detail: json.error === "rate_limited" ? te("rateLimited") : te("server"),
        whatsapp: json.whatsapp ?? fallbackWhatsapp(),
      });
      setStatus("error");
    } catch {
      setFailure({ detail: te("network"), whatsapp: fallbackWhatsapp() });
      setStatus("error");
    }
  };

  const startOver = () => {
    reset(presetValues({}));
    removeFile();
    setStatus("idle");
    setFailure(null);
    setStep(0);
  };

  const steps = [t("stepCause"), t("stepDetails"), t("stepPay")];

  /* ───────── UPI block (summary on desktop, step 3 on mobile) ───────── */
  const upiBlock = (
    <div className="rounded-[22px] bg-ivory p-5 text-ink">
      {hasUpi && upiLink ? (
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start lg:flex-col lg:items-center">
          <div className="rounded-2xl border border-ink/10 bg-white p-3">
            <QRCodeSVG
              value={upiLink}
              size={176}
              level="M"
              marginSize={1}
              bgColor="#ffffff"
              fgColor="#17100B"
              title={t("qrAlt", { amount: formatINR(total, locale), name: site.upi.payeeName })}
            />
          </div>
          <div className="w-full space-y-3 text-center sm:text-left lg:text-center">
            <div>
              <p className="text-xs font-semibold text-ink-soft">{t("payTo")}</p>
              <p className="font-extrabold">{site.upi.payeeName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-ink-soft">{t("upiId")}</p>
              <button
                type="button"
                onClick={copyUpi}
                className="inline-flex items-center gap-2 rounded-full bg-sand px-3 py-1.5 font-mono text-sm font-bold hover:bg-sand/70"
                aria-label={copied ? t("copied") : t("copyUpi")}
              >
                {site.upi.id}
                {copied ? (
                  <Check aria-hidden="true" className="size-4 text-leaf" />
                ) : (
                  <Copy aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
            <Button
              href={upiLink}
              variant="leaf"
              className="w-full md:hidden"
              icon={<Smartphone aria-hidden="true" className="size-5" />}
            >
              {t("openApp")}
            </Button>
          </div>
        </div>
      ) : hasUpi ? (
        <p className="py-6 text-center text-ink-soft">{t("noItems")}</p>
      ) : (
        <div className="space-y-3 py-2 text-center">
          <p className="text-ink-soft">{t("upiMissing")}</p>
          <SetupHint label="UPI ID + payee name" />
          {fallbackWhatsapp() && (
            <Button
              href={fallbackWhatsapp() ?? "#"}
              variant="leaf"
              icon={<WhatsAppIcon className="size-5" />}
            >
              {t("failCta")}
            </Button>
          )}
        </div>
      )}
    </div>
  );

  if (status === "success") {
    return (
      <Success
        title={t("successTitle")}
        text={t("successText")}
        note={t("successNote")}
        action={{ label: t("again"), onClick: startOver }}
      />
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      {/* ───────── Form ───────── */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="lg:col-span-7"
        aria-busy={status === "sending"}
      >
        <Stepper steps={steps} current={step} onStepClick={(i) => setStep(i)} />

        {/* Honeypot */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="donation-website">Website</label>
          <input
            id="donation-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...register("website")}
          />
        </div>

        <div className="mt-10">
          {/* Step 1: cause, items, amount */}
          <fieldset hidden={step !== 0} className="space-y-10">
            <legend className="sr-only">{steps[0]}</legend>
            <h2
              ref={step === 0 ? stepHeading : undefined}
              tabIndex={-1}
              className="text-title font-extrabold text-ink outline-none"
            >
              {t("causeLabel")}
            </h2>
            <div role="radiogroup" aria-label={t("causeLabel")} className="grid gap-3 sm:grid-cols-3">
              {services.map((s) => {
                const tone = toneClasses[s.tone];
                const active = cause === s.cause;
                return (
                  <label
                    key={s.cause}
                    className={cn(
                      "relative flex cursor-pointer flex-col gap-3 rounded-[22px] border-2 p-5 transition-[border-color,box-shadow,background-color] has-[:focus-visible]:shadow-glow",
                      active
                        ? "border-maroon bg-maroon/[0.04] shadow-warm"
                        : "border-ink/10 hover:border-ink/30",
                    )}
                  >
                    <input type="radio" value={s.cause} className="sr-only" {...register("cause")} />
                    <span className={cn("grid size-12 place-items-center rounded-2xl", tone.bg, tone.text)}>
                      <CauseIcon cause={s.cause} className="size-6" />
                    </span>
                    <span className="text-lg font-extrabold text-ink">{tx(s.title, locale)}</span>
                    <span className="text-sm text-ink-soft">{tx(s.short, locale)}</span>
                    {active && (
                      <span className="absolute top-4 right-4 grid size-6 place-items-center rounded-full bg-maroon text-ivory">
                        <Check aria-hidden="true" className="size-3.5" />
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
            {errors.cause && (
              <p role="alert" className="text-sm font-semibold text-maroon">
                {err(errors.cause.message)}
              </p>
            )}

            <div>
              <h3 className="text-lg font-extrabold text-ink">{t("itemsLabel")}</h3>
              <ul className="mt-4 divide-y divide-ink/10 rounded-[22px] border border-ink/10">
                {itemsForCause(cause).map((item) => {
                  const qty = items[item.id] ?? 0;
                  const itemName = tx(item.name, locale);
                  return (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5"
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={cn(
                            "grid size-11 shrink-0 place-items-center rounded-xl",
                            toneClasses[causeTone[item.cause]].soft,
                          )}
                        >
                          <ItemIcon name={item.icon} className="size-5 text-ink" />
                        </span>
                        <div>
                          <p className="font-bold text-ink">{itemName}</p>
                          <p className="text-sm text-ink-soft">
                            {formatINR(item.price, locale)} {tx(item.unit, locale)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center rounded-full border border-ink/15">
                          <button
                            type="button"
                            onClick={() => setQty(item.id, qty - 1)}
                            disabled={qty <= 0}
                            aria-label={`− ${itemName}`}
                            className="grid size-10 place-items-center rounded-full hover:bg-ink hover:text-ivory disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink"
                          >
                            <Minus aria-hidden="true" className="size-4" />
                          </button>
                          <input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={MAX_QTY}
                            value={qty}
                            onChange={(e) => setQty(item.id, Number(e.target.value))}
                            aria-label={`${t("itemsLabel")}: ${itemName}`}
                            className="w-12 bg-transparent text-center font-extrabold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-saffron"
                          />
                          <button
                            type="button"
                            onClick={() => setQty(item.id, qty + 1)}
                            aria-label={`+ ${itemName}`}
                            className="grid size-10 place-items-center rounded-full hover:bg-ink hover:text-ivory"
                          >
                            <Plus aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                        <span className="w-20 text-right font-extrabold text-ink tabular-nums">
                          {formatINR(item.price * qty, locale)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <Field
                label={t("customAmount")}
                type="number"
                inputMode="numeric"
                min={0}
                max={MAX_AMOUNT}
                icon={<span className="text-lg leading-none font-bold">₹</span>}
                hint={t("customHint")}
                error={err(errors.extra?.message)}
                {...register("extra", { setValueAs: (v: string) => (v === "" ? 0 : Number(v)) })}
              />
              <p className="mt-4 text-sm font-bold text-ink-soft">{t("quickAmounts")}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => {
                      setValue("extra", amount, { shouldValidate: true });
                    }}
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm font-bold tabular-nums transition-colors",
                      extra === amount
                        ? "border-maroon bg-maroon text-ivory"
                        : "border-ink/15 text-ink hover:border-ink/50",
                    )}
                  >
                    {formatINR(amount, locale)}
                  </button>
                ))}
              </div>
            </div>
          </fieldset>

          {/* Step 2: details */}
          <fieldset hidden={step !== 1} className="space-y-5">
            <legend className="sr-only">{steps[1]}</legend>
            <h2
              ref={step === 1 ? stepHeading : undefined}
              tabIndex={-1}
              className="mb-2 text-title font-extrabold text-ink outline-none"
            >
              {t("stepDetails")}
            </h2>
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
                label={t("email")}
                type="email"
                autoComplete="email"
                optional
                icon={<Mail />}
                error={err(errors.email?.message)}
                {...register("email")}
              />
            </div>
            <Field
              label={t("city")}
              autoComplete="address-level2"
              icon={<Building2 />}
              error={err(errors.city?.message)}
              {...register("city")}
            />
            <Field
              as="textarea"
              label={t("message")}
              optional
              icon={<MessageSquare />}
              hint={t("messageHint")}
              error={err(errors.message?.message)}
              {...register("message")}
            />
            <Checkbox label={t("private")} hint={t("privateHint")} {...register("anonymous")} />
          </fieldset>

          {/* Step 3: pay */}
          <fieldset hidden={step !== 2} className="space-y-6">
            <legend className="sr-only">{steps[2]}</legend>
            <div>
              <h2
                ref={step === 2 ? stepHeading : undefined}
                tabIndex={-1}
                className="text-title font-extrabold text-ink outline-none"
              >
                {t("payTitle", { amount: formatINR(total, locale) })}
              </h2>
              <p className="mt-2 text-ink-soft">{t("payText")}</p>
            </div>
            <div className="lg:hidden">{upiBlock}</div>
            <Field
              label={t("utr")}
              inputMode="numeric"
              autoComplete="off"
              maxLength={14}
              icon={<Hash />}
              hint={t("utrHint")}
              error={err(errors.utr?.message)}
              {...register("utr")}
            />

            <div>
              <p className="font-bold text-ink">
                {t("screenshot")} <span className="font-normal text-ink-soft">({t("screenshotHint")})</span>
              </p>
              {file && preview ? (
                <div className="mt-3 flex items-center gap-4 rounded-2xl border border-ink/10 p-3">
                  <Image
                    src={preview}
                    alt=""
                    width={64}
                    height={64}
                    unoptimized
                    className="size-16 rounded-xl object-cover"
                  />
                  <p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{file.name}</p>
                  <button
                    type="button"
                    onClick={removeFile}
                    aria-label={t("removeFile")}
                    className="grid size-10 place-items-center rounded-full border border-ink/15 hover:bg-ink hover:text-ivory"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </div>
              ) : (
                <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-ink/20 p-5 font-semibold text-ink transition-colors hover:border-saffron has-[:focus-visible]:shadow-glow">
                  <ImagePlus aria-hidden="true" className="size-6 text-saffron-deep" />
                  {t("chooseFile")}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={onFile}
                    className="sr-only"
                    aria-describedby={fileError ? "screenshot-error" : undefined}
                  />
                </label>
              )}
              {fileError && (
                <p id="screenshot-error" role="alert" className="mt-1.5 text-sm font-semibold text-maroon">
                  {te(fileError)}
                </p>
              )}
            </div>

            {status === "error" && failure && (
              <Failure
                title={t("failTitle")}
                detail={failure.detail}
                text={t("failText")}
                whatsapp={failure.whatsapp}
                whatsappLabel={t("failCta")}
              />
            )}
            <Disclaimer indiaOnly className="lg:hidden" />
          </fieldset>
        </div>

        {/* Navigation */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-6">
          {step > 0 ? (
            <Button
              variant="outline"
              onClick={() => setStep((s) => s - 1)}
              icon={<ArrowLeft aria-hidden="true" className="size-4" />}
            >
              {t("back")}
            </Button>
          ) : (
            <span />
          )}
          {step < 2 ? (
            <Button onClick={next} size="lg">
              <span className="inline-flex items-center gap-2">
                {t("continue")}
                <ArrowRight aria-hidden="true" className="size-4" />
              </span>
            </Button>
          ) : (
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
          )}
        </div>
      </form>

      {/* ───────── Summary ───────── */}
      <aside className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-28">
          <div className="rounded-[28px] bg-night p-6 text-ivory shadow-warm-lg md:p-8">
            <p className="eyebrow text-ember">{t("summary")}</p>
            <p className="mt-5 flex items-center gap-2 text-xl font-extrabold">
              <CauseIcon cause={cause} className="size-5 text-ember" />
              {tc(cause)}
            </p>
            <ul className="mt-4 space-y-2 text-sand/90">
              {lines.length === 0 && extra === 0 && <li className="text-sand/60">{t("noItems")}</li>}
              {lines.map(({ item, qty }) => (
                <li key={item.id} className="flex justify-between gap-4">
                  <span>
                    {tx(item.name, locale)} × {qty}
                  </span>
                  <span className="tabular-nums">{formatINR(item.price * qty, locale)}</span>
                </li>
              ))}
              {extra > 0 && (
                <li className="flex justify-between gap-4">
                  <span>{t("extra")}</span>
                  <span className="tabular-nums">{formatINR(extra, locale)}</span>
                </li>
              )}
            </ul>
            <div className="mt-5 flex items-end justify-between border-t border-ivory/15 pt-5">
              <span className="font-semibold text-sand/80">{t("total")}</span>
              <span className="text-4xl font-extrabold text-ember tabular-nums" aria-live="polite">
                {formatINR(total, locale)}
              </span>
            </div>
            <div className="mt-6 hidden lg:block">{upiBlock}</div>
          </div>
          <Disclaimer indiaOnly className="hidden lg:flex" />
        </div>
      </aside>
    </div>
  );
}
