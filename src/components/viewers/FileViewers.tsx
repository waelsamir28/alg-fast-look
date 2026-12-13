import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { DemoFile } from "../../data/files";
import { BrandMark, FileGlyph, Icon } from "../Icons";
import { cn } from "../../utils/cn";

export function ImageViewer({ file }: { file: DemoFile }) {
  const [zoom, setZoom] = useState(1);

  useEffect(() => setZoom(1), [file.id]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div
        className="checker group relative grid min-h-0 flex-1 place-items-center overflow-hidden rounded-xl border border-white/10 p-3"
        onWheel={(e) => {
          e.preventDefault();
          setZoom((z) => Math.min(3, Math.max(0.4, +(z + (e.deltaY > 0 ? -0.12 : 0.12)).toFixed(2))));
        }}
        style={{ overscrollBehavior: "contain" }}
      >
        <img src={file.src} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-3xl" />
        <img
          src={file.src}
          alt={file.alt ?? file.name}
          className="relative max-h-full max-w-full rounded-lg object-contain shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)] transition-transform duration-200 ease-out"
          style={{ transform: `scale(${zoom})` }}
        />
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <span dir="ltr" className="rounded-md border border-white/10 bg-black/50 px-2 py-1 text-[10px] font-medium text-white/80 backdrop-blur">
            {file.meta}
          </span>
          <span dir="ltr" className="hidden rounded-md border border-white/10 bg-black/50 px-2 py-1 text-[10px] font-medium text-white/60 backdrop-blur sm:block">
            {file.detail}
          </span>
        </div>
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-white/12 bg-[#111418]/85 p-1 shadow-2xl backdrop-blur-xl">
          <button
            onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.2).toFixed(2)))}
            className="grid h-7 w-7 place-items-center rounded-lg text-white/65 transition hover:bg-white/10 hover:text-white"
            aria-label="تصغير"
          >
            <Icon name="minus" className="h-3.5 w-3.5" />
          </button>
          <span className="mono w-10 text-center text-[10px] text-white/75">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(3, +(z + 0.2).toFixed(2)))}
            className="grid h-7 w-7 place-items-center rounded-lg text-white/65 transition hover:bg-white/10 hover:text-white"
            aria-label="تكبير"
          >
            <Icon name="plus" className="h-3.5 w-3.5" />
          </button>
          <span className="mx-0.5 h-4 w-px bg-white/10" />
          <button
            onClick={() => setZoom(1)}
            className="rounded-lg px-2 py-1 text-[10px] font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            ملاءمة
          </button>
        </div>
      </div>
      <div className="viewer-meta flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-white/45">
        <span className="flex items-center gap-1.5">
          <Icon name="image" className="h-3.5 w-3.5" /> {file.alt ?? file.name}
        </span>
        <span className="flex items-center gap-3">
          <span dir="ltr" className="mono">{file.meta}</span>
          <span className="h-1 w-1 rounded-full bg-white/20" />
          <span dir="ltr" className="mono">{file.size}</span>
          <span className="hidden h-1 w-1 rounded-full bg-white/20 sm:block" />
          <span className="hidden sm:block">عجلة الماوس للتكبير</span>
        </span>
      </div>
    </div>
  );
}

