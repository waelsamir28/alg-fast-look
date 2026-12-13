import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ACCENTS, SKINS, useSettings, useT, type Lang, type LogEntry, type ThemeMode } from "../store/settings";
import { BrandMark, Icon, WindowsMark } from "./Icons";
import { cn } from "../utils/cn";

const TABS = [
  { id: "general", icon: "settings" },
  { id: "appearance", icon: "sparkles" },
  { id: "behavior", icon: "gauge" },
  { id: "integration", icon: "monitor" },
  { id: "updates", icon: "refresh" },
  { id: "privacy", icon: "shield" },
  { id: "about", icon: "hexagon" },
] as const;

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn("relative h-5 w-9 shrink-0 rounded-full border transition", on ? "border-lime/50 bg-lime/85" : "border-black/15 bg-black/15 dark:border-white/15 dark:bg-white/12")}
    >
      <span className={cn("absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow transition-all", on ? "left-0.5" : "left-[18px]")} />
    </button>
  );
}

function Row({ title, hint, children, badge }: { title: string; hint?: string; children: ReactNode; badge?: string }) {
  return (
    <div className="flex flex-col gap-2 border-b border-black/[0.06] px-3 py-3 last:border-0 sm:flex-row sm:items-center sm:gap-4 sm:px-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="text-[11.5px] font-semibold">{title}</p>
          {badge && <span className="rounded border border-lime/30 bg-lime/10 px-1 py-0.5 font-mono text-[7px] text-lime-deep">{badge}</span>}
        </div>
        {hint && <p className="mt-0.5 text-[9.5px] leading-relaxed opacity-45">{hint}</p>}
      </div>
      <div className="flex shrink-0 justify-end">{children}</div>
    </div>
  );
}

function Card({ title, hint, children, icon }: { title: string; hint?: string; children: ReactNode; icon?: string }) {
  return (
    <section className="overflow-hidden rounded-xl border border-black/8 bg-white/70 shadow-sm dark:border-white/8 dark:bg-white/[0.025]">
      <header className="flex items-center gap-2 border-b border-black/[0.06] bg-black/[0.02] px-3 py-2 dark:border-white/[0.06] dark:bg-white/[0.02]">
        {icon && <Icon name={icon} className="h-3.5 w-3.5 text-lime-deep" />}
        <h3 className="text-[11px] font-bold">{title}</h3>
        {hint && <span className="mr-auto text-left text-[8.5px] opacity-40">{hint}</span>}
      </header>
      {children}
    </section>
  );
}

