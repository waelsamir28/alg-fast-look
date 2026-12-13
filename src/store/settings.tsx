import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "ar" | "en";
export type ThemeMode = "dark" | "light" | "system";
export type Skin = "glass" | "minimal" | "neon" | "paper" | "matte";
export type CloseBehavior = "tray" | "hide" | "exit";
export type SizeClass = "media" | "doc" | "list";

export interface Geometry {
  w: number;
  h: number;
  x?: number;
  y?: number;
}

export interface HistoryEntry {
  id: string;
  name: string;
  kind: string;
  at: string;
}

export interface LogEntry {
  id: string;
  time: string;
  level: "info" | "warn" | "error";
  source: string;
  message: string;
}

export interface Settings {
  lang: Lang;
  theme: ThemeMode;
  accent: string;
  shortcut: string;
  startup: boolean;
  closeBehavior: CloseBehavior;
  autoPreview: boolean;
  sounds: boolean;
  alwaysOnTop: boolean;
  rememberGeometry: boolean;
  smartSize: boolean;
  focusDefault: boolean;
  skin: Skin;
  floatingOpacity: number;
  thumbnails: boolean;
  thumbCacheMb: number;
  updateChannel: "stable" | "beta";
  autoUpdate: boolean;
  trayIcon: boolean;
  explorerIntegration: boolean;
  showFileBadges: boolean;
  telemetry: boolean;
  history: HistoryEntry[];
  pinned: string[];
  errors: LogEntry[];
  geometry: Record<SizeClass, Geometry>;
}

export const ACCENTS = [
  { name: "Lime", value: "#c8f76d", ar: "ليموني" },
  { name: "Mint", value: "#8be9c0", ar: "نعناعي" },
  { name: "Sky", value: "#8fb8ff", ar: "سماوي" },
  { name: "Violet", value: "#b7a6ff", ar: "بنفسجي" },
  { name: "Amber", value: "#ffcf7a", ar: "عنبري" },
  { name: "Rose", value: "#ff9ed2", ar: "وردي" },
  { name: "Tangerine", value: "#ffb166", ar: "برتقالي" },
];

export const SKINS: { id: Skin; ar: string; en: string; swatch: string }[] = [
  { id: "glass", ar: "زجاجي", en: "Glass", swatch: "linear-gradient(135deg,#2c333c,#12161b)" },
  { id: "minimal", ar: "مينيمال", en: "Minimal", swatch: "linear-gradient(135deg,#ffffff,#e6e9e2)" },
  { id: "neon", ar: "نيون", en: "Neon", swatch: "linear-gradient(135deg,#0b1410,#0a0d10)" },
  { id: "paper", ar: "ورقي", en: "Paper", swatch: "linear-gradient(135deg,#f6f1e2,#e6dcc4)" },
  { id: "matte", ar: "أسود مطفي", en: "Matte", swatch: "linear-gradient(135deg,#1b1d20,#0a0b0c)" },
];

const KEY = "fastalook:settings:v2";

const now = () =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date());

export const DEFAULT_SETTINGS: Settings = {
  lang: "ar",
  theme: "dark",
  accent: "#c8f76d",
  shortcut: "Space",
  startup: true,
  closeBehavior: "tray",
  autoPreview: true,
  sounds: true,
  alwaysOnTop: true,
  rememberGeometry: true,
  smartSize: true,
  focusDefault: false,
  skin: "glass",
  floatingOpacity: 96,
  thumbnails: true,
  thumbCacheMb: 256,
  updateChannel: "stable",
  autoUpdate: true,
  trayIcon: true,
  explorerIntegration: true,
  showFileBadges: true,
  telemetry: false,
  history: [
    { id: "alps", name: "alps-at-sunset.jpg", kind: "image", at: "14:32" },
    { id: "pdf", name: "ALG-FAST LOOK-report.pdf", kind: "pdf", at: "14:28" },
    { id: "sheet", name: "Q3-launch-plan.xlsx", kind: "sheet", at: "13:20" },
    { id: "psd", name: "brand-cover.psd", kind: "psd", at: "12:55" },
    { id: "archive", name: "design-assets.zip", kind: "archive", at: "11:04" },
  ],
  pinned: ["alps", "pdf"],
  errors: [
    { id: "e3", time: "16:04:12", level: "warn", source: "ThumbnailCache", message: "تجاوز حد الذاكرة المؤقتة — تم إخلاء 24 صورة مصغّرة قديمة." },
    { id: "e2", time: "14:28:03", level: "info", source: "PdfEngine", message: "تمت معاينة 8 صفحات عبر WebView2 في 21ms." },
    { id: "e1", time: "12:55:41", level: "info", source: "Startup", message: "تسجيل التشغيل التلقائي: HKCU\\Software\\ALG\\FastLook." },
  ],
  geometry: {
    media: { w: 960, h: 640 },
    doc: { w: 920, h: 660 },
    list: { w: 860, h: 600 },
  },
};