export function PsdViewer({ file, notify }: { file: DemoFile; notify: (m: string) => void }) {
  const layers = file.psd?.layers ?? [];
  const [visible, setVisible] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(layers.map((l) => [l.name, l.visible]))
  );
  const [panel, setPanel] = useState(true);
  const photo = visible["صورة الخلفية"];
  const title = visible["نص العنوان"];
  const logo = visible["شعار ALG"];
  const glow = visible["تدرّج ضوء"];
  const adjust = visible["تعديل ألوان"];

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 md:flex-row">
      <div className="relative grid min-h-0 flex-1 place-items-center overflow-hidden rounded-xl border border-white/10 bg-[#191c20] p-3">
        <div className="relative aspect-[16/9] w-full max-w-3xl overflow-hidden rounded-md bg-gradient-to-br from-[#26303a] via-[#1b2027] to-[#101316] shadow-[0_25px_60px_-20px_rgba(0,0,0,0.9)]">
          {photo && <img src={file.src} alt={file.alt ?? ""} className="absolute inset-0 h-full w-full object-cover" style={{ filter: adjust ? "saturate(1.6) hue-rotate(-12deg) contrast(1.08)" : undefined }} />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30" />
          {glow && <div className="absolute -top-16 -right-10 h-64 w-64 rounded-full bg-lime/25 blur-3xl" />}
          {logo && (
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <BrandMark className="h-7 w-7 rounded-lg" />
              <span className="text-[10px] font-bold tracking-[0.22em] text-white/90">ALG-FAST LOOK</span>
            </div>
          )}
          {title && (
            <div className="absolute inset-x-5 bottom-6">
              <p className="mb-1.5 text-[9px] font-semibold tracking-[0.3em] text-lime">BRAND CAMPAIGN · 2026</p>
              <h3 className="text-2xl leading-tight font-black text-white sm:text-4xl">
                صمّم بسرعة.
                <br />
                <span className="text-lime">شاهد أسرع.</span>
              </h3>
            </div>
          )}
          <span dir="ltr" className="absolute top-3 left-3 rounded bg-black/60 px-2 py-0.5 text-[9px] font-semibold text-white/70 backdrop-blur">2400 × 1350</span>
        </div>
        <button
          onClick={() => setPanel((p) => !p)}
          className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 text-[10px] text-white/75 backdrop-blur transition hover:bg-black/70 hover:text-white"
        >
          <Icon name="layers" className="h-3.5 w-3.5" /> {panel ? "إخفاء الطبقات" : "عرض الطبقات"}
        </button>
      </div>
      {panel && (
        <aside className="flex w-full shrink-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.035] md:w-56">
          <div className="flex items-center justify-between border-b border-white/8 px-3 py-2 text-[10px] font-semibold text-white/50">
            <span className="tracking-wider">الطبقات</span>
            <span className="mono">{layers.length}</span>
          </div>
          <div className="scroll-thin flex-1 overflow-y-auto p-1.5">
            {layers.map((layer) => (
              <button
                key={layer.name}
                onClick={() => setVisible((v) => ({ ...v, [layer.name]: !v[layer.name] }))}
                className={cn(
                  "group mb-1 flex w-full items-center gap-2 rounded-lg border border-transparent px-2 py-1.5 text-right transition",
                  visible[layer.name] ? "bg-white/[0.055] hover:border-white/10" : "opacity-45 hover:opacity-75"
                )}
              >
                <span className="text-white/45 transition group-hover:text-white/80">
                  <Icon name={visible[layer.name] ? "eye" : "eyeOff"} className="h-3.5 w-3.5" />
                </span>
                <span className="text-white/45">
                  <Icon name={layer.type === "folder" ? "folder" : layer.type === "text" ? "file" : layer.type === "adjust" ? "sparkles" : "image"} className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1 truncate text-[11px] text-white/80">{layer.name}</span>
                <span className="mono text-[9px] text-white/35">{layer.opacity}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-white/8 px-3 py-2">
            <span className="text-[10px] text-white/40">RGB / 8</span>
            <button onClick={() => notify("تمت تهيئة المعاينة للطبقات المرئية")} className="flex items-center gap-1 text-[10px] text-lime/80 transition hover:text-lime">
              <Icon name="refresh" className="h-3 w-3" /> تحديث
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}

const KEYWORDS = new Set(
  "using namespace public private protected internal class partial void string int bool true false null new return await async if else for while foreach var readonly static Task TimeSpan override base this get set typeof from import export def function type interface const let in of as is not and or None True False self print".split(" ")
);
const TYPES = new Set("System Windows FAST LOOK Interop Preview PreviewWindow PreviewQueue WindowBackdrop BackdropType GlobalKeyboard Keys ExplorerBridge FileTarget ViewerHost TimeSpan Task string".split(" "));

function highlight(line: string): ReactNode {
  const re = /(\/\/[^\n]*|#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|([{}()[\];,.:<>+\-*/=!&|?]+)/g;
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const [token, comment, str, num, word, punct] = m;
    let cls = "text-[#aab2aa]";
    if (comment) cls = "text-[#5d6b5f] italic";
    else if (str) cls = "text-[#c8f76d]";
    else if (num) cls = "text-[#ffcf7a]";
    else if (word) cls = KEYWORDS.has(word) ? "text-[#c0b2ff]" : TYPES.has(word) ? "text-[#8be9c0]" : "text-[#dfe4de]";
    else if (punct) cls = "text-[#7f8a81]";
    out.push(
      <span key={`${key++}-${m.index}`} className={cls}>
        {token}
      </span>
    );
    last = m.index + token.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export function CodeViewer({ file, notify }: { file: DemoFile; notify: (m: string) => void }) {
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => file.code?.lines ?? [], [file]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
    } catch {
      /* clipboard unavailable in sandbox */
    }
    setCopied(true);
    notify("تم نسخ محتوى الملف إلى الحافظة");
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0b0e11]">
      <div className="flex items-center gap-2 border-b border-white/[0.07] px-2.5 py-2">
        <div className="flex min-w-0 items-center gap-1 rounded-md bg-white/[0.06] px-2 py-1.5">
          <FileGlyph file={file} size="xs" />
          <span className="mono truncate text-[10.5px] text-white/80">{file.code?.file ?? file.name}</span>
          <span className="mx-0.5 h-3 w-px bg-white/15" />
          <span className="mono rounded bg-lime/15 px-1.5 py-0.5 text-[9px] font-semibold text-lime">{file.code?.language}</span>
        </div>
        <div className="flex-1" />
        <button
          onClick={() => setWrap((w) => !w)}
          className={cn("hidden items-center gap-1.5 rounded-md px-2 py-1.5 text-[10px] transition sm:flex", wrap ? "bg-white/10 text-white" : "text-white/45 hover:bg-white/5 hover:text-white/80")}
        >
          <Icon name="sort" className="h-3.5 w-3.5" /> التفاف
        </button>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1.5 text-[10px] text-white/65 transition hover:bg-white/10 hover:text-white"
        >
          <Icon name={copied ? "check" : "copy"} className="h-3.5 w-3.5" /> {copied ? "تم النسخ" : "نسخ"}
        </button>
      </div>
      <div className="scroll-thin min-h-0 flex-1 overflow-auto py-2" dir="ltr">
        <div className="min-w-max">
          {lines.map((line, i) => (
            <div key={i} className="group flex min-h-[22px] hover:bg-white/[0.035]">
              <span className="mono sticky left-0 z-10 w-10 shrink-0 select-none bg-[#0b0e11] pr-3 text-right text-[10px] leading-[22px] text-white/20 group-hover:text-lime/50">
                {i + 1}
              </span>
              <code className={cn("mono pr-3 text-[11.5px] leading-[22px]", wrap ? "whitespace-pre-wrap" : "whitespace-pre")}>{line ? highlight(line) : " "}</code>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-white/[0.07] px-3 py-1.5 text-[10px] text-white/35">
        <span className="mono">{lines.length} سطر · UTF-8 · LF</span>
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" /> تمييز صيغة نشط
          </span>
          <span className="mono hidden sm:block">Spaces: 4</span>
        </span>
      </div>
    </div>
  );
}
