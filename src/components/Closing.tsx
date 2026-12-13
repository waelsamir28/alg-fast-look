import { useEffect, useState } from "react";
import { DemoStage } from "./DemoStage";
import { useSettings } from "../store/settings";
import { BrandMark, FileGlyph, Icon, WindowsMark } from "./Icons";
import { SectionHeading } from "./Section";
import { cn } from "../utils/cn";

export function DemoSection() {
  const { settings } = useSettings();
  const en = settings.lang === "en";
  return (
    <section id="demo" className="relative scroll-mt-20">
      <div className="pointer-events-none absolute inset-x-0 top-10 mx-auto h-[420px] max-w-4xl rounded-full bg-lime/[0.06] blur-[110px]" />
      <div className="relative mx-auto max-w-7xl px-3 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="LIVE PREVIEW · محاكاة تفاعلية"
            title={
              <>
                {en ? <>Try it now. <br className="sm:hidden" /><span className="text-lime">No install.</span></> : <>جرّبها الآن.<br className="sm:hidden" /> <span className="text-lime">بدون تثبيت.</span></>}
              </>
            }
            description={en ? "This is a live Windows simulation. Pick a file in Explorer or hover the stage and press Space. Arrows navigate, Esc closes, Enter opens in the default app." : "هذه محاكاة حيّة لواجهة ويندوز. اختر ملفاً من المستكشف، أو مرّر المؤشر داخل النافذة واضغط مسافة. الأسهم للتنقل، وEsc للإغلاق."}
          />
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[9.5px] text-white/40">
              <Icon name="keyboard" className="h-3 w-3 text-lime/70" /> لوحة المفاتيح مطلوبة للتجربة الكاملة
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-lime/20 bg-lime/[0.06] px-2.5 py-1 text-[9.5px] text-lime/80">
              <span className="h-1 w-1 rounded-full bg-lime" /> 17 عنصراً · 14 صيغة
            </span>
          </div>
        </div>
        <DemoStage />
        <p className="mt-4 text-center text-[9.5px] text-white/25">
          محاكاة تفاعلية لواجهة ALG-FAST LOOK على Windows 11 — لا يتم تنزيل أو تعديل أي ملف على جهازك.
        </p>
      </div>
    </section>
  );
}

const SHORTCUTS = [
  { keys: ["Space"], title: "فتح / إغلاق المعاينة", desc: "يعمل داخل مستكشف الملفات وعلى سطح المكتب، حتى وأنت في تطبيق آخر.", accent: true, span: true },
  { keys: ["Esc"], title: "إغلاق فوري", desc: "أغلق النافذة والعودة إلى ما كنت تفعله دون فقدان التحديد." },
  { keys: ["←", "→"], title: "التنقل الأفقي", desc: "انتقل بين ملفات المجلد والمعاينة تتحدّث تلقائياً." },
  { keys: ["↑", "↓"], title: "التنقل الرأسي", desc: "مفيد في عرض الأيقونات و مجموعات الصور." },
  { keys: ["Enter"], title: "فتح بالبرنامج الافتراضي", desc: "أغلق المعاينة وافتح الملف بتطبيقه الأصلي مباشرة." },
  { keys: ["P"], title: "تثبيت في الأعلى", desc: "أبقِ النافذة فوق كل التطبيقات أثناء العمل." },
];

