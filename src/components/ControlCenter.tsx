import { ACCENTS, SKINS, useSettings } from "../store/settings";
import { BrandMark, Icon } from "./Icons";
import { SectionHeading } from "./Section";
import { cn } from "../utils/cn";

const TABS = [
  ["settings", "عام"],
  ["sparkles", "المظهر"],
  ["gauge", "السلوك"],
  ["monitor", "التكامل مع ويندوز"],
  ["refresh", "التحديثات"],
  ["shield", "الخصوصية"],
  ["hexagon", "عن البرنامج"],
];

const EXTRAS = [
  { icon: "image", title: "تصدير المعاينة PNG", desc: "شارك لقطة أنيقة للملف بضغطة واحدة، مع الاسم والأبعاد." },
  { icon: "download", title: "سحب وإفلات", desc: "أفلت أي ملف على النافذة العائمة ليعرضه فوراً — محلياً دون رفع." },
  { icon: "grid", title: "كاش المصغّرات", desc: "مصغّرات محفوظة تفتح الشبكة فوراً مع آلاف الصور." },
  { icon: "gauge", title: "سجل الأخطاء والتقارير", desc: "سجل كامل داخل الإعدادات + تقرير مشكلة جاهز للنسخ." },
  { icon: "shield", title: "مركز الخصوصية", desc: "امسح السجل والمثبتة وبيانات الجلسة، أو كل شيء بضغطة." },
  { icon: "refresh", title: "تصدير/استيراد JSON", desc: "انقل إعداداتك بين الأجهزة في ملف واحد نظيف." },
];

