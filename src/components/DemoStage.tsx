import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEMO_FILES, FOLDERS, IMAGES, QUICK_ACCESS, filesIn, type DemoFile } from "../data/files";
import { BrandMark, FileGlyph, Icon, WindowsMark } from "./Icons";
import { FloatingPreview } from "./FloatingPreview";
import { useSettings } from "../store/settings";
import { cn } from "../utils/cn";

type Toast = { id: number; message: string; icon: string };

function beep() {
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 660;
    gain.gain.value = 0.025;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch {
    /* audio unavailable */
  }
}

const DESKTOP_ICONS = ["alps", "psd", "archive", "folder", "pdf", "video"];

const APP_ICONS = [
  { label: "مستكشف الملفات", bg: "from-[#f6d365] to-[#fda085]", glyph: "folder", active: true },
  { label: "Photoshop", bg: "from-[#1b3b6f] to-[#0b1e36]", glyph: "Ps", active: false },
  { label: "Visual Studio", bg: "from-[#2c6ac9] to-[#143a75]", glyph: "VS", active: false },
  { label: "مشغل الوسائط", bg: "from-[#243027] to-[#101a13]", glyph: "play", active: false },
];

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn("relative h-5 w-9 shrink-0 rounded-full border transition", on ? "border-lime/50 bg-lime/85" : "border-white/15 bg-white/12")}
    >
      <span className={cn("absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow transition-all", on ? "left-0.5" : "left-[18px]")} />
    </button>
  );
}

