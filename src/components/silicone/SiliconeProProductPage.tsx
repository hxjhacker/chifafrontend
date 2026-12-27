"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, ShieldCheck, Truck } from "lucide-react";
import { TrackPageView } from "@/components/TrackPageView";
import { waLink, WhatsAppIcon } from "@/components/Chrome";
import { submitOrder } from "@/lib/api";
import { isTenDigitMaPhone } from "@/lib/phone";
import { scrollToOrderFields } from "@/lib/scroll";
import {
  isSiliconeProSize,
  SILICONE_PRO_COURIER_NAME,
  SILICONE_PRO_GALLERY,
  SILICONE_PRO_PRICE,
  SILICONE_PRO_SIZES,
  SILICONE_PRO_SLUG,
  SILICONE_PRO_STORE_NAME,
  SILICONE_PRO_TIERS,
  SILICONE_PRO_TRUST_BADGE,
  siliconeProTierPrice,
} from "@/lib/silicone-pro";
import { clickIds, newEventId, trackFunnel, trackPurchaseOnce } from "@/lib/tracking";
import { SiliconeProSections } from "./SiliconeProSections";
import type { VoiceReview } from "./VoiceReviews";

const POINTS = [
  { title: "سيليكون طبي آمن", body: "خامة سيليكون طبية مختارة للاستعمال اليومي، بملمس ناعم وجودة تصنيع عالية." },
  { title: "جودة فاخرة مطوّرة", body: "الإصدار المطوّر يركز على المتانة، سهولة التنظيف، والتشطيب الأنيق." },
  { title: "تغليف محايد ومغلق", body: "الطلب يخرج في غلاف مغلق بالكامل، بدون أي إشارة لما بداخله." },
  { title: "الدفع عند الاستلام", body: "كتخلّص نقداً بعد ما توصلك الطلبية، مع إمكانية المعاينة حسب سياسة التوصيل." },
] as const;

