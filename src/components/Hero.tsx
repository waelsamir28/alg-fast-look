import { useEffect, useState } from "react";
import { IMAGES } from "../data/files";
import { BrandMark, Icon, WindowsMark } from "./Icons";
import { useSettings, useT, type Lang, type ThemeMode } from "../store/settings";
import { cn } from "../utils/cn";

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { settings, update, openSettings } = useSettings();
  const { t, lang } = useT();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: t("nav.demo"), href: "#demo" },
    { label: t("nav.features"), href: "#features" },
    { label: t("nav.settings"), href: "#control" },
    { label: t("nav.shortcuts"), href: "#shortcuts" },
    { label: t("nav.download"), href: "#download" },
  ];

  return (
    <header className={cn("sticky top-0 z-50 border-b transition-colors duration-300", scrolled ? "border-white/10 bg-ink/85 backdrop-blur-xl" : "border-transparent bg-transparent")}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        <a href="#top" className="flex shrink-0 items-center gap-2.5" aria-label="ALG-FAST LOOK — الرئيسية">
          <BrandMark className="h-9 w-9" />
          <span className="leading-none">
            <span className="block font-display text-[13px] font-bold tracking-tight text-white sm:text-[15px]">
              ALG<span className="text-lime">-</span>FAST LOOK
            </span>
            <span className="mt-1 hidden text-[8px] font-semibold tracking-[0.2em] text-white/35 sm:block">INSTANT FILE PREVIEW</span>
          </span>
        </a>

        <nav className="mx-auto hidden items-center gap-0.5 md:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="rounded-lg px-2.5 py-2 text-[11.5px] font-medium text-white/55 transition hover:bg-white/[0.06] hover:text-white">
              {link.label}
            </a>
          ))}
          <a href="#faq" className="rounded-lg px-2.5 py-2 text-[11.5px] font-medium text-white/55 transition hover:bg-white/[0.06] hover:text-white">{t("nav.faq")}</a>
        </nav>

        <div className="mr-auto flex items-center gap-1.5 md:mr-0">
          <button
            onClick={() => {
              const order: ThemeMode[] = ["dark", "light", "system"];
              update({ theme: order[(order.indexOf(settings.theme) + 1) % order.length] });
            }}
            title={`${t("settings.appearance")}: ${settings.theme}`}
            aria-label={t("settings.appearance")}
            className="hidden h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/55 transition hover:bg-white/10 hover:text-white sm:grid"
          >
            <Icon name={settings.theme === "dark" ? "layers" : settings.theme === "light" ? "sparkles" : "monitor"} className="h-3.5 w-3.5" />
          </button>
          <div className="hidden rounded-lg border border-white/10 p-0.5 sm:flex">
            {(["ar", "en"] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => update({ lang: code })}
                className={cn("rounded px-1.5 py-1 text-[8.5px] font-semibold uppercase transition", lang === code ? "bg-lime/85 text-ink" : "text-white/45 hover:text-white")}
                aria-label={code === "ar" ? "العربية" : "English"}
              >
                {code}
              </button>
            ))}
          </div>
          <button
            onClick={() => openSettings("general")}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2 py-2 text-[10px] text-white/60 transition hover:border-lime/30 hover:bg-lime/10 hover:text-lime"
          >
            <Icon name="settings" className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{t("nav.control")}</span>
          </button>
          <a href="#download" className="group flex items-center gap-1.5 rounded-lg bg-lime px-2.5 py-2 text-[11px] font-bold text-ink shadow-[0_10px_30px_-12px_rgba(200,247,109,0.7)] transition hover:brightness-95 sm:px-3.5">
            <Icon name="download" className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span className="hidden sm:inline">{t("cta.download")}</span>
            <span className="sm:hidden">تحميل</span>
          </a>
          <button onClick={() => setOpen((o) => !o)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/70 transition hover:bg-white/10 md:hidden" aria-label={t("settings.search")} aria-expanded={open}>
            <Icon name={open ? "close" : "menu"} className="h-4 w-4" />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/8 bg-ink/95 backdrop-blur-xl md:hidden">
          <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-3">
            {[...links, { label: t("nav.faq"), href: "#faq" }].map((link) => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-white/70 transition hover:bg-white/[0.06] hover:text-white">
                {link.label}
              </a>
            ))}
            <div className="mt-1 flex items-center gap-2 border-t border-white/8 pt-2">
              <button onClick={() => { openSettings("general"); setOpen(false); }} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-lime py-2 text-[11px] font-bold text-ink">
                <Icon name="settings" className="h-3.5 w-3.5" /> {t("nav.control")}
              </button>
              <SegmentedTheme />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function SegmentedTheme() {
  const { settings, update } = useSettings();
  return (
    <div className="flex rounded-lg border border-white/10 p-0.5">
      {([["dark", "ليلي"], ["light", "نهاري"], ["system", "تلقائي"]] as const).map(([mode, label]) => (
        <button key={mode} onClick={() => update({ theme: mode })} className={cn("rounded px-2 py-1 text-[9px] transition", settings.theme === mode ? "bg-lime/85 font-semibold text-ink" : "text-white/50")}>
          {label}
        </button>
      ))}
    </div>
  );
}

