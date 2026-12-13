import { useEffect, useMemo, useRef, useState } from "react";
import type { DemoFile } from "../../data/files";
import { Icon } from "../Icons";
import { cn } from "../../utils/cn";

function fmt(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const rangeClass =
  "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#c8f76d] [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-lime [&::-webkit-slider-thumb]:shadow-[0_0_0_4px_rgba(200,247,109,0.15)]";

export function VideoViewer({ file, notify }: { file: DemoFile; notify: (m: string) => void }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(0.7);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(file.duration ?? 10);
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(false), [file.id]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.volume = volume;
    v.muted = muted;
    v.play().catch(() => setPlaying(false));
  }, [muted, volume]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => undefined);
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="flex h-full flex-col gap-3.5">
      <div
        ref={wrapRef}
        className="group relative min-h-0 flex-1 overflow-hidden rounded-xl border border-white/10 bg-black"
        onWheel={(e) => {
          e.preventDefault();
          const next = Math.min(1, Math.max(0, +(volume + (e.deltaY < 0 ? 0.05 : -0.05)).toFixed(2)));
          setVolume(next);
          setMuted(next === 0);
        }}
      >
        {!ready && file.poster && (
          <img src={file.poster} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-contain" />
        )}
        <video
          ref={ref}
          src={file.src}
          poster={file.poster}
          muted={muted}
          playsInline
          loop
          preload="auto"
          className={cn("relative h-full w-full object-contain transition-opacity duration-300", ready ? "opacity-100" : "opacity-0")}
          onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
          onLoadedData={() => setReady(true)}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration || file.duration || 10);
            setReady(true);
          }}
          onError={() => setPlaying(false)}
          onClick={toggle}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.35))]" />
        {!ready && file.poster && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-[10px] text-white/70 backdrop-blur">
            جارٍ تحميل المعاينة…
          </div>
        )}
        {!playing && (
          <button
            onClick={toggle}
            aria-label="تشغيل الفيديو"
            className="absolute inset-0 grid place-items-center bg-black/25 backdrop-blur-[1px] transition hover:bg-black/15"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-lime text-ink shadow-[0_16px_50px_-12px_rgba(200,247,109,0.8)] transition hover:scale-105">
              <Icon name="play" className="mr-0.5 h-7 w-7" />
            </span>
          </button>
        )}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="rounded-md bg-black/55 px-2 py-1 text-[10px] font-bold tracking-wider text-white/90 backdrop-blur">4K</span>
          <span className="rounded-md bg-black/55 px-2 py-1 text-[10px] font-medium text-white/80 backdrop-blur">H.264</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 pt-10">
          <div className="mb-2 flex items-center justify-between text-[11px] text-white/80">
            <span className="mono">{fmt(current)}</span>
            <span className="mono">{fmt(duration)}</span>
          </div>
          <input
            aria-label="شريط تقدم الفيديو"
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={current}
            onChange={(e) => {
              const v = ref.current;
              if (v) v.currentTime = Number(e.target.value);
              setCurrent(Number(e.target.value));
            }}
            className={rangeClass}
            style={{ background: `linear-gradient(to left, #c8f76d ${(current / (duration || 1)) * 100}%, rgba(255,255,255,0.16) ${(current / (duration || 1)) * 100}%)` }}
          />
          <div className="mt-2.5 flex items-center gap-1">
            <button onClick={toggle} className="grid h-8 w-8 place-items-center rounded-lg text-white transition hover:bg-white/15" aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}>
              <Icon name={playing ? "pause" : "play"} className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                const v = ref.current;
                if (v) v.currentTime = Math.max(0, v.currentTime - 5);
              }}
              className="hidden rounded-lg px-2 py-1 text-[11px] text-white/70 transition hover:bg-white/10 hover:text-white sm:block"
            >
              5− ث
            </button>
            <button
              onClick={() => {
                const v = ref.current;
                if (v) v.currentTime = Math.min(duration, v.currentTime + 5);
              }}
              className="hidden rounded-lg px-2 py-1 text-[11px] text-white/70 transition hover:bg-white/10 hover:text-white sm:block"
            >
              5+ ث
            </button>
            <button onClick={() => setMuted((m) => !m)} className="grid h-8 w-8 place-items-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white" aria-label="كتم الصوت">
              <Icon name={muted || volume === 0 ? "volumeOff" : "volume"} className="h-4 w-4" />
            </button>
            <input
              aria-label="مستوى الصوت"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => {
                setVolume(Number(e.target.value));
                if (Number(e.target.value) > 0) setMuted(false);
              }}
              className={cn(rangeClass, "hidden max-w-24 sm:block")}
              style={{ background: `linear-gradient(to left, #c8f76d ${volume * 100}%, rgba(255,255,255,0.16) ${volume * 100}%)` }}
            />
            <div className="flex-1" />
            <span className="hidden text-[10px] text-white/50 sm:block">عجلة الماوس للصوت</span>
            <button
              onClick={() => {
                wrapRef.current?.requestFullscreen?.().catch(() => notify("وضع ملء الشاشة غير متاح داخل المعاينة"));
              }}
              className="grid h-8 w-8 place-items-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white"
              aria-label="ملء الشاشة"
            >
              <Icon name="maximize" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-white/45">
        <span className="flex items-center gap-1.5">
          <Icon name="film" className="h-3.5 w-3.5" /> 3840 × 2160 · 30fps · AAC stereo
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-lime" /> تشغيل مباشر بدون استخراج الملف كاملاً
        </span>
      </div>
    </div>
  );
}

