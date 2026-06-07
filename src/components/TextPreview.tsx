import { getContrastColor } from '../utils/color';

interface TextPreviewProps {
  foreground: string;
  background: string;
}

export function TextPreview({ foreground, background }: TextPreviewProps) {
  const samples = [
    { size: 12, label: '12px 正文', weight: 400 },
    { size: 14, label: '14px 正文', weight: 400 },
    { size: 18, label: '18px 大文本', weight: 400 },
    { size: 24, label: '24px 标题', weight: 700 },
  ];

  return (
    <div className="panel animate-stagger-in" style={{ animationDelay: '320ms' }}>
      <div className="panel-title">
        <span className="font-mono text-xs uppercase tracking-widest text-ink-400">
          文本可读性预览
        </span>
        <span className="chip chip-warn">Live Preview</span>
      </div>
      <div
        className="panel-body grid-bg"
        style={{ backgroundColor: background }}
      >
        <div className="space-y-4">
          {samples.map((s) => (
            <div key={s.size} className="space-y-1">
              <div
                className="font-mono text-[10px] uppercase tracking-widest"
                style={{ color: getContrastColor(background), opacity: 0.5 }}
              >
                {s.label}
              </div>
              <p
                style={{
                  color: foreground,
                  fontSize: `${s.size}px`,
                  fontWeight: s.weight,
                  lineHeight: 1.5,
                }}
                className="text-balance"
              >
                设计无障碍检测工具 — Design Accessibility. 快速检查您的配色方案是否符合 WCAG 2.1 对比度标准，为所有用户创造更好的阅读体验。
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
