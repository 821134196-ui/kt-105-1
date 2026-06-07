import { useColorStore } from './store';
import { ColorPicker } from './components/ColorPicker';
import { ContrastPanel } from './components/ContrastPanel';
import { ColorBlindBand } from './components/ColorBlindBand';
import { SuggestionGrid } from './components/SuggestionGrid';
import { TextPreview } from './components/TextPreview';
import { PaletteSidebar } from './components/PaletteSidebar';
import { ExportPanel } from './components/ExportPanel';
import { ArrowRightLeft, Github } from 'lucide-react';

function App() {
  const { foreground, background, setForeground, setBackground, swapColors } = useColorStore();

  const handlePickSuggestion = (hex: string, target: 'foreground' | 'background') => {
    if (target === 'foreground') setForeground(hex);
    else setBackground(hex);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-ink-700/70 bg-ink-900/60 backdrop-blur z-10 sticky top-0">
        <div className="max-w-[1800px] mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="relative w-8 h-8">
                <div className="absolute inset-0 bg-pass" />
                <div className="absolute inset-1 bg-ink-900" />
                <div className="absolute left-1 top-1 right-1/2 bottom-1/2 bg-fail" />
                <div className="absolute right-1 bottom-1 left-1/2 top-1/2 bg-accent" />
              </div>
              <div className="leading-tight">
                <div className="font-mono text-sm font-bold text-white tracking-wide">
                  A11Y · CONTRAST
                </div>
                <div className="font-mono text-[10px] text-ink-500 uppercase tracking-widest">
                  WCAG 2.1 Color Checker
                </div>
              </div>
            </div>
            <span className="chip chip-warn hidden md:inline-flex">v1.0.0</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={swapColors}
              className="btn"
              title="交换前景/背景色"
            >
              <ArrowRightLeft size={12} />
              <span className="hidden sm:inline">交换颜色</span>
            </button>
            <a
              href="https://www.w3.org/TR/WCAG21/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              title="WCAG 2.1 标准"
            >
              <Github size={12} />
              <span className="hidden sm:inline">WCAG 标准</span>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1800px] mx-auto w-full p-4 lg:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4 lg:gap-6">
          <div className="order-2 lg:order-1 lg:h-[calc(100vh-140px)] lg:sticky lg:top-20">
            <PaletteSidebar />
          </div>

          <div className="order-1 lg:order-2 space-y-4 lg:space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
              <ColorPicker label="前景色 / FG" value={foreground} onChange={setForeground} />
              <ColorPicker label="背景色 / BG" value={background} onChange={setBackground} />
              <ContrastPanel foreground={foreground} background={background} />
            </div>

            <TextPreview foreground={foreground} background={background} />

            <ColorBlindBand foreground={foreground} background={background} />

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4 lg:gap-6">
              <SuggestionGrid
                foreground={foreground}
                background={background}
                onPick={handlePickSuggestion}
              />
              <ExportPanel />
            </div>

            <footer className="pt-6 pb-2 text-center text-[10px] font-mono text-ink-600 uppercase tracking-widest">
              <div className="border-t border-ink-700 pt-4">
                Constructed with geometric precision — Design Accessibility Toolkit
              </div>
            </footer>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
