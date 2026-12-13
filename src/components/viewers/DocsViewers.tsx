import { useEffect, useState } from "react";
import type { DemoFile } from "../../data/files";
import { BrandMark, Icon } from "../Icons";
import { cn } from "../../utils/cn";

const rangeClass =
  "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#c8f76d] [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-lime [&::-webkit-slider-thumb]:shadow-[0_0_0_4px_rgba(200,247,109,0.15)]";

export function PdfViewer({ file }: { file: DemoFile }) {
  const pages = file.pages ?? [];
  const [page, setPage] = useState(0);
  useEffect(() => setPage(0), [file.id]);
  const active = pages[page];

  if (!active) return null;

  return (
    <div className="flex h-full min-h-0 gap-3">
      <aside className="scroll-thin hidden w-[96px] shrink-0 flex-col gap-2 overflow-y-auto pb-1 md:flex">
        {pages.map((p, i) => (
          <button
            key={p.title}
            onClick={() => setPage(i)}
            className={cn(
              "group relative shrink-0 overflow-hidden rounded-[5px] border bg-[#f4f2ec] p-1.5 text-right transition",
              i === page ? "border-lime shadow-[0_0_0_2px_rgba(200,247,109,0.18)]" : "border-white/10 opacity-65 hover:opacity-100"
            )}
            aria-label={`الصفحة ${i + 1}`}
          >
            <div className="mb-1 h-1 w-4 rounded-full bg-[#23262b]" />
            <div className="space-y-[3px]">
              {[8, 6, 7, 5, 8, 4].map((w, j) => (
                <span key={j} className="block h-[2px] rounded bg-[#b9b7ae]" style={{ width: `${w * 8}%` }} />
              ))}
            </div>
            <span className="mono mt-1.5 block text-center text-[8px] text-[#6c6b64]">{i + 1}</span>
          </button>
        ))}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="scroll-thin min-h-0 flex-1 overflow-auto rounded-xl bg-[#24272b] p-3 sm:p-4">
          <article className="mx-auto flex min-h-full max-w-[600px] flex-col rounded-[3px] bg-[#fcfbf7] px-6 py-6 text-[#23262b] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)] sm:px-9 sm:py-8">
            <header className="mb-5 flex items-center justify-between border-b border-[#e5e2d8] pb-3">
              <div className="flex items-center gap-2">
                <BrandMark className="h-5 w-5 rounded-[5px]" />
                <span className="text-[8px] font-bold tracking-[0.18em] text-[#3c423a]">ALG-FAST LOOK</span>
              </div>
              <span className="mono text-[8px] text-[#8d9188]">v1.4.2 · 2026</span>
            </header>
            <p className="mb-1 text-[8px] font-bold tracking-[0.16em] text-[#6b8e2c]">{active.kicker}</p>
            <h3 className="mb-3 text-xl leading-snug font-black text-[#1c211c] sm:text-2xl">{active.title}</h3>
            <div className="space-y-2.5">
              {active.paragraphs.map((p) => (
                <p key={p.slice(0, 20)} className="text-[10.5px] leading-[1.9] text-[#4d534c]">
                  {p}
                </p>
              ))}
            </div>
            {active.bullets && (
              <ul className="mt-4 space-y-1.5 rounded-md border border-[#e4e2d6] bg-[#f4f3ec] p-3">
                {active.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-1.5 text-[10px] text-[#41473f]">
                    <span className="mt-1.5 grid h-2.5 w-2.5 shrink-0 place-items-center rounded-full bg-[#8fbe3a]">
                      <Icon name="check" className="h-2 w-2 text-white" strokeWidth={3} />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#e5e2d8] pt-3 text-[8px] text-[#969a90]">
              <span>ALG-FAST LOOK · تقرير المنتج</span>
              <span dir="ltr" className="mono shrink-0">
                {page + 1} / {pages.length}
              </span>
            </div>
          </article>
        </div>
        <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="grid h-7 w-7 place-items-center rounded-md text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-25"
            aria-label="الصفحة السابقة"
          >
            <Icon name="chevronRight" className="h-4 w-4" />
          </button>
          <input
            aria-label="رقم الصفحة"
            type="range"
            min={0}
            max={pages.length - 1}
            value={page}
            onChange={(e) => setPage(Number(e.target.value))}
            className={cn(rangeClass, "flex-1")}
            style={{ background: `linear-gradient(to left, #c8f76d ${((page + 1) / pages.length) * 100}%, rgba(255,255,255,0.14) ${((page + 1) / pages.length) * 100}%)` }}
          />
          <span className="mono min-w-12 text-center text-[10px] text-white/60">
            {page + 1} / {pages.length}
          </span>
          <button
            disabled={page === pages.length - 1}
            onClick={() => setPage((p) => Math.min(pages.length - 1, p + 1))}
            className="grid h-7 w-7 place-items-center rounded-md text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-25"
            aria-label="الصفحة التالية"
          >
            <Icon name="chevronLeft" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

const WORD_PAGES = [
  {
    title: "ملخص المنتج",
    section: "01 · نظرة عامة",
    body: "ALG-FAST LOOK أداة معاينة فورية تعمل في شريط مهام ويندوز. تتيح للمستخدم رؤية محتوى أي ملف دون فتحه في البرنامج الأصلي، عبر ضغطة واحدة على زر المسافة.",
    points: ["زمن استجابة 12 مللي ثانية", "أكثر من 34 صيغة مدعومة", "يعمل على ويندوز 10 و 11"],
  },
  {
    title: "الجمهور المستهدف",
    section: "02 · المستخدمون",
    body: "المصممون والمطورون وفرق العمليات الذين يتعاملون مع مئات الملفات يومياً، ويحتاجون لفحص سريع دون مقاطعة سير العمل أو استهلاك ذاكرة إضافية.",
    points: ["مصممو المنتجات والهوية", "فرق تطوير الويب والتطبيقات", "مديرو المشاريع والباحثون"],
  },
  {
    title: "تجربة الاستخدام",
    section: "03 · التفاعل",
    body: "تفتح المعاينة في منتصف الشاشة بنمط زجاجي داكن، مع شريط علوي يحمل اسم الملف وأبعاده وحجمه وتاريخ تعديله. الأسهم تنقلك بين الملفات، وEnter يفتح الملف ببرنامجه الافتراضي.",
    points: ["مسافة: فتح / إغلاق", "الأسهم: التنقل", "Esc: إغلاق فوري"],
  },
  {
    title: "البصمة التقنية",
    section: "04 · الهندسة",
    body: "بُني المحرك على .NET 8 مع WPF وWinUI 3 وربط مباشر بمكتبات Windows API لالتقاط المفاتيح عالمياً. يتكامل WebView2 لمعاينة PDF وبعض مستندات الأوفيس عند الحاجة فقط.",
    points: ["Mica / Acrylic على ويندوز 11", "خط Cairo للعربية والإنجليزية", "وضع ليلي تلقائي"],
  },
  {
    title: "الخصوصية",
    section: "05 · الأمان",
    body: "كل المعاينات تُعالج محلياً على جهاز المستخدم. لا يتم إنشاء نسخ مؤقتة من الملفات، ولا تُرسل أي بيانات إلى خوادم خارجية، ولا يعمل التطبيق إلا بصلاحيات قراءة.",
    points: ["بدون اتصال سحابي", "بدون ملفات مؤقتة", "صلاحيات قراءة فقط"],
  },
  {
    title: "مؤشرات النجاح",
    section: "06 · القياس",
    body: "نقيس نجاح الإصدار الأول بعدد المعاينات اليومية، ومعدل الإبقاء بعد 30 يوماً، وانخفاض زمن الوصول للمحتوى. الهدف: أن تصبح المعاينة عادة يومية لا يُستغنى عنها.",
    points: ["120 ألف معاينة يومياً", "4.8 تقييم المتجر", "أقل من 20 ميجابايت ذاكرة"],
  },
];

export function WordViewer({ file }: { file: DemoFile }) {
  const [page, setPage] = useState(0);
  useEffect(() => setPage(0), [file.id]);
  const active = WORD_PAGES[page];

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="scroll-thin min-h-0 flex-1 overflow-auto rounded-xl bg-[#23272c] p-3 sm:p-4">
        <article className="mx-auto max-w-[600px] rounded-[3px] bg-[#fdfdfb] px-6 py-6 text-[#23262b] shadow-2xl sm:px-9 sm:py-8">
          <div className="mb-5 flex items-start justify-between border-b border-[#e7e5dd] pb-4">
            <div>
              <p className="text-[8px] font-semibold tracking-[0.18em] text-[#2f6fd0]">ALG-FAST LOOK · مستند داخلي</p>
              <h3 className="mt-1 text-[9px] font-bold text-[#7c8177]">ملف المنتج · الإصدار 1.4.2</h3>
            </div>
            <span className="rounded border border-[#d9e4f5] bg-[#eff5fe] px-2 py-1 text-[8px] font-semibold text-[#2f6fd0]">DOCX</span>
          </div>
          <h2 className="mb-1 text-[9px] font-bold text-[#8b9087]">{active.section}</h2>
          <h1 className="mb-3 text-2xl font-black text-[#1e2a3a]">{active.title}</h1>
          <p className="mb-3 border-r-2 border-[#2f6fd0] pr-3 text-[10.5px] leading-[1.9] text-[#565c55]">{active.body}</p>
          {page === 0 && (
            <div className="my-4 overflow-hidden rounded border border-[#e3e7ee]">
              <div className="flex items-center justify-between bg-[#f3f6fb] px-3 py-2 text-[8px] font-semibold text-[#4b5a70]">
                <span>مؤشر الأداء</span>
                <span>الهدف</span>
              </div>
              {[
                ["زمن الاستجابة", "12 ms"],
                ["الصيغ المدعومة", "34+"],
                ["الذاكرة في الخلفية", "18 MB"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between border-t border-[#edf0f5] px-3 py-1.5 text-[9.5px]">
                  <span className="text-[#5e6760]">{k}</span>
                  <span className="mono font-semibold text-[#22303f]">{v}</span>
                </div>
              ))}
            </div>
          )}
          <ul className="mt-3 space-y-1.5">
            {active.points.map((p) => (
              <li key={p} className="flex items-start gap-2 text-[10px] text-[#4f564f]">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#2f6fd0]" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center justify-between border-t border-[#e7e5dd] pt-3 text-[8px] text-[#9a9e95]">
            <span>سري · للاستخدام الداخلي</span>
            <span className="mono">صفحة {page + 1} من 6</span>
          </div>
        </article>
      </div>
      <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
        <div className="flex items-center gap-1">
          {WORD_PAGES.map((p, i) => (
            <button
              key={p.title}
              onClick={() => setPage(i)}
              className={cn("mono h-6 min-w-6 rounded px-1 text-[9px] transition", i === page ? "bg-lime font-bold text-ink" : "text-white/45 hover:bg-white/10 hover:text-white")}
              aria-label={`صفحة ${i + 1}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[10px] text-white/45">
          <Icon name="file" className="h-3.5 w-3.5" /> 6 صفحات · A4 · عربي/إنجليزي
        </div>
      </div>
    </div>
  );
}

const STATUS_STYLE: Record<string, string> = {
  "مكتمل": "bg-[#e4f6e9] text-[#1f7a45]",
  "قيد التنفيذ": "bg-[#fff2d9] text-[#96650d]",
  "لم يبدأ": "bg-[#eef0f2] text-[#67716a]",
};

export function SheetViewer({ file }: { file: DemoFile }) {
  const sheets = file.sheets ?? [];
  const [sheetIndex, setSheetIndex] = useState(0);
  const [cell, setCell] = useState<{ r: number; c: number } | null>(null);
  useEffect(() => {
    setSheetIndex(0);
    setCell(null);
  }, [file.id]);
  const sheet = sheets[sheetIndex];
  if (!sheet) return null;
  const letters = sheet.columns.map((_, i) => String.fromCharCode(65 + i));
  const cellValue = cell ? sheet.rows[cell.r]?.[cell.c] : "";

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#fbfbf9] text-[#242a26]">
      <div className="flex items-center gap-2 border-b border-[#e2e4df] bg-[#f2f4ef] px-3 py-2">
        <div className="flex min-w-0 items-center gap-1.5 rounded border border-[#cbd3c9] bg-white px-2 py-1">
          <span className="mono min-w-8 text-[10px] font-semibold text-[#5c6b5e]">{cell ? `${letters[cell.c]}${cell.r + 2}` : "A1"}</span>
          <span className="h-3 w-px bg-[#dfe3dd]" />
          <span className="mono truncate text-[10px] text-[#37403a]" dir="auto">{cellValue || "—"}</span>
        </div>
        <span className="mono hidden text-[10px] text-[#8a948b] sm:block">fx</span>
        <div className="flex-1" />
        <span className="rounded border border-[#cfe3d4] bg-[#eaf6ed] px-2 py-0.5 text-[9px] font-semibold text-[#277a48]">محسوبة</span>
      </div>
      <div className="scroll-thin min-h-0 flex-1 overflow-auto">
        <table className="w-full min-w-[620px] border-collapse text-right">
          <thead>
            <tr className="bg-[#eef1ec]">
              <th className="sticky right-0 z-10 w-9 border border-[#dde2da] bg-[#e8ece5] py-1 text-center">
                <span className="text-[9px] text-[#8b958c]">#</span>
              </th>
              {letters.map((l) => (
                <th key={l} className="mono border border-[#dde2da] py-1 text-center text-[9.5px] font-semibold text-[#77837a]">
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="bg-[#f3f6f0]">
              <td className="sticky right-0 z-10 border border-[#dde2da] bg-[#e8ece5] text-center">
                <span className="text-[9px] text-[#8b958c]">1</span>
              </td>
              {sheet.columns.map((c) => (
                <td key={c} className="border border-[#dde2da] px-2.5 py-2 text-[10px] font-bold whitespace-nowrap text-[#3c473e]">
                  {c}
                </td>
              ))}
            </tr>
            {sheet.rows.map((row, r) => (
              <tr key={r} className="group">
                <td className="sticky right-0 z-10 border border-[#e2e6df] bg-[#f1f3ef] text-center">
                  <span className="text-[9px] text-[#8b958c]">{r + 2}</span>
                </td>
                {row.map((value, c) => {
                  const selected = cell?.r === r && cell?.c === c;
                  const status = sheet.columns[c] === "الحالة" ? STATUS_STYLE[value] : undefined;
                  const pct = sheet.columns[c] === "التقدم" && value.endsWith("%");
                  return (
                    <td
                      key={c}
                      onClick={() => setCell({ r, c })}
                      className={cn(
                        "relative cursor-cell border border-[#e2e6df] px-2.5 py-1.5 text-[10px] whitespace-nowrap transition-colors",
                        selected ? "bg-[#e8f4ea] ring-2 ring-inset ring-[#4a9e63]" : "hover:bg-[#f5f8f3]"
                      )}
                    >
                      {status ? (
                        <span className={cn("inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold", status)}>{value}</span>
                      ) : pct ? (
                        <span className="flex items-center gap-1.5">
                          <span className="h-1 w-10 overflow-hidden rounded-full bg-[#e0e6dd]">
                            <span className="block h-full rounded-full bg-[#4a9e63]" style={{ width: value }} />
                          </span>
                          <span className="mono text-[9px] text-[#4d5a50]">{value}</span>
                        </span>
                      ) : (
                        <span className={cn(c === 0 ? "font-semibold text-[#2f3a33]" : "text-[#56625a]")}>{value}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-[#e2e4df] bg-[#f2f4ef] px-2 py-1.5">
        <div className="flex items-center gap-1">
          {sheets.map((s, i) => (
            <button
              key={s.name}
              onClick={() => setSheetIndex(i)}
              className={cn(
                "rounded-t border-b-2 px-2.5 py-1 text-[10px] transition",
                i === sheetIndex ? "border-[#4a9e63] bg-white font-semibold text-[#277a48]" : "border-transparent text-[#7b877c] hover:bg-white/60"
              )}
            >
              {s.name}
            </button>
          ))}
          <button className="grid h-5 w-5 place-items-center rounded text-[#8a958b] transition hover:bg-white" aria-label="ورقة جديدة">
            <Icon name="plus" className="h-3 w-3" />
          </button>
        </div>
        <span className="mono hidden text-[9px] text-[#8a958b] sm:block">{sheet.rows.length} صفوف · محفوظ</span>
      </div>
    </div>
  );
}

const SLIDE_GRADIENTS = [
  "from-[#1c2a1a] via-[#101510] to-[#0b0d0a]",
  "from-[#1b2434] via-[#12161f] to-[#0b0d11]",
  "from-[#152a24] via-[#101a16] to-[#0a0f0c]",
  "from-[#2a2019] via-[#191310] to-[#0e0b09]",
  "from-[#22251a] via-[#151710] to-[#0b0c09]",
  "from-[#241d33] via-[#16121f] to-[#0c0a11]",
];

export function SlidesViewer({ file }: { file: DemoFile }) {
  const slides = file.slides ?? [];
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [file.id]);
  const slide = slides[index];
  if (!slide) return null;

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="relative grid min-h-0 flex-1 place-items-center overflow-hidden rounded-xl border border-white/10 bg-[#0c0e12] p-3 sm:p-5">
        <div className={cn("relative flex aspect-[16/9] w-full max-w-3xl flex-col justify-between overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br p-6 shadow-[0_30px_70px_-25px_rgba(0,0,0,0.9)] sm:p-9", SLIDE_GRADIENTS[index % SLIDE_GRADIENTS.length])}>
          <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full blur-3xl" style={{ backgroundColor: `${slide.accent}22` }} />
          <div className="absolute right-0 bottom-0 h-40 w-40 rounded-full blur-3xl" style={{ backgroundColor: `${slide.accent}14` }} />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BrandMark className="h-6 w-6 rounded-md" />
              <span className="text-[9px] font-bold tracking-[0.2em] text-white/80">ALG-FAST LOOK</span>
            </div>
            <span className="mono rounded border border-white/15 px-1.5 py-0.5 text-[8px] text-white/50">{String(index + 1).padStart(2, "0")} / 12</span>
          </div>
          <div className="relative my-5 max-w-xl">
            <p className="mb-2 text-[9px] font-bold tracking-[0.22em]" style={{ color: slide.accent }}>
              {slide.kicker}
            </p>
            <h3 className="text-2xl leading-[1.2] font-black text-white sm:text-4xl">{slide.title}</h3>
            <p className="mt-2.5 max-w-md text-[11px] leading-relaxed text-white/60 sm:text-[12.5px]">{slide.body}</p>
          </div>
          <div className="relative flex items-end justify-between">
            <div className="flex gap-1">
              {slides.map((s, i) => (
                <span key={s.title} className={cn("h-1 rounded-full transition-all", i === index ? "w-5" : "w-1.5 bg-white/20")} style={i === index ? { backgroundColor: slide.accent } : undefined} />
              ))}
            </div>
            <span className="text-[8px] tracking-wider text-white/35">ALG © 2026 · CONFIDENTIAL</span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={index === 0}
            className="flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-[10px] text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
          >
            <Icon name="chevronRight" className="h-3.5 w-3.5" /> السابق
          </button>
          <button
            onClick={() => setIndex((i) => Math.min(slides.length - 1, i + 1))}
            disabled={index === slides.length - 1}
            className="flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-[10px] text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
          >
            التالي <Icon name="chevronLeft" className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="hidden gap-1.5 sm:flex">
          {slides.map((s, i) => (
            <button
              key={s.title}
              onClick={() => setIndex(i)}
              className={cn("h-1.5 w-6 rounded-full transition", i === index ? "bg-lime" : "bg-white/15 hover:bg-white/30")}
              aria-label={`شريحة ${i + 1}`}
            />
          ))}
        </div>
        <span className="mono text-[10px] text-white/40">{slides.length} من 12 شريحة · 16:9</span>
      </div>
    </div>
  );
}
