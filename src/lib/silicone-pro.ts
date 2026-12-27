export const SILICONE_PRO_SLUG = "silicone-pro";
export const SILICONE_PRO_ROUTE = "/product/silicone-pro";
export const SILICONE_PRO_CODE = "SILICONE_PRO";
export const SILICONE_PRO_STORE_NAME = "منتج السيليكون الطبي الفاخر - الإصدار المطور";
export const SILICONE_PRO_COURIER_NAME = "Pack Bien-être S1";
export const SILICONE_PRO_SIZES = Array.from({ length: 13 }, (_, i) => i + 12);
export const SILICONE_PRO_TRUST_BADGE = "توصيل سري 100% — غلاف مغلق بالكامل لا يظهر ما بداخله";

export const SILICONE_PRO_TIERS = [
  { qty: 1, price: 499, label: "باقة واحدة" },
  { qty: 2, price: 829, label: "باقتان" },
  { qty: 3, price: 1150, label: "3 باقات" },
] as const;
export const SILICONE_PRO_PRICE = SILICONE_PRO_TIERS[0].price;
export const SILICONE_PRO_TIER_CENTS: Record<number, number> = Object.fromEntries(
  SILICONE_PRO_TIERS.map(({ qty, price }) => [qty, price * 100]),
);

export const SILICONE_PRO_IMAGES = {
  hero: "/image/silicone-pro/hero.jpeg",
  detail1: "/image/silicone-pro/detail-1.jpeg",
  detail2: "/image/silicone-pro/detail-2.jpeg",
  packaging: "/image/silicone-pro/packaging.jpeg",
} as const;

export const SILICONE_PRO_GALLERY = [
  { id: "hero", kind: "image" as const, label: "الصورة الرئيسية", src: SILICONE_PRO_IMAGES.hero },
  { id: "detail-1", kind: "image" as const, label: "تفاصيل الجودة", src: SILICONE_PRO_IMAGES.detail1 },
  { id: "detail-2", kind: "image" as const, label: "الخامة الطبية", src: SILICONE_PRO_IMAGES.detail2 },
  { id: "packaging", kind: "image" as const, label: "التغليف السري", src: SILICONE_PRO_IMAGES.packaging },
  {
    id: "video",
    kind: "video" as const,
    label: "فيديو المنتج",
    src: "/video/silicone-pro/demo.mp4.mp4",
    poster: SILICONE_PRO_IMAGES.hero,
  },
];

export function isSiliconeProSlug(slug: string | null | undefined) {
  return String(slug || "").trim() === SILICONE_PRO_SLUG;
}

export function isSiliconeProSize(value: unknown): value is number {
  return typeof value === "number" && SILICONE_PRO_SIZES.includes(value);
}

export function siliconeSizeSuffix(size: unknown) {
  return isSiliconeProSize(size) ? ` - ${size}cm` : "";
}

export function siliconeProTierPrice(qty: number) {
  return SILICONE_PRO_TIERS.find((tier) => tier.qty === qty)?.price ?? SILICONE_PRO_PRICE;
}
