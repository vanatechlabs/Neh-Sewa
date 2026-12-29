import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type Variant = "primary" | "saffron" | "outline" | "light" | "ghost" | "leaf" | "donate";
type Size = "sm" | "md" | "lg";

const base =
  "group relative inline-flex select-none items-center justify-center gap-2.5 rounded-full font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-saffron disabled:pointer-events-none disabled:opacity-60";

/** Colour fade for the flat variants (liquid glass brings its own springy motion). */
const fade = "transition-[background-color,color,border-color,box-shadow] duration-300 ease-out-expo";

const variants: Record<Variant, string> = {
  primary: "bg-maroon text-ivory shadow-warm hover:bg-maroon-deep",
  saffron: "bg-saffron text-night hover:bg-ember",
  leaf: "bg-leaf text-ivory hover:bg-leaf-deep",
  outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-ivory",
  light: "bg-ivory text-ink hover:bg-sand",
  ghost: "border border-ivory/35 text-ivory hover:border-ivory hover:bg-ivory hover:text-ink",
  // Saffron liquid glass with app-icon corners (see .liquid-glass in globals.css).
  donate: "liquid-glass font-bold tracking-[-0.01em] text-night",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-6 text-[0.95rem]",
  lg: "h-14 px-8 text-base",
};

/** Rounded-square corners like an app icon, a little rounder as the button grows. */
const donateSizes: Record<Size, string> = {
  sm: "h-11 rounded-xl px-6 text-[0.95rem]",
  md: "h-12 rounded-[14px] px-7 text-[0.98rem]",
  lg: "h-14 rounded-2xl px-9 text-[1.05rem]",
};

interface CommonProps {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** Show the little arrow that nudges on hover. */
  arrow?: boolean;
  icon?: React.ReactNode;
}

type LinkProps = CommonProps & {
  href: string;
  external?: boolean;
  "aria-label"?: string;
  onClick?: () => void;
  prefetch?: boolean;
};

type ButtonProps = CommonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className"> & {
    href?: undefined;
  };

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  const donate = variant === "donate";
  return cn(base, !donate && fade, variants[variant], donate ? donateSizes[size] : sizes[size], className);
}

function Inner({
  children,
  arrow,
  icon,
  variant,
}: Pick<CommonProps, "children" | "arrow" | "icon" | "variant">) {
  if (variant === "donate") {
    return (
      // On hover the label rolls up and a fresh copy rolls in from below.
      <span className="relative z-[1] -my-1 block overflow-hidden py-1 [text-shadow:0_1px_0_rgb(255_255_255/0.4)]">
        <span className="block transition-transform duration-500 ease-out-expo group-hover:-translate-y-[140%]">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-1 block translate-y-[140%] transition-transform duration-500 ease-out-expo group-hover:translate-y-0"
        >
          {children}
        </span>
      </span>
    );
  }
  return (
    <>
      {icon}
      <span>{children}</span>
      {arrow && (
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      )}
    </>
  );
}

export function Button(props: LinkProps | ButtonProps) {
  if (props.href !== undefined) {
    const { href, external, variant, size, className, children, arrow, icon, onClick, prefetch, ...rest } =
      props;
    const classes = buttonClasses(variant, size, className);
    const inner = (
      <Inner arrow={arrow} icon={icon} variant={variant}>
        {children}
      </Inner>
    );
    if (external || /^(https?:|tel:|mailto:|upi:)/.test(href)) {
      const newTab = /^https?:/.test(href);
      return (
        <a
          href={href}
          className={classes}
          onClick={onClick}
          {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          {...rest}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} onClick={onClick} prefetch={prefetch} {...rest}>
        {inner}
      </Link>
    );
  }

  const { variant, size, className, children, arrow, icon, type = "button", ...rest } = props;
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...rest}>
      <Inner arrow={arrow} icon={icon} variant={variant}>
        {children}
      </Inner>
    </button>
  );
}