export function ControlCenter() {
  const { settings, update, openSettings } = useSettings();

  return (
    <section id="control" className="relative scroll-mt-20 border-t border-white/[0.06]">
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-72 max-w-3xl rounded-full bg-lime/[0.06] blur-[110px]" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading
          eyebrow="EXTERNAL FLOATING WINDOW · نافذة مستقلة"
          title={
            <>
              معاينة عائمة <span className="text-lime">خارج البرنامج</span>.
              <br />
              ولوحة تحكم كاملة.
            </>
          }
          description="اضغط على أي ملف بالماوس فتظهر نافذة عائمة صغيرة فوق كل التطبيقات. أغلقها فتختفي إلى الصينية ويبقى البرنامج يعمل — جاهزاً للملف التالي. وكل ما تحتاجه لضبط السلوك والمظهر في مكان واحد."
          action={
            <button
              onClick={() => openSettings("general")}
              className="flex items-center gap-2 rounded-xl bg-lime px-4 py-2.5 text-[11.5px] font-bold text-ink shadow-[0_14px_40px_-14px_rgba(200,247,109,0.7)] transition hover:brightness-95"
            >
              <Icon name="settings" className="h-3.5 w-3.5" /> افتح لوحة التحكم الآن
            </button>
          }
        />

        <div className="mt-8 grid gap-3 lg:grid-cols-[1.05fr_0.95fr]">
          {/* mock external floating window */}
          <div data-keep-dark className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d1014] p-4 sm:p-6">
            <div className="pointer-events-none absolute inset-0 opacity-40">
              <img src="https://images.pexels.com/photos/29863117/pexels-photo-29863117.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=1000" alt="" className="h-full w-full object-cover blur-sm" />
              <div className="absolute inset-0 bg-[#080b0e]/70" />
            </div>
            <div className="relative mb-4 flex items-center justify-between">
              <span className="flex items-center gap-1.5 rounded-full border border-white/12 bg-black/40 px-2 py-1 text-[8.5px] text-white/55 backdrop-blur">
                <span className="h-1 w-1 rounded-full bg-lime" /> Windows 11 · Desktop
              </span>
              <span className="flex items-center gap-1 rounded-full border border-lime/30 bg-lime/10 px-2 py-1 text-[8px] text-lime">
                <Icon name="pin" className="h-2.5 w-2.5" /> Always on top
              </span>
            </div>

            <div className="relative mx-auto w-[92%] animate-float-slow rounded-xl border border-white/15 bg-[#14181d]/95 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.95)] backdrop-blur-xl">
              <div className="flex items-center gap-1.5 border-b border-white/10 px-2 py-1.5">
                <span className="flex gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                  <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                  <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                </span>
                <span className="mx-auto flex items-center gap-1 text-[7.5px] text-white/40"><BrandMark className="h-3 w-3 rounded-[3px]" /> ALG-FAST LOOK · نافذة عائمة</span>
                <span className="rounded border border-white/10 px-1 py-0.5 font-mono text-[6.5px] text-white/40">{settings.floatingOpacity}%</span>
              </div>
              <div className="flex items-center gap-2 border-b border-white/[0.07] px-2 py-1.5">
                <span className="grid h-6 w-6 place-items-center rounded border border-[#8be9c0]/30 bg-[#8be9c0]/10 text-[6px] font-bold text-[#8be9c0]">JPG</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[9px] font-semibold text-white/90">alps-at-sunset.jpg</p>
                  <p dir="ltr" className="mono text-right text-[6.5px] text-white/35">3840 × 2160 · 8.4 MB</p>
                </div>
                <span className="flex gap-0.5">
                  {["pin", "image", "external", "close"].map((i) => (
                    <span key={i} className={cn("grid h-4 w-4 place-items-center rounded border", i === "pin" ? "border-lime/40 bg-lime/15 text-lime" : "border-white/10 text-white/45")}>
                      <Icon name={i} className="h-2 w-2" />
                    </span>
                  ))}
                </span>
              </div>
              <div className="flex gap-1 p-1.5">
                {["alps", "kochelsee", "ijen"].map((id, i) => (
                  <span key={id} className={cn("h-9 flex-1 overflow-hidden rounded border", i === 0 ? "border-[color:var(--accent)]" : "border-white/10 opacity-60")}>
                    <img
                      src={[
                        "https://images.pexels.com/photos/5014699/pexels-photo-5014699.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=120&w=200",
                        "https://images.pexels.com/photos/29863117/pexels-photo-29863117.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=120&w=200",
                        "https://images.pexels.com/photos/4579058/pexels-photo-4579058.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=120&w=200",
                      ][i]}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </span>
                ))}
              </div>
              <div className="p-1.5 pt-0">
                <img src="https://images.pexels.com/photos/5014699/pexels-photo-5014699.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=400&w=700" alt="معاينة صورة داخل نافذة عائمة" className="h-[130px] w-full rounded object-cover" />
              </div>
              <div className="flex items-center justify-between border-t border-white/10 px-2 py-1">
                <span className="flex items-center gap-1 text-[7px] text-white/35">
                  <Icon name="chevronRight" className="h-2 w-2" /> السابق
                  <span className="mono mx-1 text-white/55">1 / 17</span>
                  التالي <Icon name="chevronLeft" className="h-2 w-2" />
                </span>
                <span className="flex items-center gap-1 text-[7px] text-white/30"><span className="h-1 w-1 rounded-full bg-lime" /> 12ms · Space</span>
              </div>
            </div>

            <div className="relative mt-4 flex flex-wrap items-center justify-center gap-1.5">
              {["Space", "← →", "Enter", "Esc"].map((k) => (
                <kbd key={k} className="keycap rounded px-2 py-1 font-mono text-[8.5px] text-white/70">{k}</kbd>
              ))}
              <span className="rounded-md border border-white/10 bg-black/40 px-2 py-1 text-[8px] text-white/40">تصغير للصينية · يبقى يعمل</span>
            </div>
          </div>

          {/* settings mock interactive */}
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-white/[0.01] p-3 sm:p-4">
            <div className="mb-3 flex items-center gap-2">
              <BrandMark className="h-7 w-7 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-white">لوحة التحكم</p>
                <p className="text-[8px] text-white/35">كل الإعدادات في نافذة واحدة — 7 أقسام</p>
              </div>
              <span className="rounded border border-lime/25 bg-lime/10 px-1.5 py-0.5 font-mono text-[7.5px] text-lime">v1.4.2</span>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#101419] p-2">
              <div className="grid grid-cols-2 gap-1">
                {TABS.map(([icon, label]) => (
                  <button
                    key={label}
                    onClick={() => openSettings(label === "الخصوصية" ? "privacy" : label === "المظهر" ? "appearance" : "general")}
                    className="flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1.5 text-right text-[8.5px] text-white/60 transition hover:border-lime/30 hover:bg-lime/10 hover:text-lime"
                  >
                    <Icon name={icon} className="h-3 w-3" /> {label}
                    <Icon name="chevronLeft" className="mr-auto h-2.5 w-2.5 opacity-30" />
                  </button>
                ))}
                <button onClick={() => openSettings("about")} className="flex items-center gap-1.5 rounded-md border border-lime/25 bg-lime/10 px-2 py-1.5 text-[8.5px] font-semibold text-lime">
                  <Icon name="download" className="h-3 w-3" /> تصدير الإعدادات
                </button>
              </div>

              <div className="mt-2 rounded-lg border border-white/[0.07] bg-black/20 p-2">
                <p className="mb-1.5 text-[8px] font-semibold text-white/45">قالب النافذة العائمة</p>
                <div className="grid grid-cols-5 gap-1">
                  {SKINS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => update({ skin: s.id })}
                      className={cn("rounded border p-1 transition", settings.skin === s.id ? "border-lime/60 bg-white/8" : "border-white/8 opacity-60 hover:opacity-100")}
                      title={s.ar}
                    >
                      <span className="block h-6 w-full rounded" style={{ background: s.swatch }} />
                      <span className="mt-0.5 block text-[6px] text-white/50">{s.ar}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between rounded-lg border border-white/[0.07] bg-black/20 px-2 py-1.5">
                <span className="text-[8px] text-white/45">اللون الأساسي</span>
                <div className="flex items-center gap-1">
                  {ACCENTS.map((a) => (
                    <button
                      key={a.value}
                      onClick={() => update({ accent: a.value })}
                      aria-label={a.ar}
                      className={cn("h-3.5 w-3.5 rounded-full border transition hover:scale-110", settings.accent === a.value ? "border-white" : "border-transparent")}
                      style={{ background: a.value }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-2 grid grid-cols-3 gap-1">
                {([["dark", "ليلي"], ["light", "نهاري"], ["system", "تلقائي"]] as const).map(([mode, label]) => (
                  <button
                    key={mode}
                    onClick={() => update({ theme: mode })}
                    className={cn("rounded border py-1 text-[8px] transition", settings.theme === mode ? "border-lime/50 bg-lime/15 font-semibold text-lime" : "border-white/8 text-white/45 hover:text-white/80")}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-2 text-center text-[8px] text-white/25">تفاعلية — جرّب تغيير القالب أو اللون، ستُطبّق على المعاينة الحية.</p>
          </div>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {EXTRAS.map((e) => (
            <div key={e.title} className="group flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 transition hover:border-white/15 hover:bg-white/[0.04]">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-lime/25 bg-lime/10 text-lime">
                <Icon name={e.icon} className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-[10.5px] font-semibold text-white/80">{e.title}</p>
                <p className="mt-0.5 text-[9px] leading-relaxed text-white/35">{e.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
