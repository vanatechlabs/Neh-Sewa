"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import Image, { type StaticImageData } from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CircleCheck,
  Copy,
  CreditCard,
  Hash,
  ImagePlus,
  LayoutGrid,
  LoaderCircle,
  Mail,
  MessageSquare,
  Minus,
  Pencil,
  Phone,
  Plus,
  QrCode,
  Smartphone,
  UserRound,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import mealPhoto from "@/assets/image/a1.webp";
import socksPhoto from "@/assets/image/a2.webp";
import rationPhoto from "@/assets/image/about2.webp";
import aataPhoto from "@/assets/image/anndan.webp";
import fodderPhoto from "@/assets/image/gausewa.webp";
import blanketPhoto from "@/assets/image/kapdadaan.webp";
import { Link } from "@/i18n/navigation";
import { donationItems, MAX_AMOUNT, MAX_QTY, MIN_AMOUNT, quickAmounts } from "@/data/donations";
import { services } from "@/data/services";
import { hasUpi, site } from "@/data/site";
import { scrollToTarget } from "@/components/motion/SmoothScroll";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { CauseIcon, ItemIcon, WhatsAppIcon } from "@/components/ui/Icons";
import type { ApiResult, CauseId, DonationItem } from "@/types";
import {
  checkImageFile,
  donationSchema,
  donationTotal,
  toErrorKey,
  type DonationData,
  type DonationInput,
  type ErrorKey,
} from "@/lib/validations";
import { clamp, cn, formatINR, formatNumber, isDev, pad2, tx, upiUrl, whatsappUrl } from "@/lib/utils";
import { Failure } from "./Success";

export interface DonationPreset {
  cause?: CauseId;
  item?: string;
  qty?: number;
}

/**
 * Demo payments: while no real UPI ID is set, the payment step can be walked through
 * end to end without any money moving. Only in development, or when
 * NEXT_PUBLIC_DEMO_PAYMENTS=1 is set for a preview. Everything is labelled "Demo".
 */
const DEMO = !hasUpi && (isDev || process.env.NEXT_PUBLIC_DEMO_PAYMENTS === "1");

const STEP_FIELDS = [
  ["cause", "extra", "items"],
  ["name", "phone", "email", "city", "message"],
  ["utr"],
] as const;

/** Photo for each item card (items without one show their icon). */
const photos: Record<string, StaticImageData | string> = {
  meal: mealPhoto,
  "ration-kit": rationPhoto,
  aata: aataPhoto,
  blanket: blanketPhoto,
  socks: socksPhoto,
  fodder: fodderPhoto,
  "gunny-cover": "/images/hero/v3-poster.jpg",
};
const causeTag: Record<CauseId, string> = {
  ann: "bg-saffron/12 text-saffron-deep",
  vastra: "bg-maroon/10 text-maroon",
  gau: "bg-leaf/12 text-leaf-deep",
};

/** The user's card shadow, used across the site. */
const ring = "shadow-[0_1px_3px_0_rgb(0_0_0/0.02),0_0_0_1px_rgb(27_31_35/0.15)]";
const control =
  "block w-full rounded-lg border bg-white px-3.5 text-[0.92rem] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-soft/60 focus:border-[#c9471a] focus:ring-1 focus:ring-[#c9471a]";
const accent = "bg-[#c9471a] text-ivory hover:bg-maroon";

function emptyItems(): Record<string, number> {
  return Object.fromEntries(donationItems.map((item) => [item.id, 0]));
}

