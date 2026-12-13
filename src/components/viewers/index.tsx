import type { DemoFile } from "../../data/files";
import { FileGlyph, Icon } from "../Icons";
import { AudioViewer, VideoViewer } from "./MediaViewers";
import { CodeViewer, ImageViewer, PsdViewer } from "./FileViewers";
import { PdfViewer, SheetViewer, SlidesViewer, WordViewer } from "./DocsViewers";
import { ArchiveViewer, FolderViewer } from "./DataViewers";

export function Viewer({ file, notify }: { file: DemoFile; notify: (m: string) => void }) {
  switch (file.kind) {
    case "image":
      return <ImageViewer file={file} />;
    case "psd":
      return <PsdViewer file={file} notify={notify} />;
    case "code":
      return <CodeViewer file={file} notify={notify} />;
    case "pdf":
      return <PdfViewer file={file} />;
    case "word":
      return <WordViewer file={file} />;
    case "sheet":
      return <SheetViewer file={file} />;
    case "slides":
      return <SlidesViewer file={file} />;
    case "video":
      return <VideoViewer file={file} notify={notify} />;
    case "audio":
      return <AudioViewer file={file} notify={notify} />;
    case "archive":
      return <ArchiveViewer file={file} notify={notify} />;
    case "folder":
      return <FolderViewer file={file} notify={notify} />;
    default:
      return (
        <div className="grid h-full place-items-center rounded-xl border border-white/10 bg-white/[0.03]">
          <div className="text-center">
            <div className="mx-auto mb-3 w-fit">
              <FileGlyph file={file} size="lg" />
            </div>
            <p className="text-sm text-white/70">هذه الصيغة غير معروضة هنا</p>
            <p className="mt-1 flex items-center justify-center gap-1 text-xs text-white/40">
              <Icon name="external" className="h-3.5 w-3.5" /> افتحها بالبرنامج الافتراضي
            </p>
          </div>
        </div>
      );
  }
}
