"use client";

import { useId } from "react";
import { CircleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface BaseProps {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  hint?: string;
  optional?: boolean;
  className?: string;
}

type InputFieldProps = BaseProps &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "placeholder"> & {
    as?: "input";
    ref?: React.Ref<HTMLInputElement>;
  };

type TextareaFieldProps = BaseProps &
  Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "placeholder"> & {
    as: "textarea";
    ref?: React.Ref<HTMLTextAreaElement>;
  };

function withoutAs<T extends { as?: unknown }>(props: T): Omit<T, "as"> {
  const copy = { ...props };
  delete copy.as;
  return copy;
}

/** Input or textarea with a floating label, leading icon, inline error and focus glow. */
export function Field(props: InputFieldProps | TextareaFieldProps) {
  const t = useTranslations("form");
  const autoId = useId();
  const { label, icon, error, hint, optional, className, id: givenId, ...controlProps } = props;
  const id = givenId ?? autoId;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const control = cn(
    "peer block w-full bg-transparent pr-4 text-ink outline-none placeholder:text-transparent",
    icon ? "pl-12" : "pl-4",
  );
  const labelClass = cn(
    "pointer-events-none absolute origin-left text-ink-soft transition-all duration-200",
    icon ? "left-12" : "left-4",
    "peer-focus:top-2 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-saffron-deep",
    "peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-semibold",
  );

  return (
    <div className={cn("group", className)}>
      <div
        className={cn(
          "relative rounded-2xl border bg-ivory transition-[border-color,box-shadow] duration-200 focus-within:border-saffron focus-within:shadow-glow",
          error ? "border-maroon" : "border-ink/15 hover:border-ink/30",
        )}
      >
        {icon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[1.15rem] left-4 text-ink-soft transition-colors group-focus-within:text-saffron-deep [&>svg]:size-5"
          >
            {icon}
          </span>
        )}
        {controlProps.as === "textarea" ? (
          <textarea
            {...withoutAs(controlProps)}
            id={id}
            placeholder=" "
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            rows={controlProps.rows ?? 4}
            className={cn(control, "min-h-32 resize-y pt-7 pb-3")}
          />
        ) : (
          <input
            {...withoutAs(controlProps)}
            id={id}
            placeholder=" "
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={cn(control, "h-15 pt-5")}
          />
        )}
        <label htmlFor={id} className={cn(labelClass, props.as === "textarea" ? "top-4" : "top-[1.05rem]")}>
          {label}
          {optional && <span className="font-normal"> ({t("optional")})</span>}
        </label>
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-maroon"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type CheckboxProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: React.ReactNode;
  hint?: string;
  error?: string;
  ref?: React.Ref<HTMLInputElement>;
};

/** Custom-styled checkbox that is still a real, keyboard-friendly input. */
export function Checkbox({ label, hint, error, className, id: givenId, ...rest }: CheckboxProps) {
  const autoId = useId();
  const id = givenId ?? autoId;
  return (
    <div className={className}>
      <label htmlFor={id} className="group flex cursor-pointer items-start gap-3">
        <input
          {...rest}
          id={id}
          type="checkbox"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border-2 bg-ivory text-transparent transition-colors peer-checked:border-maroon peer-checked:bg-maroon peer-checked:text-ivory peer-focus-visible:shadow-glow",
            error ? "border-maroon" : "border-ink/25 group-hover:border-ink/50",
          )}
        >
          <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
            <path
              d="M3.5 8.5 6.5 11.5 12.5 4.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="text-ink">
          {label}
          {hint && (
            <span id={`${id}-hint`} className="mt-0.5 block text-sm text-ink-soft">
              {hint}
            </span>
          )}
        </span>
      </label>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-maroon"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