function presetValues(preset: DonationPreset): DonationInput {
  const items = emptyItems();
  const item = preset.item ? donationItems.find((i) => i.id === preset.item) : undefined;
  if (item) items[item.id] = clamp(preset.qty ?? 1, 1, MAX_QTY);
  return {
    cause: item?.cause ?? preset.cause ?? "ann",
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

/** The sewa a link opened the form for (?cause= or ?item=), to show its items first. */
function filterFromUrl(): "all" | CauseId {
  const preset = presetFromUrl();
  if (!preset) return "all";
  const item = preset.item ? donationItems.find((i) => i.id === preset.item) : undefined;
  return item?.cause ?? preset.cause ?? "all";
}
const noSubscribe = () => () => undefined;

/** A short reference such as NS-261213-4821, shown to the donor and sent with the details. */
function makeRef(): string {
  const d = new Date();
  const day = `${String(d.getFullYear()).slice(2)}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 10000;
  return `NS-${day}-${String(n).padStart(4, "0")}`;
}

type Result = { ref: string; method: "upi" | "razorpay"; demo: boolean };

export function DonationForm({ preset = {}, aside }: { preset?: DonationPreset; aside?: React.ReactNode }) {
  const t = useTranslations("donation");
  const tf = useTranslations("form");
  const te = useTranslations("form.errors");
  const tc = useTranslations("causes");
  const ts = useTranslations("services");
  const locale = useLocale();

  const [step, setStep] = useState(0);
  // The filter starts from the link (if any) until the donor picks one.
  const urlFilter = useSyncExternalStore(noSubscribe, filterFromUrl, () => "all" as const);
  const [pickedFilter, setFilter] = useState<"all" | CauseId | null>(null);
  const filter = pickedFilter ?? urlFilter;
  const [method, setMethod] = useState<"upi" | "razorpay">("upi");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [failure, setFailure] = useState<{ detail: string; whatsapp: string | null } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<ErrorKey | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState<"upi" | "ref" | null>(null);
  const [checkout, setCheckout] = useState<"closed" | "open" | "paying">("closed");
  const [result, setResult] = useState<Result | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const shownStep = useRef(0);

  const {
    register,
    control: formControl,
    setValue,
    trigger,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm<DonationInput, unknown, DonationData>({
    resolver: zodResolver(donationSchema),
    mode: "onTouched",
    defaultValues: presetValues(preset),
  });

  const cause = useWatch({ control: formControl, name: "cause" }) as CauseId;
  const items = useWatch({ control: formControl, name: "items" }) ?? {};
  const extra = Number(useWatch({ control: formControl, name: "extra" })) || 0;
  const name = useWatch({ control: formControl, name: "name" });
  const phone = useWatch({ control: formControl, name: "phone" });
  const utr = useWatch({ control: formControl, name: "utr" });

  const total = donationTotal(items, extra);
  const causeName = tc(cause);
  const lines = donationItems
    .filter((item) => (items[item.id] ?? 0) > 0)
    .map((item) => ({ item, qty: items[item.id] ?? 0 }));
  const payable = total >= MIN_AMOUNT && total <= MAX_AMOUNT;
  const upiLink = payable ? upiUrl(total, t("upiNote", { cause: causeName })) : null;
  const shownItems = filter === "all" ? donationItems : donationItems.filter((i) => i.cause === filter);
  const filters: {
    key: "all" | CauseId;
    title: string;
    text: string;
    Icon: React.ReactNode;
    tone: string;
  }[] = [
    {
      key: "all",
      title: t("allSewa"),
      text: t("allSewaText"),
      Icon: <LayoutGrid aria-hidden="true" className="size-5" />,
      tone: "bg-ink/[0.07] text-ink",
    },
    ...services.map((s) => ({
      key: s.cause,
      title: tx(s.title, locale),
      text: ts(`kind.${s.cause}`),
      Icon: <CauseIcon cause={s.cause} className="size-5" />,
      tone: causeTag[s.cause],
    })),
  ];

  /** The filter only changes which items show; picking one sewa also makes it the main sewa. */
  const chooseFilter = (key: "all" | CauseId) => {
    setFilter(key);
    if (key !== "all") setValue("cause", key);
  };

  /** The main sewa sent with the gift: the one with the largest share of the chosen items. */
  const primaryCause = (): CauseId => {
    const sums = new Map<CauseId, number>();
    for (const { item, qty } of lines) sums.set(item.cause, (sums.get(item.cause) ?? 0) + item.price * qty);
    let best: CauseId | null = null;
    let max = 0;
    for (const [c, v] of sums)
      if (v > max) {
        best = c;
        max = v;
      }
    return best ?? (filter === "all" ? cause : filter);
  };

  const err = (message?: string) =>
    message
      ? te(toErrorKey(message), {
          min: formatNumber(MIN_AMOUNT, locale),
          max: formatNumber(MAX_AMOUNT, locale),
        })
      : undefined;
  const border = (invalid: boolean) => (invalid ? "border-maroon" : "border-ink/15 hover:border-ink/30");

  const fallbackWhatsapp = () =>
    whatsappUrl(
      `Namaste! Donation details for Neh Sewa.\nSewa: ${causeName}\nTotal: ${formatINR(total, "en")}\nUTR: ${utr || "-"}\nName: ${name || "-"}\nPhone: ${phone || "-"}`,
    );

  // Apply a preset from the URL once, after hydration (keeps the page static).
  useEffect(() => {
    const fromUrl = presetFromUrl();
    if (!fromUrl) return;
    reset(presetValues(fromUrl));
  }, [reset]);

  // When the step changes, bring the top of the form into view and move focus there.
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    if (top.current) {
      scrollToTarget(top.current, -110);
      top.current.focus({ preventScroll: true });
    }
  }, [step]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const setQty = (id: string, qty: number) => {
    setValue(`items.${id}`, clamp(Math.round(qty) || 0, 0, MAX_QTY), { shouldDirty: true });
    if (errors.extra) clearErrors("extra");
  };

  // An old "enter a total" message goes away as soon as the total is valid.
  useEffect(() => {
    if (payable && errors.extra?.message === "amount") clearErrors("extra");
  }, [payable, errors.extra, clearErrors]);

  const next = async () => {
    if (step === 0 && !payable) {
      setError("extra", { message: "amount" });
      return;
    }
    if (step === 0) setValue("cause", primaryCause());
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

  const copy = async (text: string, what: "upi" | "ref") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      /* clipboard blocked: the text is visible to copy by hand */
    }
  };

  /** Real flow: send the details (with the UTR) so the owner can match the payment. */
  const onSubmit = async (data: DonationData) => {
    if (fileError) return;
    setStatus("sending");
    setFailure(null);
    const ref = makeRef();
    const body = new FormData();
    const chosen = Object.fromEntries(
      donationItems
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
    body.set("ref", ref);
    if (file) body.set("screenshot", file);

    try {
      const res = await fetch("/api/donation", { method: "POST", body });
      const json = (await res.json()) as ApiResult;
      if (json.ok) {
        setStatus("idle");
        setResult({ ref, method: "upi", demo: false });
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

  /** Demo flow: nothing is charged or sent; the donor just sees what happens next. */
  const finishDemo = (m: "upi" | "razorpay") => setResult({ ref: makeRef(), method: m, demo: true });

  const payWithCheckout = () => {
    setCheckout("paying");
    window.setTimeout(() => {
      setCheckout("closed");
      finishDemo("razorpay");
    }, 1800);
  };

  const startOver = () => {
    reset(presetValues({}));
    removeFile();
    setResult(null);
    setStatus("idle");
    setFailure(null);
    setMethod("upi");
    setStep(0);
  };

  /* ───────────────────────── Thank-you screen ───────────────────────── */
  if (result) {
    const v = getValues();
    const firstName = v.anonymous ? "" : v.name.trim().split(/\s+/)[0];
    const share = whatsappUrl(
      `Namaste! My Neh Sewa gift.\nSewa ID: ${result.ref}\nTotal: ${formatINR(total, "en")}\nName: ${v.name}${result.demo ? "\n(Demo)" : ""}`,
    );
    return (
      <div ref={top} tabIndex={-1} className="mx-auto max-w-3xl scroll-mt-28 outline-none">
        <div className={cn("animate-step-in overflow-hidden rounded-2xl bg-white", ring)}>
          <div className="relative overflow-hidden bg-[linear-gradient(135deg,#2b1710,#5e1e10)] px-6 py-8 text-center text-ivory md:px-10">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-[linear-gradient(145deg,#f7a552,#d9661a)] shadow-[0_0_0_8px_rgb(232_118_30/0.18)]">
              <Check aria-hidden="true" className="size-8" strokeWidth={3} />
            </span>
            <h2 className="mt-4 font-serif text-[clamp(1.7rem,3.4vw,2.4rem)] leading-tight font-medium">
              {firstName ? t("thanksTitle", { name: firstName }) : t("thanksTitleAnon")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[0.95rem] text-sand/85">
              {result.demo ? t("thanksTextDemo") : t("thanksText")}
            </p>
            <div className="mt-5 inline-flex items-center gap-3 rounded-xl bg-ivory/10 px-4 py-2.5 ring-1 ring-ivory/20">
              <span className="text-left">
                <span className="block text-[0.7rem] font-bold tracking-[0.14em] text-ember uppercase hi:text-[0.8rem] hi:tracking-normal">
                  {t("refLabel")}
                </span>
                <span className="block font-mono text-lg font-bold tracking-wide">{result.ref}</span>
              </span>
              <button
                type="button"
                onClick={() => copy(result.ref, "ref")}
                aria-label={copied === "ref" ? t("copied") : t("copyRef")}
                className="grid size-9 place-items-center rounded-lg bg-ivory/15 hover:bg-ivory/25"
              >
                {copied === "ref" ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <Copy aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
          </div>

          <div className="grid gap-6 px-6 py-6 md:grid-cols-2 md:px-8">
            <div>
              <p className="text-[0.75rem] font-bold tracking-[0.14em] text-[#c9471a] uppercase hi:text-[0.85rem] hi:tracking-normal">
                {t("receipt")}
              </p>
              <ul className="mt-3 space-y-1.5 text-[0.9rem] text-ink">
                {lines.map(({ item, qty }) => (
                  <li key={item.id} className="flex justify-between gap-3">
                    <span>
                      {qty} × {tx(item.name, locale)}
                    </span>
                    <span className="tabular-nums">{formatINR(item.price * qty, locale)}</span>
                  </li>
                ))}
                {extra > 0 && (
                  <li className="flex justify-between gap-3">
                    <span>{t("extra")}</span>
                    <span className="tabular-nums">{formatINR(extra, locale)}</span>
                  </li>
                )}
              </ul>
              <p className="mt-3 flex justify-between border-t border-ink/10 pt-3 font-semibold text-[#2b1710]">
                <span>{t("total")}</span>
                <span className="tabular-nums">{formatINR(total, locale)}</span>
              </p>
              <p className="mt-1 text-[0.8rem] text-ink-soft">
                {t("paidBy")}: {result.method === "upi" ? t("methodUpi") : t("methodRazorpay")}
              </p>
            </div>
            <div>
              <p className="text-[0.75rem] font-bold tracking-[0.14em] text-[#c9471a] uppercase hi:text-[0.85rem] hi:tracking-normal">
                {t("nextTitle")}
              </p>
              <ol className="mt-3 space-y-2.5">
                {(["next1", "next2", "next3"] as const).map((key, i) => (
                  <li key={key} className="flex gap-2.5 text-[0.88rem] leading-snug text-ink-soft">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#fbe9dc] text-[0.7rem] font-bold text-[#c9471a]">
                      {i + 1}
                    </span>
                    {t(key)}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {result.demo && (
            <p className="mx-6 mb-5 rounded-lg border border-dashed border-maroon/40 bg-maroon/[0.04] px-3.5 py-2.5 text-[0.8rem] text-maroon md:mx-8">
              {t("thanksDemoNote")}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2.5 border-t border-ink/10 bg-[#fbf7f1] px-6 py-4 md:px-8">
            <Link
              href="/hisaab"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[0.88rem] font-semibold",
                accent,
              )}
            >
              {t("viewHisaab")}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            {share && (
              <a
                href={share}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-4 py-2 text-[0.88rem] font-semibold text-ink hover:border-[#1f8f4e] hover:text-[#1f8f4e]"
              >
                <WhatsAppIcon className="size-4 text-[#1f8f4e]" />
                {t("shareWa")}
              </a>
            )}
            <button
              type="button"
              onClick={startOver}
              className="ml-auto text-[0.88rem] font-semibold text-[#c9471a] underline-offset-4 hover:underline"
            >
              {t("giveAgain")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ───────────────────────── Steps ───────────────────────── */
  const steps = [t("stepCause"), t("stepDetails"), t("stepPay")];
  const chosenText = [
    ...lines.map(({ item, qty }) => `${qty} × ${tx(item.name, locale)}`),
    ...(extra > 0 ? [`${t("extra")} ${formatINR(extra, locale)}`] : []),
  ].join(", ");

  const doneRow = (label: string, detail: string, back: number) => (
    <div className="flex items-center gap-3 rounded-xl border border-leaf/25 bg-leaf/[0.06] px-4 py-3">
      <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-leaf-deep" />
      <p className="min-w-0 flex-1 text-[0.88rem] text-ink">
        <span className="font-semibold">{label}</span>
        <span className="text-ink-soft"> · {detail}</span>
      </p>
      <button
        type="button"
        onClick={() => setStep(back)}
        className="inline-flex min-h-9 shrink-0 items-center gap-1 text-[0.82rem] font-semibold text-[#c9471a] hover:underline"
      >
        <Pencil aria-hidden="true" className="size-3.5" />
        {t("edit")}
      </button>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_23rem] xl:grid-cols-[minmax(0,1fr)_25rem]">
      <form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={status === "sending"}>
        <div ref={top} tabIndex={-1} className="scroll-mt-28 outline-none">
          <h2 className="font-serif text-[clamp(1.6rem,2.8vw,2.2rem)] font-medium tracking-tight text-[#2b1710]">
            {t("heading")}
          </h2>

          {/* Stepper */}
          <ol className="mt-4 flex items-center gap-2 text-[0.82rem] sm:gap-3 sm:text-[0.88rem]">
            {steps.map((label, i) => {
              const done = i < step;
              const active = i === step;
              return (
                <li
                  key={label}
                  className="flex flex-auto items-center gap-2 last:flex-none sm:min-w-0 sm:flex-1 sm:gap-3"
                >
                  <button
                    type="button"
                    disabled={!done}
                    onClick={() => setStep(i)}
                    aria-current={active ? "step" : undefined}
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 py-2 font-semibold whitespace-nowrap",
                      active
                        ? "text-[#c9471a]"
                        : done
                          ? "text-leaf-deep hover:underline"
                          : "text-ink-soft/70",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-5 place-items-center rounded-full text-[0.68rem] font-bold transition-colors duration-300",
                        done
                          ? "bg-leaf text-ivory"
                          : active
                            ? "bg-[#c9471a] text-ivory"
                            : "bg-ink/10 text-ink-soft",
                      )}
                    >
                      {done ? <Check aria-hidden="true" className="size-3" strokeWidth={3} /> : i + 1}
                    </span>
                    <span className={cn(!active && "hidden sm:inline")}>{label}</span>
                  </button>
                  {i < steps.length - 1 && (
                    <span aria-hidden="true" className="h-px min-w-3 flex-1 overflow-hidden bg-ink/12">
                      <span
                        className={cn(
                          "block h-full bg-leaf transition-[width] duration-700 ease-out-expo",
                          done ? "w-full" : "w-0",
                        )}
                      />
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          <p className="sr-only" aria-live="polite">
            {t("stepOf", { current: step + 1, total: 3 })}: {steps[step]}
          </p>
        </div>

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

        <div className="mt-5 space-y-3">
          {step > 0 &&
            doneRow(t("doneChoose", { cause: causeName }), `${chosenText} · ${formatINR(total, locale)}`, 0)}
          {step > 1 &&
            doneRow(t("doneDetails"), `${getValues("anonymous") ? t("privateName") : name} · ${phone}`, 1)}
        </div>

        {/* Step 1: sewa and items */}
        <fieldset hidden={step !== 0} className={cn("mt-5", step === 0 && "animate-step-in")}>
          <legend className="sr-only">{steps[0]}</legend>
          <h3 className="text-[1.05rem] font-semibold text-[#2b1710]">{t("causeLabel")}</h3>
          {/* Filter: all items, or one sewa's items. Chosen items stay chosen when the filter changes. */}
          <div
            role="radiogroup"
            aria-label={t("causeLabel")}
            className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-4"
          >
            {filters.map(({ key, title, text, Icon, tone }) => {
              const active = filter === key;
              const count = key === "all" ? lines.length : lines.filter((l) => l.item.cause === key).length;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => chooseFilter(key)}
                  className={cn(
                    "relative flex items-center gap-2.5 rounded-xl border-[1.5px] bg-white px-2.5 py-3 text-left transition-[border-color,box-shadow,background-color] focus-visible:shadow-glow sm:gap-3 sm:px-3.5",
                    active
                      ? "border-[#c9471a] bg-[#fff7f0] shadow-[0_8px_20px_-14px_rgb(201_71_26/0.8)]"
                      : "border-ink/12 hover:border-ink/30",
                  )}
                >
                  <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", tone)}>
                    {Icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-[#2b1710]">{title}</span>
                    <span className="block text-[0.76rem] leading-snug text-ink-soft">{text}</span>
                  </span>
                  {count > 0 && (
                    <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-[#c9471a] text-[0.68rem] font-bold text-ivory tabular-nums">
                      {count}
                    </span>
                  )}
                  {active && count === 0 && (
                    <span className="absolute top-2 right-2 grid size-4 place-items-center rounded-full bg-[#c9471a] text-ivory">
                      <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <h3 className="mt-6 text-[1.05rem] font-semibold text-[#2b1710]">{t("itemsLabel")}</h3>
          <ul className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {shownItems.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                qty={items[item.id] ?? 0}
                onQty={(q) => setQty(item.id, q)}
                causeLabel={tc(item.cause)}
              />
            ))}
            <li className={cn("rounded-xl bg-white p-3.5", ring)}>
              <label htmlFor="donation-extra" className="text-[0.88rem] font-semibold text-[#2b1710]">
                {t("customAmount")}
              </label>
              <div className="relative mt-2">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-semibold text-ink-soft">
                  ₹
                </span>
                <input
                  id="donation-extra"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={MAX_AMOUNT}
                  placeholder="0"
                  aria-invalid={Boolean(errors.extra)}
                  aria-describedby="donation-extra-hint"
                  className={cn(control, "h-10 pl-7", border(Boolean(errors.extra)))}
                  {...register("extra", { setValueAs: (v: string) => (v === "" ? 0 : Number(v)) })}
                  // Empty rather than "0", so typing 1100 doesn't give "01100".
                  value={extra > 0 ? extra : ""}
                />
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => {
                      setValue("extra", amount);
                      clearErrors("extra");
                    }}
                    className={cn(
                      "min-h-10 rounded-lg border px-3 py-1 text-[0.8rem] font-semibold tabular-nums transition-colors xl:min-h-0 xl:px-2.5",
                      extra === amount
                        ? "border-[#c9471a] bg-[#c9471a] text-ivory"
                        : "border-ink/15 text-ink hover:border-ink/40",
                    )}
                  >
                    {formatINR(amount, locale)}
                  </button>
                ))}
              </div>
              <p id="donation-extra-hint" className="mt-2 text-[0.75rem] text-ink-soft">
                {t("customHint")}
              </p>
            </li>
          </ul>
          {errors.extra && (
            <p role="alert" className="mt-3 text-[0.85rem] font-semibold text-maroon">
              {err(errors.extra.message)}
            </p>
          )}
        </fieldset>

        {/* Step 2: donor details */}
        <fieldset hidden={step !== 1} className={cn("mt-5", step === 1 && "animate-step-in")}>
          <legend className="sr-only">{steps[1]}</legend>
          <h3 className="text-[1.05rem] font-semibold text-[#2b1710]">{t("detailsTitle")}</h3>
          <div className={cn("mt-3 grid gap-4 rounded-xl bg-white p-4 sm:grid-cols-2 md:p-5", ring)}>
            <Labelled icon={<UserRound />} label={t("name")} error={err(errors.name?.message)}>
              {(p) => (
                <input
                  {...p}
                  autoComplete="name"
                  placeholder={t("namePlaceholder")}
                  className={cn(control, "h-10", border(p["aria-invalid"]))}
                  {...register("name")}
                />
              )}
            </Labelled>
            <Labelled icon={<Phone />} label={t("phone")} error={err(errors.phone?.message)}>
              {(p) => (
                <div className="flex">
                  <span className="grid place-items-center rounded-l-lg border border-r-0 border-ink/15 bg-[#fbf7f1] px-3 text-[0.88rem] text-ink-soft">
                    +91
                  </span>
                  <input
                    {...p}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder={t("phonePlaceholder")}
                    className={cn(control, "h-10 rounded-l-none", border(p["aria-invalid"]))}
                    {...register("phone")}
                  />
                </div>
              )}
            </Labelled>
            <Labelled
              icon={<Mail />}
              label={t("email")}
              optional={tf("optional")}
              error={err(errors.email?.message)}
            >
              {(p) => (
                <input
                  {...p}
                  type="email"
                  autoComplete="email"
                  placeholder={t("emailPlaceholder")}
                  className={cn(control, "h-10", border(p["aria-invalid"]))}
                  {...register("email")}
                />
              )}
            </Labelled>
            <Labelled icon={<Building2 />} label={t("city")} error={err(errors.city?.message)}>
              {(p) => (
                <input
                  {...p}
                  autoComplete="address-level2"
                  placeholder={t("cityPlaceholder")}
                  className={cn(control, "h-10", border(p["aria-invalid"]))}
                  {...register("city")}
                />
              )}
            </Labelled>
            <div className="sm:col-span-2">
              <Labelled
                icon={<MessageSquare />}
                label={t("message")}
                optional={tf("optional")}
                error={err(errors.message?.message)}
              >
                {(p) => (
                  <input
                    {...p}
                    placeholder={t("messagePlaceholder")}
                    className={cn(control, "h-10", border(p["aria-invalid"]))}
                    {...register("message")}
                  />
                )}
              </Labelled>
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 sm:col-span-2">
              <input type="checkbox" className="mt-0.5 size-4 accent-[#c9471a]" {...register("anonymous")} />
              <span className="text-[0.88rem] text-ink">
                {t("private")}
                <span className="block text-[0.78rem] text-ink-soft">{t("privateHint")}</span>
              </span>
            </label>
          </div>
        </fieldset>

        {/* Step 3: payment */}
        <fieldset hidden={step !== 2} className={cn("mt-5", step === 2 && "animate-step-in")}>
          <legend className="sr-only">{steps[2]}</legend>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[1.05rem] font-semibold text-[#2b1710]">
              {t("payTitle", { amount: formatINR(total, locale) })}
            </h3>
            {DEMO && (
              <span className="rounded-full border border-dashed border-maroon/50 px-2.5 py-0.5 text-[0.7rem] font-bold tracking-[0.12em] text-maroon uppercase">
                {t("demoBadge")}
              </span>
            )}
          </div>

          {(hasUpi || DEMO) && (
            <div role="radiogroup" aria-label={t("methodLabel")} className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                { key: "upi" as const, Icon: QrCode, title: t("methodUpi"), text: t("methodUpiText") },
                ...(DEMO
                  ? [
                      {
                        key: "razorpay" as const,
                        Icon: CreditCard,
                        title: t("methodRazorpay"),
                        text: t("methodRazorpayText"),
                      },
                    ]
                  : []),
              ].map(({ key, Icon, title, text }) => {
                const active = method === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setMethod(key)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border-[1.5px] bg-white px-4 py-3 text-left transition-[border-color,background-color]",
                      active ? "border-[#c9471a] bg-[#fff7f0]" : "border-ink/12 hover:border-ink/30",
                    )}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#fbe9dc] text-[#c9471a]">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span>
                      <span className="block font-semibold text-[#2b1710]">{title}</span>
                      <span className="block text-[0.78rem] text-ink-soft">{text}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className={cn("mt-4 rounded-xl bg-white p-4 md:p-5", ring)}>
            {!hasUpi && !DEMO ? (
              <div className="space-y-3 py-2 text-center">
                <p className="text-ink-soft">{t("upiMissing")}</p>
                {fallbackWhatsapp() && (
                  <a
                    href={fallbackWhatsapp() ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1f8f4e] px-4 py-2 font-semibold text-white"
                  >
                    <WhatsAppIcon className="size-4" />
                    {t("failCta")}
                  </a>
                )}
              </div>
            ) : method === "upi" ? (
              <div className="grid items-start gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
                <div className="relative mx-auto w-fit rounded-xl border border-ink/10 bg-white p-2.5">
                  <QRCodeSVG
                    value={upiLink ?? `${site.url}/${locale}/donate`}
                    size={168}
                    level="M"
                    marginSize={1}
                    fgColor="#17100B"
                    title={t("qrAlt", {
                      amount: formatINR(total, locale),
                      name: site.upi.payeeName || "Neh Sewa",
                    })}
                  />
                  {DEMO && (
                    <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 rotate-[-8deg] bg-maroon/90 py-1 text-center text-[0.75rem] font-bold tracking-[0.2em] text-ivory uppercase">
                      {t("demoBadge")}
                    </span>
                  )}
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-[0.75rem] font-semibold text-ink-soft">{t("payTo")}</p>
                    <p className="font-semibold text-[#2b1710]">
                      {hasUpi ? site.upi.payeeName : t("demoPayee")}
                    </p>
                  </div>
                  {hasUpi && (
                    <div>
                      <p className="text-[0.75rem] font-semibold text-ink-soft">{t("upiId")}</p>
                      <button
                        type="button"
                        onClick={() => copy(site.upi.id, "upi")}
                        className="inline-flex items-center gap-2 rounded-lg bg-sand px-3 py-1.5 font-mono text-sm font-bold hover:bg-sand/70"
                        aria-label={copied === "upi" ? t("copied") : t("copyUpi")}
                      >
                        {site.upi.id}
                        {copied === "upi" ? (
                          <Check aria-hidden="true" className="size-4 text-leaf" />
                        ) : (
                          <Copy aria-hidden="true" className="size-4" />
                        )}
                      </button>
                    </div>
                  )}
                  <p className="text-[0.82rem] text-ink-soft">{t("payText")}</p>
                  {upiLink && hasUpi && (
                    <a
                      href={upiLink}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[0.88rem] font-semibold md:hidden",
                        accent,
                      )}
                    >
                      <Smartphone aria-hidden="true" className="size-4" />
                      {t("openApp")}
                    </a>
                  )}

                  {DEMO ? (
                    <button
                      type="button"
                      onClick={() => finishDemo("upi")}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[0.9rem] font-semibold",
                        accent,
                      )}
                    >
                      <CircleCheck aria-hidden="true" className="size-4" />
                      {t("demoPaid")}
                    </button>
                  ) : (
                    <>
                      <Labelled
                        icon={<Hash />}
                        label={t("utr")}
                        hint={t("utrHint")}
                        error={err(errors.utr?.message)}
                      >
                        {(p) => (
                          <input
                            {...p}
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={14}
                            placeholder="123456789012"
                            className={cn(
                              control,
                              "h-10 font-mono tracking-wider",
                              border(p["aria-invalid"]),
                            )}
                            {...register("utr")}
                          />
                        )}
                      </Labelled>
                      <div>
                        <p className="text-[0.85rem] font-semibold text-[#2b1710]">
                          {t("screenshot")}{" "}
                          <span className="font-normal text-ink-soft">({t("screenshotHint")})</span>
                        </p>
                        {file && preview ? (
                          <div className="mt-2 flex items-center gap-3 rounded-lg border border-ink/10 p-2">
                            <Image
                              src={preview}
                              alt=""
                              width={48}
                              height={48}
                              unoptimized
                              className="size-12 rounded-md object-cover"
                            />
                            <p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
                              {file.name}
                            </p>
                            <button
                              type="button"
                              onClick={removeFile}
                              aria-label={t("removeFile")}
                              className="grid size-8 place-items-center rounded-full border border-ink/15 hover:bg-ink hover:text-ivory"
                            >
                              <X aria-hidden="true" className="size-4" />
                            </button>
                          </div>
                        ) : (
                          <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed border-ink/20 px-3 py-2.5 text-[0.88rem] font-semibold text-ink transition-colors hover:border-[#c9471a] has-[:focus-visible]:shadow-glow">
                            <ImagePlus aria-hidden="true" className="size-5 text-[#c9471a]" />
                            {t("chooseFile")}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={onFile}
                              className="sr-only"
                            />
                          </label>
                        )}
                        {fileError && (
                          <p role="alert" className="mt-1 text-sm font-semibold text-maroon">
                            {te(fileError)}
                          </p>
                        )}
                      </div>
                      <button
                        type="submit"
                        disabled={status === "sending"}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[0.9rem] font-semibold disabled:opacity-70",
                          accent,
                        )}
                      >
                        {status === "sending" ? (
                          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                        ) : (
                          <CircleCheck aria-hidden="true" className="size-4" />
                        )}
                        {status === "sending" ? t("submitting") : t("submitPaid")}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-[0.9rem] text-ink-soft">{t("razorpayText")}</p>
                <button
                  type="button"
                  onClick={() => setCheckout("open")}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[0.9rem] font-semibold",
                    accent,
                  )}
                >
                  <CreditCard aria-hidden="true" className="size-4" />
                  {t("razorpayPay", { amount: formatINR(total, locale) })}
                </button>
              </div>
            )}
            {DEMO && <p className="mt-4 text-[0.78rem] text-maroon">{t("demoNote")}</p>}
          </div>

          {status === "error" && failure && (
            <div className="mt-4">
              <Failure
                title={t("failTitle")}
                detail={failure.detail}
                text={t("failText")}
                whatsapp={failure.whatsapp}
                whatsappLabel={t("failCta")}
              />
            </div>
          )}
        </fieldset>

        {/* Navigation */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink/20 bg-white px-4 py-2 text-[0.88rem] font-semibold text-ink hover:border-ink"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              {t("back")}
            </button>
          ) : (
            <span />
          )}
          {step < 2 && (
            <button
              type="button"
              onClick={next}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-[0.92rem] font-semibold",
                accent,
              )}
            >
              {step === 0 ? t("proceed", { amount: formatINR(total, locale) }) : t("toPayment")}
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
      </form>

      {/* ───────── Summary + questions ───────── */}
      <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
        <div
          className={cn(
            "overflow-hidden rounded-2xl bg-white",
            ring,
            "shadow-[0_18px_40px_-28px_rgb(43_23_16/0.6),0_0_0_1px_rgb(27_31_35/0.12)]",
          )}
        >
          <p className="bg-[#c9471a] px-5 py-3 text-[0.8rem] font-bold tracking-[0.14em] text-ivory uppercase hi:text-[0.9rem] hi:tracking-normal">
            {t("summary")}
          </p>
          <div className="px-5 py-4">
            <ul className="space-y-1.5 text-[0.9rem] text-ink">
              {lines.length === 0 && extra === 0 && <li className="text-ink-soft">{t("noItems")}</li>}
              {lines.map(({ item, qty }) => (
                <li key={item.id} className="flex justify-between gap-3">
                  <span>
                    {qty} × {tx(item.name, locale)}
                  </span>
                  <span className="tabular-nums">{formatINR(item.price * qty, locale)}</span>
                </li>
              ))}
              {extra > 0 && (
                <li className="flex justify-between gap-3">
                  <span>{t("extra")}</span>
                  <span className="tabular-nums">{formatINR(extra, locale)}</span>
                </li>
              )}
            </ul>
            <p className="mt-3 flex items-end justify-between border-t border-ink/10 pt-3">
              <span className="font-semibold text-[#2b1710]">{t("total")}</span>
              <span className="text-2xl font-bold text-[#2b1710] tabular-nums" aria-live="polite">
                {formatINR(total, locale)}
              </span>
            </p>
            {step < 2 && (
              <button
                type="button"
                onClick={next}
                className={cn(
                  "mt-4 flex w-full items-center justify-center gap-2 rounded-lg py-3 text-[0.95rem] font-semibold shadow-[0_10px_22px_-12px_rgb(201_71_26/0.85)]",
                  accent,
                )}
              >
                {step === 0 ? t("proceed", { amount: formatINR(total, locale) }) : t("toPayment")}
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            )}
            <p className="mt-3 text-center text-[0.78rem] text-ink-soft">
              {t("payApps")}
              <br />
              GPay · PhonePe · BHIM · Paytm
            </p>
            <Disclaimer indiaOnly className="mt-4 p-3 text-[0.76rem]" />
          </div>
        </div>
        {aside}
      </aside>

      {/* Demo checkout window */}
      {checkout !== "closed" && (
        <DemoCheckout
          amount={formatINR(total, locale)}
          paying={checkout === "paying"}
          onPay={payWithCheckout}
          onClose={() => checkout === "open" && setCheckout("closed")}
        />
      )}
    </div>
  );
}

/** Label above a control, with an icon, "optional", a hint and an inline error. */
function Labelled({
  icon,
  label,
  optional,
  hint,
  error,
  children,
}: {
  icon?: React.ReactNode;
  label: string;
  optional?: string;
  hint?: string;
  error?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 flex items-center gap-1.5 text-[0.85rem] font-semibold text-[#2b1710] [&>svg]:size-4 [&>svg]:text-[#c9471a]"
      >
        {icon}
        {label}
        {optional && <span className="font-normal text-ink-soft">({optional})</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-[0.8rem] font-semibold text-maroon">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-[0.75rem] text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** One item: photo (or icon), name, price, sewa tag, stepper and line total. */
function ItemRow({
  item,
  qty,
  onQty,
  causeLabel,
}: {
  item: DonationItem;
  qty: number;
  onQty: (qty: number) => void;
  causeLabel: string;
}) {
  const t = useTranslations("donation");
  const locale = useLocale();
  const name = tx(item.name, locale);
  const photo = photos[item.id];
  return (
    <li
      className={cn(
        "flex overflow-hidden rounded-xl bg-white transition-shadow",
        qty > 0 ? "shadow-[0_0_0_1.5px_#c9471a]" : ring,
      )}
    >
      <div className="relative w-24 shrink-0 bg-[#fbf1e4] sm:w-28">
        {photo ? (
          <Image src={photo} alt="" fill sizes="112px" className="object-cover" />
        ) : (
          <span className="grid h-full place-items-center text-[#c9471a]">
            <ItemIcon name={item.icon} className="size-8" />
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col px-3 py-2.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[0.92rem] leading-tight font-semibold text-[#2b1710]">{name}</p>
          <span
            className={cn("shrink-0 rounded-full px-2 py-0.5 text-[0.62rem] font-bold", causeTag[item.cause])}
          >
            {causeLabel}
          </span>
        </div>
        <p className="mt-0.5 text-[0.78rem] text-ink-soft">
          {formatINR(item.price, locale)} {tx(item.unit, locale)}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-2">
          <div className="flex items-center rounded-md border border-ink/15">
            <button
              type="button"
              onClick={() => onQty(qty - 1)}
              disabled={qty <= 0}
              aria-label={`− ${name}`}
              className="grid size-10 place-items-center text-[#c9471a] hover:bg-sand disabled:opacity-35 disabled:hover:bg-transparent xl:size-7"
            >
              <Minus aria-hidden="true" className="size-3.5" />
            </button>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_QTY}
              value={qty}
              onChange={(e) => onQty(Number(e.target.value))}
              aria-label={`${t("itemsLabel")}: ${name}`}
              className="h-10 w-10 border-x border-ink/15 bg-transparent text-center text-[0.85rem] font-semibold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-saffron xl:h-7 xl:w-9"
            />
            <button
              type="button"
              onClick={() => onQty(qty + 1)}
              aria-label={`+ ${name}`}
              className="grid size-10 place-items-center text-[#c9471a] hover:bg-sand xl:size-7"
            >
              <Plus aria-hidden="true" className="size-3.5" />
            </button>
          </div>
          <p className="text-[0.82rem] font-semibold text-[#2b1710] tabular-nums">
            {t("total")}: {formatINR(item.price * qty, locale)}
          </p>
        </div>
      </div>
    </li>
  );
}

/** A stand-in for the Razorpay checkout window, used only in demo mode. */
function DemoCheckout({
  amount,
  paying,
  onPay,
  onClose,
}: {
  amount: string;
  paying: boolean;
  onPay: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("donation");
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  const [choice, setChoice] = useState("upi");

  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  // Focus the window once when it opens; Escape closes it.
  useEffect(() => {
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      className="fixed inset-0 z-[90] grid place-items-center bg-night/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={t("rzpTitle")}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm animate-step-in overflow-hidden rounded-2xl bg-white shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between bg-[#0b2a5b] px-5 py-4 text-white">
          <div>
            <p className="text-[0.7rem] font-bold tracking-[0.14em] text-white/70 uppercase">
              {t("rzpTitle")}
            </p>
            <p className="mt-0.5 text-lg font-semibold">Neh Sewa</p>
          </div>
          <div className="text-right">
            <p className="text-[0.7rem] text-white/70">{t("demoBadge")}</p>
            <p className="text-lg font-bold tabular-nums">{amount}</p>
          </div>
        </div>
        {paying ? (
          <div className="grid place-items-center gap-3 px-5 py-12 text-center">
            <LoaderCircle aria-hidden="true" className="size-9 animate-spin text-[#0b2a5b]" />
            <p className="font-semibold text-ink" role="status">
              {t("rzpProcessing")}
            </p>
          </div>
        ) : (
          <div className="px-5 py-4">
            <p className="text-[0.8rem] font-semibold text-ink-soft">{t("rzpChoose")}</p>
            <div className="mt-2 space-y-2">
              {(["upi", "card", "netbanking"] as const).map((key) => (
                <label
                  key={key}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-[0.9rem] font-medium",
                    choice === key ? "border-[#0b2a5b] bg-[#0b2a5b]/5" : "border-ink/12",
                  )}
                >
                  <input
                    type="radio"
                    name="rzp-method"
                    checked={choice === key}
                    onChange={() => setChoice(key)}
                    className="accent-[#0b2a5b]"
                  />
                  {t(`rzp.${key}`)}
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={onPay}
              className="mt-4 w-full rounded-lg bg-[#0b2a5b] py-2.5 font-semibold text-white hover:bg-[#123b7a]"
            >
              {t("razorpayPay", { amount })}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 w-full py-1.5 text-[0.85rem] font-semibold text-ink-soft hover:text-ink"
            >
              {t("rzpCancel")}
            </button>
            <p className="mt-2 text-center text-[0.72rem] text-maroon">{t("demoNote")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