export function sizeClassOf(kind: string): SizeClass {
  if (["image", "video", "audio", "psd", "slides"].includes(kind)) return "media";
  if (["archive", "folder", "sheet"].includes(kind)) return "list";
  return "doc";
}

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      geometry: { ...DEFAULT_SETTINGS.geometry, ...(parsed.geometry ?? {}) },
      errors: parsed.errors ?? DEFAULT_SETTINGS.errors,
      history: parsed.history ?? DEFAULT_SETTINGS.history,
      pinned: parsed.pinned ?? DEFAULT_SETTINGS.pinned,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  resetSettings: () => void;
  isLight: boolean;
  settingsOpen: boolean;
  settingsTab: string;
  openSettings: (tab?: string) => void;
  closeSettings: () => void;
  addError: (source: string, message: string, level?: LogEntry["level"]) => void;
  clearErrors: () => void;
  recordHistory: (entry: { id: string; name: string; kind: string }) => void;
  clearHistory: () => void;
  clearPinned: () => void;
  setPinned: (ids: string[]) => void;
  clearSession: () => void;
  clearAll: () => void;
  exportSettings: () => void;
  importSettings: (file: File) => Promise<string>;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState("general");
  const [systemLight, setSystemLight] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const sync = () => setSystemLight(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      /* storage may be unavailable */
    }
  }, [settings]);

  const isLight = settings.theme === "light" || (settings.theme === "system" && systemLight);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("theme-light", isLight);
    root.classList.toggle("dark", !isLight);
    root.lang = settings.lang;
    root.dir = settings.lang === "ar" ? "rtl" : "ltr";
    root.style.setProperty("--color-lime", settings.accent);
    root.style.setProperty("--color-lime-deep", `color-mix(in srgb, ${settings.accent} 80%, #0b1207)`);
    root.style.setProperty("--accent", settings.accent);
  }, [isLight, settings.lang, settings.accent]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const addError = useCallback((source: string, message: string, level: LogEntry["level"] = "error") => {
    setSettings((prev) => ({
      ...prev,
      errors: [
        { id: `${Date.now()}`, time: now(), level, source, message },
        ...prev.errors,
      ].slice(0, 40),
    }));
  }, []);

  const recordHistory = useCallback((entry: { id: string; name: string; kind: string }) => {
    setSettings((prev) => ({
      ...prev,
      history: [{ ...entry, at: now().slice(0, 5) }, ...prev.history.filter((h) => h.id !== entry.id)].slice(0, 12),
    }));
  }, []);

  const clearSession = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      geometry: DEFAULT_SETTINGS.geometry,
      pinned: [],
      focusDefault: false,
    }));
    try {
      sessionStorage.clear();
    } catch {
      /* noop */
    }
  }, []);

  const clearAll = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(KEY);
      sessionStorage.clear();
    } catch {
      /* noop */
    }
  }, []);

  const exportSettings = useCallback(() => {
    const payload = JSON.stringify({ app: "ALG-FAST LOOK", version: "1.4.2", exportedAt: new Date().toISOString(), settings }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "alg-fast-look-settings.json";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }, [settings]);

  const importSettings = useCallback(async (file: File) => {
    const text = await file.text();
    const parsed = JSON.parse(text) as { settings?: Partial<Settings> } | Partial<Settings>;
    const incoming = "settings" in parsed && parsed.settings ? parsed.settings : (parsed as Partial<Settings>);
    setSettings((prev) => ({
      ...prev,
      ...incoming,
      geometry: { ...prev.geometry, ...(incoming.geometry ?? {}) },
    }));
    return "تم استيراد الإعدادات بنجاح";
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      settings,
      update,
      resetSettings: () => setSettings(DEFAULT_SETTINGS),
      isLight,
      settingsOpen,
      settingsTab,
      openSettings: (tab) => {
        if (tab) setSettingsTab(tab);
        setSettingsOpen(true);
      },
      closeSettings: () => setSettingsOpen(false),
      addError,
      clearErrors: () => setSettings((prev) => ({ ...prev, errors: [] })),
      recordHistory,
      clearHistory: () => setSettings((prev) => ({ ...prev, history: [] })),
      clearPinned: () => setSettings((prev) => ({ ...prev, pinned: [] })),
      setPinned: (pinned) => setSettings((prev) => ({ ...prev, pinned })),
      clearSession,
      clearAll,
      exportSettings,
      importSettings,
    }),
    [settings, isLight, settingsOpen, settingsTab, update, addError, recordHistory, clearSession, clearAll, exportSettings, importSettings]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}

