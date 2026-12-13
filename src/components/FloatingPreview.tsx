import { useCallback, useEffect, useRef, useState } from "react";
import { sizeClassOf, SKINS, useSettings, useT, type Skin } from "../store/settings";
import type { DemoFile } from "../data/files";
import { BrandMark, FileGlyph, Icon } from "./Icons";
import { Viewer } from "./viewers";
import { cn } from "../utils/cn";

interface Props {
  file: DemoFile;
  queue: DemoFile[];
  position: number;
  onClose: () => void;
  onMinimize: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpen: () => void;
  onShare: () => void;
  notify: (message: string, icon?: string) => void;
}

const SKIN_STYLES: Record<
  Skin,
  { shell: string; base: string; header: string; footer: string; text: string; muted: string; border: string; control: string; controlActive: string }
> = {
  glass: {
    shell: "backdrop-blur-2xl",
    base: "24, 28, 34",
    header: "bg-white/[0.04]",
    footer: "bg-black/25",
    text: "text-white/95",
    muted: "text-white/40",
    border: "border-white/12",
    control: "border-white/10 text-white/60 hover:bg-white/10 hover:text-white",
    controlActive: "border-[color:var(--accent)]/50 bg-[color:var(--accent)]/15 text-[color:var(--accent)]",
  },
  minimal: {
    shell: "backdrop-blur-xl",
    base: "244, 246, 241",
    header: "bg-black/[0.035]",
    footer: "bg-black/[0.04]",
    text: "text-[#1a211b]",
    muted: "text-black/45",
    border: "border-black/10",
    control: "border-black/10 text-black/55 hover:bg-black/5 hover:text-black",
    controlActive: "border-[color:var(--accent)] bg-[color:var(--accent)]/20 text-[#1a211b]",
  },
  neon: {
    shell: "backdrop-blur-xl",
    base: "6, 12, 9",
    header: "bg-[color:var(--accent)]/[0.07]",
    footer: "bg-black/50",
    text: "text-white",
    muted: "text-white/45",
    border: "border-[color:var(--accent)]/35",
    control: "border-white/12 text-white/60 hover:bg-[color:var(--accent)]/15 hover:text-white",
    controlActive: "border-[color:var(--accent)] bg-[color:var(--accent)]/20 text-[color:var(--accent)]",
  },
  paper: {
    shell: "backdrop-blur-md",
    base: "247, 242, 229",
    header: "bg-[#e8dfc9]/60",
    footer: "bg-[#e8dfc9]/50",
    text: "text-[#2d2a22]",
    muted: "text-[#6d6552]",
    border: "border-[#b9ac8c]/60",
    control: "border-[#b9ac8c]/60 text-[#5f5745] hover:bg-[#e8dfc9]",
    controlActive: "border-[#8d7f5e] bg-[#e8dfc9] text-[#2d2a22]",
  },
  matte: {
    shell: "",
    base: "20, 22, 24",
    header: "bg-white/[0.03]",
    footer: "bg-black/40",
    text: "text-white/92",
    muted: "text-white/38",
    border: "border-white/8",
    control: "border-white/8 text-white/55 hover:bg-white/8 hover:text-white",
    controlActive: "border-[color:var(--accent)]/45 bg-[color:var(--accent)]/12 text-[color:var(--accent)]",
  },
};

function hexToRgbComma(hex: string) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

