import type { ColorBlindType } from '../types';
import { simulateColorBlindHex, COLOR_BLIND_LABELS } from '../utils/colorblind';

interface ColorBlindBandProps {
  foreground: string;
  background: string;
}

const TYPES: ColorBlindType[] = ['normal', 'protanopia', 'deuteranopia', 'tritanopia'];

export function ColorBlindBand({ foreground, background }: ColorBlindBandProps) {
  return (
    <div className="panel animate-stagger-in" style={{ animationDelay: '160ms' }}>
      <div className="panel-title">
        <span className="font-mono text-xs uppercase tracking-widest text-ink-400">
          色盲模拟预览
        </span>
        <span className="chip chip-warn">Preview</span>
      </div>
      <div className="panel-body">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {TYPES.map((type) => {
            const fgSim = simulateColorBlindHex(foreground, type);
            const bgSim = simulateColorBlindHex(background, type);
            const label = COLOR_BLIND_LABELS[type];
            return (
              <div key={type} className="space-y-2">
                <div
                  className="h-20 border border-ink-700 flex items-center justify-center grid-bg overflow-hidden"
                  style={{ backgroundColor: bgSim }}
                >
                  <span
                    className="font-bold select-none"
                    style={{ color: fgSim, fontSize: '16px' }}
                  >
                    Aa 文本
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
                  <span className="text-ink-400">{label.short}</span>
                  <span className="text-ink-500 truncate ml-1">{label.full}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
