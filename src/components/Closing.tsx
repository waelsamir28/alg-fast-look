import { useEffect, useState } from "react";
import { DemoStage } from "./DemoStage";
import { useSettings } from "../store/settings";
import { BrandMark, Icon, WindowsMark } from "./Icons";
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
          محاكاة تفاعلية لواجهة ALG-FASTLOCK على Windows 11 — لا يتم تنزيل أو تعديل أي ملف على جهازك.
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

type ReleaseState = { status: "checking" | "ready" | "error"; release?: import("../utils/releases").GitHubRelease; message?: string };

export function Download() {
  const [releaseState, setReleaseState] = useState<ReleaseState>({ status: "checking" });
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);

  const checkForUpdates = async (signal?: AbortSignal) => {
    setReleaseState({ status: "checking" });
    try {
      const { fetchLatestRelease } = await import("../utils/releases");
      const release = await fetchLatestRelease(signal);
      setReleaseState({ status: "ready", release });
      setCheckedAt(new Date());
    } catch (error) {
      if (signal?.aborted) return;
      setReleaseState({ status: "error", message: error instanceof Error ? error.message : "تعذر التحقق من الإصدارات." });
      setCheckedAt(new Date());
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void checkForUpdates(controller.signal);
    return () => controller.abort();
  }, []);

  const release = releaseState.release;
  const setup = release?.assets.find((asset) => asset.name.toLowerCase() === "alg-fastlock-setup.exe");
  const checksums = release?.assets.find((asset) => asset.name.toLowerCase() === "sha256sums.txt");
  const releaseUrl = release?.html_url ?? "https://github.com/waelsamir28/alg-fast-look/releases";
  const changelog = release?.body?.split("\n").map((line) => line.trim()).filter(Boolean).slice(0, 3).join(" · ");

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
                  <span className={cn("h-1 w-1 rounded-full", releaseState.status === "checking" ? "animate-pulse bg-amber-300" : releaseState.status === "ready" ? "bg-lime" : "bg-rose-400")} />
                  {releaseState.status === "checking" ? "جارٍ التحقق من الإصدارات…" : release ? `أحدث إصدار ${release.tag_name}` : "الإصدار غير متاح حالياً"}
                </span>
                <span className="flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[9.5px] text-white/40">
                  <WindowsMark className="h-2.5 w-2.5" /> Windows 10 · 11
                </span>
              </div>
              <h2 className="text-2xl leading-[1.35] font-black text-white sm:text-[34px]">
                {release ? <>اكتشف الجديد في <span className="text-lime">{release.name || release.tag_name}</span></> : <>جاهز لتجربة <span className="text-lime">ALG-FASTLOCK؟</span></>}
              </h2>
              <p className="mt-3 max-w-md text-[12px] leading-[1.9] text-white/45">
                تحقق مباشر من GitHub Releases؛ لن نعرض رقماً أو بصمة تنزيل غير مؤكدة. عند توفر ملف التثبيت الرسمي يمكنك تنزيله من هنا.
              </p>
              {releaseState.status === "error" && <p role="status" className="mt-3 text-[10px] text-amber-200/80">{releaseState.message}</p>}
              {changelog && <p className="mt-2 line-clamp-2 max-w-xl text-[10px] leading-relaxed text-white/35">{changelog}</p>}
              <div className="mt-5 flex flex-wrap gap-2">
                {setup ? (
                  <a href={setup.browser_download_url} className="group flex items-center justify-center gap-2 rounded-xl bg-lime px-5 py-3 text-[12.5px] font-bold text-ink shadow-[0_18px_50px_-16px_rgba(200,247,109,0.6)] transition hover:-translate-y-0.5 hover:bg-lime-deep" download>
                    <Icon name="download" className="h-4 w-4" strokeWidth={2.2} /> تنزيل ALG-FASTLOCK-Setup.exe
                    <span dir="ltr" className="rounded-md bg-ink/15 px-1.5 py-0.5 font-mono text-[9px]">{(setup.size / 1024 / 1024).toFixed(1)} MB</span>
                  </a>
                ) : (
                  <a href={releaseUrl} target="_blank" rel="noreferrer" className="group flex items-center justify-center gap-2 rounded-xl bg-lime px-5 py-3 text-[12.5px] font-bold text-ink transition hover:-translate-y-0.5 hover:bg-lime-deep">
                    <Icon name="download" className="h-4 w-4" strokeWidth={2.2} /> {release ? "فتح ملفات الإصدار" : "صفحة الإصدارات على GitHub"}
                  </a>
                )}
                <button onClick={() => void checkForUpdates()} disabled={releaseState.status === "checking"} className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-[11px] font-semibold text-white/75 transition hover:border-white/25 hover:bg-white/[0.08] disabled:opacity-50">
                  <Icon name="refresh" className={cn("h-4 w-4", releaseState.status === "checking" && "animate-spin")} /> تحقق من التحديثات
                </button>
              </div>
              {release && <p className="mt-3 text-[9px] text-white/30">نُشر {new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(new Date(release.published_at))}{checkedAt ? ` · تم الفحص ${checkedAt.toLocaleTimeString("ar-EG")}` : ""}</p>}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[9.5px] text-white/30">
                {[["shield", release?.assets.some((asset) => asset.digest?.startsWith("sha256:")) ? "بصمة SHA-256 متاحة" : "تحقق من بصمة الملف قبل التثبيت"], ["refresh", "بيانات الإصدار من GitHub"], ["lock", "لا يتطلب تسجيل دخول"]].map(([icon, label]) => (
                  <span key={label} className="flex items-center gap-1.5"><Icon name={icon} className="h-3 w-3 text-lime/60" /> {label}</span>
                ))}
              </div>
            </div>

            <div data-keep-dark className="relative rounded-xl border border-white/10 bg-[#111418]/90 p-4 shadow-2xl backdrop-blur">
              <div className="flex items-center gap-2.5 border-b border-white/8 pb-3">
                <BrandMark className="h-10 w-10 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] font-bold text-white">ALG-FASTLOCK · مركز الإصدارات</p>
                  <p className="mt-0.5 text-[9px] text-white/35">المعلومات من واجهة GitHub الرسمية</p>
                </div>
                <span className="rounded-full border border-white/10 px-2 py-1 text-[8px] text-white/40">{releaseState.status === "checking" ? "يفحص" : releaseState.status === "ready" ? "متصل" : "غير متاح"}</span>
              </div>
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-3 py-2">
                  <Icon name="tag" className="h-3.5 w-3.5 text-lime/70" />
                  <span className="flex-1 text-[9.5px] text-white/55">أحدث إصدار منشور</span>
                  <span className="mono text-[9px] text-white/40">{release?.tag_name ?? (releaseState.status === "checking" ? "…" : "—")}</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-3 py-2">
                  <Icon name="download" className="h-3.5 w-3.5 text-lime/70" />
                  <span className="flex-1 text-[9.5px] text-white/55">ملف التثبيت</span>
                  <span className="text-[9px] text-white/35">{setup ? "متاح" : "غير مرفق"}</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-3 py-2">
                  <Icon name="shield" className="h-3.5 w-3.5 text-lime/70" />
                  <span className="flex-1 text-[9.5px] text-white/55">SHA256SUMS.txt</span>
                  {checksums ? <a href={checksums.browser_download_url} target="_blank" rel="noreferrer" className="text-[9px] text-lime/70 hover:text-lime">تنزيل</a> : <span className="text-[9px] text-white/35">غير مرفق</span>}
                </div>
                {setup?.digest && <p dir="ltr" className="break-all rounded-lg border border-white/8 bg-black/20 p-2 font-mono text-[8px] text-white/40">{setup.digest.replace(/^sha256:/i, "SHA-256 ")}</p>}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/6 pt-3 text-[8.5px] text-white/30">
                <span>{release?.prerelease ? "نسخة تجريبية" : "إصدار مستقر"}</span>
                {release && <a href={release.html_url} target="_blank" rel="noreferrer" className="text-lime/70 hover:text-lime">ملاحظات الإصدار ↗</a>}
              </div>
            </div>
          </div>
          <div className="relative mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/8 pt-4 text-[9.5px] text-white/30">
            <span className="flex items-center gap-1.5"><Icon name="window" className="h-3 w-3" /> Windows 10 / 11</span>
            <span className="flex items-center gap-1.5"><Icon name="cpu" className="h-3 w-3" /> المثبّت يضم معالج معاينة Explorer لـ .NET 8</span>
            <a href={releaseUrl} target="_blank" rel="noreferrer" className="mr-auto text-lime/60 transition hover:text-lime">تفاصيل الإصدار ←</a>
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: "هل تعمل الأداة على ويندوز 10؟",
    a: "نعم. تدعم ALG-FASTLOCK أنظمة Windows 10 (بدءاً من 21H2) و Windows 11 (بدءاً من 22H2). على ويندوز 11 تعمل بتأثير Mica وAcrylic، وعلى ويندوز 10 تستخدم نافذة زجاجية بديلة بنفس السلوك.",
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
        <p className="mt-4 text-center text-[8.5px] text-white/15 sm:text-right">هذا الموقع عرض تفاعلي لمفهوم منتج ALG-FASTLOCK — واجهات ويندوز ومستكشف الملفات محاكاة بصرية تعمل داخل المتصفح.</p>
      </div>
    </footer>
  );
}