function HeroPreview() {
  return (
    <div data-keep-dark className="relative mx-auto w-full max-w-[460px] px-2 pt-6 pb-10 sm:px-0">
      <div className="absolute top-10 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-lime/18 blur-[90px]" />
      <div className="absolute right-0 bottom-16 h-48 w-48 rounded-full bg-[#7c6cff]/20 blur-[80px]" />

      <div className="absolute inset-x-8 -top-1 h-40 rotate-3 rounded-2xl border border-white/8 bg-white/[0.03]" />
      <div className="absolute inset-x-4 top-3 h-40 rotate-1 rounded-2xl border border-white/10 bg-white/[0.04]" />

      <div className="relative animate-float-slow rounded-2xl border border-white/12 bg-[#14171b]/90 p-2 shadow-[0_50px_100px_-30px_rgba(0,0,0,0.95)] backdrop-blur-xl">
        <div className="flex items-center gap-2 px-1.5 pt-1 pb-2">
          <span className="grid h-6 w-6 place-items-center rounded-md border border-[#8be9c0]/30 bg-[#8be9c0]/12 text-[7px] font-bold text-[#8be9c0]">JPG</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10.5px] font-semibold text-white/90" dir="auto">alps-at-sunset.jpg</p>
            <p dir="ltr" className="mono text-right text-[8px] text-white/35">3840 × 2160 · 8.4 MB</p>
          </div>
          <span className="flex gap-1 text-white/35">
            {["pin", "external", "close"].map((i) => (
              <span key={i} className="grid h-5 w-5 place-items-center rounded border border-white/8 bg-white/[0.04]">
                <Icon name={i} className="h-2.5 w-2.5" />
              </span>
            ))}
          </span>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-white/10">
          <img src={IMAGES.alps} alt="معاينة صورة جبال الألب داخل ALG-FAST LOOK" className="h-[218px] w-full object-cover sm:h-[240px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
          <span className="absolute top-2.5 right-2.5 rounded-md border border-white/15 bg-black/45 px-1.5 py-0.5 text-[8px] text-white/80 backdrop-blur">تمت المعاينة في 12ms</span>
          <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1 rounded-md border border-white/15 bg-black/50 px-1.5 py-1 backdrop-blur">
              <Icon name="image" className="h-2.5 w-2.5 text-white/60" />
              <span dir="ltr" className="mono text-[8px] text-white/70">3840 × 2160</span>
            </div>
            <div className="flex items-center gap-1 rounded-md border border-white/15 bg-black/50 px-1.5 py-1 backdrop-blur">
              <Icon name="chevronRight" className="h-2.5 w-2.5 text-white/60" />
              <span className="mono text-[8px] text-white/70">1 / 17</span>
              <Icon name="chevronLeft" className="h-2.5 w-2.5 text-white/60" />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between px-1.5 pt-2 pb-1">
          <span className="flex items-center gap-1 text-[8px] text-white/30">
            <span className="h-1 w-1 rounded-full bg-lime" /> معاينة فورية · بدون فتح الملف
          </span>
          <span className="flex gap-1">
            {["JPG", "PSD", "PDF", "MP4", "ZIP"].map((t) => (
              <span key={t} className={cn("mono rounded border px-1 py-0.5 text-[6.5px] font-semibold", t === "JPG" ? "border-[#8be9c0]/30 bg-[#8be9c0]/10 text-[#8be9c0]" : "border-white/8 text-white/30")}>
                {t}
              </span>
            ))}
          </span>
        </div>
      </div>

      <div className="absolute -right-1 -bottom-1 sm:-right-4">
        <div className="keycap-lime rotate-[-6deg] rounded-xl px-4 pt-2.5 pb-3 sm:px-5">
          <span className="mono block text-[9px] font-bold tracking-wider opacity-60">PRESS</span>
          <span className="mono block text-lg leading-none font-bold sm:text-xl">Space</span>
        </div>
        <span className="mt-2 block rotate-[-6deg] text-center text-[8.5px] font-medium text-white/40">معاينة / إغلاق</span>
      </div>

      <div className="absolute -top-2 -left-1 animate-float rounded-xl border border-white/12 bg-[#171b20]/95 px-2.5 py-2 shadow-2xl backdrop-blur sm:-left-5">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-lime/15 text-lime">
            <Icon name="zap" className="h-3 w-3" />
          </span>
          <div>
            <p className="mono text-[12px] leading-none font-bold text-white">12ms</p>
            <p className="mt-0.5 text-[7.5px] text-white/40">زمن الاستجابة</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-20 -left-2 flex flex-col gap-1.5 sm:-left-7">
        {["PDF", "ZIP", "MP4"].map((t, i) => (
          <span key={t} className="rounded-md border border-white/12 bg-[#15181d]/95 px-1.5 py-1 font-mono text-[7px] font-bold text-white/50 shadow-xl backdrop-blur" style={{ transform: `translateX(${i * 4}px)` }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Hero() {
  const { settings } = useSettings();
  const en = settings.lang === "en";
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 right-1/4 h-[520px] w-[520px] rounded-full bg-lime/[0.07] blur-[120px]" />
        <div className="absolute top-20 -left-20 h-[420px] w-[420px] rounded-full bg-[#6d5ef8]/[0.09] blur-[110px]" />
        <div className="linegrid absolute inset-0 opacity-40 mask-fade-b" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
          <div className="animate-slide-up">
            <div className="mb-5 inline-flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full border border-lime/25 bg-lime/[0.08] py-1 pr-2 pl-2.5 text-[10.5px] font-medium text-lime">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
                </span>
                {en ? "Instant preview · built for Windows" : "معاينة فورية · مصمم لويندوز"}
              </span>
              <span className="rounded-full border border-white/10 px-2 py-1 font-mono text-[9px] text-white/35">v1.4.2</span>
            </div>

            <h1 className="text-[36px] leading-[1.22] font-black tracking-tight text-white sm:text-[52px] lg:text-[60px] lg:leading-[1.18]">
              {en ? "Press" : "اضغط"} <span className="text-glow text-lime">{en ? "Space" : "مسافة"}</span>{en ? "." : "."}
              <br />
              {en ? "See any file" : "شوف أي ملف"}
              <br />
              <span className="relative inline-block">
                {en ? "before you open it." : "قبل ما تفتحه."}
                <svg className="absolute -bottom-2 right-0 h-3 w-[92%] text-lime/45" viewBox="0 0 200 12" fill="none" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 8c40-6 100-8 196-3" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-[13.5px] leading-[1.9] text-white/50 sm:text-[14.5px]">
              {en
                ? "A tiny tray utility that gives you an instant floating preview of any file in Windows Explorer or on your desktop. Images, PDF, Office, video, archives and code — in one glass window, in about 12 milliseconds."
                : <>أداة صغيرة في شريط المهام تمنحك معاينة لحظية لأي ملف داخل مستكشف ويندوز أو على سطح المكتب. صور، PDF، أوفيس، فيديو، أرشيف وأكواد — في نافذة عائمة واحدة وخلال <span className="font-semibold text-white/80">12 مللي ثانية</span>.</>}
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <a
                href="#download"
                className="group flex items-center justify-center gap-2 rounded-xl bg-lime px-5 py-3 text-[13px] font-bold text-ink shadow-[0_18px_50px_-16px_rgba(200,247,109,0.7)] transition hover:-translate-y-0.5 hover:bg-lime-deep"
              >
                <WindowsMark className="h-4 w-4" />
                {en ? "Download for Windows" : "حمّل لويندوز مجاناً"}
                <Icon name="arrowLeft" className="h-4 w-4 transition group-hover:-translate-x-1" />
              </a>
              <a href="#demo" className="group flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-5 py-3 text-[13px] font-semibold text-white/85 transition hover:border-white/25 hover:bg-white/[0.08]">
                <Icon name="keyboard" className="h-4 w-4 text-lime" />
                {en ? "Try the live preview" : "جرّب المعاينة الآن"}
                <Icon name="chevronDown" className="h-3.5 w-3.5 text-white/40 transition group-hover:translate-y-0.5" />
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10.5px] text-white/35">
              {(en ? ["100% free", "No account", "External floating window", "5 preview skins"] : ["مجاني بالكامل", "بدون حساب", "نافذة عائمة خارجية", "5 قوالب للمعاينة"]).map((t) => (
                <span key={t} className="flex items-center gap-1.5">
                  <Icon name="check" className="h-3 w-3 text-lime/70" strokeWidth={2.5} /> {t}
                </span>
              ))}
            </div>

            <div className="mt-8 grid max-w-lg grid-cols-3 divide-x divide-x-reverse divide-white/10 rounded-xl border border-white/8 bg-white/[0.02]">
              {[
                { value: "12ms", label: en ? "average latency" : "متوسط الاستجابة" },
                { value: "+34", label: en ? "formats supported" : "صيغة مدعومة" },
                { value: "18MB", label: en ? "background memory" : "ذاكرة في الخلفية" },
              ].map((s) => (
                <div key={s.label} className="px-3 py-3 text-center">
                  <p dir="ltr" className="num text-lg font-bold text-white">{s.value}</p>
                  <p className="mt-0.5 text-[9px] text-white/35">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <HeroPreview />
          </div>
        </div>
      </div>
    </section>
  );
}

const TOOLS = ["Windows Explorer", "Photoshop", "Illustrator", "Microsoft Office", "WinRAR", "VLC", "VS Code", "Figma"];

export function ToolStrip() {
  return (
    <section className="relative border-y border-white/[0.06] bg-white/[0.015]">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:gap-8 lg:px-8">
        <p className="shrink-0 text-[10px] font-semibold tracking-wider text-white/30">{useSettings().settings.lang === "en" ? "Works with your daily tools" : "يتكامل مع أدواتك اليومية"}</p>
        <div className="hidden h-4 w-px bg-white/10 lg:block" />
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {TOOLS.map((tool) => (
            <span key={tool} className="flex items-center gap-1.5 text-[11px] font-medium text-white/35 transition hover:text-white/65">
              <span className="h-1.5 w-1.5 rounded-[2px] bg-white/20" />
              {tool}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
