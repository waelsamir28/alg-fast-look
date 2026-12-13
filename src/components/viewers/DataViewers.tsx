import { useState } from "react";
import type { ArchiveNode, DemoFile } from "../../data/files";
import { FileGlyph, Icon } from "../Icons";
import { cn } from "../../utils/cn";

function ArchiveRow({
  node,
  path,
  depth,
  expanded,
  toggle,
}: {
  node: ArchiveNode;
  path: string;
  depth: number;
  expanded: Set<string>;
  toggle: (p: string) => void;
}) {
  const isFolder = node.type === "folder";
  const open = expanded.has(path);
  return (
    <>
      <div
        className={cn(
          "group flex items-center gap-2 rounded-md border border-transparent pr-1.5 transition hover:border-white/8 hover:bg-white/[0.04]",
          isFolder && "cursor-pointer"
        )}
        style={{ paddingRight: 6 + depth * 16 }}
        onClick={isFolder ? () => toggle(path) : undefined}
      >
        <span className={cn("grid h-4 w-4 shrink-0 place-items-center text-white/35 transition", open && "rotate-90 text-lime/80", !isFolder && "opacity-0")}>
          <Icon name="chevronLeft" className="h-3 w-3" />
        </span>
        {isFolder ? (
          <span className="grid h-5 w-5 shrink-0 place-items-center text-[#f2d16b]">
            <Icon name={open ? "folder" : "folder"} className="h-4 w-4" />
          </span>
        ) : (
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-[4px] border border-white/10 bg-white/[0.05] text-white/45">
            <Icon name="file" className="h-3 w-3" />
          </span>
        )}
        <span className={cn("min-w-0 flex-1 truncate py-1.5 text-[11px]", isFolder ? "font-medium text-white/85" : "text-white/65")} dir="auto">
          {node.name}
        </span>
        <span dir="ltr" className="mono w-14 shrink-0 text-left text-[8.5px] text-white/40 sm:w-16 sm:text-[9.5px]">{node.size}</span>
        <div className="hidden w-24 shrink-0 items-center gap-1.5 sm:flex">
          <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
            <span className="block h-full rounded-full bg-lime/70" style={{ width: node.ratio ?? "0%" }} />
          </span>
          <span className="mono w-6 text-left text-[9px] text-white/35">{node.ratio ?? "—"}</span>
        </div>
      </div>
      {isFolder && open && node.children?.map((child) => (
        <ArchiveRow key={`${path}/${child.name}`} node={child} path={`${path}/${child.name}`} depth={depth + 1} expanded={expanded} toggle={toggle} />
      ))}
    </>
  );
}

