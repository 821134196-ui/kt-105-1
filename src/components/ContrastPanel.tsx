import { useMemo, useState, useEffect, useRef } from 'react';
import type { WCAGResult } from '../types';
import { checkContrast, formatRatio } from '../utils/wcag';
import { Check, X } from 'lucide-react';

interface ContrastPanelProps {
  foreground: string;
  background: string;
}

function StatusBadge({ pass, label }: { pass: boolean; label: string }) {
  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 border font-mono text-xs transition-all duration-500 ${
        pass
          ? 'border-pass text-pass bg-pass/5'
          : 'border-fail text-fail bg-fail/5'
      }`}
      key={`${label}-${pass}`}
    >
      {pass ? <Check size={14} strokeWidth={2.5} /> : <X size={14} strokeWidth={2.5} />}
      <span className="uppercase tracking-wider">{label}</span>
    </div>
  );
}

export function ContrastPanel({ foreground, background }: ContrastPanelProps) {
  const wcag: WCAGResult = useMemo(
    () => checkContrast(foreground, background),
    [foreground, background]
  );
  const [displayedRatio, setDisplayedRatio] = useState(wcag.ratio);
  const [animKey, setAnimKey] = useState(0);
  const startRatioRef = useRef(wcag.ratio);

  useEffect(() => {
    const start = startRatioRef.current;
    const end = wcag.ratio;
    const duration = 400;
    const startTime = performance.now();
    let rafId: number;
    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayedRatio(start + (end - start) * eased);
      if (t < 1) rafId = requestAnimationFrame(tick);
      else startRatioRef.current = end;
    };
    rafId = requestAnimationFrame(tick);
    setAnimKey((k) => k + 1);
    return () => cancelAnimationFrame(rafId);
  }, [wcag.ratio]);

  const overall = wcag.aaaNormal ? 'AAA' : wcag.aaNormal ? 'AA' : 'FAIL';
  const overallColor =
    overall === 'AAA' ? 'text-pass border-pass' : overall === 'AA' ? 'text-warn border-warn' : 'text-fail border-fail';

  return (
    <div className="panel animate-stagger-in" style={{ animationDelay: '80ms' }}>
      <div className="panel-title">
        <span className="font-mono text-xs uppercase tracking-widest text-ink-400">
          WCAG 对比度评级
        </span>
        <span className={`chip border ${overallColor} bg-transparent`}>
          {overall === 'FAIL' ? '未达标' : overall}
        </span>
      </div>
      <div className="panel-body space-y-5">
        <div className="relative">
          <div className="flex items-baseline gap-2">
            <span
              key={`ratio-${animKey}`}
              className="font-mono text-6xl font-bold text-white animate-count-up tracking-tighter"
            >
              {formatRatio(displayedRatio)}
            </span>
          </div>
          <div className="mt-1 h-1 bg-ink-700 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                wcag.aaaNormal ? 'bg-pass' : wcag.aaNormal ? 'bg-warn' : 'bg-fail'
              }`}
              style={{ width: `${Math.min(100, (wcag.ratio / 7) * 100)}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] text-ink-500 uppercase tracking-wider">
            <span>1:1</span>
            <span className="text-fail">AA 4.5</span>
            <span className="text-pass">AAA 7</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <StatusBadge pass={wcag.aaNormal} label="AA 普通文本" />
          <StatusBadge pass={wcag.aaLarge} label="AA 大文本" />
          <StatusBadge pass={wcag.aaaNormal} label="AAA 普通文本" />
          <StatusBadge pass={wcag.aaaLarge} label="AAA 大文本" />
        </div>

        <div className="pt-3 border-t border-ink-700 text-[11px] text-ink-500 leading-relaxed space-y-1">
          <p>• 普通文本：字体 &lt; 18pt（14pt 粗体）</p>
          <p>• 大文本：字体 ≥ 18pt（或 14pt 粗体）</p>
          <p>• 遵循 WCAG 2.1 规范</p>
        </div>
      </div>
    </div>
  );
}