const DICT: Record<string, { ar: string; en: string }> = {
  "nav.demo": { ar: "المعاينة الحية", en: "Live preview" },
  "nav.features": { ar: "الصيغ", en: "Formats" },
  "nav.settings": { ar: "الإعدادات", en: "Settings" },
  "nav.shortcuts": { ar: "الاختصارات", en: "Shortcuts" },
  "nav.download": { ar: "التنزيل", en: "Download" },
  "nav.faq": { ar: "الأسئلة", en: "FAQ" },
  "nav.control": { ar: "لوحة التحكم", en: "Control center" },
  "cta.download": { ar: "تحميل مجاني", en: "Free download" },
  "theme.dark": { ar: "ليلي", en: "Dark" },
  "theme.light": { ar: "نهاري", en: "Light" },
  "theme.system": { ar: "تلقائي", en: "System" },
  "settings.title": { ar: "الإعدادات", en: "Settings" },
  "settings.subtitle": { ar: "تحكم كامل في المعاينة، المظهر، والتكامل مع ويندوز.", en: "Full control over previews, appearance and Windows integration." },
  "settings.search": { ar: "ابحث في الإعدادات…", en: "Search settings…" },
  "settings.general": { ar: "عام", en: "General" },
  "settings.appearance": { ar: "المظهر", en: "Appearance" },
  "settings.behavior": { ar: "السلوك", en: "Behavior" },
  "settings.integration": { ar: "التكامل مع ويندوز", en: "Windows integration" },
  "settings.updates": { ar: "التحديثات", en: "Updates" },
  "settings.privacy": { ar: "الخصوصية", en: "Privacy" },
  "settings.about": { ar: "عن البرنامج", en: "About" },
  "settings.language": { ar: "لغة الواجهة", en: "Interface language" },
  "settings.shortcut": { ar: "الاختصار العالمي", en: "Global shortcut" },
  "settings.startup": { ar: "التشغيل مع ويندوز", en: "Run at startup" },
  "settings.startupHint": { ar: "يبدأ البرنامج في الخلفية عند تسجيل الدخول.", en: "Starts in the background when you sign in." },
  "settings.closeBehavior": { ar: "سلوك زر الإغلاق", en: "Close button behavior" },
  "settings.tray": { ar: "تصغير إلى الصينية والبقاء في الخلفية", en: "Minimize to tray and keep running" },
  "settings.hide": { ar: "إخفاء النافذة فقط", en: "Hide the window only" },
  "settings.exit": { ar: "خروج حقيقي من البرنامج", en: "Actually quit the app" },
  "settings.save": { ar: "حفظ وإغلاق", en: "Save & close" },
  "settings.saved": { ar: "جميع التغييرات محفوظة تلقائياً", en: "All changes are saved automatically" },
  "settings.reset": { ar: "استعادة الافتراضي", en: "Restore defaults" },
  "floating.pin": { ar: "تثبيت فوق الكل", en: "Always on top" },
  "floating.opacity": { ar: "الشفافية", en: "Opacity" },
  "floating.open": { ar: "فتح بالبرنامج الافتراضي", en: "Open with default app" },
  "floating.copy": { ar: "نسخ المعاينة PNG", en: "Copy preview as PNG" },
  "floating.focus": { ar: "وضع بلا مشتتات", en: "Focus mode" },
  "floating.themes": { ar: "قالب النافذة", en: "Window theme" },
  "floating.minimize": { ar: "تصغير للصينية", en: "Minimize to tray" },
  "floating.running": { ar: "البرنامج يعمل في الخلفية", en: "Running in the background" },
  "floating.drop": { ar: "أفلت أي ملف لمعاينته", en: "Drop any file to preview" },
  "floating.next": { ar: "التالي", en: "Next" },
  "floating.prev": { ar: "السابق", en: "Previous" },
};

export function useT() {
  const { settings } = useSettings();
  const lang = settings.lang;
  const t = useCallback((key: string) => DICT[key]?.[lang] ?? key, [lang]);
  return { t, lang, isRtl: lang === "ar" };
}
