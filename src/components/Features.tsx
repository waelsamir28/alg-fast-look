import { useState } from "react";
import { IMAGES } from "../data/files";
import { BrandMark, Icon } from "./Icons";
import { FeatureCard, SectionHeading } from "./Section";
import { cn } from "../utils/cn";

function ImagesVisual() {
  return (
    <div data-keep-dark className="relative h-40 overflow-hidden rounded-xl border border-white/8 bg-black/25 sm:h-44">
      <img src={IMAGES.alps} alt="معاينة صورة طبيعية" loading="lazy" className="absolute top-3 right-3 h-[88%] w-[62%] rounded-lg border border-white/15 object-cover shadow-[0_18px_40px_-12px_rgba(0,0,0,0.9)] transition duration-500 group-hover:-rotate-1 group-hover:scale-[1.02]" />
      <img src={IMAGES.studio} alt="معاينة صورة تصميم" loading="lazy" className="absolute bottom-3 left-3 h-[62%] w-[34%] rotate-[-4deg] rounded-lg border border-white/15 object-cover shadow-2xl transition duration-500 group-hover:rotate-0" />
      <div className="absolute top-6 left-8 flex h-16 w-14 rotate-3 flex-col items-center justify-center gap-1 rounded-lg border border-[#4ea8ff]/35 bg-[#101a26] shadow-2xl transition group-hover:rotate-1">
        <Icon name="layers" className="h-4 w-4 text-[#4ea8ff]" />
        <span className="mono text-[7.5px] font-bold text-[#4ea8ff]">PSD</span>
        <span className="text-[6px] text-white/30">5 طبقات</span>
      </div>
      <span className="absolute right-4 bottom-3 rounded-md border border-white/12 bg-black/60 px-1.5 py-1 font-mono text-[7.5px] text-white/70 backdrop-blur">3840 × 2160 · JPG</span>
      <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#0d1013] to-transparent" />
    </div>
  );
}

function DocsVisual() {
  return (
    <div className="relative h-40 overflow-hidden rounded-xl border border-white/8 bg-[#20242a] p-2.5 sm:h-44">
      <div className="mx-auto h-full w-[78%] rounded-[2px] bg-[#fbfaf6] px-3 py-2 shadow-xl">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="h-1 w-6 rounded-full bg-[#8fbe3a]" />
          <span className="mono text-[5.5px] text-[#999]">1 / 8</span>
        </div>
        <div className="mb-1 h-1.5 w-2/3 rounded-sm bg-[#2a2f2a]" />
        <div className="space-y-[3px]">
          {[95, 88, 92, 70, 84, 55].map((w, i) => (
            <span key={i} className="block h-[2px] rounded bg-[#c9ccc4]" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="mt-1.5 flex gap-1">
          <span className="h-3 w-1/3 rounded-sm bg-[#edf3e4]" />
          <span className="h-3 flex-1 rounded-sm bg-[#f2f1ec]" />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-gradient-to-t from-[#20242a] to-transparent pt-4 pb-1.5">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
          <span key={p} className={cn("h-1 rounded-full", p === 1 ? "w-4 bg-lime" : "w-1.5 bg-white/20")} />
        ))}
      </div>
    </div>
  );
}

function MediaVisual() {
  const bars = Array.from({ length: 34 }, (_, i) => 20 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.3)) * 80);
  return (
    <div data-keep-dark className="flex h-24 items-center gap-3 overflow-hidden rounded-xl border border-white/8 bg-[#0d1013] px-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lime text-ink shadow-[0_8px_24px_-8px_rgba(200,247,109,0.7)]">
        <Icon name="play" className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex h-12 items-center gap-[2px]" dir="ltr">
          {bars.map((h, i) => (
            <span key={i} className={cn("w-full rounded-full", i < 22 ? "bg-lime/80" : "bg-white/15")} style={{ height: `${h}%` }} />
          ))}
        </div>
        <div className="mono mt-1.5 flex items-center justify-between text-[7px] text-white/30">
          <span>01:12</span>
          <span className="text-white/45">03:34</span>
        </div>
      </div>
    </div>
  );
}