export function Shortcuts() {
  return (
    <section id="shortcuts" className="relative scroll-mt-20">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading
          eyebrow="KEYBOARD FIRST · بدون ماوس"
          title={
            <>
              كل شيء على بُعد <span className="text-lime">ضغطة زر</span>.
            </>
          }
          description="صُممت الأداة لتُستخدم من لوحة المفاتيح بالكامل. لا قوائم عميقة، ولا نقرات إضافية — فقط الاختصار الذي تتذكره."
          align="center"
        />

        <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {SHORTCUTS.map((s) => (
            <div
              key={s.title}
              className={cn(
                "group relative flex flex-col justify-between gap-4 overflow-hidden rounded-xl border p-4 transition",
                s.accent ? "border-lime/30 bg-gradient-to-br from-lime/[0.14] to-lime/[0.03]" : "border-white/8 bg-white/[0.025] hover:border-white/15 hover:bg-white/[0.04]"
              )}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                {s.keys.map((key) => (
                  <kbd key={key} className={cn("min-w-8 rounded-md px-2 py-1.5 text-center font-mono text-[11px] font-semibold", s.accent ? "keycap-lime" : "keycap text-white/80")}>
                    {key}
                  </kbd>
                ))}
              </div>
              <div>
                <h3 className={cn("text-[12px] font-bold", s.accent ? "text-white" : "text-white/80")}>{s.title}</h3>
                <p className={cn("mt-1 text-[10px] leading-relaxed", s.accent ? "text-white/45" : "text-white/35")}>{s.desc}</p>
              </div>
              {s.accent && <BrandMark className="absolute -bottom-4 -left-3 h-20 w-20 rotate-12 rounded-2xl opacity-10" />}
            </div>
          ))}
        </div>

        <div className="mx-auto mt-3 flex max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-[10px] text-white/35">
          {[
            ["عجلة الماوس", "التحكم بمستوى الصوت / تكبير الصورة"],
            ["PgUp / PgDn", "التنقل بين صفحات PDF"],
            ["F", "ملء الشاشة للفيديو"],
          ].map(([k, d]) => (
            <span key={k} className="flex items-center gap-1.5">
              <kbd className="rounded border border-white/12 bg-white/5 px-1.5 py-0.5 font-mono text-[8.5px] text-white/55">{k}</kbd>
              {d}
            </span>
          ))}
          <a href="#demo" className="mr-auto flex items-center gap-1 text-lime/70 transition hover:text-lime">
            جرّبها الآن <Icon name="arrowLeft" className="h-3 w-3" />
          </a>
        </div>
      </div>
    </section>
  );
}

type Arch = "x64" | "arm64";

const CHECKSUM = "A7F2C91B 4D8E03AF 62B7C9D1 E48F0A6C 91B2F7E3 5C8D4A10";

