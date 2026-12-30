"use client";

import React, { useEffect, useState } from "react";
import {
  CARRIERS_UI,
  type CarrierId,
  type CarrierPickerOrder,
  type CarrierRuntimeState,
  type CarrierUIConfig,
} from "@/lib/carriers-ui";
import CarrierLogo from "@/components/CarrierLogo";

type FilterTab = "all" | "available" | "stock";
type ViewMode = "grid" | "list";

export interface CarrierPickerModalProps {
  open: boolean;
  onClose: () => void;
  order: CarrierPickerOrder | null;
  carriersState?: Partial<Record<CarrierId, CarrierRuntimeState>>;
  onSelectCarrier: (carrierId: CarrierId) => void | Promise<void>;
}

export default function CarrierPickerModal({
  open,
  onClose,
  order,
  carriersState,
  onSelectCarrier,
}: CarrierPickerModalProps) {
  const [filter, setFilter] = useState<FilterTab>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showComingSoon, setShowComingSoon] = useState(false);

  useEffect(() => {
    if (!open) {
      setShowComingSoon(false);
      setFilter("all");
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showComingSoon) {
          setShowComingSoon(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, showComingSoon, onClose]);

  if (!open || !order) return null;

  const isAnyLoading = Object.values(carriersState ?? {}).some((s) => s?.loading);

  const visibleCarriers = CARRIERS_UI.filter((carrier) => {
    const state = carriersState?.[carrier.id];
    if (state?.hidden) return false;

    if (filter === "available") {
      return !carrier.isComingSoon && !state?.disabled;
    }
    if (filter === "stock") {
      return Boolean(carrier.isStock);
    }
    if (carrier.isStock && !order.quickStockLabel && !state?.subtitleOverride && !state?.visible) {
      return false;
    }
    return true;
  });

  const handleCardClick = (carrier: CarrierUIConfig) => {
    if (carrier.isComingSoon) {
      setShowComingSoon(true);
      return;
    }
    const state = carriersState?.[carrier.id];
    if (state?.disabled || state?.dispatched || state?.loading || isAnyLoading) {
      return;
    }
    void onSelectCarrier(carrier.id);
  };

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="carrier-picker-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (showComingSoon) setShowComingSoon(false);
          else onClose();
        }
      }}
    >
      {/* Strictly contained modal shell so footer never overflows */}
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700/70 bg-[#0D1526] text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="shrink-0 border-b border-slate-800/90 px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="carrier-picker-title"
                className="flex items-center gap-2 text-base font-bold text-white sm:text-lg"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 shrink-0 text-amber-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
                  <path d="M15 18H9" />
                  <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
                  <circle cx="17" cy="18" r="2" />
                  <circle cx="7" cy="18" r="2" />
                </svg>
                <span>إرسال لشركة التوصيل</span>
              </h2>

              <div className="mt-2 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-slate-700/70 bg-slate-900/70 px-3 py-1 text-xs">
                <span dir="ltr" className="font-mono font-semibold text-white">
                  {order.ref}
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-slate-200">{order.customerName}</span>
                <span className="text-slate-600">·</span>
                <span className="font-medium text-amber-400">{order.city}</span>
                {order.totalLabel && (
                  <>
                    <span className="text-slate-600">·</span>
                    <span className="font-semibold text-emerald-400">{order.totalLabel}</span>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/70 bg-slate-900/60 text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Filter & View Controls */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: "الكل" },
                  { id: "available", label: "متاحة" },
                  { id: "stock", label: "من المخزون" },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={[
                      "rounded-full border px-3.5 py-1 text-xs font-semibold transition",
                      active
                        ? "border-amber-400/70 bg-amber-400/15 text-amber-300"
                        : "border-slate-700/70 bg-slate-900/50 text-slate-300 hover:border-slate-500",
                    ].join(" ")}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-700/70 bg-slate-900/70 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={[
                  "rounded-lg px-3 py-1 font-semibold transition",
                  viewMode === "grid"
                    ? "bg-amber-400/15 text-amber-300"
                    : "text-slate-400 hover:text-slate-200",
                ].join(" ")}
              >
                شبكة
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={[
                  "rounded-lg px-3 py-1 font-semibold transition",
                  viewMode === "list"
                    ? "bg-amber-400/15 text-amber-300"
                    : "text-slate-400 hover:text-slate-200",
                ].join(" ")}
              >
                قائمة
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {visibleCarriers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 p-6 text-center text-sm text-slate-400">
              {filter === "stock"
                ? "لا يوجد مخزون مطابق لهذه الطلبية حالياً."
                : "لا توجد شركات توصيل متاحة حالياً."}
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visibleCarriers.map((carrier) => {
                const state = carriersState?.[carrier.id];
                const isComingSoon = Boolean(carrier.isComingSoon);
                const isDispatched = Boolean(state?.dispatched);
                const isLoading = Boolean(state?.loading);
                const isBlocked =
                  !isComingSoon && (Boolean(state?.disabled) || isDispatched || isAnyLoading);

                return (
                  <button
                    key={carrier.id}
                    type="button"
                    aria-disabled={isComingSoon || isBlocked}
                    onClick={() => handleCardClick(carrier)}
                    className={[
                      "group flex flex-col rounded-2xl border bg-[#111B2E] p-3 text-right transition",
                      isComingSoon
                        ? "cursor-pointer border-slate-700/50 opacity-55 hover:opacity-80"
                        : isDispatched
                          ? "cursor-default border-emerald-500/45 bg-emerald-950/15"
                          : isBlocked
                            ? "cursor-not-allowed border-slate-800 opacity-55"
                            : `${carrier.accentClass} cursor-pointer hover:bg-[#152238]`,
                    ].join(" ")}
                  >
                    {/* Pure full-width logo showcase banner (NO overlaid badges) */}
                    <CarrierLogo carrier={carrier} variant="banner" />

                    {/* Details */}
                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-white">{carrier.name}</span>
                          {isComingSoon && (
                            <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                              قريباً
                            </span>
                          )}
                          {isDispatched && (
                            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                              ✓ تم الإرسال
                            </span>
                          )}
                          {!isDispatched && state?.cityUnmatched && (
                            <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                              مدينة غير مطابقة
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {state?.subtitleOverride ?? state?.disabledReason ?? carrier.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Single-line SKU chip below logo for Quick stock */}
                    {carrier.isStock && order.quickStockLabel && (
                      <div className="mt-2 flex">
                        <span
                          dir="ltr"
                          className="inline-flex max-w-full items-center truncate rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold whitespace-nowrap text-emerald-300"
                        >
                          {order.quickStockLabel}
                        </span>
                      </div>
                    )}

                    {/* Tracking chip if dispatched */}
                    {isDispatched && state?.trackingNumber && (
                      <div className="mt-2 flex">
                        <span
                          dir="ltr"
                          className="inline-flex max-w-full items-center truncate rounded-lg border border-emerald-500/30 bg-slate-900/70 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300"
                        >
                          {state.trackingNumber}
                        </span>
                      </div>
                    )}

                    {/* Card footer */}
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-xs">
                      <span className="text-slate-400">
                        {isComingSoon
                          ? "قريباً"
                          : state?.statusLabel ??
                            state?.feeLabel ??
                            (carrier.isStock ? "من المخزون" : "جاهز")}
                      </span>

                      <span
                        className={[
                          "font-bold",
                          isComingSoon
                            ? "text-slate-400"
                            : isDispatched
                              ? "text-emerald-400"
                              : isLoading
                                ? "text-amber-300"
                                : isBlocked
                                  ? "text-slate-500"
                                  : "text-amber-400 group-hover:text-amber-300",
                        ].join(" ")}
                      >
                        {isComingSoon
                          ? "اضغط للمعلومات"
                          : isDispatched
                            ? "تم الإرسال"
                            : isLoading
                              ? "جاري الإرسال..."
                              : isBlocked
                                ? "غير متاح"
                                : "اختيار وإرسال ←"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {visibleCarriers.map((carrier) => {
                const state = carriersState?.[carrier.id];
                const isComingSoon = Boolean(carrier.isComingSoon);
                const isDispatched = Boolean(state?.dispatched);
                const isLoading = Boolean(state?.loading);
                const isBlocked =
                  !isComingSoon && (Boolean(state?.disabled) || isDispatched || isAnyLoading);

                return (
                  <button
                    key={carrier.id}
                    type="button"
                    aria-disabled={isComingSoon || isBlocked}
                    onClick={() => handleCardClick(carrier)}
                    className={[
                      "group flex w-full items-center gap-3 rounded-xl border bg-[#111B2E] p-2.5 text-right transition",
                      isComingSoon
                        ? "cursor-pointer border-slate-700/50 opacity-55 hover:opacity-80"
                        : isDispatched
                          ? "cursor-default border-emerald-500/45 bg-emerald-950/15"
                          : isBlocked
                            ? "cursor-not-allowed border-slate-800 opacity-55"
                            : `${carrier.accentClass} cursor-pointer hover:bg-[#152238]`,
                    ].join(" ")}
                  >
                    <CarrierLogo carrier={carrier} variant="compact" />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-bold text-white">
                          {carrier.name}
                        </span>
                        {isComingSoon && (
                          <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                            قريباً
                          </span>
                        )}
                        {isDispatched && (
                          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                            ✓ تم الإرسال
                          </span>
                        )}
                        {!isDispatched && state?.cityUnmatched && (
                          <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                            مدينة غير مطابقة
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {carrier.isStock && order.quickStockLabel
                          ? order.quickStockLabel
                          : isDispatched && state?.trackingNumber
                            ? state.trackingNumber
                            : (state?.subtitleOverride ?? state?.disabledReason ?? carrier.subtitle)}
                      </p>
                    </div>

                    <div className="shrink-0 text-left text-xs">
                      {state?.feeLabel && !isComingSoon && (
                        <div className="mb-0.5 text-[11px] text-slate-400">{state.feeLabel}</div>
                      )}
                      <span
                        className={[
                          "font-bold whitespace-nowrap",
                          isComingSoon
                            ? "text-slate-400"
                            : isDispatched
                              ? "text-emerald-400"
                              : isLoading
                                ? "text-amber-300"
                                : isBlocked
                                  ? "text-slate-500"
                                  : "text-amber-400 group-hover:text-amber-300",
                        ].join(" ")}
                      >
                        {isComingSoon
                          ? "قريباً"
                          : isDispatched
                            ? "مرسل"
                            : isLoading
                              ? "جاري..."
                              : isBlocked
                                ? "غير متاح"
                                : "إرسال ←"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Contained Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-800/90 bg-slate-950/40 px-4 py-3 sm:px-5">
          <span className="text-[11px] text-slate-400">
            الشعارات تُقرأ من{" "}
            <code dir="ltr" className="rounded bg-slate-900 px-1.5 py-0.5 text-sky-300">
              /public/images/carriers
            </code>
          </span>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
          >
            إغلاق
          </button>
        </div>

        {/* Centered Forcelog Coming-Soon Mini-Popup */}
        {showComingSoon && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-[2px]"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowComingSoon(false);
            }}
          >
            <div className="w-full max-w-xs rounded-2xl border border-slate-700 bg-[#0F172A] p-5 text-center shadow-2xl">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/35 bg-amber-500/10 text-amber-300">
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-white">قريباً</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                شركة <strong className="text-white">Forcelog</strong> ما زالت قيد الربط حالياً.
                ستكون متاحة للإرسال المباشر قريباً.
              </p>
              <button
                type="button"
                onClick={() => setShowComingSoon(false)}
                className="mt-4 w-full rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
