import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { SiliconeProProductPage } from "@/components/silicone/SiliconeProProductPage";
import {
  SILICONE_PRO_IMAGES,
  SILICONE_PRO_ROUTE,
  SILICONE_PRO_STORE_NAME,
} from "@/lib/silicone-pro";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const description =
  "منتج السيليكون الطبي الفاخر - الإصدار المطور. سيليكون طبي آمن وجودة عالية، مع توصيل سري 100% وغلاف مغلق بالكامل. الدفع عند الاستلام.";

export const metadata: Metadata = {
  title: SILICONE_PRO_STORE_NAME,
  description,
  alternates: { canonical: `${SITE_URL}${SILICONE_PRO_ROUTE}` },
  openGraph: {
    type: "website",
    locale: "ar_MA",
    url: `${SITE_URL}${SILICONE_PRO_ROUTE}`,
    siteName: SITE_NAME,
    title: `${SILICONE_PRO_STORE_NAME} | ${SITE_NAME}`,
    description,
    images: [{ url: SILICONE_PRO_IMAGES.hero, width: 719, height: 960, alt: SILICONE_PRO_STORE_NAME }],
  },
};

export default function SiliconeProRoutePage() {
  // Only publish sources that exist, so empty review slots never request a missing file.
  const reviews = [
    { id: "review-1", name: "يوسف", city: "الدار البيضاء" },
    { id: "review-2", name: "أمين", city: "الرباط" },
    { id: "review-3", name: "كريم", city: "مراكش" },
  ].map((review) => ({
    ...review,
    sources: ["mp3", "ogg"]
      .map((ext) => `/audio/reviews/${review.id}.${ext}`)
      .filter((src) => existsSync(join(process.cwd(), "public", src))),
  }));
  return <SiliconeProProductPage reviews={reviews} />;
}
