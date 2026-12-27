import { ArrowUp, Check, ChevronDown, Droplet, Hand, LockKeyhole, Minus, Package, PackageCheck, ShowerHead, Wallet } from "lucide-react";
import { VoiceReviews, type VoiceReview } from "./VoiceReviews";

const comparison = [
  ["سيليكون طبي بملمس ناعم", "بعض المنتجات مصنوعة من بلاستيك أقل جودة"],
  ["ملمس طبيعي ومرونة عالية", "الملمس والمرونة كيختلفو حسب الخامة"],
  ["تغليف سري وآمن، مغلق بالكامل", "التغليف ماشي دائماً محايد"],
  ["مزلّق عالي الجودة مرفق مجاناً", "المزلّق ممكن تحتاج تشريه بوحده"],
  ["سهل التنظيف ويدوم طويلاً مع العناية به", "سهولة التنظيف والمتانة كتختلف حسب المادة"],
];

const steps = [
  { icon: ShowerHead, title: "التنظيف", body: "اغسل القطعة جيداً بالماء الدافئ والصابون اللطيف قبل كل استعمال وبعده، ثم اشطفها جيداً." },
  { icon: Droplet, title: "التحضير", body: "استعمل المزلّق عالي الجودة المرفق مع الطلبية لمزيد من الراحة، واتبع التعليمات على العبوة." },
  { icon: Hand, title: "الاستعمال", body: "مرونة السيليكون الطبي تساعد على الاستعمال براحة. توقّف إذا شعرت بأي تهيّج أو انزعاج." },
  { icon: Package, title: "التجفيف والتخزين", body: "بعد التنظيف، اترك القطعة تجفّ تماماً ثم خزّنها في مكان نظيف وجاف للحفاظ على جودتها." },
];

const questions = [
  ["شنو كاين داخل الطلبية؟ (شنو كيجي مع لاكوموند؟)", "كتجيكم داخل الطلبية قطعة من السيليكون الطبي عالي الجودة + مزلّق من جودة عالية."],
  ["واش التغليف كيكون سري؟", "نعم، التغليف سري وآمن 100% ومغلق بالكامل، حتى واحد ما كيشوف شنو كاين داخل الطلبية (لا الموزع ولا أي شخص آخر)."],
  ["كيفاش كيكون التوصيل والأداء؟", "التوصيل سريع لجميع مدن المغرب، والأداء نقداً عند الاستلام (COD)."],
  ["واش خاصني نخلّص شي تسبيق؟", "لا، ما كاين حتى تسبيق. كتخلّص المبلغ كامل ملي كتوصلك الطلبية."],
  ["كيفاش كنأكّد عنوان التوصيل؟", "كتب المدينة فاستمارة الطلب. الفريق غادي يتاصل بك باش تأكّد معاه تفاصيل التوصيل قبل الإرسال."],
];

const guarantees = [
  { icon: PackageCheck, text: "منتج سيليكون طبي + مزلّق عالي الجودة" },
  { icon: LockKeyhole, text: "تغليف سري وآمن 100%" },
  { icon: Wallet, text: "الدفع عند الاستلام" },
];

const heading = "mb-6 text-2xl font-black text-white sm:text-3xl";

export function SiliconeProSections({ reviews, total, onOrder }: {
  reviews: VoiceReview[];
  total: number;
  onOrder: () => void;
}) {
  return (
    <div className="mt-14 space-y-14 border-t border-red-950 pt-12 sm:mt-20 sm:space-y-20">
      <section>
        <h2 id="comparison" className={heading}>المقارنة مع المنتجات الأخرى</h2>
        <div className="overflow-hidden rounded-3xl border border-red-900/70 bg-[#0e0707]">
          <table aria-labelledby="comparison" className="w-full table-fixed text-right text-sm leading-6 sm:text-base sm:leading-7">
            <thead>
              <tr>
                <th scope="col" className="bg-gradient-to-l from-[#421509] to-[#260c07] p-4 font-black text-amber-300 sm:px-7 sm:py-5">
                  منتجنا (السيليكون الطبي الفاخر)
                </th>
                <th scope="col" className="border-s border-red-950 bg-white/5 p-4 font-bold text-stone-200 sm:px-7 sm:py-5">
                  المنتجات العادية في السوق
                </th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(([ours, others]) => (
                <tr key={ours} className="border-t border-red-950 align-top">
                  <td className="bg-[#1a0b08] p-3 font-bold text-white sm:px-7 sm:py-4">
                    <div className="flex items-start gap-2">
                      <Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-emerald-400 sm:h-5 sm:w-5" />{ours}
                    </div>
                  </td>
                  <td className="border-s border-red-950 p-3 text-stone-300 sm:px-7 sm:py-4">
                    <div className="flex items-start gap-2">
                      <Minus aria-hidden className="mt-1 hidden h-5 w-5 shrink-0 text-stone-500 sm:block" />{others}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm leading-6 text-stone-400">إذا كانت عندك حساسية معروفة، راجع مكوّنات المنتج والمزلّق قبل الاستعمال.</p>
      </section>

      <section>
        <h2 className={heading}>طريقة الاستعمال</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="flex gap-4 rounded-2xl border border-red-950 bg-[#0e0707] p-5 sm:block">
              <Icon aria-hidden className="h-7 w-7 shrink-0 text-[#FFAE00] sm:mb-4" />
              <div>
                <h3 className="font-black text-white">{i + 1}. {title}</h3>
                <p className="mt-2 text-sm leading-7 text-stone-300">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <VoiceReviews reviews={reviews} />

      <section>
        <h2 className={heading}>الأسئلة الشائعة</h2>
        <div className="space-y-3">
          {questions.map(([question, answer]) => (
            <details key={question} name="silicone-faq" className="group rounded-2xl border border-red-950 bg-[#0e0707] open:border-red-900">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-5 font-bold leading-7 text-white hover:text-amber-200 focus-visible:outline-amber-300 [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-orange-400 motion-safe:transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-5 pb-5 leading-8 text-stone-300">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-6 rounded-[2rem] border border-red-900 bg-gradient-to-l from-[#230d08] to-[#0e0707] p-6 sm:p-9 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-black text-white">طلبك بكل خصوصية</h2>
          <ul className="mt-5 space-y-3 text-sm font-bold text-stone-200 sm:text-base">
            {guarantees.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <Icon aria-hidden className="h-5 w-5 shrink-0 text-amber-400" />{text}
              </li>
            ))}
          </ul>
        </div>
        <button type="button" onClick={onOrder} className="fire-button inline-flex shrink-0 items-center justify-center gap-3 rounded-xl px-5 py-4 font-black text-white focus-visible:outline-amber-300 sm:px-9">
          اطلب الآن · {total} درهم <ArrowUp aria-hidden className="h-5 w-5" />
        </button>
      </section>
    </div>
  );
}