function ArchiveVisual() {
  return (
    <div data-keep-dark className="h-24 overflow-hidden rounded-xl border border-white/8 bg-[#0d1013] p-2">
      {[
        { name: "mocks/", size: "18.4 MB", pct: "62%", folder: true },
        { name: "icons/", size: "1.2 MB", pct: "31%", folder: true },
        { name: "brand-cover.psd", size: "148 MB", pct: "74%", folder: false },
      ].map((row) => (
        <div key={row.name} className="flex items-center gap-1.5 border-b border-white/[0.04] py-1.5 last:border-0">
          <Icon name={row.folder ? "folder" : "file"} className={cn("h-3 w-3", row.folder ? "text-[#f2d16b]" : "text-white/35")} />
          <span className="min-w-0 flex-1 truncate font-mono text-[8px] text-white/60">{row.name}</span>
          <span className="font-mono text-[7px] text-white/25">{row.size}</span>
          <span className="h-1 w-8 overflow-hidden rounded-full bg-white/10">
            <span className="block h-full rounded-full bg-lime/70" style={{ width: row.pct }} />
          </span>
        </div>
      ))}
    </div>
  );
}

function CodeVisual() {
  const lines = [
    [["const ", "#c0b2ff"], ["preview", "#dfe4de"], [" = ", "#7f8a81"], ["await ", "#c0b2ff"], ["resolve", "#8be9c0"], ["(file, ", "#dfe4de"], ["8", "#ffcf7a"], [");", "#7f8a81"]],
    [["if ", "#c0b2ff"], ["(", "#7f8a81"], ["Space", "#8be9c0"], [") ", "#7f8a81"], ["open", "#8be9c0"], ["(viewer);", "#dfe4de"]],
    [],
    [["// ", "#5d6b5f"], ["12ms · zero temp files", "#5d6b5f"]],
  ] as [string, string][][];
  return (
    <div data-keep-dark className="h-24 overflow-hidden rounded-xl border border-white/8 bg-[#0b0e11] py-2" dir="ltr">
      {lines.map((line, i) => (
        <div key={i} className="flex px-2">
          <span className="mono w-5 shrink-0 text-right text-[8px] leading-5 text-white/15">{i + 1}</span>
          <span className="mono pl-2 text-[8.5px] leading-5 whitespace-nowrap">
            {line.length ? line.map(([t, c], j) => <span key={j} style={{ color: c }}>{t}</span>) : " "}
          </span>
        </div>
      ))}
    </div>
  );
}

function FolderVisual() {
  const gradient = "conic-gradient(#c8f76d 0% 48%, #8fb8ff 48% 74%, #b7a6ff 74% 92%, #ffb166 92% 100%)";
  return (
    <div data-keep-dark className="flex flex-wrap items-center gap-5 sm:flex-nowrap">
      <div className="relative grid h-28 w-28 shrink-0 place-items-center rounded-full sm:h-32 sm:w-32" style={{ background: gradient }}>
        <div className="grid h-[74%] w-[74%] place-items-center rounded-full bg-[#111418] text-center">
          <div>
            <p className="num text-base font-bold text-white">6.8 GB</p>
            <p className="text-[7.5px] tracking-wider text-white/35">إجمالي المجلد</p>
          </div>
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        {[
          { l: "صور", v: "3.4 GB", p: 48, c: "#c8f76d" },
          { l: "فيديو", v: "1.8 GB", p: 26, c: "#8fb8ff" },
          { l: "تصميم", v: "1.1 GB", p: 18, c: "#b7a6ff" },
          { l: "مستندات", v: "0.5 GB", p: 8, c: "#ffb166" },
        ].map((b) => (
          <div key={b.l} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-[2px]" style={{ background: b.c }} />
            <span className="w-12 text-[9.5px] text-white/50">{b.l}</span>
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/8">
              <span className="block h-full rounded-full" style={{ width: `${b.p}%`, background: b.c }} />
            </span>
            <span className="mono w-10 text-left text-[8px] text-white/30">{b.v}</span>
          </div>
        ))}
        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[9px] text-white/35">
          <span className="flex items-center gap-1"><Icon name="file" className="h-3 w-3" /> 1,284 ملفاً</span>
          <span className="flex items-center gap-1"><Icon name="folder" className="h-3 w-3 text-[#f2d16b]" /> 96 مجلداً</span>
          <span className="flex items-center gap-1"><Icon name="zap" className="h-3 w-3 text-lime/70" /> في 84ms</span>
        </div>
      </div>
    </div>
  );
}