export function AudioViewer({ file, notify }: { file: DemoFile; notify: (m: string) => void }) {
  const duration = file.duration ?? 214;
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [volume, setVolume] = useState(0.65);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setCurrent((c) => {
        if (c >= duration) {
          setPlaying(false);
          return 0;
        }
        return c + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, duration]);

  const bars = useMemo(
    () => Array.from({ length: 72 }, (_, i) => 0.22 + Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)) * 0.78),
    []
  );
  const progress = current / duration;

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0d0f13] p-5">
        <img src={file.src} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d10] via-[#0b0d10]/40 to-transparent" />
        <div className="relative z-10 grid w-full max-w-xl grid-cols-1 items-center gap-5 sm:grid-cols-[150px_1fr]">
          <div className="relative mx-auto aspect-square w-32 overflow-hidden rounded-2xl border border-white/15 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] sm:w-full">
            <img src={file.src} alt="غلاف المقطع الصوتي" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-3">
              <p className="text-[10px] tracking-widest text-white/60">ALG SOUND</p>
              <p className="truncate text-xs font-semibold text-white">Ambient Loop</p>
            </div>
            <span className="absolute top-2 left-2 rounded bg-black/50 px-1.5 py-0.5 text-[9px] font-bold text-lime backdrop-blur">MP3</span>
          </div>
          <div className="min-w-0">
            <p className="mb-1 text-[10px] font-semibold tracking-[0.2em] text-lime/80">ALG RECORDS · 2026</p>
            <h3 className="truncate text-xl font-bold text-white">Ambient Loop</h3>
            <p className="mt-0.5 truncate text-xs text-white/50">A. Ghannam · Studio Sessions</p>

            <div className="mt-5 flex h-16 items-center gap-[3px]" dir="ltr">
              {bars.map((h, i) => {
                const active = i / bars.length <= progress;
                return (
                  <span
                    key={i}
                    className={cn("w-full rounded-full transition-colors duration-200", active ? "bg-lime" : "bg-white/20")}
                    style={{ height: `${Math.round(h * 100)}%`, opacity: playing && active ? undefined : 0.9 }}
                  />
                );
              })}
            </div>

            <div className="mt-3">
              <input
                aria-label="شريط تقدم الصوت"
                type="range"
                min={0}
                max={duration}
                value={current}
                onChange={(e) => setCurrent(Number(e.target.value))}
                className={rangeClass}
                style={{ background: `linear-gradient(to left, #c8f76d ${progress * 100}%, rgba(255,255,255,0.16) ${progress * 100}%)` }}
              />
              <div className="mono mt-1.5 flex justify-between text-[10px] text-white/45">
                <span>{fmt(current)}</span>
                <span>{fmt(duration)}</span>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-center gap-2">
              <button
                onClick={() => setCurrent((c) => Math.max(0, c - 10))}
                className="grid h-9 w-9 place-items-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white"
                aria-label="رجوع 10 ثوانٍ"
              >
                <span className="mono text-[10px]">−10</span>
              </button>
              <button
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}
                className="grid h-12 w-12 place-items-center rounded-full bg-lime text-ink shadow-[0_10px_30px_-8px_rgba(200,247,109,0.7)] transition hover:scale-105"
              >
                <Icon name={playing ? "pause" : "play"} className="h-5 w-5" />
              </button>
              <button
                onClick={() => setCurrent((c) => Math.min(duration, c + 10))}
                className="grid h-9 w-9 place-items-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white"
                aria-label="تقديم 10 ثوانٍ"
              >
                <span className="mono text-[10px]">+10</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMuted((m) => !m)}
            className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/70 transition hover:bg-white/10 hover:text-white"
            aria-label="كتم الصوت"
          >
            <Icon name={muted || volume === 0 ? "volumeOff" : "volume"} className="h-4 w-4" />
          </button>
          <input
            aria-label="مستوى الصوت"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(e) => {
              setVolume(Number(e.target.value));
              setMuted(false);
            }}
            className={cn(rangeClass, "w-24")}
            style={{ background: `linear-gradient(to left, #c8f76d ${(muted ? 0 : volume) * 100}%, rgba(255,255,255,0.16) ${(muted ? 0 : volume) * 100}%)` }}
          />
        </div>
        <div className="flex items-center gap-3 text-[11px] text-white/45">
          <span className="mono">320 kbps</span>
          <span className="h-1 w-1 rounded-full bg-white/20" />
          <span className="mono">48 kHz</span>
          <span className="h-1 w-1 rounded-full bg-white/20" />
          <span>Stereo</span>
          <button onClick={() => notify("تمت إضافة المقطع إلى قائمة التشغيل")} className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-white/70 transition hover:bg-white/10 hover:text-white">
            إضافة للقائمة
          </button>
        </div>
      </div>
    </div>
  );
}
