"use client";

import React, { useState } from "react";
import type { CarrierUIConfig } from "@/lib/carriers-ui";

interface CarrierLogoProps {
  carrier: CarrierUIConfig;
  variant?: "banner" | "compact";
  className?: string;
}

/**
 * Fallback mark + wordmark using pure HTML/CSS (dir="ltr") and geometry-only SVGs
 * (zero <text> tags inside <svg>) so logos never clip or overlap if an image file is missing.
 */
function FallbackWordmark({ carrier, compact }: { carrier: CarrierUIConfig; compact: boolean }) {
  const textSize = compact ? "text-xs" : "text-base";
  const iconSize = compact ? "h-5 w-5" : "h-7 w-7";

  switch (carrier.id) {
    case "meta":
      return (
        <div dir="ltr" className="flex items-center justify-center gap-2 select-none">
          <svg viewBox="0 0 36 30" className={iconSize} fill="none" aria-hidden="true">
            <rect width="36" height="30" rx="9" fill="#007BFF" />
            <path
              d="M8 18c4 4 10 4 15-1l2.5-2.5M25.5 14.5h-4.5M25.5 14.5V19"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className={`${textSize} font-extrabold tracking-tight text-slate-900`}>
            meta<span className="text-[#007BFF]">livraison</span>
          </span>
        </div>
      );

    case "quick":
    case "quick-stock":
      return (
        <div dir="ltr" className="flex items-center justify-center gap-2 select-none">
          <svg viewBox="0 0 32 32" className={iconSize} fill="none" aria-hidden="true">
            <path
              d="M16 4 5 10v12l11 6 11-6V10L16 4Z"
              stroke="#1E5EA8"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M5 10l11 6 11-6M16 16v12" stroke="#1E5EA8" strokeWidth="2.2" />
            <path d="M12 21l6 4" stroke="#22C55E" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
          <div className="flex flex-col leading-none">
            <span className={`${textSize} font-extrabold text-[#2563EB]`}>Quick Livraison</span>
            {!compact && (
              <span className="mt-0.5 text-[10px] font-semibold text-[#22C55E]">
                We Are Every Where
              </span>
            )}
          </div>
        </div>
      );

    case "gooli":
      return (
        <div dir="ltr" className="flex flex-col items-center justify-center leading-none select-none">
          <div className="flex items-center gap-0.5 font-black tracking-tight">
            <span className={`${compact ? "text-sm" : "text-2xl"} text-[#2196F3]`}>GL</span>
            <span
              className={`${compact ? "h-3.5 w-3.5 border-[3px]" : "h-5 w-5 border-[4px]"} rounded-full border-[#FACC15]`}
            />
            <span className={`${compact ? "text-sm" : "text-2xl"} text-[#2196F3]`}>W</span>
          </div>
          {!compact && (
            <span className="mt-0.5 text-[10px] font-bold tracking-[0.22em] text-slate-400">
              EXPRESS
            </span>
          )}
        </div>
      );

    case "ozon":
      return (
        <div dir="ltr" className="flex items-center justify-center gap-2 select-none">
          <svg viewBox="0 0 36 30" className={iconSize} fill="none" aria-hidden="true">
            <path d="M11 10 24 6l8 9-11 10-10-8V10Z" fill="#E11D48" />
            <path d="M4 9c5 0 8 3 9 7-4 1-7 0-9-7Z" fill="#52525B" />
          </svg>
          <div className="flex flex-col leading-none">
            <span className={`${textSize} font-black tracking-wider text-zinc-200`}>OZON</span>
            <span className="text-[10px] font-extrabold tracking-[0.18em] text-[#E11D48]">
              EXPRESS
            </span>
          </div>
        </div>
      );

    case "forcelog":
    default:
      return (
        <div dir="ltr" className="flex items-center justify-center gap-2 opacity-65 select-none">
          <span
            className={`${compact ? "h-6 w-6 text-xs" : "h-8 w-8 text-sm"} flex items-center justify-center rounded-lg border border-slate-600/60 bg-slate-800/80 font-black text-slate-400`}
          >
            F
          </span>
          <span className={`${textSize} font-bold tracking-wide text-slate-400`}>Forcelog</span>
        </div>
      );
  }
}

export default function CarrierLogo({
  carrier,
  variant = "banner",
  className = "",
}: CarrierLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const compact = variant === "compact";
  const showImage = Boolean(carrier.logoSrc) && !imgFailed;

  return (
    <div
      style={{
        backgroundColor: carrier.logoBg,
        borderColor: carrier.logoBorder,
      }}
      className={[
        "relative flex items-center justify-center overflow-hidden border",
        compact ? "h-12 w-24 shrink-0 rounded-lg p-1.5" : "h-20 w-full rounded-xl p-2.5",
        carrier.isComingSoon ? "grayscale" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {showImage ? (
        <img
          src={carrier.logoSrc}
          alt={carrier.name}
          loading="eager"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain select-none"
          draggable={false}
        />
      ) : (
        <FallbackWordmark carrier={carrier} compact={compact} />
      )}
    </div>
  );
}