export function DemoStage() {
  const { settings, update, openSettings, recordHistory } = useSettings();
  const [folder, setFolder] = useState("project");
  const [selectedId, setSelectedId] = useState("alps");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [view, setView] = useState<"details" | "grid">("details");
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const autoOpened = useRef(false);

  const files = useMemo(() => {
    const base = filesIn(folder);
    const q = search.trim();
    return q ? base.filter((f) => f.name.toLowerCase().includes(q.toLowerCase())) : base;
  }, [folder, search]);

  const selected = files.find((f) => f.id === selectedId) ?? files[0];
  const previewFile = DEMO_FILES.find((f) => f.id === previewId) ?? null;
  const queue = queueIds.length ? queueIds.map((id) => DEMO_FILES.find((f) => f.id === id)).filter(Boolean) as DemoFile[] : files;
  const position = previewFile ? Math.max(1, queue.findIndex((f) => f.id === previewFile.id) + 1) : 0;
  const folderLabel = folder === "all" ? "كل الملفات" : FOLDERS.find((f) => f.id === folder)?.label ?? "مشروع الإطلاق";

  const notify = useCallback((message: string, icon = "checkCircle") => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, icon });
    toastTimer.current = window.setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => () => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
  }, []);

  const openPreview = useCallback(
    (id: string, silent = false) => {
      const file = DEMO_FILES.find((f) => f.id === id);
      if (!file) return;
      const inCurrent = filesIn(folder).some((f) => f.id === id);
      const nextFolder = inCurrent ? folder : "all";
      if (!inCurrent) setFolder("all");
      setSelectedId(id);
      setPreviewId(id);
      setPreviewVisible(true);
      setSettingsOpen(false);
      setQueueIds(filesIn(nextFolder).map((f) => f.id));
      recordHistory({ id: file.id, name: file.name, kind: file.kind });
      if (settings.sounds) beep();
      if (!silent) notify(`تمت معاينة ${file.name} في 12ms`, "zap");
    },
    [folder, notify, recordHistory, settings.sounds]
  );

  const closePreview = useCallback(() => {
    const behavior = settings.closeBehavior;
    if (behavior === "exit") {
      setPreviewVisible(false);
      setPreviewId(null);
      notify("أُغلق البرنامج — اضغط مسافة لإعادة تشغيل المعاينة العائمة", "power");
      return;
    }
    setPreviewVisible(false);
    notify(
      behavior === "tray"
        ? "أُغلقت المعاينة — البرنامج ما زال يعمل في شريط المهام"
        : "أُخفيت نافذة المعاينة — الأداة تعمل في الخلفية",
      "folder"
    );
  }, [settings.closeBehavior, notify]);

  const step = useCallback(
    (dir: 1 | -1) => {
      const list = previewFile ? queue : files;
      if (!list.length) return;
      const currentId = previewFile?.id ?? selected?.id ?? list[0].id;
      const index = list.findIndex((f) => f.id === currentId);
      const next = list[(index + dir + list.length) % list.length];
      if (!next) return;
      setSelectedId(next.id);
      if (previewFile) setPreviewId(next.id);
    },
    [previewFile, queue, files, selected]
  );

  const openDefault = useCallback(
    (file?: DemoFile | null) => {
      const target = file ?? previewFile ?? selected;
      if (!target) return;
      notify(`جارٍ فتح ${target.name} في التطبيق الافتراضي…`, "external");
      setPreviewId(null);
    },
    [previewFile, selected, notify]
  );

  const share = useCallback(() => {
    const target = previewFile ?? selected;
    if (!target) return;
    navigator.clipboard?.writeText(target.name).catch(() => undefined);
    notify("تم نسخ اسم الملف — جاهز للمشاركة", "share");
  }, [previewFile, selected, notify]);

  useEffect(() => {
    if (!files.some((f) => f.id === selectedId) && files[0]) setSelectedId(files[0].id);
  }, [files, selectedId]);

  // Show the payoff once, as soon as the stage is actually in view.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && entry.intersectionRatio > 0.3 && !autoOpened.current) {
          autoOpened.current = true;
          window.setTimeout(() => {
            setFolder("project");
            setSelectedId("alps");
            setPreviewId((current) => current ?? "alps");
            setQueueIds(filesIn("project").map((f) => f.id));
            setActive(true);
          }, 650);
          io.disconnect();
        }
      },
      { threshold: [0.3] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (previewId && !filesIn(folder).some((f) => f.id === previewId)) setPreviewId(null);
  }, [folder, previewId]);

  const activeRef = useRef(active);
  activeRef.current = active;
  const previewRef = useRef(previewId);
  previewRef.current = previewId;
  const previewVisibleRef = useRef(previewVisible);
  previewVisibleRef.current = previewVisible;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const el = event.target as HTMLElement | null;
      if (el && (["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || el.isContentEditable)) return;
      if (!activeRef.current && !previewRef.current) return;

      if (event.key === "Escape") {
        if (previewRef.current && previewVisibleRef.current) {
          event.preventDefault();
          closePreview();
        } else if (settingsOpen) {
          setSettingsOpen(false);
        }
        return;
      }
      if (event.code === "Space" || event.key === " ") {
        event.preventDefault();
        if (previewVisibleRef.current) closePreview();
        else if (previewRef.current) setPreviewVisible(true);
        else if (selected?.id) openPreview(selected.id, true);
        return;
      }
      if (event.key === "Enter") {
        if (previewRef.current) {
          event.preventDefault();
          openDefault();
        }
        return;
      }
      if (["ArrowLeft", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        step(1);
      }
      if (["ArrowRight", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closePreview, openPreview, openDefault, settingsOpen, selected, step]);

  const fileName = selected?.name ?? "";

  return (
    <div
      ref={stageRef}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onTouchStart={() => setActive(true)}
      className="relative"
    >
      <div data-keep-dark className="relative h-[620px] overflow-hidden rounded-[22px] border border-white/12 bg-[#090b0e] shadow-[0_60px_140px_-40px_rgba(0,0,0,0.95)] ring-1 ring-white/5 sm:h-[660px] sm:rounded-[26px]">
        {/* wallpaper */}
        <img src={IMAGES.ijen} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-105 object-cover opacity-45 blur-[2px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(200,247,109,0.12),transparent_55%),linear-gradient(180deg,rgba(5,7,9,0.55),rgba(5,7,9,0.92))]" />
        <div className="dotgrid absolute inset-0 opacity-[0.12]" />

        {/* desktop shortcuts */}
        <div className="absolute top-5 right-4 z-10 hidden w-24 flex-col gap-4 xl:flex">
          {DESKTOP_ICONS.map((id) => {
            const file = DEMO_FILES.find((f) => f.id === id);
            if (!file) return null;
            return (
              <button
                key={id}
                onClick={() => setSelectedId(file.id)}
                onDoubleClick={() => openPreview(file.id)}
                className="group flex flex-col items-center gap-1.5 rounded-lg p-1 text-center transition hover:bg-white/10"
                title={`${file.name} — انقر مرتين للمعاينة`}
              >
                {file.kind === "image" ? (
                  <img src={file.src} alt="" className="h-10 w-10 rounded-md border border-white/25 object-cover shadow-lg" />
                ) : (
                  <FileGlyph file={file} size="md" className="shadow-lg" />
                )}
                <span className="line-clamp-2 text-[9.5px] leading-tight text-white/85 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{file.name}</span>
              </button>
            );
          })}
        </div>

        {/* Explorer window */}
        <div className="absolute inset-x-2 top-3 bottom-16 z-10 sm:inset-x-5 sm:top-5 sm:bottom-[62px]">
          <div className="mx-auto flex h-full w-full max-w-[900px] flex-col overflow-hidden rounded-xl border border-white/12 bg-[#171a1f]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-black/40 backdrop-blur-xl">
            {/* title bar */}
            <div className="flex h-9 shrink-0 items-center gap-2 border-b border-white/[0.06] bg-[#1c2026]/90 px-2.5">
              <div className="flex items-center gap-1">
                <button className="grid h-6 w-6 place-items-center rounded text-white/40 transition hover:bg-white/10 hover:text-white" aria-label="تصغير">
                  <Icon name="minus" className="h-3 w-3" />
                </button>
                <button className="grid h-6 w-6 place-items-center rounded text-white/40 transition hover:bg-white/10 hover:text-white" aria-label="تكبير">
                  <Icon name="maximize" className="h-2.5 w-2.5" />
                </button>
                <button onClick={() => setPreviewId(null)} className="grid h-6 w-6 place-items-center rounded text-white/40 transition hover:bg-[#c4453a] hover:text-white" aria-label="إغلاق">
                  <Icon name="close" className="h-3 w-3" />
                </button>
              </div>
              <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5">
                <Icon name="folder" className="h-3.5 w-3.5 text-[#f2d16b]" />
                <span className="truncate text-[10px] text-white/60">{folderLabel} — مستكشف الملفات</span>
              </div>
              <span className="hidden items-center gap-1 rounded border border-lime/25 bg-lime/10 px-1.5 py-0.5 text-[8px] text-lime sm:flex">
                <span className="h-1 w-1 rounded-full bg-lime" /> ALG نشط
              </span>
            </div>

            {/* address bar */}
            <div className="flex shrink-0 items-center gap-1.5 border-b border-white/[0.06] bg-[#15181d]/90 px-2 py-1.5">
              <div className="flex items-center gap-0.5 text-white/35">
                <button className="grid h-6 w-6 place-items-center rounded transition hover:bg-white/10 hover:text-white" aria-label="رجوع">
                  <Icon name="chevronRight" className="h-3.5 w-3.5" />
                </button>
                <button className="grid h-6 w-6 place-items-center rounded transition hover:bg-white/10 hover:text-white" aria-label="تقدّم">
                  <Icon name="chevronLeft" className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => setFolder("all")} className="grid h-6 w-6 place-items-center rounded transition hover:bg-white/10 hover:text-white" aria-label="لأعلى">
                  <Icon name="up" className="h-3 w-3" />
                </button>
              </div>
              <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden rounded-md border border-white/10 bg-black/25 px-2 py-1">
                <Icon name="monitor" className="h-3 w-3 shrink-0 text-white/30" />
                <span className="shrink-0 text-[9px] text-white/35">هذا الكمبيوتر</span>
                <Icon name="chevronLeft" className="h-2.5 w-2.5 shrink-0 text-white/20" />
                <span className="shrink-0 text-[9px] text-white/35">DATA (D:)</span>
                <Icon name="chevronLeft" className="h-2.5 w-2.5 shrink-0 text-white/20" />
                <span className="shrink-0 text-[9px] text-white/35">ALG</span>
                <Icon name="chevronLeft" className="h-2.5 w-2.5 shrink-0 text-white/20" />
                <span className="truncate text-[9.5px] font-medium text-white/80">{folderLabel}</span>
              </div>
              <div className="relative hidden w-36 sm:block">
                <Icon name="search" className="absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 text-white/30" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث…"
                  aria-label="ابحث في الملفات"
                  className="w-full rounded-md border border-white/10 bg-black/25 py-1 pr-7 pl-2 text-[9.5px] text-white/80 outline-none transition placeholder:text-white/25 focus:border-lime/40"
                />
              </div>
              <span className="rounded-md border border-white/10 px-1.5 py-1 text-[8.5px] text-white/35">Ctrl</span>
            </div>

            <div className="flex min-h-0 flex-1">
              {/* sidebar */}
              <aside className="hidden w-40 shrink-0 flex-col border-l border-white/[0.06] bg-[#14171b]/70 p-1.5 md:flex">
                <p className="mb-1 px-1.5 pt-1 text-[8px] font-bold tracking-wider text-white/25">الوصول السريع</p>
                {FOLDERS.slice(1).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      setFolder(f.id);
                      setSearch("");
                      setPreviewId(null);
                    }}
                    className={cn(
                      "flex items-center gap-1.5 rounded-md px-1.5 py-1 text-right transition",
                      folder === f.id ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/[0.055] hover:text-white/85"
                    )}
                  >
                    <Icon name={f.id === "pictures" ? "image" : f.id === "documents" ? "file" : f.id === "downloads" ? "download" : "folder"} className={cn("h-3.5 w-3.5", f.id === "pictures" ? "text-mint" : f.id === "documents" ? "text-sky" : "text-[#f2d16b]")} />
                    <span className="min-w-0 flex-1 truncate text-[9.5px]">{f.label}</span>
                  </button>
                ))}
                <div className="my-1.5 h-px bg-white/[0.06]" />
                <p className="mb-1 px-1.5 text-[8px] font-bold tracking-wider text-white/25">المجلدات</p>
                <button onClick={() => { setFolder("project"); setPreviewId(null); }} className={cn("flex items-center gap-1.5 rounded-md px-1.5 py-1 text-right transition", folder === "project" ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/[0.055]")}>
                  <Icon name="folder" className="h-3.5 w-3.5 text-[#f2d16b]" />
                  <span className="min-w-0 flex-1 truncate text-[9.5px]">مشروع الإطلاق</span>
                </button>
                <button onClick={() => setFolder("all")} className={cn("flex items-center gap-1.5 rounded-md px-1.5 py-1 text-right transition", folder === "all" ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/[0.055]")}>
                  <Icon name="layers" className="h-3.5 w-3.5 text-white/40" />
                  <span className="min-w-0 flex-1 truncate text-[9.5px]">كل الملفات</span>
                </button>
                <div className="my-1.5 h-px bg-white/[0.06]" />
                {QUICK_ACCESS.slice(0, 3).map((q) => (
                  <div key={q} className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[9px] text-white/30">
                    <Icon name="star" className="h-3 w-3" />
                    <span className="truncate">{q}</span>
                  </div>
                ))}
                <div className="mt-auto rounded-lg border border-lime/20 bg-lime/[0.06] p-2">
                  <div className="flex items-center gap-1.5">
                    <BrandMark className="h-5 w-5 rounded-md" />
                    <span className="text-[9px] font-semibold text-white/80">ALG-FAST LOOK</span>
                  </div>
                  <p className="mt-1 text-[8px] leading-relaxed text-white/40">اضغط مسافة على أي ملف لمعاينته.</p>
                </div>
              </aside>

              {/* main list */}
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex shrink-0 items-center gap-2 border-b border-white/[0.06] px-2.5 py-1.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10.5px] font-semibold text-white/85">{folderLabel}</p>
                    <p className="text-[8px] text-white/30">{files.length} عنصراً · {selected ? "عنصر محدد" : "لا شيء محدد"}</p>
                  </div>
                  <div className="flex items-center gap-0.5 rounded-md border border-white/10 p-0.5">
                    <button onClick={() => setView("details")} className={cn("grid h-5 w-5 place-items-center rounded transition", view === "details" ? "bg-white/15 text-white" : "text-white/35 hover:text-white")} aria-label="عرض تفاصيل">
                      <Icon name="list" className="h-3 w-3" />
                    </button>
                    <button onClick={() => setView("grid")} className={cn("grid h-5 w-5 place-items-center rounded transition", view === "grid" ? "bg-white/15 text-white" : "text-white/35 hover:text-white")} aria-label="عرض أيقونات">
                      <Icon name="grid" className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="hidden items-center gap-1 rounded-md border border-white/10 px-1.5 py-1 text-[8.5px] text-white/40 sm:flex">
                    <Icon name="sort" className="h-2.5 w-2.5" /> ترتيب
                  </span>
                </div>

                {view === "details" ? (
                  <div className="flex min-h-0 flex-1 flex-col">
                    <div className="flex shrink-0 items-center gap-2 border-b border-white/[0.06] px-2.5 py-1 text-[8px] font-semibold tracking-wide text-white/25">
                      <span className="flex-1">الاسم</span>
                      <span className="hidden w-[86px] sm:block">تاريخ التعديل</span>
                      <span className="hidden w-[58px] lg:block">النوع</span>
                      <span className="w-[54px] text-left">الحجم</span>
                      <span className="w-6" />
                    </div>
                    <div className="scroll-thin min-h-0 flex-1 overflow-y-auto py-0.5">
                      {files.map((file) => {
                        const isSelected = selected?.id === file.id;
                        return (
                          <button
                            key={file.id}
                            onClick={() => {
                              setSelectedId(file.id);
                              if (settings.autoPreview) openPreview(file.id, true);
                            }}
                            onDoubleClick={() => openPreview(file.id)}
                            className={cn(
                              "group flex w-full items-center gap-2 border-y border-transparent px-2.5 py-[5px] text-right transition",
                              isSelected ? "border-lime/15 bg-lime/[0.09]" : "hover:bg-white/[0.04]"
                            )}
                          >
                            <FileGlyph file={file} size="sm" />
                            <span className="min-w-0 flex-1">
                              <span className={cn("block truncate text-[10px]", isSelected ? "font-semibold text-white" : "text-white/75")} dir="auto">{file.name}</span>
                              <span dir="ltr" className="block text-right text-[8px] text-white/30 sm:hidden">{file.modified} · {file.size}</span>
                            </span>
                            <span className="hidden w-[86px] truncate text-[8.5px] text-white/35 sm:block">{file.modified}</span>
                            <span className="hidden w-[58px] text-[8.5px] text-white/35 lg:block">{file.badge}</span>
                            <span dir="ltr" className="mono w-[54px] text-left text-[8.5px] text-white/35">{file.size}</span>
                            <span
                              role="button"
                              tabIndex={-1}
                              onClick={(e) => {
                                e.stopPropagation();
                                openPreview(file.id);
                              }}
                              className={cn(
                                "grid h-5 w-5 shrink-0 place-items-center rounded text-white/40 transition hover:bg-white/15 hover:text-lime",
                                isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                              )}
                              aria-label={`معاينة ${file.name}`}
                            >
                              <Icon name="eye" className="h-3 w-3" />
                            </span>
                          </button>
                        );
                      })}
                      {!files.length && (
                        <div className="grid place-items-center py-14 text-center">
                          <Icon name="search" className="mb-2 h-6 w-6 text-white/20" />
                          <p className="text-[10px] text-white/45">لا توجد نتائج مطابقة</p>
                          <button onClick={() => setSearch("")} className="mt-1 text-[9px] text-lime/80 hover:text-lime">مسح البحث</button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="scroll-thin grid min-h-0 flex-1 grid-cols-2 content-start gap-1.5 overflow-y-auto p-2 sm:grid-cols-3 lg:grid-cols-4">
                    {files.map((file) => {
                      const isSelected = selected?.id === file.id;
                      return (
                        <button
                          key={file.id}
                          onClick={() => {
                            setSelectedId(file.id);
                            if (settings.autoPreview) openPreview(file.id, true);
                          }}
                          onDoubleClick={() => openPreview(file.id)}
                          className={cn(
                            "group flex flex-col items-center gap-1.5 rounded-lg border p-2 text-center transition",
                            isSelected ? "border-lime/30 bg-lime/[0.09]" : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.06]"
                          )}
                        >
                          {file.kind === "image" ? (
                            <img src={file.src} alt={file.alt ?? ""} loading="lazy" className="h-14 w-full rounded object-cover" />
                          ) : (
                            <div className="grid h-14 w-full place-items-center rounded bg-black/20">
                              <FileGlyph file={file} size="md" />
                            </div>
                          )}
                          <span className="w-full truncate text-[9.5px] font-medium text-white/80" dir="auto">{file.name}</span>
                          <span dir="ltr" className="text-[8px] text-white/30">{file.badge} · {file.size}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/[0.06] px-2.5 py-1 text-[8.5px] text-white/30">
                  <span className="truncate">{selected ? selected.name : `${files.length} عنصراً`}</span>
                  <span className="hidden sm:block">{files.length} عنصراً · عنصر محدد</span>
                  <span className="flex items-center gap-1.5"><Icon name="shield" className="h-2.5 w-2.5 text-lime/60" /> آمن</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* minimized preview pill (app still running) */}
        {previewFile && !previewVisible && (
          <button
            onClick={() => setPreviewVisible(true)}
            className="absolute top-3 left-3 z-30 flex items-center gap-2 rounded-full border border-white/20 bg-[#0d1115]/90 py-1.5 pr-2 pl-3 shadow-2xl backdrop-blur-xl transition hover:border-lime/40"
          >
            <BrandMark className="h-5 w-5 rounded-md" />
            <span className="text-[9px] text-white/75">معاينة مصغّرة — البرنامج يعمل</span>
            <span className="mono rounded bg-lime/15 px-1.5 py-0.5 text-[8px] text-lime">{previewFile.badge}</span>
            <Icon name="chevronUp" className="h-3 w-3 text-white/40" />
          </button>
        )}

        {/* taskbar */}
        <div className="absolute inset-x-0 bottom-0 z-40 flex h-[52px] items-center gap-2 border-t border-white/10 bg-[#0a0c0f]/85 px-2 backdrop-blur-2xl sm:px-3">
          <div className="flex items-center gap-1">
            <button onClick={() => setSettingsOpen((s) => !s)} className={cn("grid h-8 w-8 place-items-center rounded-lg transition", settingsOpen ? "bg-white/15 text-lime" : "text-white/70 hover:bg-white/10")} aria-label="إعدادات ALG-FAST LOOK">
              <WindowsMark className="h-4 w-4" />
            </button>
            <div className="hidden h-7 w-36 items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.05] px-2 text-[9px] text-white/35 sm:flex">
              <Icon name="search" className="h-3 w-3" />
              ابحث
            </div>
          </div>

          <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1">
            {APP_ICONS.map((app) => (
              <button
                key={app.label}
                title={app.label}
                className={cn("group relative grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-gradient-to-br transition hover:-translate-y-0.5 hover:brightness-110 sm:h-9 sm:w-9", app.bg)}
              >
                {app.glyph === "folder" ? (
                  <Icon name="folder" className="h-4 w-4 text-white" />
                ) : app.glyph === "play" ? (
                  <Icon name="play" className="h-3.5 w-3.5 text-lime" />
                ) : (
                  <span className="text-[9px] font-bold text-white">{app.glyph}</span>
                )}
                {app.active && <span className="absolute -bottom-[5px] h-[3px] w-4 rounded-full bg-lime/80" />}
              </button>
            ))}
            <button
              onClick={() => setSettingsOpen(true)}
              title="ALG-FAST LOOK"
              className="relative grid h-8 w-8 place-items-center rounded-lg border border-lime/30 bg-gradient-to-br from-[#2b3a17] to-[#121a09] transition hover:-translate-y-0.5 sm:h-9 sm:w-9"
            >
              <BrandMark className="h-5 w-5 rounded-[6px]" />
              <span className="absolute -bottom-[5px] h-[3px] w-4 rounded-full bg-lime" />
            </button>
          </div>

          <div dir="ltr" className="mr-auto flex items-center gap-1.5">
            <span className="mono text-[9px] text-white/45">12:42</span>
            <span className="hidden text-[9px] text-white/30 sm:block">٠٢/٠٦/٢٠٢٦</span>
            <div className="hidden items-center gap-1.5 rounded-md px-1 py-0.5 text-white/55 sm:flex">
              <Icon name="wifi" className="h-3.5 w-3.5" />
              <Icon name="volume" className="h-3.5 w-3.5" />
              <Icon name="battery" className="h-3.5 w-3.5" />
            </div>
            <button
              onClick={() => setSettingsOpen((s) => !s)}
              className={cn("relative flex items-center gap-1.5 rounded-md border px-1.5 py-1 transition", settingsOpen ? "border-lime/40 bg-lime/12" : "border-white/10 bg-white/[0.04] hover:bg-white/10")}
              title="ALG-FAST LOOK — جاهز"
            >
              <BrandMark className="h-4 w-4 rounded-[5px]" />
              <span className="hidden text-[8px] font-medium text-white/70 lg:block">FAST LOOK</span>
              <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_6px_rgba(200,247,109,0.9)]" />
            </button>
            <Icon name="chevronUp" className="h-2.5 w-2.5 text-white/30" />
          </div>
        </div>

        {/* settings flyout */}
        {settingsOpen && (
          <>
            <div className="absolute inset-0 z-40" onClick={() => setSettingsOpen(false)} aria-hidden="true" />
            <div className="glass absolute bottom-[58px] left-2 z-50 w-[300px] animate-pop overflow-hidden rounded-xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] sm:left-3">
              <div className="flex items-center gap-2 border-b border-white/8 p-3">
                <BrandMark className="h-8 w-8 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-white">ALG-FAST LOOK</p>
                  <p className="text-[8.5px] text-white/35">الإصدار 1.4.2 · جاهز في الخلفية</p>
                </div>
                <button onClick={() => setSettingsOpen(false)} className="grid h-6 w-6 place-items-center rounded-md text-white/40 hover:bg-white/10 hover:text-white" aria-label="إغلاق الإعدادات">
                  <Icon name="close" className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="scroll-thin max-h-[380px] overflow-y-auto p-1.5">
                <p className="px-2 pt-1 pb-1 text-[8px] font-bold tracking-wider text-white/25">عام</p>
                <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition hover:bg-white/[0.05]">
                  <span className="flex items-center gap-2 text-[10px] text-white/75"><Icon name="zap" className="h-3.5 w-3.5 text-lime" /> التشغيل مع ويندوز</span>
                  <Toggle on={settings.startup} onChange={(v) => update({ startup: v })} label="التشغيل مع ويندوز" />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition hover:bg-white/[0.05]">
                  <span className="flex items-center gap-2 text-[10px] text-white/75"><Icon name="eye" className="h-3.5 w-3.5 text-mint" /> معاينة عند التحديد</span>
                  <Toggle on={settings.autoPreview} onChange={(v) => update({ autoPreview: v })} label="معاينة عند التحديد" />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition hover:bg-white/[0.05]">
                  <span className="flex items-center gap-2 text-[10px] text-white/75"><Icon name="volume" className="h-3.5 w-3.5 text-sky" /> أصوات التأكيد</span>
                  <Toggle on={settings.sounds} onChange={(v) => update({ sounds: v })} label="أصوات التأكيد" />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-2">
                  <span className="flex items-center gap-2 text-[10px] text-white/75"><Icon name="layers" className="h-3.5 w-3.5 text-[#b7a6ff]" /> المظهر</span>
                  <div className="flex rounded-md border border-white/10 bg-black/20 p-0.5">
                    {([["dark", "ليلي"], ["system", "تلقائي"], ["light", "نهاري"]] as const).map(([mode, label]) => (
                      <button
                        key={mode}
                        onClick={() => update({ theme: mode })}
                        className={cn("rounded px-1.5 py-0.5 text-[8px] transition", settings.theme === mode ? "bg-white/15 text-white" : "text-white/40 hover:text-white/70")}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="my-1 h-px bg-white/[0.07]" />
                <p className="px-2 pb-1 text-[8px] font-bold tracking-wider text-white/25">الاختصارات</p>
                <div className="space-y-0.5 px-2 pb-1">
                  {[
                    ["فتح / إغلاق المعاينة", "Space"],
                    ["إغلاق النافذة", "Esc"],
                    ["التنقل بين الملفات", "← →"],
                    ["فتح بالبرنامج الافتراضي", "Enter"],
                  ].map(([label, key]) => (
                    <div key={key} className="flex items-center justify-between py-1 text-[9.5px] text-white/50">
                      <span>{label}</span>
                      <kbd className="keycap rounded px-1.5 py-0.5 font-mono text-[8px] text-white/75">{key}</kbd>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 border-t border-white/8 p-2">
                <button
                  onClick={() => {
                    setSettingsOpen(false);
                    openSettings("general");
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-lime py-1.5 text-[10px] font-bold text-ink transition hover:bg-lime-deep"
                >
                  <Icon name="settings" className="h-3 w-3" /> فتح كل الإعدادات
                </button>
                <button onClick={() => openSettings("privacy")} className="rounded-md border border-white/10 px-2 py-1.5 text-[9px] text-white/60 transition hover:bg-white/10 hover:text-white">
                  الخصوصية
                </button>
                <button onClick={() => openSettings("appearance")} title="المظهر" className="rounded-md border border-white/10 px-1.5 py-1.5 text-[9px] text-white/60 transition hover:bg-white/10 hover:text-white">
                  <Icon name="sparkles" className="h-3 w-3" />
                </button>
              </div>
            </div>
          </>
        )}

        {toast && (
          <div key={toast.id} className="absolute right-3 bottom-[68px] z-[60] flex max-w-[290px] animate-slide-up items-center gap-2 rounded-lg border border-white/12 bg-[#171b20]/95 py-2 pr-2.5 pl-2.5 shadow-2xl backdrop-blur-xl">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-lime/15 text-lime">
              <Icon name={toast.icon} className="h-3.5 w-3.5" />
            </span>
            <p className="min-w-0 flex-1 text-[10px] leading-snug text-white/85">{toast.message}</p>
            <button onClick={() => setToast(null)} className="text-white/30 transition hover:text-white" aria-label="إغلاق التنبيه">
              <Icon name="close" className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {previewFile && previewVisible && (
        <FloatingPreview
          file={previewFile}
          queue={queue}
          position={position}
          onClose={closePreview}
          onMinimize={closePreview}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          onOpen={() => openDefault(previewFile)}
          onShare={share}
          notify={notify}
        />
      )}

      {/* keyboard bar */}
      <div className="mt-3 flex flex-col gap-3 rounded-xl border border-white/8 bg-white/[0.025] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button onClick={() => (previewFile ? closePreview() : selected && openPreview(selected.id, true))} className="keycap-lime flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[10px] font-semibold transition hover:brightness-105">
            Space <span className="text-[8px] font-sans font-medium opacity-70">{previewFile ? "إغلاق" : "معاينة"}</span>
          </button>
          <button onClick={closePreview} className="keycap rounded-md px-2 py-1.5 font-mono text-[10px] text-white/70 transition hover:text-white">Esc</button>
          <button onClick={() => step(-1)} className="keycap rounded-md px-2 py-1.5 font-mono text-[10px] text-white/70 transition hover:text-white">→</button>
          <button onClick={() => step(1)} className="keycap rounded-md px-2 py-1.5 font-mono text-[10px] text-white/70 transition hover:text-white">←</button>
          <button onClick={() => openDefault(previewFile)} className="keycap rounded-md px-2 py-1.5 font-mono text-[10px] text-white/70 transition hover:text-white">Enter</button>
          <span className="mr-1 hidden text-[10px] text-white/35 lg:inline">جرّب الاختصارات داخل النافذة</span>
        </div>
        <div className="flex items-center gap-2 text-[9.5px]">
          <span className={cn("h-1.5 w-1.5 rounded-full transition", active || previewFile ? "bg-lime shadow-[0_0_6px_rgba(200,247,109,0.9)]" : "bg-white/25")} />
          <span className="text-white/40">{active || previewFile ? "لوحة المفاتيح متصلة" : "مرّر المؤشر للتفاعل بالكيبورد"}</span>
          <span className="hidden h-3 w-px bg-white/10 sm:block" />
          <span className="hidden items-center gap-1.5 text-white/30 sm:flex">
            <span className="h-7 w-12 overflow-hidden rounded border border-white/10">
              <img src={IMAGES.studio2} alt="" className="h-full w-full object-cover" />
            </span>
            {fileName || "لا ملف محدد"}
          </span>
        </div>
      </div>
    </div>
  );
}
