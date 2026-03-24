// Brand UI primitives — all follow Diwan Advisory Brand Guidelines v1.0

import React from "react";

// ─── Section Tag (tracked uppercase Jost label) ─────────────
export function Tag({
  children,
  color = "gold",
}: {
  children: React.ReactNode;
  color?: "gold" | "mist" | "forest";
}) {
  const colorMap = {
    gold: "text-gold",
    mist: "text-mist",
    forest: "text-forest",
  };
  return (
    <span
      className={`font-body text-[0.62rem] font-light tracking-[0.28em] uppercase ${colorMap[color]}`}
    >
      {children}
    </span>
  );
}

// ─── Gold Hairline Rule (44px × 1px) ────────────────────────
export function GoldRule() {
  return <div className="w-[44px] h-[1px] bg-gold my-[18px]" />;
}

// ─── Status Badge ───────────────────────────────────────────
export function Badge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    complete: "bg-forest/[0.08] text-forest border-forest/[0.15]",
    draft: "bg-gold/[0.08] text-gold border-gold/20",
    generating: "bg-gold/[0.08] text-gold border-gold/20",
    indexed: "bg-forest/[0.08] text-forest border-forest/[0.15]",
    processing: "bg-gold/[0.08] text-gold border-gold/20",
    error: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <span
      className={`font-body text-[0.6rem] font-light tracking-[0.14em] uppercase px-2.5 py-[3px] rounded-brand border ${
        styles[status] || styles.draft
      }`}
    >
      {status}
    </span>
  );
}

// ─── Button (Primary / Ghost) ───────────────────────────────
export function Button({
  children,
  variant = "primary",
  disabled = false,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const base =
    "font-body text-[0.72rem] font-light tracking-[0.15em] uppercase rounded-brand inline-flex items-center gap-2 transition-all";

  const variants = {
    primary: disabled
      ? "bg-cream-dark text-mist cursor-not-allowed opacity-50 px-8 py-[14px]"
      : "bg-forest text-cream hover:bg-forest-mid cursor-pointer px-8 py-[14px]",
    ghost: disabled
      ? "border border-cream-dark text-mist cursor-not-allowed opacity-50 px-6 py-[12px]"
      : "border border-forest text-forest hover:bg-forest/[0.04] cursor-pointer px-6 py-[12px]",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

// ─── Page Title (Cormorant Garamond Light + italic gold emphasis) ─
export function PageTitle({
  children,
  emphasis,
}: {
  children: React.ReactNode;
  emphasis?: string;
}) {
  return (
    <h1 className="font-display text-[clamp(2rem,3.5vw,3.2rem)] font-light leading-[1.12] text-forest mt-3.5">
      {children}
      {emphasis && <em className="text-gold italic"> {emphasis}</em>}
    </h1>
  );
}

// ─── Card (white, 1px border, 2px radius, no shadow) ────────
export function Card({
  children,
  className = "",
  hover = false,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-brand border border-cream-dark ${
        hover
          ? "hover:border-forest-mid cursor-pointer transition-colors"
          : ""
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

// ─── Value Card (left gold border, cream bg) ────────────────
export function ValueCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-l-[3px] border-gold bg-cream rounded-brand p-4">
      {children}
    </div>
  );
}
