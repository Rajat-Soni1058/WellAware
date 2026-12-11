import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type TdHTMLAttributes, type ThHTMLAttributes } from "react";
import { Link } from "react-router-dom";
import type { PriorityLevel } from "@/data/students";
import { AlertTriangle, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------------------------------- Card ---------------------------------- */

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface shadow-card",
        className
      )}
      {...props}
    />
  );
}

/* --------------------------------- Button --------------------------------- */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-white hover:bg-accent-strong active:bg-accent-strong/90 shadow-sm hover:shadow-glow",
  secondary:
    "bg-inset text-ink border border-line-strong hover:bg-raised hover:border-accent/45 active:bg-surface",
  ghost: "bg-transparent text-copy hover:bg-raised hover:text-ink",
  danger: "bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-sm",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-[13px] rounded-lg gap-1.5",
  md: "h-10 px-4 text-sm rounded-xl gap-2",
  lg: "h-11 px-5 text-sm rounded-xl gap-2",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex select-none items-center justify-center font-medium transition-all duration-150",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        "disabled:pointer-events-none disabled:opacity-50",
        buttonVariants[variant],
        buttonSizes[size],
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";

/* ------------------------------ Link buttons ------------------------------ */

interface LinkButtonProps {
  to: string;
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  ariaLabel?: string;
}

export function LinkButton({ to, children, variant = "primary", size = "md", className, ariaLabel }: LinkButtonProps) {
  return (
    <Link
      to={to}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex select-none items-center justify-center font-medium transition-all duration-150",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        buttonVariants[variant],
        buttonSizes[size],
        className
      )}
    >
      {children}
    </Link>
  );
}

/* ------------------------------ Priority badge ----------------------------- */

const priorityStyles: Record<PriorityLevel, { badge: string; dot: string }> = {
  LOW: { badge: "bg-signal-success-bg text-signal-success border-signal-success-border", dot: "bg-signal-success-border" },
  MEDIUM: { badge: "bg-signal-warning-bg text-signal-warning border-signal-warning-border", dot: "bg-signal-warning-border" },
  HIGH: { badge: "bg-signal-danger-bg text-signal-danger border-signal-danger-border", dot: "bg-signal-danger-border" },
};

export function PriorityBadge({ level, className }: { level: PriorityLevel; className?: string }) {
  const s = priorityStyles[level];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold tracking-wide",
        s.badge,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} aria-hidden="true" />
      {level}
    </span>
  );
}

/* --------------------------------- Trend ---------------------------------- */

export function TrendIndicator({
  direction,
  label,
  className,
}: {
  direction: "down" | "up" | "flat";
  label: string;
  className?: string;
}) {
  const styles = {
    down: "text-signal-danger",
    up: "text-signal-success",
    flat: "text-signal-neutral",
  } as const;
  const Icon = direction === "down" ? TrendingDown : direction === "up" ? TrendingUp : Minus;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[13px] font-medium", styles[direction], className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

/* ---------------------------------- Table --------------------------------- */

export function Table({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-x-auto scrollbar-thin", className)}>
      <table role="table" className="w-full border-collapse text-left">{children}</table>
    </div>
  );
}

export function THead({ children }: { children: React.ReactNode }) {
  return (
    <thead role="rowgroup">
      <tr className="border-b border-line bg-inset">
        {children}
      </tr>
    </thead>
  );
}

export function Th({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope="col"
      className={cn(
        "px-3.5 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-accent/90",
        className
      )}
      {...props}
    />
  );
}

export function Tr({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      role="row"
      className={cn("border-b border-line/70 transition-colors last:border-0 hover:bg-raised/60", className)}
      {...props}
    />
  );
}

export function Td({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td role="cell" className={cn("px-3.5 py-4 align-middle text-sm text-copy", className)} {...props} />;
}

/* ------------------------------- Page header ------------------------------ */

export function PageHeader({
  title,
  subtitle,
  right,
  eyebrow,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">{eyebrow}</div>
        )}
        <h1 className="break-words text-3xl font-bold leading-tight tracking-tight text-ink sm:text-[34px]">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm leading-relaxed text-copy">{subtitle}</p>}
      </div>
      {right && <div className="flex flex-wrap items-center gap-2.5">{right}</div>}
    </div>
  );
}

/* ------------------------------ Signal helpers ----------------------------- */

type BadgeTone = "danger" | "warning" | "success" | "info" | "neutral";

const badgeToneStyles: Record<BadgeTone, string> = {
  danger: "border-signal-danger-border bg-signal-danger-bg text-signal-danger",
  warning: "border-signal-warning-border bg-signal-warning-bg text-signal-warning",
  success: "border-signal-success-border bg-signal-success-bg text-signal-success",
  info: "border-signal-info-border bg-signal-info-bg text-signal-info",
  neutral: "border-signal-neutral-border bg-signal-neutral-bg text-signal-neutral",
};

export function SemanticBadge({
  children,
  tone,
  className,
}: {
  children: React.ReactNode;
  tone: BadgeTone;
  className?: string;
}) {
  return (
    <span className={cn(
      "inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1 text-[12px] font-medium leading-4",
      badgeToneStyles[tone],
      className
    )}>
      {children}
    </span>
  );
}

export function SignalChip({ children }: { children: React.ReactNode }) {
  const tone = typeof children === "string" && children.includes("↓") ? "danger" : "neutral";
  return <SemanticBadge tone={tone}>{children}</SemanticBadge>;
}

export function SignalWarningChip({ children }: { children: React.ReactNode }) {
  return (
    <SemanticBadge tone="danger">
      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
      {children}
    </SemanticBadge>
  );
}

/* ------------------------------ Section label ------------------------------ */

export function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("text-[11px] font-semibold uppercase tracking-[0.12em] text-muted", className)}>
      {children}
    </div>
  );
}

/* ------------------------------- Disclaimer ------------------------------- */

export function DisclaimerNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-2 px-5 py-3.5 text-[12.5px] leading-relaxed text-muted", className)}>
      <svg viewBox="0 0 16 16" className="mt-0.5 h-3.5 w-3.5 shrink-0" fill="none" aria-hidden="true">
        <path d="M8 1.5 2 5v3c0 3.2 2.4 5.9 6 6.5 3.6-.6 6-3.3 6-6.5V5L8 1.5Z" stroke="currentColor" strokeWidth="1.2" />
        <path d="M8 5.5v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="8" cy="10.8" r="0.7" fill="currentColor" />
      </svg>
      <span>{children}</span>
    </div>
  );
}