export function Features() {
  return (
    <section id="features" className="relative">
      <div className="pointer-events-none absolute top-1/3 -right-20 h-72 w-72 rounded-full bg-lime/[0.05] blur-[100px]" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading
          eyebrow="BUILT-IN VIEWERS · كل الصيغ"
          title={
            <>
              عارض واحد. <span className="text-lime">عشرات الصيغ.</span>
              <br className="hidden sm:block" /> بدون برامج إضافية.
            </>
          }
          description="لا حاجة لفتح Photoshop لتعرف شكل التصميم، أو Acrobat لقراءة أول صفحة. محركات المعاينة الأصلية مدمجة وتعمل محلياً على جهازك."
          action={
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] text-white/45">
              <Icon name="layers" className="h-3.5 w-3.5 text-lime" />
              <span className="mono">34+</span> صيغة ملف مدعومة
            </div>
          }
        />

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <FeatureCard
            icon="image"
            color="#8be9c0"
            title="الصور والتصميم"
            description="معاينة كاملة مع الأبعاد ومساحة الألوان، وقراءة الطبقات في ملفات PSD."
            chips={["PNG", "JPG", "WEBP", "GIF", "BMP", "SVG", "ICO", "PSD", "AI", "EPS", "RAW"]}
            note="دعم الطبقات والشفافية + معاينة RAW"
            className="lg:col-span-7"
          >
            <ImagesVisual />
          </FeatureCard>

          <FeatureCard
            icon="file"
            color="#ff9a9a"
            title="المستندات والأوفيس"
            description="PDF مع شرائح الصفحات، وعرض سريع لمستندات Word وExcel وPowerPoint."
            chips={["PDF", "DOCX", "XLSX", "PPTX"]}
            note="محرك WebView2 مدمج · جزء من الصفحة فقط"
            className="lg:col-span-5"
          >
            <DocsVisual />
          </FeatureCard>

          <FeatureCard
            icon="film"
            color="#ff9ed2"
            title="الوسائط"
            description="مشغّل فيديو وصوت بشريط تقديم، وتقديم/تأخير، وتحكم بالصوت من عجلة الماوس."
            chips={["MP4", "MKV", "AVI", "MP3", "WAV", "MOV"]}
            className="lg:col-span-4"
          >
            <MediaVisual />
          </FeatureCard>

          <FeatureCard
            icon="archive"
            color="#ffb166"
            title="المضغوطة"
            description="شجرة الملفات والمجلدات داخل الأرشيف مع الحجم ونسبة الضغط، دون فك الضغط."
            chips={["ZIP", "RAR", "7Z", "TAR", "GZ"]}
            className="lg:col-span-4"
          >
            <ArchiveVisual />
          </FeatureCard>

          <FeatureCard
            icon="code"
            color="#b7a6ff"
            title="النصوص والأكواد"
            description="عرض الملفات النصية مع تلوين الصيغة وأرقام الأسطر والتفاف اختياري."
            chips={["TXT", "JSON", "XML", "CSV", "CS", "PY", "JS", "TS"]}
            className="lg:col-span-4"
          >
            <CodeVisual />
          </FeatureCard>

          <FeatureCard
            icon="folder"
            color="#f2d16b"
            title="المجلدات"
            description="ضغطة مسافة على مجلد تعرض حجمه الإجمالي، عدد ملفاته، ومجلداته الفرعية، مع توزيع الأنواع."
            chips={["إجمالي الحجم", "عدد الملفات", "عدد المجلدات", "أكبر الملفات"]}
            className="sm:col-span-2 lg:col-span-12"
          >
            <FolderVisual />
          </FeatureCard>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/8 bg-white/8 lg:grid-cols-4">
          {[
            { value: "12", suffix: "ms", label: "متوسط زمن فتح المعاينة", icon: "zap" },
            { value: "34", suffix: "+", label: "صيغة ملف مدعومة", icon: "layers" },
            { value: "18", suffix: "MB", label: "ذاكرة عند العمل بالخلفية", icon: "cpu" },
            { value: "0", suffix: "", label: "ملفات مؤقتة على القرص", icon: "shield" },
          ].map((s) => (
            <div key={s.label} className="group relative bg-[#0b0d10] px-4 py-5 transition hover:bg-[#0f1216]">
              <Icon name={s.icon} className="mb-2 h-4 w-4 text-lime/60" />
              <p dir="ltr" className="num text-2xl font-bold text-white sm:text-3xl">
                {s.value}
                <span className="text-sm text-lime">{s.suffix}</span>
              </p>
              <p className="mt-1 text-[10px] text-white/35">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SettingToggle({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!on)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-right transition hover:bg-white/[0.04]" role="switch" aria-checked={on} aria-label={label}>
      <span className="min-w-0 flex-1">
        <span className="block text-[11.5px] font-medium text-white/80">{label}</span>
        <span className="mt-0.5 block text-[9px] text-white/30">{hint}</span>
      </span>
      <span className={cn("relative h-5 w-9 shrink-0 rounded-full border transition", on ? "border-lime/50 bg-lime/85" : "border-white/15 bg-white/12")}>
        <span className={cn("absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow transition-all", on ? "left-0.5" : "left-[18px]")} />
      </span>
    </button>
  );
}

export function TraySection() {
  const [startup, setStartup] = useState(true);
  const [autoPreview, setAutoPreview] = useState(false);
  const [pin, setPin] = useState(true);
  const [sounds, setSounds] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [lang, setLang] = useState<"ar" | "en">("ar");

  return (
    <section className="relative border-y border-white/[0.06] bg-gradient-to-b from-white/[0.02] to-transparent">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="SYSTEM TRAY · في الخلفية"
              title={
                <>
                  يبدأ مع ويندوز.
                  <br />
                  <span className="text-lime">ويبقى خارج طريقك.</span>
                </>
              }
              description="أيقونة صغيرة في شريط المهام. لا نوافذ مزعجة، ولا استهلاك للذاكرة، ولا حاجة لتذكّر تشغيله. يعمل من لحظة تسجيل الدخول."
            />
            <div className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {[
                ["بدء تلقائي مع ويندوز", "مزامنة مع إعدادات النظام"],
                ["وضع داكن تلقائي", "يتابع مظهر ويندوز 10 / 11"],
                ["واجهة عربية وإنجليزية", "خط Cairo وتخطيط RTL"],
                ["تحديثات صامتة", "بدون إعادة تشغيل الجهاز"],
                ["معاينة تلقائية اختيارية", "لمجرد تحديد الملف"],
                ["شريط مهام نظيف", "أيقونة واحدة فقط"],
              ].map(([t, d]) => (
                <div key={t} className="flex items-start gap-2">
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-lime/25 bg-lime/10">
                    <Icon name="check" className="h-2.5 w-2.5 text-lime" strokeWidth={3} />
                  </span>
                  <div>
                    <p className="text-[11px] font-medium text-white/75">{t}</p>
                    <p className="text-[9px] text-white/30">{d}</p>
                  </div>
                </div>
              ))}
            </div>
            <a href="#download" className="mt-7 inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2.5 text-[11.5px] font-semibold text-white/80 transition hover:border-lime/30 hover:bg-lime/10 hover:text-lime">
              <Icon name="download" className="h-3.5 w-3.5" /> نزّل الإصدار 1.4.2
            </a>
          </div>

          <div className="relative mx-auto w-full max-w-[420px]">
            <div className="pointer-events-none absolute inset-8 rounded-full bg-lime/10 blur-[70px]" />
            <div data-keep-dark className="relative animate-float-slow rounded-2xl border border-white/12 bg-[#121519]/95 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.95)] backdrop-blur-xl">
              <div className="flex items-center gap-2.5 border-b border-white/8 px-4 py-3">
                <BrandMark className="h-8 w-8 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-bold text-white">ALG-FAST LOOK</p>
                  <p className="text-[9px] text-white/35">الإعدادات السريعة · v1.4.2</p>
                </div>
                <span className="flex items-center gap-1 rounded-full border border-lime/25 bg-lime/10 px-1.5 py-0.5 text-[8px] text-lime">
                  <span className="h-1 w-1 rounded-full bg-lime" /> نشط
                </span>
              </div>
              <div className="p-2.5">
                <p className="px-2 py-1 text-[8px] font-bold tracking-wider text-white/25">التشغيل والسلوك</p>
                <SettingToggle label="تشغيل مع ويندوز" hint="Run at Startup · تسجيل الدخول التالي" on={startup} onChange={setStartup} />
                <SettingToggle label="معاينة عند التحديد" hint="بدون الضغط على مسافة" on={autoPreview} onChange={setAutoPreview} />
                <SettingToggle label="تثبيت النافذة في الأعلى" hint="Always on top" on={pin} onChange={setPin} />
                <SettingToggle label="أصوات التأكيد" hint="نغمة خفيفة عند الفتح" on={sounds} onChange={setSounds} />
                <SettingToggle label="الوضع الداكن التلقائي" hint="يطابق إعدادات ويندوز" on={darkMode} onChange={setDarkMode} />
                <div className="my-1 mx-2 h-px bg-white/[0.06]" />
                <div className="flex items-center justify-between gap-2 px-2 py-2">
                  <span className="flex items-center gap-2 text-[11px] text-white/75"><Icon name="keyboard" className="h-3.5 w-3.5 text-lime" /> لغة الواجهة</span>
                  <div className="flex rounded-md border border-white/10 bg-black/25 p-0.5">
                    {([["ar", "العربية"], ["en", "English"]] as const).map(([code, label]) => (
                      <button key={code} onClick={() => setLang(code)} className={cn("rounded px-2 py-1 text-[8.5px] transition", lang === code ? "bg-white/12 text-white" : "text-white/35 hover:text-white/70")}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 px-2 pb-1.5">
                  <span className="flex items-center gap-2 text-[11px] text-white/75"><Icon name="command" className="h-3.5 w-3.5 text-[#b7a6ff]" /> اختصار المعاينة</span>
                  <kbd className="keycap rounded px-2 py-1 font-mono text-[9px] text-white/80">Space</kbd>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-white/8 px-3 py-2">
                <span className="text-[8.5px] text-white/30">Registry · HKCU\Software\ALG</span>
                <span className="flex items-center gap-1 text-[8.5px] text-lime/70"><Icon name="checkCircle" className="h-3 w-3" /> محفوظ</span>
              </div>
            </div>

            <div className="absolute -bottom-12 left-1/2 w-[92%] -translate-x-1/2 rounded-xl border border-white/12 bg-[#0c0f12]/95 p-2 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-1.5">
                <span className="grid h-6 w-6 place-items-center rounded bg-white/8 text-white/50"><BrandMark className="h-4 w-4 rounded" /></span>
                <span className="grid h-6 w-6 place-items-center rounded border border-white/8 bg-gradient-to-br from-[#2b3a17] to-[#121a09]"><BrandMark className="h-3.5 w-3.5 rounded-[3px]" /></span>
                <div className="mr-auto flex items-center gap-2 text-white/40">
                  <Icon name="wifi" className="h-3 w-3" />
                  <Icon name="volume" className="h-3 w-3" />
                  <span className="mono text-[7px]">12:42</span>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-lime/20 bg-lime/[0.06] px-2 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                <span className="text-[9px] font-medium text-white/70">ALG-FAST LOOK جاهز</span>
                <span className="mr-auto font-mono text-[8px] text-white/30">اضغط Space لمعاينة الملف</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