export function ArchiveViewer({ file, notify }: { file: DemoFile; notify: (m: string) => void }) {
  const tree = file.archive?.tree ?? [];
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["design-assets", "design-assets/mocks"]));
  const toggle = (p: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });

  const expandAll = () => {
    const all = new Set<string>();
    const walk = (nodes: ArchiveNode[], prefix: string) => {
      nodes.forEach((n) => {
        if (n.type === "folder") {
          const p = prefix ? `${prefix}/${n.name}` : n.name;
          all.add(p);
          if (n.children) walk(n.children, p);
        }
      });
    };
    walk(tree, "");
    setExpanded(all);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "الحجم المضغوط", value: file.size, icon: "archive" },
          { label: "الحجم الأصلي", value: "123.4 MB", icon: "layers" },
          { label: "نسبة الضغط", value: file.archive?.ratio ?? "48%", icon: "gauge" },
          { label: "الملفات", value: `${file.archive?.files ?? 42} ملفاً`, icon: "file" },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border border-white/8 bg-white/[0.035] px-2.5 py-2">
            <div className="mb-1 flex items-center gap-1.5 text-white/35">
              <Icon name={s.icon} className="h-3 w-3" />
              <span className="text-[9px]">{s.label}</span>
            </div>
            <p dir="ltr" className="mono text-right text-[12px] font-semibold text-white/85">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0d1013]">
        <div className="flex items-center justify-between border-b border-white/8 px-3 py-2">
          <div className="flex items-center gap-2">
            <FileGlyph file={file} size="sm" />
            <div>
              <p className="mono text-[11px] font-medium text-white/85">{file.name}</p>
              <p className="text-[9px] text-white/35">محتوى الأرشيف · بدون فك الضغط</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={expandAll} className="rounded-md px-2 py-1 text-[9.5px] text-white/45 transition hover:bg-white/8 hover:text-white">
              توسيع الكل
            </button>
            <span className="hidden h-3 w-px bg-white/10 sm:block" />
            <button
              onClick={() => notify("جارٍ استخراج الأرشيف إلى مجلد التنزيلات…")}
              className="hidden items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[9.5px] text-white/65 transition hover:bg-white/10 hover:text-white sm:flex"
            >
              <Icon name="download" className="h-3 w-3" /> استخراج
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-3 py-1.5 text-[8.5px] font-semibold tracking-wider text-white/30">
          <span className="flex-1 text-right">الاسم</span>
          <span className="hidden w-16 text-left sm:block">الحجم</span>
          <span className="hidden w-24 sm:block">الضغط</span>
        </div>
        <div className="scroll-thin min-h-0 flex-1 overflow-y-auto p-1.5">
          {tree.map((node) => (
            <ArchiveRow key={node.name} node={node} path={node.name} depth={0} expanded={expanded} toggle={toggle} />
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-white/8 px-3 py-1.5 text-[9px] text-white/35">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" /> قراءة مباشرة من دفق الأرشيف
          </span>
          <span className="mono">ZIP · 6 مجلدات</span>
        </div>
      </div>
    </div>
  );
}

export function FolderViewer({ file, notify }: { file: DemoFile; notify: (m: string) => void }) {
  const stats = file.folderStats;
  if (!stats) return null;
  const gradient = `conic-gradient(${stats.breakdown
    .map((b, i) => {
      const start = stats.breakdown.slice(0, i).reduce((s, x) => s + x.pct, 0);
      return `${b.color} ${start}% ${start + b.pct}%`;
    })
    .join(", ")})`;

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-3">
            <FileGlyph file={file} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white/90">ALG-PROJECTS</p>
              <p className="mt-0.5 truncate text-[10px] text-white/40">DATA (D:) · مجلد مشروع الإطلاق</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] text-white/45">
                <span className="flex items-center gap-1"><Icon name="folder" className="h-3 w-3 text-[#f2d16b]" /> {stats.folders} مجلداً</span>
                <span className="flex items-center gap-1"><Icon name="file" className="h-3 w-3 text-white/40" /> <span dir="ltr">{stats.files.toLocaleString("en-US")}</span> ملفاً</span>
                <span className="rounded bg-lime/12 px-1.5 py-0.5 text-lime">تم الحساب في 84ms</span>
              </div>
            </div>
            <button
              onClick={() => notify("تم تحديث إحصاءات المجلد")}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-white/50 transition hover:bg-white/10 hover:text-white"
              aria-label="تحديث"
            >
              <Icon name="refresh" className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-5 rounded-xl border border-white/10 bg-white/[0.035] p-4">
            <div className="relative grid h-28 w-28 shrink-0 place-items-center rounded-full sm:h-32 sm:w-32" style={{ background: gradient }}>
              <div className="grid h-[72%] w-[72%] place-items-center rounded-full bg-[#111418] text-center">
                <div>
                  <p dir="ltr" className="mono text-base font-bold text-white">{stats.total}</p>
                  <p className="text-[8px] tracking-wider text-white/35">الحجم الكلي</p>
                </div>
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              {stats.breakdown.map((b) => (
                <div key={b.label} className="flex items-center gap-2">
                  <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ backgroundColor: b.color }} />
                  <span className="w-14 shrink-0 text-[10px] text-white/65">{b.label}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8">
                    <div className="h-full rounded-full" style={{ width: `${b.pct}%`, backgroundColor: b.color }} />
                  </div>
                  <span className="mono w-6 text-left text-[9px] text-white/40">{b.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex w-full shrink-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.035] md:w-60">
          <div className="flex items-center justify-between border-b border-white/8 px-3 py-2">
            <span className="text-[10px] font-semibold text-white/55">أكبر الملفات</span>
            <Icon name="sort" className="h-3 w-3 text-white/30" />
          </div>
          <div className="flex-1 divide-y divide-white/[0.05]">
            {stats.largest.map((f) => (
              <div key={f.name} className="flex items-center gap-2 px-3 py-2.5">
                <FileGlyph file={{ kind: f.kind, badge: f.badge, color: f.color }} size="xs" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10px] text-white/75" dir="auto">{f.name}</p>
                  <p dir="ltr" className="mono text-[9px] text-white/35">{f.size}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-white/8 p-2.5">
            <button
              onClick={() => notify("فتح ALG-PROJECTS في مستكشف الملفات")}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/8 py-1.5 text-[10px] text-white/75 transition hover:bg-white/15 hover:text-white"
            >
              <Icon name="folder" className="h-3.5 w-3.5" /> فتح المجلد
            </button>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/8 bg-white/[0.025] px-3 py-2 text-[9.5px] text-white/40">
        <span className="flex items-center gap-1.5"><Icon name="clock" className="h-3 w-3" /> آخر تعديل: اليوم، 16:40</span>
        <span className="flex items-center gap-1.5"><Icon name="shield" className="h-3 w-3 text-lime/70" /> حساب الحجم محلياً دون فتح الملفات</span>
      </div>
    </div>
  );
}
