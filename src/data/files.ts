export type FileKind =
  | "image"
  | "psd"
  | "code"
  | "pdf"
  | "video"
  | "audio"
  | "archive"
  | "word"
  | "sheet"
  | "slides"
  | "folder";

export interface PdfPage {
  kicker: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ArchiveNode {
  name: string;
  type: "file" | "folder";
  size: string;
  ratio?: string;
  children?: ArchiveNode[];
}

export interface SheetData {
  name: string;
  columns: string[];
  rows: string[][];
}

export interface SlideData {
  kicker: string;
  title: string;
  body: string;
  accent: string;
}

export interface PsdLayer {
  name: string;
  type: "folder" | "text" | "image" | "adjust";
  opacity: string;
  visible: boolean;
}

export interface DemoFile {
  id: string;
  name: string;
  badge: string;
  kind: FileKind;
  color: string;
  size: string;
  modified: string;
  folders: string[];
  meta: string;
  detail: string;
  src?: string;
  alt?: string;
  code?: { language: string; lines: string[]; file: string };
  pages?: PdfPage[];
  archive?: { ratio: string; files: number; tree: ArchiveNode[] };
  sheets?: SheetData[];
  slides?: SlideData[];
  folderStats?: {
    total: string;
    files: number;
    folders: number;
    breakdown: { label: string; value: string; pct: number; color: string }[];
    largest: { name: string; size: string; kind: FileKind; badge: string; color: string }[];
  };
  psd?: { layers: PsdLayer[] };
  duration?: number;
  poster?: string;
}

export const IMAGES = {
  alps: "https://images.pexels.com/photos/5014699/pexels-photo-5014699.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1440",
  kochelsee:
    "https://images.pexels.com/photos/29863117/pexels-photo-29863117.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1440",
  ijen: "https://images.pexels.com/photos/4579058/pexels-photo-4579058.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1440",
  pukaki:
    "https://images.pexels.com/photos/41367494/pexels-photo-41367494.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1440",
  studio:
    "https://images.pexels.com/photos/8534085/pexels-photo-8534085.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=900",
  studio2:
    "https://images.pexels.com/photos/6893379/pexels-photo-6893379.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200",
  clouds:
    "https://images.pexels.com/photos/18854959/pexels-photo-18854959.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1440",
};

export const VIDEO_SRC =
  "https://videos.pexels.com/video-files/39924448/17034603_3840_2160_30fps.mp4";
export const VIDEO_POSTER =
  "https://images.pexels.com/videos/39924448/adventure-aerial-footage-aerial-view-beautiful-nature-39924448.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=720&w=1280";

const CS_CODE = `using System.Windows;
using System.Windows.Input;
using FAST LOOK.Interop;
using FAST LOOK.Preview;

namespace ALG.Fastlock;

public partial class PreviewWindow : Window
{
    private readonly PreviewQueue _queue;
    private readonly TimeSpan _debounce = TimeSpan.FromMilliseconds(8);

    public PreviewWindow(PreviewQueue queue)
    {
        InitializeComponent();
        _queue = queue;

        // Mica backdrop — Windows 11 22H2+
        WindowBackdrop.Apply(this, BackdropType.Mica);
    }

    protected override void OnSourceInitialized(EventArgs e)
    {
        base.OnSourceInitialized(e);

        // Global spacebar hook, works inside Explorer
        GlobalKeyboard.Register(Keys.Space, TogglePreview);
        GlobalKeyboard.Register(Keys.Escape, () => Close());
    }

    private void TogglePreview()
    {
        if (IsVisible)
        {
            Close();
            return;
        }

        // Read the file Explorer has in focus
        var target = ExplorerBridge.SelectedItem();
        if (target is null) return;

        ShowPreview(target);
    }

    private async Task ShowPreview(FileTarget target)
    {
        ViewerHost.Content = await _queue.ResolveAsync(target, _debounce);
        TitleBar.Bind(target.Name, target.Size, target.Modified);
        Activate();
    }
}`;

const JSON_CODE = `{
  "app": "ALG-FAST LOOK",
  "version": "1.4.2",
  "runtime": "net8.0-windows",
  "engine": {
    "name": "InstantPreview",
    "latencyMs": 12,
    "cache": "memory-mapped",
    "tempFiles": 0
  },
  "preview": {
    "images": ["png", "jpg", "webp", "gif", "bmp", "svg", "ico"],
    "design": ["psd", "ai", "eps", "cr2", "nef", "arw"],
    "documents": ["pdf", "docx", "xlsx", "pptx"],
    "media": ["mp4", "mkv", "avi", "mp3", "wav"],
    "archives": ["zip", "rar", "7z"],
    "code": ["cs", "py", "js", "ts", "json", "xml", "html", "csv"]
  },
  "startup": {
    "runAtLogin": true,
    "startMinimized": true,
    "trayIcon": true
  },
  "shortcuts": {
    "preview": "Space",
    "close": "Esc",
    "navigate": "Arrows",
    "open": "Enter",
    "pin": "P"
  }
}`;

const TSX_CODE = `import { useEffect, useRef } from "react";
import { previewQueue } from "~/engine/queue";

type PreviewProps = {
  file: FileTarget;
  onNavigate: (dir: "next" | "prev") => void;
};

export function InstantPreview({ file, onNavigate }: PreviewProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 8ms debounce keeps arrow-key scrubbing buttery smooth
    const request = previewQueue.resolve(file, { debounce: 8 });
    request.then((viewer) => host.current?.replaceChildren(viewer));
    return () => request.cancel();
  }, [file]);

  return (
    <section className="viewer" onKeyDown={(e) => {
      if (e.key === "ArrowLeft") onNavigate("prev");
      if (e.key === "ArrowRight") onNavigate("next");
    }}>
      <div ref={host} className="viewer-host" />
    </section>
  );
}`;

const PY_CODE = `from pathlib import Path
from fastlock.viewers import registry

SUPPORTED = {"png", "jpg", "webp", "psd", "pdf", "mp4", "zip", "cs"}


def resolve_viewer(path: Path):
    """Pick the fastest available viewer for a file."""
    suffix = path.suffix.lower().lstrip(".")
    if suffix not in SUPPORTED:
        return registry.fallback(path)

    viewer = registry.lookup(suffix)
    # Warm readers are kept in memory for instant re-preview
    viewer.warm(path, budget_mb=4)
    return viewer`;

export const DEMO_FILES: DemoFile[] = [
  {
    id: "alps",
    name: "alps-at-sunset.jpg",
    badge: "JPG",
    kind: "image",
    color: "#8be9c0",
    size: "8.4 MB",
    modified: "اليوم، 14:32",
    folders: ["all", "pictures", "project", "downloads"],
    meta: "3840 × 2160",
    detail: "JPG · 24-bit · sRGB",
    src: IMAGES.alps,
    alt: "جبال الألب عند الغروب",
  },
  {
    id: "kochelsee",
    name: "kochelsee-aerial.jpg",
    badge: "JPG",
    kind: "image",
    color: "#8be9c0",
    size: "12.7 MB",
    modified: "أمس، 19:04",
    folders: ["all", "pictures", "project"],
    meta: "8064 × 6048",
    detail: "JPG · 300 DPI · Adobe RGB",
    src: IMAGES.kochelsee,
    alt: "بحيرة كوخلسي من الجو",
  },
  {
    id: "ijen",
    name: "ijen-crater.jpg",
    badge: "JPG",
    kind: "image",
    color: "#8be9c0",
    size: "9.1 MB",
    modified: "12 مايو، 08:15",
    folders: ["all", "pictures", "project"],
    meta: "9832 × 5020",
    detail: "JPG · 24-bit · sRGB",
    src: IMAGES.ijen,
    alt: "فوهة بركان إيجن",
  },
  {
    id: "pukaki",
    name: "lake-pukaki.jpg",
    badge: "JPG",
    kind: "image",
    color: "#8be9c0",
    size: "10.3 MB",
    modified: "09 مايو، 17:41",
    folders: ["all", "pictures"],
    meta: "8192 × 4608",
    detail: "JPG · 24-bit · sRGB",
    src: IMAGES.pukaki,
    alt: "بحيرة بوكاكي",
  },
  {
    id: "studio",
    name: "studio-setup.jpg",
    badge: "JPG",
    kind: "image",
    color: "#8be9c0",
    size: "3.2 MB",
    modified: "08 مايو، 11:26",
    folders: ["all", "pictures", "project"],
    meta: "2400 × 3000",
    detail: "JPG · 240 DPI · Display P3",
    src: IMAGES.studio,
    alt: "مكتب تصميم بسيط",
  },
  {
    id: "psd",
    name: "brand-cover.psd",
    badge: "PSD",
    kind: "psd",
    color: "#4ea8ff",
    size: "148 MB",
    modified: "اليوم، 16:08",
    folders: ["all", "project", "desktop"],
    meta: "2400 × 1350 · 5 طبقات",
    detail: "Adobe Photoshop · 300 DPI · RGB/8",
    src: IMAGES.clouds,
    alt: "غلاف هوية بصرية",
    psd: {
      layers: [
        { name: "الهوية / brand", type: "folder", opacity: "100%", visible: true },
        { name: "نص العنوان", type: "text", opacity: "100%", visible: true },
        { name: "شعار ALG", type: "image", opacity: "90%", visible: true },
        { name: "صورة الخلفية", type: "image", opacity: "100%", visible: true },
        { name: "تدرّج ضوء", type: "image", opacity: "64%", visible: true },
        { name: "تعديل ألوان", type: "adjust", opacity: "35%", visible: false },
      ],
    },
  },
  {
    id: "cs",
    name: "PreviewWindow.xaml.cs",
    badge: "CS",
    kind: "code",
    color: "#b7a6ff",
    size: "9.8 KB",
    modified: "اليوم، 12:55",
    folders: ["all", "project", "desktop"],
    meta: "C# · 284 سطر",
    detail: "UTF-8 · معاينة كود",
    code: { language: "C#", file: "PreviewWindow.xaml.cs", lines: CS_CODE.split("\n") },
  },
  {
    id: "json",
    name: "appsettings.json",
    badge: "JSON",
    kind: "code",
    color: "#ffd479",
    size: "1.2 KB",
    modified: "أمس، 21:30",
    folders: ["all", "project", "downloads"],
    meta: "JSON · 38 سطر",
    detail: "UTF-8 · إعدادات التطبيق",
    code: { language: "JSON", file: "appsettings.json", lines: JSON_CODE.split("\n") },
  },
  {
    id: "tsx",
    name: "InstantPreview.tsx",
    badge: "TSX",
    kind: "code",
    color: "#8fb8ff",
    size: "3.4 KB",
    modified: "10 مايو، 09:12",
    folders: ["all", "project"],
    meta: "TypeScript · 26 سطر",
    detail: "UTF-8 · معاينة كود",
    code: { language: "TSX", file: "InstantPreview.tsx", lines: TSX_CODE.split("\n") },
  },
  {
    id: "py",
    name: "viewer_registry.py",
    badge: "PY",
    kind: "code",
    color: "#8fd6ff",
    size: "2.1 KB",
    modified: "07 مايو، 18:22",
    folders: ["all", "project", "downloads"],
    meta: "Python · 18 سطر",
    detail: "UTF-8 · معاينة كود",
    code: { language: "Python", file: "viewer_registry.py", lines: PY_CODE.split("\n") },
  },
  {
    id: "pdf",
    name: "FAST LOOK-report.pdf",
    badge: "PDF",
    kind: "pdf",
    color: "#ff7a7a",
    size: "2.4 MB",
    modified: "اليوم، 10:12",
    folders: ["all", "documents", "project", "downloads"],
    meta: "8 صفحات · A4",
    detail: "PDF 1.7 · محمي بكلمة مرور؟ لا",
    pages: [
      {
        kicker: "ALG-FAST LOOK · تقرير المنتج",
        title: "معاينة فورية لكل ملف",
        paragraphs: [
          "تحوّل ALG-FAST LOOK طريقة تعاملك مع الملفات على ويندوز. بدلاً من انتظار فتح البرنامج الأصلي، اضغط مسافة على أي ملف وشاهده خلال أجزاء من الثانية في نافذة زجاجية أنيقة.",
          "تم بناء المحرّك على .NET 8 مع طبقة معاينة أصلية لكل صيغة، ما يعني وقت استجابة ثابت مهما كان حجم مكتبة ملفاتك.",
        ],
        bullets: ["12 مللي ثانية متوسط زمن الاستجابة", "دعم أكثر من 34 صيغة ملف", "لا يتم إنشاء أي ملفات مؤقتة"],
      },
      {
        kicker: "01 · المشكلة",
        title: "الملف قبل أن تفتحه",
        paragraphs: [
          "يفتح المستخدم البرنامج الأصلي ليعرف محتوى ملف واحد فقط. الأمر يستغرق ثوانٍ طويلة، يستهلك الذاكرة، ويقاطع سير العمل.",
          "في ملفات الأوفيس والفيديو، قد تتضاعف المدة إلى 20 ثانية قبل أن تصل إلى أي معلومة مفيدة.",
        ],
      },
      {
        kicker: "02 · الحل",
        title: "نافذة واحدة لكل الصيغ",
        paragraphs: [
          "تلتقط الأداة الملف المحدد في مستكشف الملفات أو على سطح المكتب، وتختار عارضاً مناسباً تلقائياً دون فتح التطبيق الأصلي.",
          "الأسهم تنقلك بين ملفات المجلد والنافذة مفتوحة، مع تحديث المعاينة في الخلفية.",
        ],
        bullets: ["صور وتصميم", "PDF والأوفيس", "فيديو وصوت", "أرشيف وأكواد"],
      },
      {
        kicker: "03 · السرعة",
        title: "لماذا هي فورية؟",
        paragraphs: [
          "نستخدم MAP لقراءة رؤوس الملفات، وذاكرة تخزين مؤقت دافئة للصفحات والأغلفة، ونقوم بتحميل الأجزاء المرئية فقط بدلاً من الملف بأكمله.",
          "خلال الاختبارات على قرص NVMe، جاء متوسط زمن ظهور أول إطار في 12 مللي ثانية.",
        ],
      },
      {
        kicker: "04 · الخصوصية",
        title: "كل شيء يبقى على جهازك",
        paragraphs: [
          "لا يتم رفع أي ملف إلى خادم. كل محركات المعاينة تعمل محلياً داخل عملية واحدة معتمدة من ويندوز.",
          "لا توجد ملفات مؤقتة ولا بقايا بعد الاستخدام، ويمكن تعطيل أي عارض من الإعدادات.",
        ],
      },
      {
        kicker: "05 · التوافق",
        title: "ويندوز 10 و 11",
        paragraphs: [
          "تعمل الأداة على Windows 10 21H2 أو أحدث و Windows 11 بكل إصداراته. تستخدم Mica و Acrylic عندما تكون متاحة، وتبقى خفيفة على الأجهزة الأقدم.",
          "محرك WebView2 مضمّن لمعاينة PDF وبعض ملفات الأوفيس، ويتم تنشيطه فقط عند الحاجة.",
        ],
      },
      {
        kicker: "06 · خارطة الطريق",
        title: "ما القادم؟",
        paragraphs: [
          "نعمل على معاينة الملفات داخل تطبيقات الطرف الثالث، ودعم أعمق لـ Illustrator وInDesign، إضافة إلى إضافة تتبّع الملفات الأخيرة.",
        ],
        bullets: ["Q3 2026 · دعم InDesign", "Q4 2026 · بحث داخل المعاينة", "2027 · نسخة الفريق"],
      },
      {
        kicker: "07 · الخلاصة",
        title: "اختر ملفاً. اضغط مسافة.",
        paragraphs: [
          "أسرع طريقة لتشاهد ما بداخل ملفك دون مغادرة مستكشف الملفات. خطوة واحدة أقل، في كل مرة.",
        ],
        bullets: ["جرّب الإصدار 1.4.2 الآن", "متاح لـ x64 و ARM64", "تحديث تلقائي مجاني"],
      },
    ],
  },
  {
    id: "word",
    name: "product-brief.docx",
    badge: "DOCX",
    kind: "word",
    color: "#6fa8ff",
    size: "1.8 MB",
    modified: "أمس، 09:48",
    folders: ["all", "documents", "project"],
    meta: "6 صفحات · Word",
    detail: "Microsoft Word · A4 · عربي/إنجليزي",
  },
  {
    id: "sheet",
    name: "Q3-launch-plan.xlsx",
    badge: "XLSX",
    kind: "sheet",
    color: "#5bd6a2",
    size: "412 KB",
    modified: "اليوم، 13:20",
    folders: ["all", "documents", "downloads"],
    meta: "3 أوراق · 7 صفوف",
    detail: "Microsoft Excel · خلايا محسوبة",
    sheets: [
      {
        name: "الخطة",
        columns: ["المهمة", "المسؤول", "الحالة", "الأولوية", "التاريخ", "التقدم"],
        rows: [
          ["إطلاق صفحة المنتج", "سارة", "مكتمل", "عالية", "2026-06-02", "100%"],
          ["فيديو الإطلاق", "عمر", "قيد التنفيذ", "عالية", "2026-06-08", "72%"],
          ["مراجعة الأداء", "ليان", "مكتمل", "متوسطة", "2026-06-03", "100%"],
          ["اختبار المعاينة", "خالد", "قيد التنفيذ", "عالية", "2026-06-11", "48%"],
          ["حزمة التثبيت", "نورة", "لم يبدأ", "متوسطة", "2026-06-15", "0%"],
          ["دليل المستخدم", "يوسف", "قيد التنفيذ", "منخفضة", "2026-06-18", "35%"],
          ["إطلاق تجريبي", "سارة", "لم يبدأ", "عالية", "2026-06-22", "0%"],
        ],
      },
      {
        name: "الميزانية",
        columns: ["البند", "النوع", "المخطط", "الفعلي", "الفرق", "ملاحظة"],
        rows: [
          ["تصميم الواجهة", "تصميم", "18,000", "16,400", "1,600", "تحت الميزانية"],
          ["تطوير المحرك", "هندسة", "42,000", "42,000", "0", "مكتمل"],
          ["اختبار التوافق", "جودة", "9,500", "10,200", "-700", "أجهزة إضافية"],
          ["تسويق الإطلاق", "تسويق", "26,000", "12,400", "13,600", "قيد الصرف"],
          ["تراخيص المكتبات", "تشغيل", "4,200", "3,850", "350", "تم التجديد"],
        ],
      },
      {
        name: "الملخص",
        columns: ["المؤشر", "الربع Q2", "المستهدف Q3", "الفرق", "الحالة"],
        rows: [
          ["مستخدمون نشطون", "12,480", "20,000", "+60%", "على المسار"],
          ["متوسط زمن المعاينة", "14 ms", "12 ms", "-2 ms", "تحقق"],
          ["تقييم المتجر", "4.7", "4.8", "+0.1", "قريب"],
          ["ملفات معاينة يومياً", "84,200", "120,000", "+42%", "على المسار"],
        ],
      },
    ],
  },
  {
    id: "slides",
    name: "launch-deck.pptx",
    badge: "PPTX",
    kind: "slides",
    color: "#ff9a62",
    size: "18.4 MB",
    modified: "أمس، 22:11",
    folders: ["all", "documents", "project"],
    meta: "12 شريحة · 16:9",
    detail: "PowerPoint · سمة داكنة",
    slides: [
      {
        kicker: "ALG-FAST LOOK · 2026",
        title: "المعاينة التي تسبق الفتح",
        body: "أداة صغيرة في شريط المهام تغيّر طريقة تعاملك مع كل ملف على ويندوز.",
        accent: "#c8f76d",
      },
      {
        kicker: "المشكلة",
        title: "انتظار بلا داعٍ",
        body: "7 ثوانٍ في المتوسط لتعرف محتوى ملف. نضاعفها كل يوم عشرات المرات دون أن نلاحظ.",
        accent: "#8fb8ff",
      },
      {
        kicker: "الحل",
        title: "مسافة واحدة",
        body: "معاينة فورية في نافذة زجاجية، تنقّل بالأسهم، وفتح ببرنامجك المفضّل عند الحاجة فقط.",
        accent: "#8be9c0",
      },
      {
        kicker: "التوافق",
        title: "+34 صيغة ملف",
        body: "صور وتصميم، PDF وأوفيس، فيديو وصوت، أرشيف وأكواد — كلها في عارض واحد.",
        accent: "#ffb28a",
      },
      {
        kicker: "الأداء",
        title: "12 مللي ثانية",
        body: "محرك .NET 8 أصلـي، ذاكرة تخزين مؤقت دافئة، واستهلاك 18 ميجابايت فقط في الخلفية.",
        accent: "#c8f76d",
      },
      {
        kicker: "الإطلاق",
        title: "متاح الآن",
        body: "نسخة 1.4.2 للويندوز 10 و 11، مع تحديثات تلقائية مجانية ونسخة ARM64.",
        accent: "#b7a6ff",
      },
    ],
  },
  {
    id: "video",
    name: "launch-film.mp4",
    badge: "MP4",
    kind: "video",
    color: "#ff9ed2",
    size: "26.1 MB",
    modified: "اليوم، 11:04",
    folders: ["all", "downloads", "project"],
    meta: "4K · 00:10 · H.264",
    detail: "3840 × 2160 · 30fps · AAC",
    src: VIDEO_SRC,
    poster: VIDEO_POSTER,
    alt: "فيلم إطلاق FAST LOOK",
    duration: 10,
  },
  {
    id: "audio",
    name: "ambient-loop.mp3",
    badge: "MP3",
    kind: "audio",
    color: "#ffc46b",
    size: "8.2 MB",
    modified: "05 مايو، 20:16",
    folders: ["all", "downloads", "project"],
    meta: "03:34 · 320 kbps",
    detail: "MP3 · Stereo · 48 kHz",
    duration: 214,
    src: IMAGES.studio2,
  },
  {
    id: "archive",
    name: "design-assets.zip",
    badge: "ZIP",
    kind: "archive",
    color: "#ffb166",
    size: "64.2 MB",
    modified: "أمس، 15:02",
    folders: ["all", "downloads", "project", "desktop"],
    meta: "42 ملفاً · 6 مجلدات",
    detail: "ZIP · ضغط 48% · AES-256؟ لا",
    archive: {
      ratio: "48%",
      files: 42,
      tree: [
        {
          name: "design-assets",
          type: "folder",
          size: "64.2 MB",
          ratio: "48%",
          children: [
            {
              name: "mocks",
              type: "folder",
              size: "18.4 MB",
              ratio: "62%",
              children: [
                { name: "dashboard-v1.png", type: "file", size: "2.4 MB", ratio: "58%" },
                { name: "dashboard-v2.png", type: "file", size: "3.1 MB", ratio: "61%" },
                { name: "preview-shell.fig", type: "file", size: "12.9 MB", ratio: "74%" },
              ],
            },
            {
              name: "icons",
              type: "folder",
              size: "1.2 MB",
              ratio: "31%",
              children: [
                { name: "preview.svg", type: "file", size: "18 KB", ratio: "42%" },
                { name: "spacebar.svg", type: "file", size: "12 KB", ratio: "38%" },
                { name: "tray-mark.svg", type: "file", size: "9 KB", ratio: "35%" },
              ],
            },
            {
              name: "fonts",
              type: "folder",
              size: "6.8 MB",
              ratio: "52%",
              children: [
                { name: "Cairo-Variable.ttf", type: "file", size: "4.2 MB", ratio: "54%" },
                { name: "Cairo-Bold.ttf", type: "file", size: "2.6 MB", ratio: "49%" },
              ],
            },
            { name: "README.md", type: "file", size: "4 KB", ratio: "28%" },
            { name: "LICENSE.txt", type: "file", size: "2 KB", ratio: "22%" },
          ],
        },
      ],
    },
  },
  {
    id: "folder",
    name: "ALG-PROJECTS",
    badge: "DIR",
    kind: "folder",
    color: "#f2d16b",
    size: "6.8 GB",
    modified: "اليوم، 16:40",
    folders: ["all", "desktop", "project"],
    meta: "1,284 ملفاً · 96 مجلداً",
    detail: "مجلد · محرك أقراص DATA (D:)",
    folderStats: {
      total: "6.8 GB",
      files: 1284,
      folders: 96,
      breakdown: [
        { label: "صور", value: "3.4 GB", pct: 48, color: "#c8f76d" },
        { label: "فيديو", value: "1.8 GB", pct: 26, color: "#8fb8ff" },
        { label: "تصميم", value: "1.1 GB", pct: 18, color: "#b7a6ff" },
        { label: "مستندات", value: "0.5 GB", pct: 8, color: "#ffb166" },
      ],
      largest: [
        { name: "brand-cover.psd", size: "148 MB", kind: "psd", badge: "PSD", color: "#4ea8ff" },
        { name: "product-shoot.zip", size: "96 MB", kind: "archive", badge: "ZIP", color: "#ffb166" },
        { name: "campaign-film.mp4", size: "84 MB", kind: "video", badge: "MP4", color: "#ff9ed2" },
      ],
    },
  },
];

export const FOLDERS: { id: string; label: string; sub: string }[] = [
  { id: "all", label: "الرئيسية", sub: "كل الملفات" },
  { id: "desktop", label: "سطح المكتب", sub: "4 عناصر" },
  { id: "downloads", label: "التنزيلات", sub: "9 عناصر" },
  { id: "documents", label: "المستندات", sub: "5 عناصر" },
  { id: "pictures", label: "الصور", sub: "5 عناصر" },
  { id: "project", label: "مشروع الإطلاق", sub: "16 عنصراً" },
];

export const QUICK_ACCESS = ["سطح المكتب", "التنزيلات", "المستندات", "الصور", "OneDrive"];

export function filesIn(folder: string): DemoFile[] {
  if (folder === "all") return DEMO_FILES;
  return DEMO_FILES.filter((f) => f.folders.includes(folder));
}
