import type { ReactNode, SVGProps } from "react";
import type { DemoFile, FileKind } from "../data/files";
import { cn } from "../utils/cn";

const PATHS: Record<string, ReactNode> = {
  folder: <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4l2 2.5h7.5A1.5 1.5 0 0 1 19.5 10v6.5A1.5 1.5 0 0 1 18 18H4.5A1.5 1.5 0 0 1 3 16.5z" />,
  image: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m4 16 4.5-4.5L13 16m1-2.5L16.5 11l4 5" />
    </>
  ),
  film: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
      <path d="M7.5 4.5v15M16.5 4.5v15M3 9.5h4.5M3 14.5h4.5M16.5 9.5H21M16.5 14.5H21" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V6.5l10-2v11" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="15.5" r="2.5" />
    </>
  ),
  archive: (
    <>
      <rect x="3" y="4" width="18" height="5" rx="1.5" />
      <path d="M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9M10 13h4" />
    </>
  ),
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16" />,
  file: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </>
  ),
  layers: <path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5" />,
  grid: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </>
  ),
  list: <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  chevronDown: <path d="m6 9 6 6 6-6" />,
  chevronLeft: <path d="m15 5-7 7 7 7" />,
  chevronRight: <path d="m9 5 7 7-7 7" />,
  chevronUp: <path d="m6 15 6-6 6 6" />,
  arrowLeft: <path d="M20 12H4m6-6-6 6 6 6" />,
  arrowRight: <path d="M4 12h16m-6-6 6 6-6 6" />,
  arrowUpRight: <path d="M7 17 17 7M8 7h9v9" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  pin: <path d="M9 4h6l-1 6 3.5 3H6.5L10 10zM12 13v7" />,
  external: <path d="M14 4h6v6M20 4l-8.5 8.5M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />,
  share: (
    <>
      <circle cx="18" cy="5.5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="m8.3 10.8 7.4-4M8.3 13.2l7.4 4" />
    </>
  ),
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" />,
  play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none" />,
  pause: <path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none" />,
  volume: <path d="M11 5 6.5 9H3v6h3.5L11 19zM15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" />,
  volumeOff: <path d="M11 5 6.5 9H3v6h3.5L11 19zM16 9l5 6M21 9l-5 6" />,
  maximize: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  check: <path d="m5 12.5 4.5 4.5L19 7" />,
  checkCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 2.5 2.5L16 9" />
    </>
  ),
  sparkles: <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2 2.2.8-2.2.8L19 22l-.8-2.2-2.2-.8 2.2-.8zM5 3l.6 1.4L7 5l-1.4.6L5 7l-.6-1.4L3 5l1.4-.6z" />,
  keyboard: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
      <path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7 14h10" />
    </>
  ),
  download: <path d="M12 3v12m-4.5-4.5L12 15l4.5-4.5M4 20h16" />,
  shield: <path d="M12 3 5 6v5.5c0 4.5 3 7.5 7 9.5 4-2 7-5 7-9.5V6zM9 12l2 2 4-4" />,
  zap: <path d="M13 2 4.5 13H11l-1 9 9-12h-6.5z" />,
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: <path d="M4 4l16 16M9.5 6.2A9.7 9.7 0 0 1 12 5.8c6 0 9.5 6.2 9.5 6.2a17 17 0 0 1-2.7 3.4M6.2 8A17 17 0 0 0 2.5 12S6 18.2 12 18.2c1 0 2-.2 2.8-.5M9.9 9.9a3 3 0 0 0 4.2 4.2" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 2.6 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.7-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.6a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.7l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21.4 11a2 2 0 1 1 0 4h-.1" />
    </>
  ),
  wifi: <path d="M2.5 8.5a16 16 0 0 1 19 0M5.5 12a11 11 0 0 1 13 0M8.5 15.2a6 6 0 0 1 7 0M12 19h.01" />,
  battery: (
    <>
      <rect x="2.5" y="8" width="17" height="8" rx="2" />
      <path d="M22 11v2M5.5 11v2M8.5 11v2" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  zoomIn: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5M11 8v6M8 11h6" />
    </>
  ),
  zoomOut: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5M8 11h6" />
    </>
  ),
  reset: <path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" />,
  bell: <path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 6.5-2.5 6.5h17S18 15 18 9M10 19a2.2 2.2 0 0 0 4 0" />,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z" />,
  monitor: (
    <>
      <rect x="2.5" y="4" width="19" height="13" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </>
  ),
  refresh: <path d="M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10" width="15" height="10" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" />
    </>
  ),
  gauge: <path d="M12 14 16 8M4.5 19a9.5 9.5 0 1 1 15 0M12 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4" />,
  copy: (
    <>
      <rect x="8.5" y="8.5" width="12" height="12" rx="2" />
      <path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </>
  ),
  columns: <path d="M4 4h16v16H4zM10 4v16M16 4v16" />,
  sort: <path d="M4 7h10M4 12h7M4 17h4M17 5v14m0 0-3-3m3 3 3-3" />,
  up: <path d="M12 19V5m-6 6 6-6 6 6" />,
  window: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2.5" />
      <path d="M3 8h18M7 5.5h.01M10 5.5h.01" />
    </>
  ),
  hexagon: <path d="m12 2 8.5 5v10L12 22l-8.5-5V7z" />,
  command: <path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z" />,
  infinity: <path d="M6.5 8.5a3.5 3.5 0 0 0 0 7c3 0 5-7 8.5-7a3.5 3.5 0 0 1 0 7c-3.5 0-5.5-7-8.5-7" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </>
  ),
};

