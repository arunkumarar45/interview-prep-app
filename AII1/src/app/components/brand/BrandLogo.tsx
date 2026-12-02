import React from "react";

interface BrandLogoProps {
  variant?: "full" | "symbol" | "compact";
  theme?: "light" | "dark" | "monochrome";
  size?: "sm" | "md" | "lg";
  className?: string;
  showAiBadge?: boolean;
}

export function BrandSymbol({
  className = "w-7 h-7",
  color = "#D96B42",
  stemColor = "#24231F",
}: {
  className?: string;
  color?: string;
  stemColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="InterviewPrep symbol"
    >
      {/* Preparation Pillar "I" */}
      <rect x="13" y="13" width="9" height="38" rx="4.5" fill={stemColor} />
      {/* Articulate Dialogue Loop "P" */}
      <path
        d="M28 13H42C48.0751 13 53 17.9249 53 24C53 30.0751 48.0751 35 42 35H32.5V39.5C32.5 41.9853 30.4853 44 28 44V13Z"
        fill={color}
      />
      {/* Dialogue Aperture */}
      <circle cx="41" cy="24" r="4.5" fill="#FFFFFF" />
    </svg>
  );
}

export function BrandLogo({
  variant = "full",
  theme = "light",
  size = "md",
  className = "",
  showAiBadge = true,
}: BrandLogoProps) {
  const isDark = theme === "dark";
  const stemColor = isDark ? "#FFFFFF" : "#24231F";
  const textColor = isDark ? "text-white" : "text-[#24231F]";
  const terracottaColor = isDark ? "#E27D56" : "#D96B42";

  const sizeClasses = {
    sm: { symbol: "w-6 h-6", text: "text-base", badge: "text-[9px] px-1.5 py-0.5" },
    md: { symbol: "w-7 h-7", text: "text-lg", badge: "text-[10px] px-2 py-0.5" },
    lg: { symbol: "w-9 h-9", text: "text-2xl", badge: "text-xs px-2.5 py-1" },
  }[size];

  if (variant === "symbol") {
    return (
      <BrandSymbol
        className={`${sizeClasses.symbol} ${className}`}
        color={terracottaColor}
        stemColor={stemColor}
      />
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <BrandSymbol
        className={`${sizeClasses.symbol} shrink-0`}
        color={terracottaColor}
        stemColor={stemColor}
      />
      <div className="flex items-center gap-1.5">
        <span
          className={`font-['Plus_Jakarta_Sans'] font-bold tracking-tight ${sizeClasses.text} ${textColor}`}
        >
          Interview<span style={{ color: terracottaColor }}>Prep</span>
        </span>
        {showAiBadge && (
          <span
            className={`font-['JetBrains_Mono'] font-medium rounded-md uppercase tracking-wider ${sizeClasses.badge} ${
              isDark
                ? "bg-white/10 text-white/70 border border-white/15"
                : "bg-[#EFECE6] text-[#66635B] border border-[#E5E0D8]"
            }`}
          >
            AI
          </span>
        )}
      </div>
    </div>
  );
}
