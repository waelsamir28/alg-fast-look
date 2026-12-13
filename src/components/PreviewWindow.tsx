import type { DemoFile } from "../data/files";
import { FileGlyph, Icon } from "./Icons";
import { Viewer } from "./viewers";
import { cn } from "../utils/cn";

interface PreviewWindowProps {
  file: DemoFile;
  position: number;
  total: number;
  pinned: boolean;
  onClose: () => void;
  onPin: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpen: () => void;
  onShare: () => void;
  notify: (message: string) => void;
}

function ActionButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: string;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        "relative grid h-8 w-8 place-items-center rounded-lg border transition",
        active
          ? "border-lime/40 bg-lime/15 text-lime"
          : "border-transparent text-white/50 hover:border-white/10 hover:bg-white/10 hover:text-white"
      )}
    >
      <Icon name={icon} className="h-4 w-4" />
    </button>
  );
}

export function PreviewWindow({
  file,
  position,
  total,
  pinned,
  onClose,
  onPin,
  onPrev,
  onNext,
  onOpen,
  onShare,
  notify,
}: PreviewWindowProps) {
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={`معاينة ${file.name}`}
      className="glass pointer-events-auto relative flex h-full max-h-[600px] w-full max-w-[1000px] animate-pop flex-col overflow-hidden rounded-2xl shadow-[0_50px_120px_-30px_rgba(0,0,0,0.95)] ring-1 ring-white/10"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-lime/50 to-transparent" />

      <header className="flex shrink-0 items-center gap-2 border-b border-white/[0.07] bg-white/[0.025] px-3 py-2.5 sm:gap-3 sm:px-4">
        <FileGlyph file={file} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-[13px] font-semibold text-white/95" dir="auto">
              {file.name}
            </h2>
            {pinned && (
              <span className="hidden shrink-0 items-center gap-1 rounded-full border border-lime/25 bg-lime/12 px-1.5 py-0.5 text-[8px] font-medium text-lime sm:flex">
                <Icon name="pin" className="h-2.5 w-2.5" /> مثبتة
              </span>
            )}
          </div>
          <div dir="ltr" className="scroll-thin mt-0.5 flex items-center justify-end gap-1.5 overflow-x-auto text-[9.5px] whitespace-nowrap text-white/40">
            <span>{file.meta}</span>
            <span className="h-1 w-1 shrink-0 rounded-full bg-white/20" />
            <span>{file.size}</span>
            <span className="hidden h-1 w-1 shrink-0 rounded-full bg-white/20 sm:block" />
            <span className="hidden sm:block">{file.modified}</span>
            <span className="hidden h-1 w-1 shrink-0 rounded-full bg-white/20 md:block" />
            <span className="hidden md:block">{file.detail}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 rounded-lg border border-white/8 bg-black/20 p-0.5">
          <ActionButton icon="pin" label={pinned ? "إلغاء التثبيت" : "تثبيت في الأعلى"} active={pinned} onClick={onPin} />
          <ActionButton icon="share" label="مشاركة" onClick={onShare} />
          <ActionButton icon="external" label="فتح بالبرنامج الافتراضي" onClick={onOpen} />
          <span className="mx-0.5 h-4 w-px bg-white/10" />
          <ActionButton icon="close" label="إغلاق" onClick={onClose} />
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-hidden p-2.5 sm:p-3.5">
        <Viewer file={file} notify={notify} />
      </div>

      <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-white/[0.07] bg-black/25 px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          <button
            onClick={onPrev}
            aria-label="الملف السابق"
            className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] text-white/45 transition hover:bg-white/8 hover:text-white"
          >
            <Icon name="chevronRight" className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">السابق</span>
          </button>
          <span className="mono text-[9.5px] text-white/40">
            {position} / {total}
          </span>
          <button
            onClick={onNext}
            aria-label="الملف التالي"
            className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] text-white/45 transition hover:bg-white/8 hover:text-white"
          >
            <span className="hidden sm:inline">التالي</span>
            <Icon name="chevronLeft" className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="hidden items-center gap-2.5 text-[9px] text-white/30 md:flex">
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-white/12 bg-white/8 px-1 py-0.5 font-mono text-[8px] text-white/55">Space</kbd> إغلاق
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-white/12 bg-white/8 px-1 py-0.5 font-mono text-[8px] text-white/55">←→</kbd> تنقّل
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-white/12 bg-white/8 px-1 py-0.5 font-mono text-[8px] text-white/55">Enter</kbd> فتح
          </span>
        </div>
        <span className="flex items-center gap-1.5 text-[9px] text-white/30">
          <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_6px_rgba(200,247,109,0.8)]" />
          <span className="hidden sm:inline">معاينة فورية · 12ms</span>
          <span className="sm:hidden">12ms</span>
        </span>
      </footer>
    </div>
  );
}
