import { useEffect, useRef } from 'react';
import {
  hexToColorValue,
  isValidHex,
  normalizeHex,
  getContrastColor,
  rgbToHex,
  hslToRgb,
} from '../utils/color';

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}

export function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cv = hexToColorValue(value);
  const textColor = getContrastColor(value);

  const handleHexInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    if (isValidHex(v)) {
      onChange(normalizeHex(v));
    } else if (v.length <= 7) {
      if (inputRef.current) inputRef.current.value = v;
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text');
    if (isValidHex(text)) {
      e.preventDefault();
      onChange(normalizeHex(text));
    }
  };

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.value = cv.hex;
    }
  }, [cv.hex]);

  return (
    <div className="panel animate-stagger-in">
      <div className="panel-title">
        <span className="font-mono text-xs uppercase tracking-widest text-ink-400">
          {label}
        </span>
        <span className="chip chip-warn">HEX</span>
      </div>
      <div className="panel-body space-y-4">
        <div
          className="relative h-32 grid-bg border border-ink-700 flex items-center justify-center overflow-hidden group"
          style={{ backgroundColor: value }}
        >
          <div className="absolute inset-0 border-2 border-transparent hover:border-white/10 transition-colors" />
          <div
            className="font-mono text-2xl font-bold tracking-wider select-none"
            style={{ color: textColor }}
          >
            {cv.hex}
          </div>
          <input
            type="color"
            value={cv.hex}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-ink-500 w-10">HEX</span>
            <input
              ref={inputRef}
              type="text"
              className="input"
              defaultValue={cv.hex}
              onBlur={(e) => {
                if (isValidHex(e.target.value)) onChange(normalizeHex(e.target.value));
              }}
              onChange={handleHexInput}
              onPaste={handlePaste}
              maxLength={7}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-ink-500 w-10">RGB</span>
            <div className="flex-1 grid grid-cols-3 gap-2">
              <div className="flex items-center">
                <span className="text-xs font-mono text-fail w-4">R</span>
                <input
                  type="number"
                  min={0}
                  max={255}
                  value={cv.rgb.r}
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(255, parseInt(e.target.value) || 0));
                    onChange(rgbToHex({ ...cv.rgb, r: n }));
                  }}
                  className="input pl-2 text-center"
                />
              </div>
              <div className="flex items-center">
                <span className="text-xs font-mono text-pass w-4">G</span>
                <input
                  type="number"
                  min={0}
                  max={255}
                  value={cv.rgb.g}
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(255, parseInt(e.target.value) || 0));
                    onChange(rgbToHex({ ...cv.rgb, g: n }));
                  }}
                  className="input pl-2 text-center"
                />
              </div>
              <div className="flex items-center">
                <span className="text-xs font-mono text-accent w-4">B</span>
                <input
                  type="number"
                  min={0}
                  max={255}
                  value={cv.rgb.b}
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(255, parseInt(e.target.value) || 0));
                    onChange(rgbToHex({ ...cv.rgb, b: n }));
                  }}
                  className="input pl-2 text-center"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-ink-500 w-10">HSL</span>
            <div className="flex-1 grid grid-cols-3 gap-2">
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={360}
                  value={cv.hsl.h}
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(360, parseInt(e.target.value) || 0));
                    onChange(rgbToHex(hslToRgb({ ...cv.hsl, h: n })));
                  }}
                  className="input pl-6 text-center"
                />
                <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-ink-500">H</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={cv.hsl.s}
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
                    onChange(rgbToHex(hslToRgb({ ...cv.hsl, s: n })));
                  }}
                  className="input pl-6 text-center"
                />
                <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-ink-500">S</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={cv.hsl.l}
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
                    onChange(rgbToHex(hslToRgb({ ...cv.hsl, l: n })));
                  }}
                  className="input pl-6 text-center"
                />
                <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-ink-500">L</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
