"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, Eye, Loader2, MoreVertical, Pencil, Printer, Repeat2, Trash2, Truck, Wallet } from "lucide-react";
import { shortOrderRef, hasTracking, LABEL_PRINT_HINT, displayTrackingCode, carrierLabel, formatMad, type AdminCarrier, type AdminOrder } from "@/lib/admin";
import { cn } from "@/lib/cn";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import CarrierPickerModal from "@/components/CarrierPickerModal";
import type { CarrierId } from "@/lib/carriers-ui";

type Props = {
  order: AdminOrder;
  shipping: boolean;
  duplicating: boolean;
  refreshingTracking?: boolean;
  onSendCarrier: (order: AdminOrder, carrier: AdminCarrier) => void;
  onSendQuickStock?: (order: AdminOrder) => void;
  onRefreshTracking?: (order: AdminOrder) => void;
  onPrint: (order: AdminOrder) => void;
  onEdit: (order: AdminOrder) => void;
  onView: (order: AdminOrder) => void;
  onDuplicate: (order: AdminOrder) => void;
  onDelete: (order: AdminOrder) => void;
  onTogglePayout?: (order: AdminOrder) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const MENU_WIDTH = 260;
const CARD =
  "w-full py-3.5 px-4 mb-3 rounded-2xl flex items-center justify-between border transition-all text-sm font-semibold disabled:cursor-default disabled:opacity-50";

export function OrderActionsMenu({
  order,
  shipping,
  duplicating,
  refreshingTracking,
  onSendCarrier,
  onSendQuickStock,
  onRefreshTracking,
  onPrint,
  onEdit,
  onView,
  onDuplicate,
  onDelete,
  onTogglePayout,
  open: openProp,
  onOpenChange,
}: Props) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const [carrierPickerOrder, setCarrierPickerOrder] = useState<AdminOrder | null>(null);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches,
  );
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const sent = Boolean(order.meta_livraison_code);
  const canSettlePayout = order.status === "delivered";
  const payoutPaid = canSettlePayout && Boolean(order.team_payout_paid);
  const canPrint = hasTracking(order);
  const canQuickStock = Boolean(order.is_quick_stock && order.quick_product_id);
  const baseDisabled = sent || shipping || order.status === "cancelled" || order.status === "returned";
  const stockButtonDisabled = !canQuickStock || baseDisabled;
  const tracking = displayTrackingCode(order);
  const activeCarrier = (order.carrier || "meta_livraison") as AdminCarrier;
  const cityUnmatched = /غير مطابقة|unmapped|not mapped|city/i.test(String(order.carrier_error || ""));
  const disabledReason = sent
    ? "تم إرسال الطلب مسبقاً"
    : shipping
      ? "جاري الإرسال..."
      : order.status === "cancelled"
        ? "لا يمكن شحن طلبية ملغاة."
        : order.status === "returned"
          ? "لا يمكن شحن طلبية مرتجعة."
          : null;
  const quickStockLabel = canQuickStock
    ? `${order.product_code || order.product_slug} #${order.quick_product_id} · ×${Math.max(1, Number(order.tier_qty) || 1)}`
    : null;
  const dispatchedLabel = sent
    ? `تم الإرسال · ${carrierLabel(activeCarrier)}${tracking ? ` · ${tracking}` : ""}`
    : null;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => setIsMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useLockBodyScroll((open && isMobile) || Boolean(carrierPickerOrder));

  function placeMenu() {
    const btn = btnRef.current;
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const left = Math.min(Math.max(8, r.right - MENU_WIDTH), window.innerWidth - MENU_WIDTH - 8);
    const estimated = 330;
    const openUp = r.bottom + 8 + estimated > window.innerHeight && r.top > estimated;
    const top = openUp ? r.top - 8 - estimated : r.bottom + 6;
    setPos({ top: Math.max(8, top), left });
  }

  function close() {
    setOpen(false);
  }

  function toggle() {
    if (open) {
      close();
      return;
    }
    if (!window.matchMedia("(max-width: 767px)").matches) placeMenu();
    setOpen(true);
  }

  function run(action: () => void) {
    close();
    action();
  }

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      close();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    function onReposition() {
      if (!window.matchMedia("(max-width: 767px)").matches) placeMenu();
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onReposition);
    if (!isMobile) window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", close, true);
    };
  }, [open, isMobile]);

  const trigger = (
    <button
      ref={btnRef}
      type="button"
      aria-haspopup={isMobile ? "dialog" : "menu"}
      aria-expanded={open}
      aria-controls={open ? menuId : undefined}
      title="إجراءات الطلبية"
      onClick={toggle}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold transition",
        "hover:bg-gold hover:text-royal",
        open && "bg-gold text-royal",
      )}
    >
      <MoreVertical className="h-4 w-4" />
    </button>
  );

  const carriersState = {
    meta: {
      disabled: baseDisabled,
      loading: shipping,
      dispatched: sent && activeCarrier === "meta_livraison",
      trackingNumber: sent && activeCarrier === "meta_livraison" ? tracking : null,
      cityUnmatched: cityUnmatched && activeCarrier === "meta_livraison",
      disabledReason,
    },
    quick: {
      disabled: baseDisabled,
      loading: shipping,
      dispatched: sent && activeCarrier === "quick_livraison",
      trackingNumber: sent && activeCarrier === "quick_livraison" ? tracking : null,
      cityUnmatched: cityUnmatched && activeCarrier === "quick_livraison",
      disabledReason,
    },
    "quick-stock": {
      disabled: stockButtonDisabled,
      loading: shipping,
      visible: canQuickStock,
      dispatched: canQuickStock && sent && activeCarrier === "quick_livraison",
      trackingNumber: canQuickStock && sent && activeCarrier === "quick_livraison" ? tracking : null,
      subtitleOverride: canQuickStock ? null : "هذا المنتج ليس من مخزون Quick",
      disabledReason: canQuickStock ? disabledReason : "هذا المنتج ليس من مخزون Quick",
    },
    gooli: {
      disabled: baseDisabled,
      loading: shipping,
      dispatched: sent && activeCarrier === "gooli",
      trackingNumber: sent && activeCarrier === "gooli" ? tracking : null,
      cityUnmatched: cityUnmatched && activeCarrier === "gooli",
      disabledReason,
    },
    ozon: {
      disabled: baseDisabled,
      loading: shipping,
      dispatched: sent && activeCarrier === "ozonexpress",
      trackingNumber: sent && activeCarrier === "ozonexpress" ? tracking : null,
      cityUnmatched: cityUnmatched && activeCarrier === "ozonexpress",
      disabledReason,
    },
    forcelog: {
      loading: false,
    },
  } as const;

  function handleCarrierSelect(carrierId: CarrierId) {
    setCarrierPickerOrder(null);
    switch (carrierId) {
      case "meta":
        onSendCarrier(order, "meta_livraison");
        return;
      case "quick":
        onSendCarrier(order, "quick_livraison");
        return;
      case "quick-stock":
        onSendQuickStock?.(order);
        return;
      case "gooli":
        onSendCarrier(order, "gooli");
        return;
      case "ozon":
        onSendCarrier(order, "ozonexpress");
        return;
      default:
        return;
    }
  }

  const pickerModal = (
    <CarrierPickerModal
      open={Boolean(carrierPickerOrder)}
      onClose={() => setCarrierPickerOrder(null)}
      order={
        carrierPickerOrder
          ? {
              id: carrierPickerOrder.order_id,
              ref: shortOrderRef(carrierPickerOrder.order_id),
              customerName: carrierPickerOrder.full_name,
              city: carrierPickerOrder.shipping_city || carrierPickerOrder.city || "—",
              totalLabel: formatMad(carrierPickerOrder.total),
              quickStockLabel,
            }
          : null
      }
      carriersState={carriersState}
      onSelectCarrier={handleCarrierSelect}
    />
  );

  if (!open) {
    return (
      <div className="relative">
        {trigger}
        {pickerModal}
      </div>
    );
  }

  if (isMobile) {
    return (
      <div className="relative">
        {trigger}
        {createPortal(
          <div className="fixed inset-0 z-[90]">
            <button type="button" aria-label="إغلاق" className="absolute inset-0 bg-black/60" onClick={close} />
            <div
              ref={menuRef}
              id={menuId}
              role="dialog"
              aria-label={`إجراءات لـ ${shortOrderRef(order.order_id)}`}
              dir="rtl"
              className="absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-3xl bg-zinc-950 px-4 pb-6 pt-1 shadow-2xl"
            >
              <div className="mx-auto my-2 h-1.5 w-12 rounded-full bg-zinc-600" />
              <h3 className="mb-4 text-center text-base font-black text-white">
                إجراءات لـ {shortOrderRef(order.order_id)}
              </h3>
              <button
                type="button"
                onClick={() =>
                  run(() => {
                    setCarrierPickerOrder(order);
                  })
                }
                className={cn(CARD, "border-amber-500/40 bg-amber-950/20 text-amber-200 hover:bg-amber-900/30")}
              >
                <span className="min-w-0 flex-1 text-right">
                  <span className="font-semibold">إرسال لشركة التوصيل</span>
                  {dispatchedLabel ? (
                    <span className="mt-0.5 block truncate text-[11px] font-semibold text-emerald-400">
                      {dispatchedLabel}
                    </span>
                  ) : null}
                </span>
                <Truck className="h-5 w-5 shrink-0 text-amber-400" />
              </button>
              <button
                type="button"
                disabled={Boolean(refreshingTracking) || !displayTrackingCode(order)}
                onClick={() => run(() => onRefreshTracking?.(order))}
                className={cn(CARD, "border-cyan-500/40 bg-cyan-950/30 text-cyan-300 hover:bg-cyan-900/40")}
              >
                <span className="min-w-0 flex-1 text-right">تحديث حالة الشحنة</span>
                {refreshingTracking ? <Loader2 className="h-5 w-5 shrink-0 animate-spin" /> : <Truck className="h-5 w-5 shrink-0" />}
              </button>
              <button
                type="button"
                disabled={!canPrint}
                title={canPrint ? "طباعة البوليصة الحرارية" : LABEL_PRINT_HINT}
                onClick={() => {
                  if (!canPrint) return;
                  run(() => onPrint(order));
                }}
                className={cn(CARD, "border-teal-500/30 bg-teal-950/20 text-teal-400 hover:bg-teal-900/30")}
              >
                <span className="min-w-0 flex-1 text-right">
                  طباعة التذكرة / الملصق
                  {!canPrint ? (
                    <span className="mt-0.5 block text-[10px] font-bold text-amber-300">{LABEL_PRINT_HINT}</span>
                  ) : null}
                </span>
                <Printer className="h-5 w-5 shrink-0" />
              </button>
              {onTogglePayout ? (
                <button
                  type="button"
                  disabled={!canSettlePayout}
                  title={canSettlePayout ? undefined : "لا يمكن تعليم الطلبية كمدفوعة قبل التسليم"}
                  onClick={() => {
                    if (!canSettlePayout) return;
                    run(() => onTogglePayout(order));
                  }}
                  className={cn(
                    CARD,
                    !canSettlePayout && "cursor-not-allowed opacity-60",
                    payoutPaid
                      ? "border-amber-500/30 bg-amber-950/20 text-amber-300 hover:bg-amber-900/30"
                      : canSettlePayout
                        ? "border-emerald-500/30 bg-emerald-950/20 text-emerald-300 hover:bg-emerald-900/30"
                        : "border-amber-500/30 bg-amber-950/20 text-amber-300",
                  )}
                >
                  <span>
                    {!canSettlePayout ? "غير مدفوع حتى التسليم" : payoutPaid ? "تعليم كغير مدفوعة" : "تعليم كمدفوعة"}
                  </span>
                  <Wallet className="h-5 w-5 shrink-0" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => run(() => onEdit(order))}
                className={cn(CARD, "border-blue-500/30 bg-blue-950/20 text-blue-400 hover:bg-blue-900/30")}
              >
                <span>تعديل الطلبية</span>
                <Pencil className="h-5 w-5 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => run(() => onView(order))}
                className={cn(CARD, "border-sky-500/30 bg-sky-950/20 text-sky-400 hover:bg-sky-900/30")}
              >
                <span>عرض التفاصيل</span>
                <Eye className="h-5 w-5 shrink-0" />
              </button>
              <button
                type="button"
                disabled={duplicating}
                onClick={() => run(() => onDuplicate(order))}
                className={cn(CARD, "border-indigo-500/30 bg-indigo-950/20 text-indigo-400 hover:bg-indigo-900/30")}
              >
                <span>تكرار الطلبية</span>
                {duplicating ? <Loader2 className="h-5 w-5 shrink-0 animate-spin" /> : <Repeat2 className="h-5 w-5 shrink-0" />}
              </button>
              <button
                type="button"
                onClick={() => run(() => onDelete(order))}
                className={cn(CARD, "border-rose-500/30 bg-rose-950/20 text-rose-400 hover:bg-rose-900/30")}
              >
                <span>حذف الطلبية</span>
                <Trash2 className="h-5 w-5 shrink-0" />
              </button>
              <button
                type="button"
                onClick={close}
                className="mx-auto mt-2 block rounded-2xl border border-zinc-700 bg-zinc-900 px-8 py-2 text-sm text-zinc-300"
              >
                إغلاق
              </button>
            </div>
          </div>,
          document.body,
        )}
        {pickerModal}
      </div>
    );
  }

  return (
    <div className="relative">
      {trigger}
      {createPortal(
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          dir="ltr"
          style={{ top: pos.top, left: pos.left, width: MENU_WIDTH }}
          className="fixed z-[90] overflow-hidden rounded-2xl border border-gold/25 bg-white py-1.5 shadow-luxury dark:border-gold/20 dark:bg-cardDark"
        >
          <MenuItem
            onSelect={() =>
              run(() => {
                setCarrierPickerOrder(order);
              })
            }
          >
            <Truck className="h-4 w-4 shrink-0 text-amber-400" />
            <span className="min-w-0 flex-1 text-left">
              <span className="block font-semibold">إرسال لشركة التوصيل</span>
              {dispatchedLabel ? (
                <span className="mt-0.5 block truncate text-[11px] text-emerald-500 dark:text-emerald-400">
                  {dispatchedLabel}
                </span>
              ) : null}
            </span>
          </MenuItem>
          <MenuItem disabled={Boolean(refreshingTracking) || !displayTrackingCode(order)} onSelect={() => run(() => onRefreshTracking?.(order))}>
            {refreshingTracking ? <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cyan-500" /> : <Truck className="h-4 w-4 shrink-0 text-cyan-500" />}
            تحديث حالة الشحنة
          </MenuItem>
          <MenuItem
            disabled={!canPrint}
            title={canPrint ? "طباعة التذكرة / الملصق" : LABEL_PRINT_HINT}
            onSelect={() => {
              if (!canPrint) return;
              run(() => onPrint(order));
            }}
          >
            <Printer className="h-4 w-4 shrink-0 text-emerald-500" />
            <span className="min-w-0 flex-1 text-left">
              طباعة التذكرة / الملصق
              {!canPrint ? (
                <span className="mt-0.5 block text-[10px] font-bold leading-4 text-amber-600 dark:text-amber-300">
                  {LABEL_PRINT_HINT}
                </span>
              ) : null}
            </span>
          </MenuItem>
          {onTogglePayout ? (
            <MenuItem
              disabled={!canSettlePayout}
              title={canSettlePayout ? undefined : "لا يمكن تعليم الطلبية كمدفوعة قبل التسليم"}
              onSelect={() => {
                if (!canSettlePayout) return;
                run(() => onTogglePayout(order));
              }}
            >
              <Wallet className={cn("h-4 w-4 shrink-0", payoutPaid || !canSettlePayout ? "text-amber-500" : "text-emerald-500")} />
              {!canSettlePayout ? "Non payé avant livraison" : payoutPaid ? "Marquer non payé" : "Marquer payé"}
            </MenuItem>
          ) : null}
          <MenuItem onSelect={() => run(() => onEdit(order))}>
            <Pencil className="h-4 w-4 shrink-0 text-gold" />
            تعديل الطلبية
          </MenuItem>
          <MenuItem onSelect={() => run(() => onView(order))}>
            <Eye className="h-4 w-4 shrink-0 text-sky-500" />
            عرض التفاصيل
          </MenuItem>
          <MenuItem disabled={duplicating} onSelect={() => run(() => onDuplicate(order))}>
            {duplicating ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-violet-400" />
            ) : (
              <Repeat2 className="h-4 w-4 shrink-0 text-violet-500" />
            )}
            تكرار الطلبية
          </MenuItem>
          <div className="my-1 border-t border-gold/15" />
          <MenuItem danger onSelect={() => run(() => onDelete(order))}>
            <Trash2 className="h-4 w-4 shrink-0" />
            حذف الطلبية
          </MenuItem>
        </div>,
        document.body,
      )}
      {pickerModal}
    </div>
  );
}

function MenuItem({
  children,
  onSelect,
  disabled,
  danger,
  title,
}: {
  children: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  danger?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      title={title}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-2.5 px-3 py-2.5 text-left text-[13px] font-bold transition",
        danger
          ? "text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
          : "text-royal hover:bg-gold/10 dark:text-slate-100",
        disabled && "cursor-not-allowed opacity-55 hover:bg-transparent",
      )}
    >
      {children}
    </button>
  );
}
