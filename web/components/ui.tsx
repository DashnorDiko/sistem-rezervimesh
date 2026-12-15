import type { CSSProperties } from "react";
import type { ReservationStatus } from "@/lib/reservations-store";

/**
 * An icon from /public/icons, painted in the current text color through a CSS
 * mask, so one SVG serves every color state (e.g. active and inactive tabs).
 */
export function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const style: CSSProperties = {
    width: size,
    height: size,
    maskImage: `url(/icons/${name}.svg)`,
    WebkitMaskImage: `url(/icons/${name}.svg)`,
    maskSize: "100% 100%",
    WebkitMaskSize: "100% 100%",
  };
  return <span aria-hidden className={`inline-block shrink-0 bg-current ${className}`} style={style} />;
}

type Variant = "primary" | "outline" | "muted" | "ghost-danger" | "ghost-primary";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  outline: "border border-line bg-surface text-ink hover:bg-surface-muted",
  muted: "bg-surface-muted text-ink hover:bg-line",
  "ghost-danger": "text-danger hover:bg-danger/5",
  "ghost-primary": "text-primary hover:bg-primary/5",
};

const SIZES: Record<Size, string> = {
  sm: "min-h-10 px-3 text-xs tracking-[0.2px]",
  md: "min-h-11 px-6 text-sm tracking-[0.1px]",
  lg: "min-h-12 px-6 text-sm tracking-[0.1px]",
};

/**
 * The edge, text and focus treatment shared by every text field. The resting
 * border reaches 3:1 against white; focus thickens it to a 2px Stamp Red edge
 * without shifting layout. Size and corners stay with the caller.
 */
export function fieldClass(invalid = false, extra = "") {
  return [
    "w-full border bg-surface text-base text-ink transition-colors placeholder:text-ink-placeholder",
    "focus:border-primary focus:shadow-[inset_0_0_0_1px_var(--color-primary)] focus:outline-none",
    invalid ? "border-danger" : "border-ink-subtle hover:border-ink-muted",
    extra,
  ].join(" ");
}

/** Class names for a button or a link styled as one. */
export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return [
    "inline-flex items-center justify-center gap-1 rounded-lg font-semibold leading-[19px] whitespace-nowrap transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    extra,
  ].join(" ");
}

export function RatingChip({ rating, reviews }: { rating: number; reviews?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-soft px-3 py-1 font-mono text-xs leading-4 font-semibold tracking-[0.2px] text-on-success-soft">
      <Icon name="star" size={16} className="text-gold" />
      <span>
        {rating.toFixed(1)}
        {reviews != null && ` (${reviews})`}
      </span>
      <span className="sr-only">nga 5</span>
    </span>
  );
}

const STATUS: Record<ReservationStatus, { label: string; icon?: string; className: string }> = {
  konfirmuar: {
    label: "E konfirmuar",
    icon: "status-confirmed",
    className: "bg-success-soft text-on-success-soft",
  },
  "ne-pritje": {
    label: "Në pritje",
    icon: "status-pending",
    className: "bg-pending-soft text-on-pending-soft",
  },
  mberriti: {
    label: "Mbërriti",
    icon: "status-confirmed",
    className: "bg-forest-ink text-forest",
  },
  anuluar: { label: "E anuluar", className: "bg-surface-muted text-ink-muted" },
};

export function StatusChip({
  status,
  withIcon = true,
}: {
  status: ReservationStatus;
  withIcon?: boolean;
}) {
  const s = STATUS[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs leading-4 font-semibold tracking-[0.2px] ${s.className}`}
    >
      {withIcon && s.icon && <Icon name={s.icon} size={16} />}
      {s.label}
    </span>
  );
}

/** The red square logo with the check mark, and the "Kurdo" word mark. */
export function Logo({ size = 36, subtitle }: { size?: number; subtitle?: string }) {
  return (
    <span className="flex items-center gap-2">
      <span
        className="flex items-center justify-center rounded-lg bg-primary text-white"
        style={{ width: size, height: size }}
      >
        <Icon name="logo-check" size={22} />
      </span>
      <span className="flex flex-col gap-1">
        <span className="font-display text-xl leading-5 tracking-[-0.1px] text-ink">Kurdo</span>
        {subtitle && (
          <span className="text-overline text-ink-muted">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
