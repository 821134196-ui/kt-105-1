import { useMemo, useState } from 'react';
import type { ColorSuggestion } from '../types';
import { generateSuggestions } from '../utils/suggestions';
import { formatRatio } from '../utils/wcag';
import { ArrowRight, RefreshCw } from 'lucide-react';

interface SuggestionGridProps {
  foreground: string;
  background: string;
  onPick: (hex: string, target: 'foreground' | 'background') => void;
}

export function SuggestionGrid({ foreground, background, onPick }: SuggestionGridProps) {
  const [targetLevel, setTargetLevel] = useState<'aa' | 'aaa'>('aa');
  const [refreshKey, setRefreshKey] = useState(0);

  const fgSuggestions = useMemo<ColorSuggestion[]>(() => {
    void refreshKey;
    return generateSuggestions(foreground, background, 'foreground', targetLevel);
  }, [foreground, background, targetLevel, refreshKey]);

  const bgSuggestions = useMemo<ColorSuggestion[]>(() => {
    void refreshKey;
    return generateSuggestions(background, foreground, 'background', targetLevel);
  }, [background, foreground, targetLevel, refreshKey]);

  const renderSuggestion = (s: ColorSuggestion, otherHex: string) => {
    const fg = s.target === 'foreground' ? s.hex : otherHex;
    const bg = s.target === 'foreground' ? otherHex : s.hex;
    return (
      <button
        key={s.hex + s.target}
        onClick={() => onPick(s.hex, s.target)}
        className="group relative border border-ink-700 bg-ink-800/50 hover:border-accent transition-all overflow-hidden text-left"
      >
        <div
          className="h-14 flex items-center justify-center grid-bg"
          style={{ backgroundColor: bg }}
        >
          <span
            className="font-mono text-sm font-bold select-none"
            style={{ color: fg }}
          >
            Aa
          </span>
        </div>
        <div className="p-2 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-white">{s.hex}</span>
            <ArrowRight size={12} className="text-ink-500 group-hover:text-accent transition-colors" />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-ink-500">
              {formatRatio(s.ratio)}
            </span>
            <div className="flex gap-1">
              {s.passes.aaNormal && <span className="chip chip-pass !py-0 !px-1 text-[9px]">AA</span>}
              {s.passes.aaaNormal && <span className="chip chip-pass !py-0 !px-1 text-[9px]">AAA</span>}
            </div>
          </div>
          <div className="text-[9px] font-mono text-ink-600">
            ΔE = {s.deltaE.toFixed(1)}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="panel animate-stagger-in" style={{ animationDelay: '240ms' }}>
      <div className="panel-title">
        <span className="font-mono text-xs uppercase tracking-widest text-ink-400">
          相近色建议
        </span>
        <div className="flex items-center gap-2">
          <div className="flex border border-ink-700">
            <button
              onClick={() => setTargetLevel('aa')}
              className={`px-2 py-1 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                targetLevel === 'aa' ? 'bg-warn/20 text-warn' : 'text-ink-500 hover:text-ink-300'
              }`}
            >
              AA
            </button>
            <button
              onClick={() => setTargetLevel('aaa')}
              className={`px-2 py-1 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                targetLevel === 'aaa' ? 'bg-pass/20 text-pass' : 'text-ink-500 hover:text-ink-300'
              }`}
            >
              AAA
            </button>
          </div>
          <button
            onClick={() => setRefreshKey(k => k + 1)}
            className="p-1.5 text-ink-500 hover:text-white border border-ink-700 transition-colors"
            title="重新生成"
          >
            <RefreshCw size={12} />
          </button>
        </div>
      </div>
      <div className="panel-body space-y-5">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-ink-500">
              前景色替代
            </span>
            <span className="text-[10px] font-mono text-ink-600">
              {fgSuggestions.length} 个候选
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {fgSuggestions.map(s => renderSuggestion(s, background))}
            {fgSuggestions.length === 0 && (
              <div className="col-span-full text-xs text-ink-500 py-4 text-center font-mono border border-dashed border-ink-700">
                无满足条件的相近色，尝试降低目标等级
              </div>
            )}
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-ink-500">
              背景色替代
            </span>
            <span className="text-[10px] font-mono text-ink-600">
              {bgSuggestions.length} 个候选
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {bgSuggestions.map(s => renderSuggestion(s, foreground))}
            {bgSuggestions.length === 0 && (
              <div className="col-span-full text-xs text-ink-500 py-4 text-center font-mono border border-dashed border-ink-700">
                无满足条件的相近色，尝试降低目标等级
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
