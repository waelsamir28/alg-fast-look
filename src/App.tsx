import { Hero, Nav, ToolStrip } from "./components/Hero";
import { Features, TraySection } from "./components/Features";
import { ControlCenter } from "./components/ControlCenter";
import { SettingsApp } from "./components/SettingsApp";
import { DemoSection, Download, FAQ, Footer, Shortcuts } from "./components/Closing";
import { SettingsProvider } from "./store/settings";

export default function App() {
  return (
    <SettingsProvider>
      <div className="app-root relative min-h-screen overflow-x-hidden">
        <a
          href="#demo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-[100] focus:rounded-lg focus:bg-lime focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink"
        >
          الانتقال إلى المعاينة الحية
        </a>
        <Nav />
        <main>
          <Hero />
          <ToolStrip />
          <DemoSection />
          <ControlCenter />
          <Features />
          <TraySection />
          <Shortcuts />
          <Download />
          <FAQ />
        </main>
        <Footer />
        <SettingsApp />
      </div>
    </SettingsProvider>
  );
}