export function FloatingPreview({
  file,
  queue,
  position,
  onClose,
  onMinimize,
  onPrev,
  onNext,
  onOpen,
  onShare,
  notify,
}: Props) {
  const { settings, update, addError } = useSettings();
  const { t, isRtl } = useT();
  const skin = SKIN_STYLES[settings.skin];
  const klass = sizeClassOf(file.kind);
  const remembered = settings.rememberGeometry ? settings.geometry[klass] : undefined;

  const [pos, setPos] = useState(() => ({
    x: remembered?.x ?? Math.max(12, (window.innerWidth - (settings.smartSize ? settings.geometry[klass].w : 900)) / 2),
    y: remembered?.y ?? Math.max(20, (window.innerHeight - (settings.smartSize ? settings.geometry[klass].h : 620)) / 3),
  }));
  const [size, setSize] = useState(() => ({
    w: settings.smartSize ? (remembered?.w ?? 900) : 900,
    h: settings.smartSize ? (remembered?.h ?? 620) : 620,
  }));
  const [pinned, setPinned] = useState(settings.alwaysOnTop);
  const [opacity, setOpacity] = useState(settings.floatingOpacity);
  const [focus, setFocus] = useState(settings.focusDefault);
  const [themeOpen, setThemeOpen] = useState(false);
  const [dropped, setDropped] = useState<DemoFile | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{ mode: "move" | "resize"; sx: number; sy: number; ox: number; oy: number; ow: number; oh: number } | null>(null);

  const activeFile = dropped ?? file;

  useEffect(() => {
    setDropped(null);
    setFocus(settings.focusDefault);
  }, [file.id, settings.focusDefault]);

  const clamp = useCallback((x: number, y: number, w: number, h: number) => ({
    x: Math.min(Math.max(4, x), Math.max(4, window.innerWidth - Math.min(w, window.innerWidth) - 4)),
    y: Math.min(Math.max(4, y), Math.max(4, window.innerHeight - Math.min(h, window.innerHeight) - 4)),
  }), []);

  useEffect(() => {
    const onResize = () => {
      setPos((p) => clamp(p.x, p.y, size.w, size.h));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clamp, size.w, size.h]);

  const beginDrag = (mode: "move" | "resize") => (event: React.PointerEvent) => {
    if (focus) return;
    const el = event.currentTarget as HTMLElement;
    el.setPointerCapture(event.pointerId);
    dragState.current = {
      mode,
      sx: event.clientX,
      sy: event.clientY,
      ox: pos.x,
      oy: pos.y,
      ow: size.w,
      oh: size.h,
    };
  };

  const onPointerMove = (event: React.PointerEvent) => {
    const st = dragState.current;
    if (!st) return;
    const dx = event.clientX - st.sx;
    const dy = event.clientY - st.sy;
    if (st.mode === "move") {
      setPos(clamp(st.ox + dx, st.oy + dy, size.w, size.h));
    } else {
      const w = Math.min(Math.max(360, st.ow + (isRtl ? -dx : dx)), window.innerWidth - 16);
      const h = Math.min(Math.max(320, st.oh + dy), window.innerHeight - 16);
      setSize({ w, h });
    }
  };

  const endDrag = () => {
    const st = dragState.current;
    if (!st) return;
    dragState.current = null;
    if (settings.rememberGeometry) {
      update({
        geometry: {
          ...settings.geometry,
          [klass]: { w: Math.round(size.w), h: Math.round(size.h), x: Math.round(pos.x), y: Math.round(pos.y) },
        },
      });
    }
  };

  const togglePin = () => {
    const next = !pinned;
    setPinned(next);
    update({ alwaysOnTop: next });
    notify(next ? "ثُبّتت المعاينة فوق كل التطبيقات" : "أُلغي التثبيت — النافذة عادية الآن", "pin");
  };

  const exportPng = async () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 760;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas unavailable");
      const grad = ctx.createLinearGradient(0, 0, 1200, 760);
      grad.addColorStop(0, "#12161a");
      grad.addColorStop(1, "#080a0c");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1200, 760);
      ctx.fillStyle = settings.accent;
      ctx.fillRect(48, 48, 96, 8);
      ctx.fillStyle = "#f3f7ee";
      ctx.font = "700 40px Cairo, sans-serif";
      ctx.textAlign = "right";
      ctx.direction = "rtl";
      ctx.fillText(activeFile.name, 1152, 150);
      ctx.font = "500 22px Cairo, sans-serif";
      ctx.fillStyle = "rgba(240,245,236,0.55)";
      ctx.fillText(`${activeFile.meta} · ${activeFile.size} · ${activeFile.modified}`, 1152, 196);
      ctx.textAlign = "left";
      ctx.direction = "ltr";
      ctx.fillStyle = settings.accent;
      ctx.font = "700 24px 'Space Grotesk', sans-serif";
      ctx.fillText("ALG-FAST LOOK", 48, 700);
      ctx.fillStyle = "rgba(240,245,236,0.4)";
      ctx.font = "500 18px Cairo, sans-serif";
      ctx.fillText("Instant preview · 12ms · fastlook.app", 48, 730);

      if (activeFile.kind === "image" || activeFile.kind === "psd" || activeFile.kind === "video") {
        const src = activeFile.kind === "video" ? activeFile.poster : activeFile.src;
        if (src) {
          const img = new Image();
          img.crossOrigin = "anonymous";
          await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = () => reject(new Error("image load failed"));
            img.src = src;
            window.setTimeout(() => (img.complete ? resolve() : reject(new Error("image timeout"))), 5000);
          });
          const maxW = 1056;
          const maxH = 420;
          const ratio = Math.min(maxW / img.width, maxH / img.height);
          const w = img.width * ratio;
          const h = img.height * ratio;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(72 + (maxW - w) / 2, 240 + (maxH - h) / 2, w, h, 18);
          ctx.clip();
          ctx.drawImage(img, 72 + (maxW - w) / 2, 240 + (maxH - h) / 2, w, h);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = "rgba(255,255,255,0.05)";
        ctx.beginPath();
        ctx.roundRect(72, 240, 1056, 400, 20);
        ctx.fill();
        ctx.fillStyle = "rgba(240,245,236,0.7)";
        ctx.font = "600 28px Cairo, sans-serif";
        ctx.textAlign = "right";
        ctx.direction = "rtl";
        ctx.fillText(activeFile.detail, 1104, 340);
        ctx.font = "400 22px Cairo, sans-serif";
        ctx.fillStyle = "rgba(240,245,236,0.4)";
        ctx.fillText("معاينة ALG-FAST LOOK · نافذة عائمة خارجية", 1104, 386);
      }

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `fastlook-${activeFile.name.replace(/\.[^.]+$/, "")}.png`;
      a.click();
      notify("تم تصدير المعاينة كصورة PNG", "download");
    } catch (err) {
      addError("PreviewExport", `فشل تصدير المعاينة: ${(err as Error).message}`);
      notify("تعذّر تصدير الصورة — سُجّل الخطأ في مركز الخصوصية", "archive");
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(false);
    const droppedFile = event.dataTransfer.files?.[0];
    if (!droppedFile) return;
    const isImage = droppedFile.type.startsWith("image/");
    const ext = droppedFile.name.split(".").pop()?.toUpperCase() ?? "FILE";
    const mb = droppedFile.size / 1024 / 1024;
    const pseudo: DemoFile = {
      id: `dropped-${droppedFile.name}-${droppedFile.size}`,
      name: droppedFile.name,
      badge: ext.slice(0, 4),
      kind: isImage ? "image" : "code",
      color: isImage ? "#8be9c0" : "#b7a6ff",
      size: mb > 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(droppedFile.size / 1024))} KB`,
      modified: "الآن",
      folders: [],
      meta: isImage ? "صورة مُسقطة" : ext,
      detail: `مسقط من الجهاز · ${droppedFile.type || "نوع غير معروف"}`,
      src: isImage ? URL.createObjectURL(droppedFile) : undefined,
      alt: droppedFile.name,
      code: isImage ? undefined : { language: ext, file: droppedFile.name, lines: ["// تمت معاينة الملف المسقط محلياً", `// ${droppedFile.name}`, `// ${droppedFile.size} بايت`, "// لا يتم رفع الملف إلى أي خادم"] },
    };
    setDropped(pseudo);
    notify(`تمت معاينة ${droppedFile.name} داخل النافذة العائمة`, "file");
  };

  const width = focus ? Math.min(window.innerWidth - 24, 1240) : Math.min(size.w, window.innerWidth - 12);
  const height = focus ? Math.min(window.innerHeight - 24, 900) : Math.min(size.h, window.innerHeight - 12);
  const shellStyle: React.CSSProperties = {
    background:
      dropped || true
        ? `rgba(${skin.base}, ${opacity / 100})`
        : undefined,
    borderColor: settings.skin === "neon" ? `rgba(${hexToRgbComma(settings.accent)}, 0.4)` : undefined,
    width,
    height: focus ? height : Math.min(height, window.innerHeight - 16),
    left: focus ? Math.max(12, (window.innerWidth - width) / 2) : pos.x,
    top: focus ? Math.max(12, (window.innerHeight - height) / 2) : pos.y,
    zIndex: pinned ? 70 : 60,
    boxShadow:
      settings.skin === "neon"
        ? `0 40px 120px -30px rgba(0,0,0,0.95), 0 0 0 1px rgba(${hexToRgbComma(settings.accent)},0.18), 0 0 60px -10px rgba(${hexToRgbComma(settings.accent)},0.28)`
        : "0 40px 120px -30px rgba(0,0,0,0.95)",
    backdropFilter: settings.skin === "glass" ? "blur(30px) saturate(150%)" : settings.skin === "paper" ? "blur(12px)" : undefined,
  };

  const isLightSkin = settings.skin === "minimal" || settings.skin === "paper";

  if (minimized) {
    return (
      <button
        onClick={() => setMinimized(false)}
        className="fixed bottom-4 left-1/2 z-[65] flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#11151a]/95 px-3 py-2 shadow-2xl backdrop-blur-xl transition hover:border-lime/40"
      >
        <BrandMark className="h-6 w-6 rounded-md" />
        <span className="text-[10px] font-medium text-white/80">{t("floating.running")}</span>
        <span className="rounded-full bg-lime/15 px-1.5 py-0.5 font-mono text-[8px] text-lime">{activeFile.badge}</span>
        <Icon name="chevronUp" className="h-3 w-3 text-white/40" />
      </button>
    );
  }

  return (
    <div
      ref={shellRef}
      role="dialog"
      aria-label={`معاينة عائمة: ${activeFile.name}`}
      data-skin={settings.skin}
      className={cn(
        "fixed flex animate-pop flex-col overflow-hidden rounded-2xl border text-start",
        skin.shell,
        skin.border,
        skin.text,
        settings.skin === "neon" && "border",
        settings.skin === "paper" && "border-2"
      )}
      style={shellStyle}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {settings.skin === "neon" && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${settings.accent}, transparent)` }} />
      )}

      {/* external-window chrome */}
      <div
        className={cn("flex shrink-0 cursor-grab items-center gap-2 border-b px-2.5 py-1.5 active:cursor-grabbing sm:px-3", skin.header, skin.border)}
        onPointerDown={beginDrag("move")}
      >
        <span className="flex gap-1">
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onClose}
            className="group grid h-3 w-3 place-items-center rounded-full bg-[#ff5f57]"
            aria-label={t("floating.minimize")}
            title={t("floating.minimize")}
          >
            <Icon name="close" className="h-2 w-2 text-transparent group-hover:text-black/60" strokeWidth={3} />
          </button>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              setMinimized(true);
              onMinimize();
            }}
            className="group grid h-3 w-3 place-items-center rounded-full bg-[#febc2e]"
            aria-label={t("floating.minimize")}
          >
            <Icon name="minus" className="h-2 w-2 text-transparent group-hover:text-black/60" strokeWidth={3} />
          </button>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              setFocus((f) => !f);
              notify(focus ? "تم إنهاء وضع بلا مشتتات" : "وضع بلا مشتتات — النافذة ملء الشاشة", "maximize");
            }}
            className="group grid h-3 w-3 place-items-center rounded-full bg-[#28c840]"
            aria-label={t("floating.focus")}
          >
            <Icon name="maximize" className="h-2 w-2 text-transparent group-hover:text-black/60" strokeWidth={3} />
          </button>
        </span>
        <span className={cn("mx-auto flex items-center gap-1.5 truncate text-[8.5px] font-medium", skin.muted)}>
          <BrandMark className="h-3.5 w-3.5 rounded-[3px]" />
          ALG-FAST LOOK · نافذة معاينة عائمة
        </span>
        <div className="flex items-center gap-0.5">
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={togglePin}
            aria-label={t("floating.pin")}
            title={t("floating.pin")}
            className={cn("grid h-5 w-5 place-items-center rounded border transition", pinned ? skin.controlActive : "border-transparent " + skin.control)}
          >
            <Icon name="pin" className="h-3 w-3" />
          </button>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setThemeOpen((o) => !o)}
            aria-label={t("floating.themes")}
            title={t("floating.themes")}
            className={cn("grid h-5 w-5 place-items-center rounded border transition", themeOpen ? skin.controlActive : "border-transparent " + skin.control)}
          >
            <Icon name="layers" className="h-3 w-3" />
          </button>
          <span className={cn("hidden rounded px-1 py-0.5 font-mono text-[7px] sm:block", skin.muted)}>{pinned ? "TOP" : "NORMAL"}</span>
        </div>
      </div>

      {/* theme + opacity popover */}
      {themeOpen && (
        <div className={cn("absolute top-9 left-2 z-30 w-[248px] rounded-xl border bg-[#11151a] p-2.5 text-white shadow-2xl", skin.border)}>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[9px] font-bold tracking-wider text-white/45">{t("floating.themes")}</span>
            <button onClick={() => setThemeOpen(false)} className="text-white/35 hover:text-white" aria-label="إغلاق">
              <Icon name="close" className="h-3 w-3" />
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {SKINS.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  update({ skin: s.id });
                  notify(`تم تطبيق قالب «${s.ar}» على النافذة العائمة`, "sparkles");
                }}
                className={cn("flex flex-col items-center gap-1 rounded-lg border p-1 transition", settings.skin === s.id ? "border-lime/60 bg-white/8" : "border-white/8 hover:bg-white/5")}
                aria-label={s.ar}
              >
                <span className="h-6 w-full rounded" style={{ background: s.swatch }} />
                <span className="text-[7px] text-white/55">{s.ar}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-[9px] text-white/50">
            <span>{t("floating.opacity")}</span>
            <span className="mono text-lime">{opacity}%</span>
          </div>
          <input
            aria-label={t("floating.opacity")}
            type="range"
            min={55}
            max={100}
            value={opacity}
            onChange={(e) => {
              const v = Number(e.target.value);
              setOpacity(v);
              update({ floatingOpacity: v });
            }}
            className="mt-1 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[color:var(--accent)] [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[color:var(--accent)]"
            style={{ background: `linear-gradient(to left, ${settings.accent} ${((opacity - 55) / 45) * 100}%, rgba(255,255,255,0.15) ${((opacity - 55) / 45) * 100}%)` }}
          />
          <label className="mt-2 flex cursor-pointer items-center justify-between rounded-md bg-white/[0.04] px-2 py-1.5 text-[9px] text-white/55">
            <span>تذكّر الحجم والموضع</span>
            <input type="checkbox" checked={settings.rememberGeometry} onChange={(e) => update({ rememberGeometry: e.target.checked })} className="accent-lime" />
          </label>
          <label className="mt-1 flex cursor-pointer items-center justify-between rounded-md bg-white/[0.04] px-2 py-1.5 text-[9px] text-white/55">
            <span>حجم ذكي حسب نوع الملف</span>
            <input type="checkbox" checked={settings.smartSize} onChange={(e) => update({ smartSize: e.target.checked })} className="accent-lime" />
          </label>
        </div>
      )}

      {/* file header */}
      <div className={cn("flex shrink-0 items-center gap-2 border-b px-2.5 py-2 sm:px-3.5", skin.border, settings.skin === "paper" ? "bg-[#efe7d2]/60" : "bg-black/[0.08]")}>
        <FileGlyph file={activeFile} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className={cn("truncate text-[12.5px] font-semibold", skin.text)} dir="auto">{activeFile.name}</h2>
            {dropped && <span className="shrink-0 rounded-full border border-lime/30 bg-lime/15 px-1.5 py-0.5 text-[7.5px] text-lime">مسقط</span>}
            {!dropped && <span className={cn("hidden shrink-0 rounded-full border px-1.5 py-0.5 text-[7.5px] sm:block", skin.control)}>معاينة خارجية</span>}
          </div>
          {!focus && (
            <div dir="ltr" className={cn("scroll-thin mt-0.5 flex items-center justify-end gap-1.5 overflow-x-auto text-[8.5px] whitespace-nowrap", skin.muted)}>
              <span>{activeFile.meta}</span>
              <span className="opacity-40">·</span>
              <span>{activeFile.size}</span>
              <span className="opacity-40">·</span>
              <span>{activeFile.modified}</span>
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {[
            { icon: "pin", label: t("floating.pin"), active: pinned, fn: togglePin },
            { icon: "external", label: t("floating.open"), fn: onOpen },
            { icon: "share", label: "مشاركة", fn: onShare },
            { icon: "image", label: t("floating.copy"), fn: exportPng },
            { icon: "maximize", label: t("floating.focus"), active: focus, fn: () => setFocus((f) => !f) },
          ].map((btn) => (
            <button
              key={btn.icon}
              onClick={btn.fn}
              title={btn.label}
              aria-label={btn.label}
              className={cn("grid h-7 w-7 place-items-center rounded-md border transition", btn.active ? skin.controlActive : "border-transparent " + skin.control)}
            >
              <Icon name={btn.icon} className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>
      </div>

      {/* thumbnails / image navigation */}
      {!focus && ["image", "psd", "video", "audio"].includes(activeFile.kind) && queue.length > 1 && (
        <div className={cn("flex shrink-0 items-center gap-1.5 overflow-x-auto border-b px-2 py-1.5 no-scrollbar", skin.border, isLightSkin ? "bg-black/[0.03]" : "bg-black/20")} dir="ltr">
          {queue.slice(0, 12).map((f) => (
            <button
              key={f.id}
              onClick={() => {
                if (f.id === activeFile.id) return;
                const dir = queue.findIndex((q) => q.id === f.id) > position - 1 ? "next" : "prev";
                for (let i = 0; i < Math.abs(queue.findIndex((q) => q.id === f.id) - (position - 1)); i++) dir === "next" ? onNext() : onPrev();
              }}
              className={cn(
                "relative h-9 w-12 shrink-0 overflow-hidden rounded border transition",
                f.id === activeFile.id ? "border-[color:var(--accent)] ring-1 ring-[color:var(--accent)]/40" : "border-white/15 opacity-55 hover:opacity-100"
              )}
              title={f.name}
              aria-label={`عرض ${f.name}`}
            >
              {f.src ? <img src={f.kind === "video" ? f.poster : f.src} alt="" loading="lazy" className="h-full w-full object-cover" /> : <FileGlyph file={f} size="xs" />}
            </button>
          ))}
          <div className="flex-1" />
          <span className={cn("mono shrink-0 px-1 text-[8px]", skin.muted)}>{position} / {queue.length}</span>
        </div>
      )}

      {/* viewer */}
      <div
        className={cn(
          "relative min-h-0 flex-1 overflow-hidden p-2 sm:p-3",
          settings.skin === "paper" && "bg-[#efe9d8]/55",
          settings.skin === "minimal" && "bg-[#f5f8f1]/60"
        )}
      >
        <Viewer file={activeFile} notify={notify} />
        {dragOver && (
          <div className="absolute inset-2 z-20 grid place-items-center rounded-xl border-2 border-dashed border-lime/70 bg-[#0a0d10]/85 backdrop-blur-sm">
            <div className="text-center">
              <span className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-xl bg-lime/15 text-lime">
                <Icon name="download" className="h-5 w-5" />
              </span>
              <p className="text-[12px] font-semibold text-white">{t("floating.drop")}</p>
              <p className="mt-1 text-[9px] text-white/40">Drop to preview · لا يتم رفع أي شيء</p>
            </div>
          </div>
        )}
      </div>

      {/* footer */}
      <div className={cn("flex shrink-0 items-center gap-2 border-t px-2 py-1.5 sm:px-3", skin.footer, skin.border)}>
        <div className="flex items-center gap-1">
          <button onClick={onPrev} aria-label={t("floating.prev")} className={cn("flex items-center gap-1 rounded px-1.5 py-1 text-[9px] transition", skin.control)}>
            <Icon name="chevronRight" className="h-3 w-3" />
            <span className="hidden sm:inline">{t("floating.prev")}</span>
          </button>
          <span className={cn("mono text-[8.5px]", skin.muted)}>{position} / {queue.length}</span>
          <button onClick={onNext} aria-label={t("floating.next")} className={cn("flex items-center gap-1 rounded px-1.5 py-1 text-[9px] transition", skin.control)}>
            <span className="hidden sm:inline">{t("floating.next")}</span>
            <Icon name="chevronLeft" className="h-3 w-3" />
          </button>
        </div>
        <div className={cn("mx-auto hidden items-center gap-2 text-[8px] md:flex", skin.muted)}>
          <span className="flex items-center gap-1"><kbd className="rounded border border-current/20 px-1">Space</kbd> إغلاق للصينية</span>
          <span className="flex items-center gap-1"><kbd className="rounded border border-current/20 px-1">←→</kbd> تنقّل</span>
          <span className="flex items-center gap-1"><kbd className="rounded border border-current/20 px-1">P</kbd> {t("floating.pin")}</span>
        </div>
        <div className={cn("flex items-center gap-1.5 text-[8px]", skin.muted)}>
          <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--accent)] shadow-[0_0_6px_var(--accent)]" />
          <span className="hidden sm:inline">12ms</span>
          <span className="mono">{settings.shortcut}</span>
          <span className="rounded border border-current/20 px-1">{opacity}%</span>
        </div>
      </div>

      {!focus && (
        <div
          onPointerDown={beginDrag("resize")}
          className="absolute bottom-0 left-0 z-20 h-4 w-4 cursor-nesw-resize"
          style={{ background: `linear-gradient(45deg, transparent 45%, rgba(${isLightSkin ? "0,0,0" : "255,255,255"},0.28) 46%, transparent 52%, transparent 62%, rgba(${isLightSkin ? "0,0,0" : "255,255,255"},0.22) 63%, transparent 70%)` }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