export function SiliconeProProductPage({ reviews }: { reviews: VoiceReview[] }) {
  const initiated = useRef(false);
  const [mounted, setMounted] = useState(false);
  const [index, setIndex] = useState(0);
  const [qty, setQty] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [sizeCm, setSizeCm] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const shot = SILICONE_PRO_GALLERY[index] || SILICONE_PRO_GALLERY[0];
  const total = siliconeProTierPrice(qty);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    trackFunnel("ViewContent", { value: SILICONE_PRO_PRICE, contentIds: [SILICONE_PRO_SLUG] });
  }, [mounted]);

  const markCheckout = useCallback(() => {
    if (initiated.current) return;
    initiated.current = true;
    trackFunnel("InitiateCheckout", { value: total, contentIds: [SILICONE_PRO_SLUG] });
  }, [total]);

  function returnToOrder() {
    markCheckout();
    scrollToOrderFields();
  }

  function changeShot(direction: -1 | 1) {
    setIndex((current) => (current + direction + SILICONE_PRO_GALLERY.length) % SILICONE_PRO_GALLERY.length);
    setVideoReady(false);
  }

  async function submitCod(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError("");
    if (name.trim().length < 3) return setError("كتب الاسم ديالك، 3 حروف على الأقل");
    if (city.trim().length < 2) return setError("كتب اسم المدينة");
    if (phone.length !== 10 || !isTenDigitMaPhone(phone)) return setError("رقم الهاتف خاصو يكون 10 أرقام ويبدأ بـ 05 أو 06 أو 07");
    if (!isSiliconeProSize(sizeCm)) return setError("اختر حجم المنتج من 12 إلى 24 سم");
    markCheckout();
    const { submitter } = event.nativeEvent as SubmitEvent;
    if (submitter?.getAttribute("value") === "whatsapp") {
      const message = [
        `سلام Chifa Glow، بغيت نطلب ${SILICONE_PRO_COURIER_NAME} - ${sizeCm}cm`,
        `الكمية: ${qty} · المجموع: ${total} درهم`,
        `الاسم: ${name.trim()}`,
        `المدينة: ${city.trim()}`,
        `رقم الهاتف: ${phone}`,
      ].join("\n");
      window.open(waLink(message), "_blank", "noopener,noreferrer");
      return;
    }
    setLoading(true);
    try {
      const order = await submitOrder({
        full_name: name.trim(),
        phone,
        city: city.trim(),
        size_cm: sizeCm,
        product_slug: SILICONE_PRO_SLUG,
        tier_qty: qty,
        event_id: newEventId(),
        landing_url: typeof window !== "undefined" ? window.location.href : "",
        ...clickIds(),
      });
      trackPurchaseOnce({
        orderId: order.order_id,
        value: order.total,
        contentIds: [order.product_slug],
      });
      if (typeof window !== "undefined") {
        window.location.assign(`/thank-you?order=${order.order_id}`);
      }
    } catch {
      setError("ما قدرناش نسجّلو الطلب. جرّب مرة أخرى أو تأكد من البيانات.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060303] pb-28 text-[#FEE2E2]" dir="rtl">
      {mounted ? <TrackPageView kind="product" productSlug={SILICONE_PRO_SLUG} /> : null}
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-12">
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
          <div className="lg:sticky lg:top-28">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-800 bg-emerald-950/50 px-3 py-1 text-xs font-black text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> {SILICONE_PRO_TRUST_BADGE}
            </span>
            <div className="relative mt-4 overflow-hidden rounded-3xl border border-red-900/70 bg-black p-3 shadow-[0_0_50px_-12px_rgba(255,46,0,.55)]">
              {shot.kind === "video" ? (
                videoReady ? (
                  <video
                    className="aspect-square w-full rounded-2xl bg-black object-cover"
                    src={shot.src}
                    poster={shot.poster}
                    controls
                    playsInline
                    onError={() => setVideoReady(false)}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setVideoReady(true)}
                    className="relative block aspect-square w-full overflow-hidden rounded-2xl"
                    aria-label="تشغيل فيديو المنتج"
                  >
                    <img src={shot.poster} alt={shot.label} className="h-full w-full object-cover" width={720} height={720} />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FF2E00] text-white shadow-xl">
                        <Play className="h-7 w-7 fill-current" />
                      </span>
                    </span>
                  </button>
                )
              ) : (
                <img
                  src={shot.src}
                  alt={`${SILICONE_PRO_STORE_NAME} - ${shot.label}`}
                  className="aspect-square w-full rounded-2xl object-cover"
                  width={720}
                  height={720}
                />
              )}
              <button type="button" onClick={() => changeShot(1)} aria-label="الصورة السابقة" className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/65 p-2 text-white backdrop-blur hover:bg-[#FF2E00]">
                <ChevronRight className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => changeShot(-1)} aria-label="الصورة التالية" className="absolute left-5 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/65 p-2 text-white backdrop-blur hover:bg-[#FF2E00]">
                <ChevronLeft className="h-5 w-5" />
              </button>
            </div>
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="صور وفيديو المنتج">
              {SILICONE_PRO_GALLERY.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={index === itemIndex}
                  onClick={() => {
                    setIndex(itemIndex);
                    setVideoReady(false);
                  }}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-black p-0.5 ${index === itemIndex ? "border-2 border-[#FF2E00]" : "border border-red-950"}`}
                >
                  <img src={item.kind === "video" ? item.poster : item.src} alt="" className="h-full w-full rounded-lg object-cover" />
                  {item.kind === "video" ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white">
                      <Play className="h-4 w-4 fill-current" />
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-red-900 bg-[#0e0707] px-3 py-1 text-sm font-bold text-[#FFAE00]">⭐ 4.9 / 5</span>
              <span className="text-xs text-stone-400">جودة مختارة · شحن سري لجميع المدن</span>
            </div>
            <span className="mt-5 inline-flex rounded-full border border-emerald-800 bg-emerald-950/40 px-3 py-1 text-xs font-bold text-emerald-400">
              الدفع عند الاستلام · {SILICONE_PRO_PRICE} درهم
            </span>
            <h1 className="mt-3 text-3xl font-black leading-tight text-white sm:text-5xl">{SILICONE_PRO_STORE_NAME}</h1>
            <p className="mt-3 max-w-xl text-base leading-8 text-stone-300">
              إصدار مطوّر من السيليكون الطبي الآمن، بجودة عالية وتشطيب فاخر. توصيل سري في غلاف مغلق بالكامل، والدفع نقداً عند الاستلام.
            </p>

            <div className="mt-5 rounded-3xl border border-emerald-800/70 bg-emerald-950/20 p-4">
              <p className="flex items-start gap-2 text-sm font-black leading-7 text-emerald-300">
                <Truck className="mt-1 h-5 w-5 shrink-0" />
                {SILICONE_PRO_TRUST_BADGE}
              </p>
            </div>

            <div className="mt-5 rounded-3xl border border-red-900/70 bg-[#0e0707] p-5">
              <div className="flex items-baseline gap-2">
                <span className="fire-gradient-text text-5xl font-black">{SILICONE_PRO_PRICE}</span>
                <span className="font-bold text-[#FFAE00]">درهم</span>
              </div>
              <p className="mt-2 text-sm font-bold text-emerald-400">الدفع نقداً عند الاستلام</p>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {POINTS.map((point) => (
                <article key={point.title} className="rounded-2xl border border-red-950 bg-[#0e0707] p-4">
                  <h2 className="text-sm font-black text-white">{point.title}</h2>
                  <p className="mt-2 text-xs leading-6 text-stone-400">{point.body}</p>
                </article>
              ))}
            </div>

            <section id="order-form" className="mt-6 rounded-[2rem] border border-red-900/70 bg-gradient-to-b from-[#170908] to-[#0e0707] p-5 shadow-[0_0_35px_-8px_rgba(255,46,0,.5)] sm:p-7">
              <h2 className="text-xl font-black text-white sm:text-2xl">أكّد طلبك الآن — الدفع عند الاستلام</h2>
              <p className="mt-1 text-sm text-stone-300">عمر المعلومات، والفريق كيتاصل بك لتأكيد الطلبية..</p>
              <form id="order-fields" onSubmit={submitCod} onFocus={markCheckout} onChange={() => setError("")} className="mt-5 space-y-4">
                <fieldset>
                  <legend className="mb-2 text-xs font-bold text-stone-300">الكمية / الباقة</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {SILICONE_PRO_TIERS.map((tier) => (
                      <button
                        key={tier.qty}
                        type="button"
                        aria-pressed={qty === tier.qty}
                        onClick={() => setQty(tier.qty)}
                        className={`rounded-xl border px-2 py-3 text-center ${qty === tier.qty ? "border-[#FF2E00] bg-red-950/60 text-white" : "border-red-950 bg-black/50 text-stone-300"}`}
                      >
                        <b className="block text-xs">{tier.label}</b>
                        <span className="mt-1 block text-[11px] text-amber-300">{tier.price} درهم</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className="flex items-center justify-between rounded-xl border border-red-900/50 bg-black/60 px-4 py-3">
                  <span className="text-xs font-bold text-stone-400">المجموع مع التوصيل</span>
                  <span className="fire-gradient-text text-xl font-black">{total} درهم</span>
                </div>
                <label className="block text-sm font-bold text-stone-200">
                  الاسم
                  <input name="full_name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={80} required className="homme-input" />
                </label>
                <label className="block text-sm font-bold text-stone-200">
                  المدينة
                  <input name="city" value={city} onChange={(event) => setCity(event.target.value)} autoComplete="address-level2" maxLength={80} placeholder="كتب اسم المدينة" required className="homme-input" />
                </label>
                <label className="block text-sm font-bold text-stone-200">
                  رقم الهاتف
                  <input name="phone" value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" inputMode="numeric" autoComplete="tel-national" dir="ltr" placeholder="06XXXXXXXX" pattern="0[567][0-9]{8}" title="10 أرقام تبدأ بـ 05 أو 06 أو 07" required className="homme-input text-right" />
                </label>
                <fieldset>
                  <legend className="text-sm font-bold text-stone-200">اختر حجم المنتج</legend>
                  {qty > 1 && <p className="mt-1 text-xs text-amber-300">الحجم اللي تختار كيطبّق على جميع القطع.</p>}
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    {SILICONE_PRO_SIZES.map((size) => (
                      <label key={size} className="relative min-w-[46px] basis-[calc((100%-2rem)/5)] sm:basis-[calc((100%-3rem)/7)]">
                        <input
                          type="radio"
                          name="size_cm"
                          value={size}
                          required
                          checked={sizeCm === size}
                          onChange={() => setSizeCm(size)}
                          className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-full bg-transparent focus:outline-none"
                        />
                        <span
                          dir="ltr"
                          className="flex h-11 items-center justify-center rounded-full border border-red-900/60 bg-black/60 text-sm font-bold tabular-nums text-stone-200 transition-colors peer-hover:border-orange-400 peer-checked:border-[#FF2E00] peer-checked:bg-[#FF2E00]/20 peer-checked:text-orange-300 peer-checked:ring-1 peer-checked:ring-[#FF6A00] peer-focus-visible:outline peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white"
                        >
                          {size} cm
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                {error ? <p role="alert" className="text-sm font-semibold text-red-400">{error}</p> : null}
                <button type="submit" disabled={loading} className="fire-button w-full rounded-xl py-4 text-sm font-black text-white disabled:opacity-60">
                  {loading ? "كنسجّلو الطلب…" : `تأكيد الطلب • ${total} درهم`}
                </button>
                <button
                  type="submit"
                  value="whatsapp"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/50 bg-[#25D366]/15 py-3.5 text-sm font-black text-[#25D366] hover:bg-[#25D366]/25 disabled:opacity-60"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  اطلب بسرعة عبر واتساب
                </button>
              </form>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[10px] font-bold text-stone-300">
                <span className="rounded-lg border border-stone-800 bg-black/50 p-2">تغليف سري</span>
                <span className="rounded-lg border border-stone-800 bg-black/50 p-2">غلاف مغلق</span>
                <span className="rounded-lg border border-stone-800 bg-black/50 p-2">دفع عند الاستلام</span>
              </div>
            </section>
          </div>
        </section>
        <SiliconeProSections reviews={reviews} total={total} onOrder={returnToOrder} />
      </main>
      <button
        type="button"
        onClick={returnToOrder}
        className="fire-button fixed inset-x-0 bottom-0 z-40 flex items-center justify-between px-4 py-3 group-data-[form-visible=true]/checkout:hidden md:hidden"
      >
        <span className="text-right">
          <small className="block text-[10px] text-white/75">{SILICONE_PRO_STORE_NAME}</small>
          <b className="text-lg text-white">{total} درهم</b>
        </span>
        <span className="rounded-lg bg-black/20 px-4 py-2 text-xs font-black text-white">اطلب الآن ⚡</span>
      </button>
    </div>
  );
}
