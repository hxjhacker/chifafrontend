export type CarrierId =
  | "meta"
  | "quick"
  | "quick-stock"
  | "gooli"
  | "ozon"
  | "forcelog";

export interface CarrierUIConfig {
  id: CarrierId;
  name: string;
  subtitle: string;
  logoSrc?: string;
  /** Matches the exact background of the uploaded logo file */
  logoBg: string;
  logoBorder: string;
  accentClass: string;
  isStock?: boolean;
  isComingSoon?: boolean;
}

export interface CarrierRuntimeState {
  disabled?: boolean;
  loading?: boolean;
  hidden?: boolean;
  /** Force showing quick-stock even if no label string was passed */
  visible?: boolean;
  dispatched?: boolean;
  trackingNumber?: string | null;
  feeLabel?: string | null;
  cityUnmatched?: boolean;
  statusLabel?: string | null;
  subtitleOverride?: string | null;
  disabledReason?: string | null;
}

export interface CarrierPickerOrder {
  id: string;
  ref: string;
  customerName: string;
  city: string;
  totalLabel?: string | null;
  quickStockLabel?: string | null;
}

export const CARRIERS_UI: CarrierUIConfig[] = [
  {
    id: "meta",
    name: "Meta Livraison",
    subtitle: "توصيل وطني · COD",
    logoSrc: "/images/carriers/meta-livraison.png.png",
    logoBg: "#FFFFFF",
    logoBorder: "rgba(255, 255, 255, 0.14)",
    accentClass: "border-sky-500/30 hover:border-sky-400/60",
  },
  {
    id: "quick",
    name: "Quick Livraison",
    subtitle: "إرسال عادي · Ramassage",
    logoSrc: "/images/carriers/quick-livraison.jpg.png",
    logoBg: "#000000",
    logoBorder: "rgba(34, 197, 94, 0.22)",
    accentClass: "border-emerald-500/30 hover:border-emerald-400/60",
  },
  {
    id: "gooli",
    name: "Gooli Express",
    subtitle: "توصيل سريع · COD",
    logoSrc: "/images/carriers/gooli-express.jpg.webp",
    logoBg: "#000000",
    logoBorder: "rgba(56, 189, 248, 0.22)",
    accentClass: "border-cyan-500/30 hover:border-cyan-400/60",
  },
  {
    id: "quick-stock",
    name: "Quick · إرسال من المخزون",
    subtitle: "سحب مباشر من مستودع Quick",
    logoSrc: "/images/carriers/quick-livraison.jpg.png",
    logoBg: "#000000",
    logoBorder: "rgba(16, 185, 129, 0.35)",
    accentClass: "border-emerald-500/40 hover:border-emerald-400/70",
    isStock: true,
  },
  {
    id: "ozon",
    name: "OzonExpress",
    subtitle: "Ramassage · فتح الطرد: ممنوع",
    logoSrc: "/images/carriers/ozonexpress.jpg.png",
    logoBg: "#000000",
    logoBorder: "rgba(239, 68, 68, 0.26)",
    accentClass: "border-red-500/30 hover:border-red-400/60",
  },
  {
    id: "forcelog",
    name: "Forcelog",
    subtitle: "قيد الربط حالياً",
    logoBg: "#141B29",
    logoBorder: "rgba(148, 163, 184, 0.16)",
    accentClass: "border-slate-700/60 hover:border-slate-500/60",
    isComingSoon: true,
  },
];

export function getCarrierUI(id: CarrierId): CarrierUIConfig {
  return CARRIERS_UI.find((c) => c.id === id) ?? CARRIERS_UI[0];
}