function Segmented<T extends string>({ value, options, onChange, small }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; small?: boolean }) {
  return (
    <div className="flex rounded-lg border border-black/10 bg-black/[0.03] p-0.5 dark:border-white/10 dark:bg-black/25">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={cn("rounded-md px-2 py-1 font-medium transition", small ? "text-[8.5px]" : "text-[9.5px]", value === o.id ? "bg-lime/85 text-[#151f09] shadow-sm" : "opacity-50 hover:opacity-90")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function MiniSkin({ id, active }: { id: string; active?: boolean }) {
  const map: Record<string, string> = {
    glass: "linear-gradient(135deg,#2c333c,#11151a)",
    minimal: "linear-gradient(135deg,#ffffff,#e4e8df)",
    neon: "linear-gradient(135deg,#0c1a12,#0a0d10)",
    paper: "linear-gradient(135deg,#f7f0dd,#e6dcc4)",
    matte: "linear-gradient(135deg,#1c1e21,#0a0b0c)",
  };
  const dark = id !== "minimal" && id !== "paper";
  return (
    <span className={cn("relative block h-14 w-full overflow-hidden rounded-md border", active ? "border-lime" : "border-black/10 dark:border-white/10")} style={{ background: map[id] }}>
      <span className="absolute inset-x-2 top-2 h-1.5 rounded-full" style={{ background: active ? "var(--accent)" : dark ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.2)" }} />
      <span className="absolute inset-x-2 top-5 h-5 rounded" style={{ background: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)" }} />
      {id === "neon" && <span className="absolute inset-0 rounded-md shadow-[inset_0_0_12px_rgba(200,247,109,0.35)]" />}
    </span>
  );
}

function fmtSize(kb: number) {
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} GB` : `${kb} MB`;
}

export function SettingsApp() {
  const { settings, update, settingsOpen, settingsTab, closeSettings, resetSettings, clearHistory, clearPinned, clearSession, clearAll, clearErrors, exportSettings, importSettings } = useSettings();
  const { t, lang } = useT();
  const [tab, setTab] = useState(settingsTab || "general");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<string | null>(null);
  const [formats, setFormats] = useState<string[]>(["JPG", "PNG", "PDF", "PSD", "MP4", "ZIP", "CS", "XLSX"]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const L = (ar: string, en: string) => (lang === "ar" ? ar : en);

  useEffect(() => {
    if (!settingsOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [settingsOpen]);
  const flash = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };

  const sections = useMemo(
    () => TABS.filter((s) => !query.trim() || t(`settings.${s.id}`).toLowerCase().includes(query.toLowerCase())),
    [query, t]
  );

  const report = useMemo(() => {
    const errors = settings.errors.slice(0, 6).map((e) => `[${e.level.toUpperCase()}] ${e.time} ${e.source}: ${e.message}`).join("\n");
    return [
      "ALG-FAST LOOK — تقرير المشكلة",
      `version: 1.4.2 (build 2026.06.02)`,
      `theme: ${settings.theme} · skin: ${settings.skin} · lang: ${settings.lang}`,
      `shortcut: ${settings.shortcut} · startup: ${settings.startup} · close: ${settings.closeBehavior}`,
      `platform: ${navigator.platform} · ua: ${navigator.userAgent}`,
      `history: ${settings.history.length} · pinned: ${settings.pinned.length} · errors: ${settings.errors.length}`,
      "",
      "recent errors:",
      errors || "none",
    ].join("\n");
  }, [settings]);

  const copy = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flash(message);
    } catch {
      flash(L("تعذّر الوصول إلى الحافظة", "Clipboard unavailable"));
    }
  };

  const checkUpdates = () => {
    setChecking(true);
    setCheckResult(null);
    window.setTimeout(() => {
      setChecking(false);
      setCheckResult(L("أنت على أحدث إصدار — 1.4.2 (2026.06.02)", "You're up to date — 1.4.2 (2026.06.02)"));
    }, 1400);
  };

  if (!settingsOpen) return null;

  const themeOptions: { id: ThemeMode; label: string; icon: string; desc: string }[] = [
    { id: "dark", label: t("theme.dark"), icon: "layers", desc: L("الافتراضي · مريح للعين", "Default · easy on the eyes") },
    { id: "light", label: t("theme.light"), icon: "sparkles", desc: L("سطوح فاتحة وواضحة", "Bright, clean surfaces") },
    { id: "system", label: t("theme.system"), icon: "monitor", desc: L("يتبع إعدادات ويندوز", "Follows Windows") },
  ];

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-0 sm:p-5" role="dialog" aria-modal="true" aria-label={t("settings.title")}>
      <div className="absolute inset-0 animate-fade bg-black/65 backdrop-blur-md" onClick={closeSettings} aria-hidden="true" />
      <div className="settings-shell relative flex h-full w-full max-w-6xl animate-pop flex-col overflow-hidden border-black/10 bg-[#f7f8f3] text-[#1a211b] shadow-[0_50px_140px_-30px_rgba(0,0,0,1)] sm:h-[min(94vh,880px)] sm:rounded-2xl sm:border dark:border-white/12 dark:bg-[#0e1114] dark:text-[#eef2ea]">
        {/* window bar */}
        <div className="flex shrink-0 items-center gap-2 border-b border-black/8 bg-black/[0.03] px-2.5 py-2 dark:border-white/8 dark:bg-white/[0.025]">
          <span className="hidden gap-1 sm:flex">
            <button onClick={closeSettings} className="group grid h-3 w-3 place-items-center rounded-full bg-[#ff5f57]" aria-label="إغلاق"><Icon name="close" className="h-2 w-2 text-transparent group-hover:text-black/60" strokeWidth={3} /></button>
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </span>
          <span className="flex items-center gap-1.5 px-1 sm:mx-auto">
            <BrandMark className="h-4 w-4 rounded-[4px]" />
            <span className="text-[9.5px] font-semibold opacity-70">ALG-FAST LOOK — {t("settings.title")}</span>
            <span className="rounded border border-lime/30 bg-lime/10 px-1 py-0.5 font-mono text-[7px] text-lime-deep">v1.4.2</span>
          </span>
          <button onClick={closeSettings} className="mr-auto grid h-6 w-6 place-items-center rounded-md opacity-50 transition hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/10" aria-label="إغلاق الإعدادات">
            <Icon name="close" className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          {/* sidebar */}
          <aside className="flex shrink-0 flex-col border-b border-black/8 bg-black/[0.02] p-2 dark:border-white/8 dark:bg-white/[0.015] sm:w-56 sm:border-b-0 sm:border-l">
            <div className="mb-2 hidden items-center gap-2 px-1 py-1.5 sm:flex">
              <BrandMark className="h-8 w-8 rounded-lg" />
              <div className="min-w-0">
                <p className="truncate text-[10.5px] font-bold">ALG-FAST LOOK</p>
                <p className="text-[8px] opacity-40">{L("مركز التحكم الكامل", "Full control center")}</p>
              </div>
            </div>
            <div className="relative hidden sm:block">
              <Icon name="search" className="absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 opacity-35" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("settings.search")}
                aria-label={t("settings.search")}
                className="w-full rounded-lg border border-black/10 bg-white/70 py-1.5 pr-7 pl-2 text-[9.5px] outline-none transition focus:border-lime dark:border-white/10 dark:bg-black/25"
              />
            </div>
            <nav className="no-scrollbar mt-2 flex gap-1 overflow-x-auto sm:flex-col sm:gap-0.5">
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setTab(s.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-right transition sm:w-full",
                    tab === s.id ? "bg-lime/15 font-semibold text-lime-deep ring-1 ring-lime/25" : "opacity-55 hover:bg-black/5 hover:opacity-90 dark:hover:bg-white/5"
                  )}
                >
                  <Icon name={s.icon} className="h-3.5 w-3.5" />
                  <span className="text-[10px] whitespace-nowrap">{t(`settings.${s.id}`)}</span>
                  {tab === s.id && <span className="mr-auto hidden h-1 w-1 rounded-full bg-lime sm:block" />}
                </button>
              ))}
            </nav>
            <div className="mt-auto hidden space-y-1.5 pt-3 sm:block">
              <div className="rounded-lg border border-black/8 bg-white/60 p-2 dark:border-white/8 dark:bg-white/[0.03]">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_6px_var(--accent)]" />
                  <span className="text-[8.5px] font-medium">{t("floating.running")}</span>
                </div>
                <p className="mt-1 font-mono text-[7.5px] opacity-40">PID 4281 · 18 MB · {settings.shortcut}</p>
              </div>
              <button onClick={() => fileRef.current?.click()} className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-black/10 px-2 py-1.5 text-[9px] opacity-60 transition hover:opacity-100 dark:border-white/10">
                <Icon name="download" className="h-3 w-3" /> {L("استيراد الإعدادات", "Import settings")}
              </button>
            </div>
          </aside>

          {/* content */}
          <div className="flex min-h-0 flex-1 flex-col">
            <header className="flex shrink-0 flex-wrap items-center gap-2 border-b border-black/8 px-3 py-2.5 dark:border-white/8 sm:px-5">
              <div className="min-w-0 flex-1">
                <h2 className="text-[14px] font-black">{t(`settings.${tab}`)}</h2>
                <p className="text-[8.5px] opacity-45">{t("settings.subtitle")}</p>
              </div>
              <Segmented value={settings.theme} onChange={(v) => update({ theme: v })} options={[
                { id: "dark", label: L("ليلي", "Dark") },
                { id: "light", label: L("نهاري", "Light") },
                { id: "system", label: L("تلقائي", "Auto") },
              ]} small />
              <Segmented value={settings.lang} onChange={(v) => update({ lang: v as Lang })} options={[{ id: "ar", label: "ع" }, { id: "en", label: "EN" }]} small />
            </header>

            <div className="scroll-thin min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 py-3 sm:px-5">
              {tab === "general" && (
                <>
                  <Card title={L("اللغة والاتجاه", "Language & direction")} icon="hexagon">
                    <Row title={t("settings.language")} hint={L("RTL/LTR تلقائي حسب اللغة المختارة.", "RTL/LTR applied automatically.")}>
                      <div className="flex gap-1.5">
                        {([["ar", "العربية", "AR"], ["en", "English", "EN"]] as const).map(([code, label, short]) => (
                          <button
                            key={code}
                            onClick={() => update({ lang: code })}
                            className={cn("flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] transition", settings.lang === code ? "border-lime bg-lime/15 font-semibold" : "border-black/10 opacity-60 hover:opacity-100 dark:border-white/10")}
                          >
                            <span className="mono text-[8px] opacity-50">{short}</span> {label}
                          </button>
                        ))}
                      </div>
                    </Row>
                    <Row title={L("بدء التشغيل مع ويندوز", "Run at Windows startup")} hint={t("settings.startupHint")} badge="HKCU">
                      <Switch on={settings.startup} onChange={(v) => update({ startup: v })} label={t("settings.startup")} />
                    </Row>
                    <Row title={L("أيقونة شريط المهام", "System tray icon")} hint={L("إظهار أيقونة ALG-FAST LOOK في الصينية.", "Show the tray icon.")}>
                      <Switch on={settings.trayIcon} onChange={(v) => update({ trayIcon: v })} label="tray" />
                    </Row>
                  </Card>

                  <Card title={L("الاختصار العالمي", "Global shortcut")} icon="keyboard" hint={L("يعمل من أي تطبيق", "Works system-wide")}>
                    <div className="flex flex-wrap gap-1.5 p-3">
                      {["Space", "Ctrl+Space", "Alt+Space", "Shift+Space", "CapsLock"].map((k) => (
                        <button
                          key={k}
                          onClick={() => { update({ shortcut: k }); flash(L(`تم تعيين الاختصار ${k}`, `Shortcut set to ${k}`)); }}
                          className={cn("rounded-lg border px-2.5 py-1.5 font-mono text-[10px] transition", settings.shortcut === k ? "keycap-lime border-transparent" : "border-black/10 opacity-60 hover:opacity-100 dark:border-white/10")}
                        >
                          {k}
                        </button>
                      ))}
                      <span className="flex w-full items-center gap-1.5 pt-1 text-[8.5px] opacity-45">
                        <Icon name="zap" className="h-3 w-3 text-lime-deep" /> {L("التقط المفتاح التالي تلقائياً دون الحاجة لإعادة تشغيل.", "Hook is registered instantly, no restart needed.")}
                      </span>
                    </div>
                  </Card>

                  <Card title={t("settings.closeBehavior")} icon="close">
                    <div className="grid gap-1.5 p-3 sm:grid-cols-3">
                      {([
                        ["tray", L("تصغير للصينية", "Minimize to tray"), L("يبقى يعمل في الخلفية والمعاينة متاحة.", "Keeps running; preview stays available."), "folder"],
                        ["hide", L("إخفاء النافذة", "Hide window"), L("إخفاء المعاينة فقط دون إيقاف الأداة.", "Hides the preview only."), "eyeOff"],
                        ["exit", L("خروج حقيقي", "Quit app"), L("إيقاف البرنامج وتحرير الاختصار.", "Stops the app and releases the hook."), "close"],
                      ] as const).map(([id, title, desc, icon]) => (
                        <button
                          key={id}
                          onClick={() => update({ closeBehavior: id })}
                          className={cn("rounded-lg border p-2.5 text-right transition", settings.closeBehavior === id ? "border-lime bg-lime/10" : "border-black/8 opacity-60 hover:opacity-100 dark:border-white/8")}
                        >
                          <div className="mb-1 flex items-center gap-1.5">
                            <Icon name={icon} className="h-3.5 w-3.5" />
                            <span className="text-[10px] font-semibold">{title}</span>
                            {settings.closeBehavior === id && <Icon name="checkCircle" className="mr-auto h-3 w-3 text-lime-deep" />}
                          </div>
                          <p className="text-[8.5px] leading-relaxed opacity-50">{desc}</p>
                        </button>
                      ))}
                    </div>
                  </Card>
                </>
              )}

              {tab === "appearance" && (
                <>
                  <Card title={L("سمة التطبيق", "App theme")} icon="sparkles">
                    <div className="grid gap-1.5 p-3 sm:grid-cols-3">
                      {themeOptions.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => update({ theme: opt.id })}
                          className={cn("rounded-lg border p-2 text-right transition", settings.theme === opt.id ? "border-lime bg-lime/10" : "border-black/8 opacity-65 hover:opacity-100 dark:border-white/8")}
                        >
                          <div className="mb-1.5 flex items-center gap-1.5">
                            <Icon name={opt.icon} className="h-3.5 w-3.5" />
                            <span className="text-[10px] font-semibold">{opt.label}</span>
                            {settings.theme === opt.id && <Icon name="checkCircle" className="mr-auto h-3 w-3 text-lime-deep" />}
                          </div>
                          <MiniSkin id={opt.id === "light" ? "minimal" : opt.id === "system" ? "glass" : "matte"} active={settings.theme === opt.id} />
                          <p className="mt-1 text-[8px] opacity-45">{opt.desc}</p>
                        </button>
                      ))}
                    </div>
                  </Card>

                  <Card title={L("اللون الأساسي (Accent)", "Accent color")} icon="paint">
                    <Row title={L("لون الواجهة بالكامل", "Global accent")} hint={L("يُطبّق على الأزرار والتمييز والرسوم.", "Applies to buttons, highlights and charts.")}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {ACCENTS.map((a) => (
                          <button
                            key={a.value}
                            onClick={() => update({ accent: a.value })}
                            title={lang === "ar" ? a.ar : a.name}
                            aria-label={a.name}
                            className={cn("h-6 w-6 rounded-full border-2 transition hover:scale-110", settings.accent === a.value ? "border-[#1a211b] dark:border-white" : "border-transparent")}
                            style={{ background: a.value }}
                          />
                        ))}
                        <label className="relative grid h-6 w-8 cursor-pointer place-items-center rounded-md border border-black/15 text-[8px] font-semibold opacity-60 hover:opacity-100 dark:border-white/15">
                          +<input type="color" value={settings.accent} onChange={(e) => update({ accent: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" aria-label="لون مخصص" />
                        </label>
                        <span className="mono rounded border border-black/10 px-1 py-0.5 text-[8px] opacity-50 dark:border-white/10">{settings.accent.toUpperCase()}</span>
                      </div>
                    </Row>
                  </Card>

                  <Card title={L("قوالب النافذة العائمة", "Floating window skins")} icon="layers" hint={L("تُطبّق فوراً على المعاينة", "Applies to the live preview instantly")}>
                    <div className="grid grid-cols-2 gap-1.5 p-3 sm:grid-cols-5">
                      {SKINS.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => { update({ skin: s.id }); flash(L(`تم تطبيق قالب ${s.ar}`, `${s.en} skin applied`)); }}
                          className={cn("rounded-lg border p-1.5 text-center transition", settings.skin === s.id ? "border-lime bg-lime/10" : "border-black/8 opacity-65 hover:opacity-100 dark:border-white/8")}
                        >
                          <MiniSkin id={s.id} active={settings.skin === s.id} />
                          <p className="mt-1 text-[8.5px] font-medium">{lang === "ar" ? s.ar : s.en}</p>
                          {settings.skin === s.id && <p className="text-[7px] text-lime-deep">نشط الآن</p>}
                        </button>
                      ))}
                    </div>
                    <Row title={t("floating.opacity")} hint={L("تغيير شفافية خلفية النافذة العائمة فقط.", "Changes the floating shell background only.")}>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={55}
                          max={100}
                          value={settings.floatingOpacity}
                          onChange={(e) => update({ floatingOpacity: Number(e.target.value) })}
                          aria-label={t("floating.opacity")}
                          className="h-1.5 w-32 cursor-pointer appearance-none rounded-full bg-black/15 accent-[color:var(--accent)] dark:bg-white/15 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[color:var(--accent)]"
                          style={{ background: `linear-gradient(to left, var(--accent) ${((settings.floatingOpacity - 55) / 45) * 100}%, rgba(128,128,128,0.2) ${((settings.floatingOpacity - 55) / 45) * 100}%)` }}
                        />
                        <span className="mono w-9 text-left text-[10px] font-semibold">{settings.floatingOpacity}%</span>
                      </div>
                    </Row>
                    <Row title={L("إظهار شارات الصيغ", "Show format badges")} hint={L("شارة صغيرة (JPG/PDF) على أيقونة الملف.", "Small badge on file icons.")}>
                      <Switch on={settings.showFileBadges} onChange={(v) => update({ showFileBadges: v })} label="badges" />
                    </Row>
                  </Card>
                </>
              )}

              {tab === "behavior" && (
                <>
                  <Card title={L("المعاينة العائمة", "Floating preview")} icon="window">
                    <Row title={t("floating.pin")} hint="Always on top — تبقى فوق كل التطبيقات.">
                      <Switch on={settings.alwaysOnTop} onChange={(v) => update({ alwaysOnTop: v })} label="always on top" />
                    </Row>
                    <Row title={L("معاينة عند التحديد", "Preview on selection")} hint={L("تفتح النافذة لمجرد النقر على الملف دون مسافة.", "Opens on a single click, without the shortcut.")}>
                      <Switch on={settings.autoPreview} onChange={(v) => update({ autoPreview: v })} label="auto preview" />
                    </Row>
                    <Row title={L("وضع بلا مشتتات افتراضياً", "Focus mode by default")} hint={L("إخفاء الشريط الجانبي والمصغرات للمعاينة الطويلة.", "Hides sidebar and thumbnails for long previews.")}>
                      <Switch on={settings.focusDefault} onChange={(v) => update({ focusDefault: v })} label="focus" />
                    </Row>
                    <Row title={L("أصوات التأكيد", "Confirmation sounds")} hint={L("نغمة قصيرة عند فتح/إغلاق المعاينة.", "Short tone on open/close.")}>
                      <Switch on={settings.sounds} onChange={(v) => update({ sounds: v })} label="sounds" />
                    </Row>
                  </Card>

                  <Card title={L("الحجم والموضع", "Size & position")} icon="maximize">
                    <Row title={L("تذكّر آخر موضع وحجم", "Remember last position & size")} hint={L("لكل نوع ملف على حدة، وتعود إليه تلقائياً.", "Per file type, restored automatically.")}>
                      <Switch on={settings.rememberGeometry} onChange={(v) => update({ rememberGeometry: v })} label="remember geometry" />
                    </Row>
                    <Row title={L("حجم ذكي حسب نوع الملف", "Smart size by file type")} hint={L("الصور والفيديو أعرض من الأرشيف والأكواد.", "Media larger than archives and code.")}>
                      <Switch on={settings.smartSize} onChange={(v) => update({ smartSize: v })} label="smart size" />
                    </Row>
                    <div className="grid grid-cols-3 gap-1.5 p-3">
                      {(["media", "doc", "list"] as const).map((k) => (
                        <div key={k} className="rounded-lg border border-black/8 p-2 text-center dark:border-white/8">
                          <p className="text-[8.5px] opacity-45">{k === "media" ? "صور / فيديو" : k === "doc" ? "مستندات" : "أرشيف / مجلدات"}</p>
                          <p className="mono mt-0.5 text-[10px] font-semibold">{settings.geometry[k].w} × {settings.geometry[k].h}</p>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-end border-t border-black/[0.06] px-3 py-2 dark:border-white/[0.06]">
                      <button onClick={() => { update({ geometry: { media: { w: 960, h: 640 }, doc: { w: 920, h: 660 }, list: { w: 860, h: 600 } } }); flash(L("تمت إعادة ضبط أحجام النوافذ", "Window sizes reset")); }} className="text-[9px] text-lime-deep hover:underline">
                        {L("إعادة ضبط الأحجام", "Reset sizes")}
                      </button>
                    </div>
                  </Card>

                  <Card title={L("المصغّرات والكاش", "Thumbnails & cache")} icon="grid">
                    <Row title={L("توليد وحفظ المصغّرات", "Generate & cache thumbnails")} hint={L("تفتح الشبكة فوراً مع آلاف الصور.", "Grid opens instantly with thousands of images.")}>
                      <Switch on={settings.thumbnails} onChange={(v) => update({ thumbnails: v })} label="thumbnails" />
                    </Row>
                    <Row title={L("الحد الأقصى للكاش", "Cache limit")} hint={`${fmtSize(settings.thumbCacheMb)} · ${L("يُمسح الأقدم تلقائياً", "Oldest evicted automatically")}`}>
                      <input type="range" min={64} max={1024} step={64} value={settings.thumbCacheMb} onChange={(e) => update({ thumbCacheMb: Number(e.target.value) })} aria-label="cache limit" className="w-32 accent-[color:var(--accent)]" />
                    </Row>
                  </Card>
                </>
              )}

              {tab === "integration" && (
                <>
                  <Card title={L("التكامل مع مستكشف الملفات", "File Explorer integration")} icon="folder">
                    <Row title={L("قائمة النقر بزر الماوس الأيمن", "Right-click context menu")} hint={L("إضافة «معاينة فورية» إلى قائمة ويندوز.", "Adds “Instant preview” to the Windows menu.")}>
                      <Switch on={settings.explorerIntegration} onChange={(v) => update({ explorerIntegration: v })} label="explorer" />
                    </Row>
                    <Row title={L("التشغيل مع ويندوز", "Run at startup")} hint="HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run">
                      <Switch on={settings.startup} onChange={(v) => update({ startup: v })} label="startup" />
                    </Row>
                    <Row title={t("floating.pin")} hint={L("يجعل نافذة المعاينة فوق باقي النوافذ دائماً.", "Keeps the preview above other windows.")}>
                      <Switch on={settings.alwaysOnTop} onChange={(v) => update({ alwaysOnTop: v })} label="on top" />
                    </Row>
                  </Card>

                  <Card title={L("الصيغ المرتبطة", "Associated formats")} icon="layers" hint={`${formats.length} / 12`}>
                    <div className="flex flex-wrap gap-1.5 p-3">
                      {["JPG", "PNG", "WEBP", "GIF", "SVG", "PSD", "AI", "PDF", "DOCX", "XLSX", "PPTX", "MP4", "MKV", "MP3", "ZIP", "RAR", "7Z", "CS", "PY", "JSON"].map((f) => {
                        const on = formats.includes(f);
                        return (
                          <button
                            key={f}
                            onClick={() => setFormats((prev) => (on ? prev.filter((x) => x !== f) : [...prev, f]))}
                            className={cn("rounded-md border px-1.5 py-0.5 font-mono text-[8.5px] transition", on ? "border-lime/40 bg-lime/15 font-semibold" : "border-black/10 opacity-40 hover:opacity-80 dark:border-white/10")}
                          >
                            {f}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-2 border-t border-black/[0.06] px-3 py-2 text-[8.5px] opacity-45 dark:border-white/[0.06]">
                      <WindowsMark className="h-3 w-3" /> Windows 11 · WebView2 runtime مثبت — اكتشاف تلقائي
                    </div>
                  </Card>
                </>
              )}

              {tab === "updates" && (
                <>
                  <Card title={L("حالة الإصدار", "Version status")} icon="refresh">
                    <div className="flex flex-wrap items-center gap-3 p-3">
                      <BrandMark className="h-11 w-11 rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-bold">ALG-FAST LOOK 1.4.2</p>
                        <p className="font-mono text-[8.5px] opacity-45">build 2026.06.02 · {settings.updateChannel === "stable" ? "Stable channel" : "Beta channel"} · .NET 8 / WinUI 3</p>
                        <p className="mt-1 text-[9px] text-lime-deep">{checkResult ?? L("آخر تحقق: اليوم، 09:10 — محدّث", "Last check: today 09:10 — up to date")}</p>
                      </div>
                      <button onClick={checkUpdates} disabled={checking} className="flex items-center gap-1.5 rounded-lg bg-lime px-3 py-2 text-[10px] font-bold text-[#151f09] transition hover:brightness-95 disabled:opacity-60">
                        <Icon name={checking ? "refresh" : "download"} className={cn("h-3.5 w-3.5", checking && "animate-[spinSlow_1s_linear_infinite]")} />
                        {checking ? L("جارٍ التحقق…", "Checking…") : L("تحقق الآن", "Check now")}
                      </button>
                    </div>
                    <Row title={L("قناة التحديث", "Update channel")} hint={L("المستقر موصى به لمعظم المستخدمين.", "Stable is recommended.")}>
                      <Segmented value={settings.updateChannel} onChange={(v) => update({ updateChannel: v })} options={[{ id: "stable", label: "Stable" }, { id: "beta", label: "Beta" }]} />
                    </Row>
                    <Row title={L("تحديث تلقائي صامت", "Silent auto-update")} hint={L("دون إعادة تشغيل الجهاز.", "No device restart required.")}>
                      <Switch on={settings.autoUpdate} onChange={(v) => update({ autoUpdate: v })} label="auto update" />
                    </Row>
                  </Card>
                  <Card title={L("سجل التغييرات", "Changelog")} icon="clock">
                    <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                      {[
                        ["1.4.2", "نافذة عائمة خارجية قابلة للتثبيت + 5 قوالب + تصدير PNG."],
                        ["1.4.0", "مركز إعدادات كامل، سمة نهاري/ليلي، لغة إنجليزية، وسجل أخطاء."],
                        ["1.3.4", "مصغّرات محفوظة للأرشيف والمجلدات + دعم السحب والإفلات."],
                      ].map(([v, d]) => (
                        <div key={v} className="flex gap-2 px-3 py-2 text-[9px]">
                          <span className="mono shrink-0 font-semibold text-lime-deep">{v}</span>
                          <span className="opacity-60">{d}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                </>
              )}

              {tab === "privacy" && (
                <>
                  <Card title={L("مركز الخصوصية", "Privacy center")} icon="shield" hint={L("كل المعالجة محلية", "100% local")}>
                    <div className="grid gap-1.5 p-3 sm:grid-cols-3">
                      {[
                        { label: L("سجل المعاينة", "Preview history"), count: settings.history.length, icon: "clock", action: () => { clearHistory(); flash(L("تم مسح سجل المعاينة", "Preview history cleared")); } },
                        { label: L("الملفات المثبتة", "Pinned files"), count: settings.pinned.length, icon: "pin", action: () => { clearPinned(); flash(L("تم إلغاء تثبيت كل الملفات", "All pinned files cleared")); } },
                        { label: L("بيانات الجلسة", "Session data"), count: Object.keys(settings.geometry).length, icon: "refresh", action: () => { clearSession(); flash(L("تم مسح بيانات الجلسة والأحجام", "Session and geometry cleared")); } },
                      ].map((c) => (
                        <div key={c.label} className="rounded-lg border border-black/8 p-2.5 dark:border-white/8">
                          <div className="flex items-center gap-1.5 text-[9.5px] font-semibold"><Icon name={c.icon} className="h-3.5 w-3.5 text-lime-deep" /> {c.label}</div>
                          <p className="mono mt-1 text-[14px] font-bold">{c.count}</p>
                          <button onClick={c.action} disabled={c.count === 0} className="mt-1.5 w-full rounded border border-black/10 py-1 text-[8.5px] transition hover:bg-black/5 disabled:opacity-30 dark:border-white/10 dark:hover:bg-white/5">
                            {L("مسح", "Clear")}
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-black/[0.06] px-3 py-2 dark:border-white/[0.06]">
                      {!confirmClear ? (
                        <button onClick={() => setConfirmClear(true)} className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-500/25 bg-red-500/[0.06] py-2 text-[10px] font-semibold text-red-500 transition hover:bg-red-500/10">
                          <Icon name="shield" className="h-3.5 w-3.5" /> {L("مسح كل شيء", "Clear everything")}
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/[0.07] p-2">
                          <p className="flex-1 text-[9px] text-red-500">{L("سيتم حذف السجل، المثبتة، بيانات الجلسة، والأخطاء. لا يُحذف أي ملف من جهازك.", "Deletes history, pinned, session and logs. Your files are untouched.")}</p>
                          <button onClick={() => { clearAll(); setConfirmClear(false); flash(L("تم مسح كل البيانات المحلية", "All local data cleared")); }} className="rounded bg-red-500 px-2 py-1 text-[9px] font-bold text-white">{L("تأكيد", "Confirm")}</button>
                          <button onClick={() => setConfirmClear(false)} className="rounded border border-black/10 px-2 py-1 text-[9px] dark:border-white/15">{L("إلغاء", "Cancel")}</button>
                        </div>
                      )}
                    </div>
                  </Card>

                  <Card title={L("سجل المعاينة الأخير", "Recent preview history")} icon="clock">
                    <div className="max-h-36 overflow-y-auto scroll-thin">
                      {settings.history.length === 0 && <p className="p-3 text-center text-[9px] opacity-40">{L("السجل فارغ", "History is empty")}</p>}
                      {settings.history.map((h) => (
                        <div key={h.id + h.at} className="flex items-center gap-2 border-b border-black/[0.05] px-3 py-1.5 text-[9px] last:border-0 dark:border-white/[0.05]">
                          <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                          <span className="min-w-0 flex-1 truncate" dir="auto">{h.name}</span>
                          <span className="mono opacity-35">{h.at}</span>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card title={L("سجل الأخطاء", "Error log")} icon="gauge" hint={`${settings.errors.length} entries`}>
                    <Row title={L("إرسال تشخيص مجهول", "Anonymous diagnostics")} hint={L("لا يُرسل أسماء الملفات أو محتواها إطلاقاً.", "Never sends file names or content.")}>
                      <Switch on={settings.telemetry} onChange={(v) => update({ telemetry: v })} label="telemetry" />
                    </Row>
                    <div className="max-h-40 overflow-y-auto scroll-thin">
                      {settings.errors.length === 0 && <p className="p-3 text-center text-[9px] opacity-40">{L("لا توجد أخطاء — كل شيء يعمل", "No errors — everything looks good")}</p>}
                      {settings.errors.map((e) => <LogRow key={e.id} entry={e} />)}
                    </div>
                    <div className="flex flex-wrap gap-1.5 border-t border-black/[0.06] p-2.5 dark:border-white/[0.06]">
                      <button onClick={() => { clearErrors(); flash(L("تم مسح سجل الأخطاء", "Error log cleared")); }} className="rounded border border-black/10 px-2 py-1 text-[8.5px] opacity-60 transition hover:opacity-100 dark:border-white/10">{L("مسح السجل", "Clear log")}</button>
                      <button onClick={() => fileRef.current?.click()} className="rounded border border-black/10 px-2 py-1 text-[8.5px] opacity-60 transition hover:opacity-100 dark:border-white/10">{L("استيراد الإعدادات", "Import settings")}</button>
                      <button onClick={() => copy(report, L("تم نسخ تقرير المشكلة — جاهز للإرسال", "Problem report copied — ready to send"))} className="mr-auto flex items-center gap-1 rounded bg-lime px-2 py-1 text-[8.5px] font-bold text-[#151f09]">
                        <Icon name="copy" className="h-3 w-3" /> {L("نسخ تقرير المشكلة", "Copy problem report")}
                      </button>
                    </div>
                  </Card>
                </>
              )}

              {tab === "about" && (
                <>
                  <Card title={L("عن البرنامج", "About")} icon="hexagon">
                    <div className="flex flex-wrap items-center gap-3 p-3">
                      <BrandMark className="h-14 w-14 rounded-2xl" />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[15px] font-black">ALG-FAST LOOK</h3>
                        <p className="text-[9.5px] opacity-50">{L("أداة المعاينة الفورية لملفات ويندوز — نافذة عائمة خارجية تعمل في الخلفية.", "Instant preview for Windows — an external floating window that lives in the tray.")}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-[8px]">
                          {["v1.4.2", "build 2026.06.02", ".NET 8", "WinUI 3 / WPF", "x64 · ARM64"].map((c) => <span key={c} className="rounded border border-black/10 px-1 py-0.5 opacity-55 dark:border-white/10">{c}</span>)}
                        </div>
                      </div>
                    </div>
                    <Row title={L("التشغيل مع ويندوز", "Run at startup")} hint="HKCU\\Software\\ALG\\FastLook · {startup}"><Switch on={settings.startup} onChange={(v) => update({ startup: v })} label="startup about" /></Row>
                    <Row title={L("اختصار المعاينة", "Preview shortcut")} hint={L("يعمل في أي تطبيق", "Works everywhere")}><kbd className="keycap rounded px-2 py-1 font-mono text-[10px]">{settings.shortcut}</kbd></Row>
                    <Row title={L("رقم الإصدار الحالي", "Installed version")} hint={`${L("قناة", "channel")}: ${settings.updateChannel}`}><span className="mono text-[10px] font-semibold text-lime-deep">1.4.2</span></Row>
                  </Card>

                  <Card title={L("النسخ الاحتياطي", "Backup")} icon="download">
                    <div className="flex flex-wrap gap-1.5 p-3">
                      <button onClick={() => { exportSettings(); flash(L("تم تصدير الإعدادات كملف JSON", "Settings exported as JSON")); }} className="flex items-center gap-1.5 rounded-lg bg-lime px-3 py-2 text-[10px] font-bold text-[#151f09] transition hover:brightness-95">
                        <Icon name="download" className="h-3.5 w-3.5" /> {L("تصدير الإعدادات JSON", "Export settings JSON")}
                      </button>
                      <button onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-[10px] font-medium transition hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5">
                        <Icon name="refresh" className="h-3.5 w-3.5" /> {L("استيراد من ملف", "Import from file")}
                      </button>
                      <button onClick={() => { resetSettings(); flash(L("تمت استعادة الإعدادات الافتراضية", "Defaults restored")); }} className="rounded-lg border border-black/10 px-3 py-2 text-[10px] opacity-60 transition hover:opacity-100 dark:border-white/10">
                        {t("settings.reset")}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 border-t border-black/[0.06] px-3 py-2 text-[8.5px] opacity-45 dark:border-white/[0.06]">
                      <WindowsMark className="h-3 w-3" /> {L("نسخة العرض هذه تعمل بالكامل داخل المتصفح — تُحفظ الإعدادات محلياً في جهازك فقط.", "This demo runs fully in your browser — settings stay on your device.")}
                    </div>
                  </Card>

                  <div className="rounded-xl border border-lime/25 bg-lime/[0.07] p-3">
                    <div className="flex items-start gap-2">
                      <Icon name="sparkles" className="mt-0.5 h-4 w-4 text-lime-deep" />
                      <div className="flex-1">
                        <p className="text-[10.5px] font-bold">{L("بلّغ عن مشكلة", "Report a problem")}</p>
                        <p className="mt-0.5 text-[9px] opacity-55">{L("يشمل التقرير الإصدار، القالب، الاختصار، آخر الأخطاء، ومعلومات النظام — بدون أسماء ملفاتك.", "Includes version, theme, shortcut, recent errors and platform info — no file names.")}</p>
                      </div>
                      <button onClick={() => copy(report, L("تم نسخ التقرير الجاهز", "Ready report copied"))} className="flex shrink-0 items-center gap-1 rounded-md bg-lime px-2 py-1.5 text-[8.5px] font-bold text-[#151f09]">
                        <Icon name="copy" className="h-3 w-3" /> {L("نسخ التقرير", "Copy report")}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <footer className="flex shrink-0 flex-wrap items-center gap-2 border-t border-black/8 px-3 py-2 dark:border-white/8 sm:px-4">
              <span className="flex items-center gap-1.5 text-[8.5px] opacity-45">
                <Icon name="checkCircle" className="h-3 w-3 text-lime-deep" /> {t("settings.saved")}
              </span>
              <div className="mr-auto flex items-center gap-1.5">
                <button onClick={() => { exportSettings(); flash(L("تم تصدير الإعدادات", "Settings exported")); }} className="rounded-md border border-black/10 px-2.5 py-1.5 text-[9px] opacity-60 transition hover:opacity-100 dark:border-white/10">{L("تصدير", "Export")}</button>
                <button onClick={closeSettings} className="rounded-md bg-lime px-3 py-1.5 text-[9.5px] font-bold text-[#151f09] transition hover:brightness-95">{t("settings.save")}</button>
              </div>
            </footer>
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="ملف إعدادات"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const message = await importSettings(file);
              flash(message);
            } catch (err) {
              flash(L(`ملف غير صالح: ${(err as Error).message}`, `Invalid file: ${(err as Error).message}`));
            } finally {
              e.target.value = "";
            }
          }}
        />
        {toast && (
          <div className="absolute bottom-14 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-lime/30 bg-[#101510] px-3 py-2 text-[9.5px] text-white shadow-2xl">
            <Icon name="checkCircle" className="h-3.5 w-3.5 text-lime" /> {toast}
          </div>
        )}
      </div>
    </div>
  );
}

function LogRow({ entry }: { entry: LogEntry }) {
  const style: Record<LogEntry["level"], string> = {
    error: "text-red-400 border-red-400/25 bg-red-400/[0.08]",
    warn: "text-amber-300 border-amber-300/25 bg-amber-300/[0.07]",
    info: "text-lime-deep border-lime/25 bg-lime/[0.07]",
  };
  return (
    <div className="flex items-start gap-2 border-b border-black/[0.05] px-3 py-1.5 text-[8.5px] last:border-0 dark:border-white/[0.05]">
      <span className={cn("mono shrink-0 rounded border px-1 py-0.5 text-[7px] uppercase", style[entry.level])}>{entry.level}</span>
      <span className="mono shrink-0 opacity-35">{entry.time}</span>
      <span className="min-w-0 flex-1">
        <span className="mono block text-[8px] opacity-45">{entry.source}</span>
        <span className="block leading-relaxed opacity-75">{entry.message}</span>
      </span>
    </div>
  );
}