export function Icon({
  name,
  className,
  strokeWidth = 1.7,
  ...rest
}: { name: keyof typeof PATHS | string; strokeWidth?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5 shrink-0", className)}
      aria-hidden="true"
      {...rest}
    >
      {PATHS[name] ?? PATHS.file}
    </svg>
  );
}

export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span className={cn("relative grid place-items-center rounded-[11px] bg-lime text-ink shadow-[0_6px_20px_-8px_rgba(200,247,109,0.8)]", className)}>
      <svg viewBox="0 0 32 32" fill="none" className="h-[68%] w-[68%]">
        <rect x="3" y="3" width="26" height="26" rx="8" stroke="#111608" strokeWidth="2.2" opacity="0.9" />
        <path d="M16 8.5c-4 0-6.5 2.8-6.5 6.2 0 2.1 1.2 3.7 3.2 3.7 2.5 0 3.7-2.2 5.1-3.6 1-1 2-1.5 3.2-1.1" stroke="#111608" strokeWidth="2.2" strokeLinecap="round" />
        <path d="m13.4 22.2 5.2-5.2" stroke="#111608" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function WindowsMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M3 5.6 10.4 4.5v7.1H3zM11.5 4.3 21 3v8.6h-9.5zM3 12.7h7.4v7.1L3 18.6zM11.5 12.7H21V21l-9.5-1.3z" />
    </svg>
  );
}

const KIND_GLYPH: Record<FileKind, string> = {
  image: "image",
  psd: "layers",
  code: "code",
  pdf: "file",
  video: "film",
  audio: "music",
  archive: "archive",
  word: "file",
  sheet: "grid",
  slides: "monitor",
  folder: "folder",
};

export function FileGlyph({
  file,
  size = "md",
  className,
}: {
  file: Pick<DemoFile, "badge" | "color" | "kind">;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const box =
    size === "xs" ? "h-7 w-7 rounded-[7px]" : size === "sm" ? "h-9 w-9 rounded-[9px]" : size === "lg" ? "h-14 w-14 rounded-2xl" : "h-11 w-11 rounded-xl";
  const glyph =
    size === "xs" ? "h-3.5 w-3.5" : size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";
  const isFolder = file.kind === "folder";
  return (
    <span
      className={cn("relative grid shrink-0 place-items-center border", box, className)}
      style={{
        color: file.color,
        backgroundColor: `${file.color}1a`,
        borderColor: `${file.color}33`,
        boxShadow: `inset 0 1px 0 ${file.color}22`,
      }}
    >
      {isFolder ? (
        <svg viewBox="0 0 32 26" className={cn(size === "lg" ? "h-8 w-8" : size === "sm" ? "h-5 w-5" : "h-6 w-6")} fill="none" aria-hidden="true">
          <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3h7l3 3h12a2.5 2.5 0 0 1 2.5 2.5v13A2.5 2.5 0 0 1 26.5 24h-22A2.5 2.5 0 0 1 2 21.5z" fill={file.color} opacity="0.28" />
          <path d="M2 9h28v12.5A2.5 2.5 0 0 1 27.5 24h-23A2.5 2.5 0 0 1 2 21.5z" fill={file.color} opacity="0.85" />
        </svg>
      ) : (
        <>
          <Icon name={KIND_GLYPH[file.kind]} className={cn(glyph, "opacity-95")} />
          {size !== "xs" && (
            <span
              className="absolute -bottom-1 -left-1 rounded-[3px] border px-1 py-px text-[7px] font-bold tracking-tight"
              style={{ background: "#13161a", borderColor: `${file.color}44`, color: file.color }}
            >
              {file.badge}
            </span>
          )}
        </>
      )}
    </span>
  );
}