function DownloadModal({ arch, onClose }: { arch: Arch; onClose: () => void }) {
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const done = progress >= 100;

  useEffect(() => {
    const id = window.setInterval(() => setProgress((p) => Math.min(100, p + 4)), 55);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CHECKSUM.replace(/ /g, ""));
    } catch {
      /* noop */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 animate-fade bg-black/70 backdrop-blur-md" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-label="تنزيل ALG-FAST LOOK" className="relative w-full max-w-md animate-pop overflow-hidden rounded-2xl border border-white/12 bg-[#111418] shadow-[0_50px_120px_-30px_rgba(0,0,0,1)]">
        <div className="flex items-start gap-3 border-b border-white/8 p-4">
          <FileGlyph file={{ kind: "folder", badge: "EXE", color: "#c8f76d" }} size="md" />
          <div className="min-w-0 flex-1">
            <h3 className="text-[13px] font-bold text-white">ALG-FAST LOOK-Setup-1.4.2-{arch}.exe</h3>
            <p className="mt-0.5 text-[10px] text-white/40">Windows 10 / 11 · {arch === "x64" ? "x64 (64-bit)" : "ARM64"} · 24.8 MB</p>
          </div>
          <button onClick={onClose} className="grid h-7 w-7 place-items-center rounded-lg text-white/40 transition hover:bg-white/10 hover:text-white" aria-label="إغلاق">
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
        <div className="p-4">
          <div className="mb-1.5 flex items-center justify-between text-[10px]">
            <span className="text-white/50">{done ? "التحقق من التوقيع الرقمي…" : "جارٍ تجهيز الحزمة…"}</span>
            <span className="mono text-lime">{progress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-l from-lime to-lime-deep transition-all duration-100" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-4 rounded-lg border border-white/8 bg-white/[0.03] p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-white/35">SHA-256</span>
              <button onClick={copy} className="flex items-center gap-1 text-[9px] text-lime/70 transition hover:text-lime">
                <Icon name={copied ? "check" : "copy"} className="h-3 w-3" /> {copied ? "تم النسخ" : "نسخ"}
              </button>
            </div>
            <p className="mono mt-1 text-[8px] leading-relaxed break-all text-white/45">{CHECKSUM}</p>
          </div>
          {done && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-300/20 bg-amber-300/[0.06] p-2.5">
              <Icon name="sparkles" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-200/80" />
              <p className="text-[9.5px] leading-relaxed text-amber-100/60">
                هذه واجهة عرض تفاعلية لمفهوم المنتج — حزمة التثبيت غير مرفقة بهذا الموقع. كل معاينات الملفات في الصفحة أعلاه تعمل فعلياً.
              </p>
            </div>
          )}
          <div className="mt-4 flex gap-2">
            <button onClick={onClose} className="flex-1 rounded-lg bg-lime py-2 text-[11px] font-bold text-ink transition hover:bg-lime-deep">
              {done ? "فهمت، أغلق" : "إلغاء"}
            </button>
            <a href="#demo" onClick={onClose} className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-[10px] text-white/60 transition hover:bg-white/10 hover:text-white">
              جرّب المعاينة
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Download() {
  const [arch, setArch] = useState<Arch | null>(null);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CHECKSUM.replace(/ /g, ""));
    } catch {
      /* noop */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="download" className="relative scroll-mt-20 px-3 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-[26px] border border-white/12 bg-[#0c0f12] p-5 sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -top-32 right-1/4 h-80 w-80 rounded-full bg-lime/15 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-32 left-0 h-72 w-72 rounded-full bg-[#6d5ef8]/15 blur-[100px]" />
          <div className="linegrid pointer-events-none absolute inset-0 opacity-30" />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1.5 rounded-full border border-lime/25 bg-lime/[0.08] px-2.5 py-1 text-[9.5px] font-semibold text-lime">
                  <span className="h-1 w-1 rounded-full bg-lime" /> الإصدار 1.4.2 مستقر
                </span>
                <span className="flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[9.5px] text-white/40">
                  <WindowsMark className="h-2.5 w-2.5" /> ويندوز 10 · 11
                </span>
              </div>
              <h2 className="text-2xl leading-[1.35] font-black text-white sm:text-[34px]">
                جاهز تجرّب أسرع طريقة
                <br />
                <span className="text-lime">لمعاينة ملفاتك؟</span>
              </h2>
              <p className="mt-3 max-w-md text-[12px] leading-[1.9] text-white/45">
                تثبيت في ثوانٍ، بدون حساب، ويعمل فوراً من شريط المهام. مجاني للاستخدام الشخصي، مع تحديثات تلقائية ودعم لويندوز 10 و 11.
              </p>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <button
                  onClick={() => setArch("x64")}
                  className="group flex items-center justify-center gap-2 rounded-xl bg-lime px-5 py-3 text-[12.5px] font-bold text-ink shadow-[0_18px_50px_-16px_rgba(200,247,109,0.6)] transition hover:-translate-y-0.5 hover:bg-lime-deep"
                >
                  <Icon name="download" className="h-4 w-4" strokeWidth={2.2} />
                  تحميل لويندوز x64
                  <span dir="ltr" className="rounded-md bg-ink/15 px-1.5 py-0.5 font-mono text-[9px]">24.8 MB</span>
                </button>
                <button
                  onClick={() => setArch("arm64")}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-[12px] font-semibold text-white/75 transition hover:border-white/25 hover:bg-white/[0.08]"
                >
                  <Icon name="cpu" className="h-4 w-4 text-white/40" /> ARM64
                </button>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[9.5px] text-white/30">
                {[
                  ["shield", "موقّع رقمياً"],
                  ["refresh", "تحديث تلقائي"],
                  ["lock", "بدون صلاحيات إدارية"],
                  ["clock", "تثبيت في 10 ثوانٍ"],
                ].map(([icon, label]) => (
                  <span key={label} className="flex items-center gap-1.5">
                    <Icon name={icon} className="h-3 w-3 text-lime/60" /> {label}
                  </span>
                ))}
              </div>
            </div>

            <div data-keep-dark className="relative rounded-xl border border-white/10 bg-[#111418]/90 p-3 shadow-2xl backdrop-blur">
              <div className="flex items-center gap-2.5 border-b border-white/8 pb-2.5">
                <span className="flex gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                  <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                  <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                </span>
                <span className="mx-auto text-[8.5px] text-white/30">إعداد ALG-FAST LOOK</span>
              </div>
              <div className="flex items-center gap-3 px-1 pt-3">
                <BrandMark className="h-11 w-11 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] font-bold text-white">تثبيت ALG-FAST LOOK</p>
                  <p className="mt-0.5 text-[9px] text-white/35">سيتم تفعيل المعاينة الفورية تلقائياً</p>
                </div>
              </div>
              <div className="mt-3 space-y-1.5">
                {[
                  ["تنزيل حزمة التثبيت", true],
                  ["التحقق من التوقيع", true],
                  ["إنشاء اختصار شريط المهام", true],
                  ["التشغيل مع بدء ويندوز", false],
                ].map(([step, done], i) => (
                  <div key={step as string} className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-2 py-1.5">
                    <span className={cn("grid h-4 w-4 place-items-center rounded-full border", done ? "border-lime/40 bg-lime/15 text-lime" : "border-white/15 text-white/30")}>
                      {done ? <Icon name="check" className="h-2.5 w-2.5" strokeWidth={3} /> : <span className="mono text-[7px]">{i + 1}</span>}
                    </span>
                    <span className={cn("flex-1 text-[9.5px]", done ? "text-white/60" : "text-white/35")}>{step as string}</span>
                    <span className="mono text-[7.5px] text-white/20">{done ? "تم" : "..."}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 flex items-center justify-between rounded-lg border border-lime/20 bg-lime/[0.06] px-2 py-1.5">
                <span className="flex items-center gap-1.5 text-[9px] text-lime/85"><Icon name="zap" className="h-3 w-3" /> جاهز للعمل في الخلفية</span>
                <span className="mono text-[8px] text-white/30">12ms</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-white/6 pt-2">
                <span className="text-[8px] text-white/25">ALG Studio · Signed</span>
                <button onClick={copy} className="flex items-center gap-1 text-[8px] text-white/35 transition hover:text-lime">
                  <Icon name={copied ? "check" : "copy"} className="h-2.5 w-2.5" /> {copied ? "تم نسخ SHA-256" : "SHA-256"}
                </button>
              </div>
            </div>
          </div>

          <div className="relative mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/8 pt-4 text-[9.5px] text-white/30">
            <span className="flex items-center gap-1.5"><Icon name="window" className="h-3 w-3" /> Windows 10 21H2 أو أحدث</span>
            <span className="flex items-center gap-1.5"><Icon name="monitor" className="h-3 w-3" /> Windows 11 22H2 أو أحدث</span>
            <span className="flex items-center gap-1.5"><Icon name="cpu" className="h-3 w-3" /> x64 / ARM64</span>
            <span className="flex items-center gap-1.5"><Icon name="shield" className="h-3 w-3" /> .NET 8 runtime مضمّن</span>
            <a href="#faq" className="mr-auto text-lime/60 transition hover:text-lime">متطلبات التشغيل ←</a>
          </div>
        </div>
      </div>

      {arch && <DownloadModal arch={arch} onClose={() => setArch(null)} />}
    </section>
  );
}

const FAQS = [
  {
    q: "هل تعمل الأداة على ويندوز 10؟",
    a: "نعم. تدعم ALG-FAST LOOK أنظمة Windows 10 (بدءاً من 21H2) و Windows 11 (بدءاً من 22H2). على ويندوز 11 تعمل بتأثير Mica وAcrylic، وعلى ويندوز 10 تستخدم نافذة زجاجية بديلة بنفس السلوك.",
  },
  {
    q: "هل تُرفع ملفاتي إلى السحابة؟",
    a: "أبداً. كل محركات المعاينة تعمل محلياً داخل جهازك، ولا يطلب التطبيق أي اتصال شبكي لمعاينة الملفات. التحديثات وحدها تستخدم اتصالاً مشفّراً بالخادم الرسمي.",
  },
  {
    q: "ماذا يحدث عند معاينة ملف كبير؟",
    a: "نقرأ أجزاء الملف المطلوبة فقط بدلاً من تحميله كاملاً. صور RAW وملفات الفيديو الكبيرة تُعرض تلقائياً بجودة مناسبة للنافذة، ثم تُعاد المعالجة عند التكبير. لا تُنشأ أي ملفات مؤقتة.",
  },
  {
    q: "هل يمكن تعطيل التشغيل التلقائي؟",
    a: "بالتأكيد. من قائمة أيقونة شريط المهام يمكنك تعطيل «التشغيل مع ويندوز» أو تعطيل أي عارض صيغة على حدة. الإعداد يُحفظ مباشرة في سجل المستخدم HKCU دون أي صلاحيات إدارية.",
  },
  {
    q: "هل تُدعم أسماء الملفات العربية؟",
    a: "نعم، الواجهة كلها تدعم العربية والإنجليزية وتتبع اتجاه الواجهة RTL، وتُظهر أسماء الملفات العربية بالشكل الصحيح باستخدام خط Cairo.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="scroll-mt-20 border-t border-white/[0.06]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
        <SectionHeading
          className="self-start"
          eyebrow="FAQ · أسئلة شائعة"
          title={
            <>
              كل ما تريد معرفته
              <br />
              <span className="text-lime">قبل التثبيت.</span>
            </>
          }
          description="لم تجد إجابتك؟ راسلنا وسنرد خلال يوم عمل واحد."
        />
        <div className="space-y-2">
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className={cn("overflow-hidden rounded-xl border transition", isOpen ? "border-lime/20 bg-lime/[0.035]" : "border-white/8 bg-white/[0.02] hover:bg-white/[0.035]")}>
                <button onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="flex w-full items-center gap-3 px-4 py-3.5 text-right">
                  <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[9px] font-bold transition", isOpen ? "border-lime/40 bg-lime/15 text-lime" : "border-white/10 text-white/35")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={cn("flex-1 text-[12px] font-semibold transition", isOpen ? "text-white" : "text-white/70")}>{item.q}</span>
                  <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-md border border-white/10 text-white/40 transition", isOpen && "rotate-45 border-lime/30 bg-lime/10 text-lime")}>
                    <Icon name="plus" className="h-3 w-3" />
                  </span>
                </button>
                <div className={cn("grid transition-all duration-300", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                  <div className="overflow-hidden">
                    <p className="px-4 pr-13 pb-4 text-[11px] leading-[1.95] text-white/45">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative border-t border-white/[0.07] bg-[#07080a]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-lime/30 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <a href="#top" className="flex items-center gap-2.5">
              <BrandMark className="h-9 w-9" />
              <span className="leading-none">
                <span className="block font-display text-[15px] font-bold tracking-tight text-white">ALG<span className="text-lime">-</span>FAST LOOK</span>
                <span className="mt-1 block text-[8px] font-semibold tracking-[0.22em] text-white/30">INSTANT FILE PREVIEW</span>
              </span>
            </a>
            <p className="mt-4 max-w-xs text-[11px] leading-[1.9] text-white/35">
              أداة معاينة فورية تعمل في شريط مهام ويندوز. اضغط مسافة، شاهد الملف، واترك التطبيق الأصلي لوقت الحاجة.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1 text-[9px] text-white/40">
                <WindowsMark className="h-2.5 w-2.5" /> Windows 10 / 11
              </span>
              <span className="flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1 font-mono text-[9px] text-white/40">
                .NET 8 · WPF
              </span>
            </div>
          </div>

          {[
            { title: "المنتج", links: ["المعاينة الحية", "الصيغ المدعومة", "الاختصارات", "التنزيل", "سجل الإصدارات"] },
            { title: "المساعدة", links: ["دليل البدء", "الأسئلة الشائعة", "متطلبات النظام", "الإبلاغ عن مشكلة", "اتصل بنا"] },
            { title: "قانوني", links: ["سياسة الخصوصية", "شروط الاستخدام", "الترخيص", "الأمان"] },
          ].map((col) => (
            <div key={col.title}>
              <p className="mb-3 text-[10px] font-bold tracking-wider text-white/70">{col.title}</p>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href={link === "الأسئلة الشائعة" ? "#faq" : link === "التنزيل" ? "#download" : link === "الاختصارات" ? "#shortcuts" : link === "الصيغ المدعومة" ? "#features" : "#demo"} className="text-[10.5px] text-white/35 transition hover:text-lime/80">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-5 sm:flex-row">
          <p className="text-[9.5px] text-white/25">© 2026 ALG Studio. جميع الحقوق محفوظة. صُنع بعناية لأجهزة ويندوز.</p>
          <div className="flex items-center gap-1.5">
            {["الخصوصية", "الشروط"].map((l) => (
              <a key={l} href="#top" className="rounded-md px-2 py-1 text-[9.5px] text-white/25 transition hover:bg-white/5 hover:text-white/60">
                {l}
              </a>
            ))}
            <span className="mx-1 h-3 w-px bg-white/10" />
            <a href="#demo" className="flex items-center gap-1 rounded-md bg-lime/10 px-2 py-1.5 text-[9.5px] font-semibold text-lime/80 transition hover:bg-lime/20">
              <Icon name="eye" className="h-3 w-3" /> معاينة حية
            </a>
          </div>
        </div>
        <p className="mt-4 text-center text-[8.5px] text-white/15 sm:text-right">هذا الموقع عرض تفاعلي لمفهوم منتج ALG-FAST LOOK — واجهات ويندوز ومستكشف الملفات محاكاة بصرية تعمل داخل المتصفح.</p>
      </div>
    </footer>
  );
}
