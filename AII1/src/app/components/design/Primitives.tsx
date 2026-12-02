import React from "react";
import { AlertCircle, CheckCircle2, Info, Loader2 } from "lucide-react";

/**
 * Editorial Design System Primitives — InterviewPrep AI
 * Palette: Warm Off-White (#F4F1EA), Charcoal (#24231F), Terracotta Accent (#D96B42), Paper White (#FFFFFF)
 */

export function Btn({
  children,
  onClick,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  id,
  type = "button",
  title,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: "primary" | "charcoal" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  id?: string;
  type?: "button" | "submit" | "reset";
  title?: string;
  ariaLabel?: string;
}) {
  const variants: Record<string, string> = {
    primary:
      "bg-[#D96B42] hover:bg-[#C2572F] text-white border border-[#C2572F]/20 shadow-xs",
    charcoal:
      "bg-[#24231F] hover:bg-[#3A3832] text-[#F4F1EA] border border-[#24231F] shadow-xs",
    secondary:
      "bg-white hover:bg-[#FAF8F5] text-[#24231F] border border-[#D8D2C8] hover:border-[#C0BAAF]",
    ghost:
      "bg-transparent hover:bg-[#EFECE6] text-[#66635B] hover:text-[#24231F] border border-transparent",
    danger:
      "bg-[#FCEEEE] hover:bg-[#F9DFDE] text-[#B3261E] border border-[#F0C6C4]",
  };

  const sizes: Record<string, string> = {
    sm: "px-3.5 py-1.5 text-xs rounded-lg",
    md: "px-4.5 py-2.5 text-sm rounded-lg",
    lg: "px-6 py-3 text-sm rounded-xl",
  };

  return (
    <button
      id={id}
      type={type}
      title={title}
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-['Plus_Jakarta_Sans'] font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B42] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F1EA] ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Panel({
  children,
  className = "",
  tone = "paper",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "paper" | "linen" | "subtle";
}) {
  const tones = {
    paper: "bg-white border border-[#E5E0D8]",
    linen: "bg-[#FAF8F5] border border-[#E5E0D8]",
    subtle: "bg-[#EFECE6]/70 border border-[#E5E0D8]",
  };
  return <div className={`rounded-xl ${tones[tone]} ${className}`}>{children}</div>;
}

export function Tag({
  children,
  variant = "neutral",
  className = "",
}: {
  children: React.ReactNode;
  variant?: "neutral" | "accent" | "success" | "warning" | "danger";
  className?: string;
}) {
  const variants = {
    neutral: "bg-[#EFECE6] text-[#4A473F] border-[#E5E0D8]",
    accent: "bg-[#FDF3EF] text-[#B84E28] border-[#F3CFC0]",
    success: "bg-[#EEF6F1] text-[#1E6B43] border-[#C5DEC9]",
    warning: "bg-[#FDF6EA] text-[#9A5B13] border-[#EAD6B0]",
    danger: "bg-[#FCEEEE] text-[#B3261E] border-[#F0C6C4]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-md border font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function ScoreBar({
  label,
  value,
  tone = "accent",
}: {
  label: string;
  value: number;
  tone?: "accent" | "success" | "charcoal" | "warning" | "danger";
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const barColors = {
    accent: "bg-[#D96B42]",
    success: "bg-[#1E6B43]",
    charcoal: "bg-[#24231F]",
    warning: "bg-[#B26A00]",
    danger: "bg-[#B3261E]",
  };
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-[#66635B] font-medium">{label}</span>
        <span className="text-[#24231F] font-semibold font-['JetBrains_Mono']">
          {clamped}%
        </span>
      </div>
      <div className="h-2 bg-[#EFECE6] rounded-full overflow-hidden">
        <div
          className={`h-full ${barColors[tone]} rounded-full transition-all duration-500`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function ScoreRing({
  score,
  total,
  size = "md",
}: {
  score: number;
  total: number;
  size?: "sm" | "md";
}) {
  const pct = total > 0 ? Math.min(100, Math.max(0, Math.round((score / total) * 100))) : 0;
  const r = size === "sm" ? 30 : 48;
  const dim = size === "sm" ? 76 : 124;
  const cx = dim / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const strokeColor =
    pct >= 80 ? "#1E6B43" : pct >= 60 ? "#D96B42" : "#B3261E";

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: dim, height: dim }}
    >
      <svg width={dim} height={dim} className="-rotate-90" aria-hidden="true">
        <circle
          cx={cx}
          cy={cx}
          r={r}
          strokeWidth={size === "sm" ? 6 : 8}
          stroke="#EFECE6"
          fill="none"
        />
        <circle
          cx={cx}
          cy={cx}
          r={r}
          strokeWidth={size === "sm" ? 6 : 8}
          stroke={strokeColor}
          fill="none"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.7s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center text-center">
        <span
          className={`font-bold font-['JetBrains_Mono'] text-[#24231F] ${
            size === "sm" ? "text-sm" : "text-2xl"
          }`}
        >
          {total === 100 ? `${pct}%` : `${score}/${total}`}
        </span>
        {total !== 100 && (
          <span className="text-[11px] text-[#66635B] font-medium">{pct}%</span>
        )}
      </div>
    </div>
  );
}

export function InlineAlert({
  type = "error",
  title,
  message,
  action,
  className = "",
}: {
  type?: "error" | "warning" | "success" | "info";
  title?: string;
  message: string;
  action?: React.ReactNode;
  className?: string;
}) {
  const styles = {
    error: "bg-[#FCEEEE] border-[#F0C6C4] text-[#8E1C16]",
    warning: "bg-[#FDF6EA] border-[#EAD6B0] text-[#7D490D]",
    success: "bg-[#EEF6F1] border-[#C5DEC9] text-[#185636]",
    info: "bg-[#FAF8F5] border-[#D8D2C8] text-[#24231F]",
  };
  const icons = {
    error: <AlertCircle className="w-4 h-4 text-[#B3261E] shrink-0 mt-0.5" />,
    warning: <AlertCircle className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" />,
    success: <CheckCircle2 className="w-4 h-4 text-[#1E6B43] shrink-0 mt-0.5" />,
    info: <Info className="w-4 h-4 text-[#66635B] shrink-0 mt-0.5" />,
  };

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 px-4 py-3 rounded-lg border text-sm ${styles[type]} ${className}`}
    >
      {icons[type]}
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <p className="leading-relaxed text-xs sm:text-sm">{message}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="py-10 px-6 text-center rounded-xl border border-dashed border-[#D8D2C8] bg-[#FAF8F5]">
      {icon && <div className="mb-3 flex justify-center text-[#8C887E]">{icon}</div>}
      <p className="text-sm font-semibold text-[#24231F]">{title}</p>
      <p className="text-xs text-[#66635B] max-w-md mx-auto mt-1.5 leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-4 flex justify-center gap-2">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-10 text-sm text-[#66635B]">
      <Loader2 className="w-4 h-4 animate-spin text-[#D96B42]" />
      <span>{label}</span>
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  right,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E5E0D8] ${className}`}
    >
      <div>
        {eyebrow && (
          <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl sm:text-[28px] font-bold text-[#24231F] tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-[#66635B] mt-1 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {right && <div className="shrink-0 flex items-center gap-2.5">{right}</div>}
    </div>
  );
}

export const FIELD_CLASS =
  "w-full px-3.5 py-2.5 bg-white border border-[#D8D2C8] rounded-lg text-sm text-[#24231F] placeholder:text-[#8C887E] focus:outline-none focus:border-[#D96B42] focus:ring-2 focus:ring-[#D96B42]/15 transition-colors";
