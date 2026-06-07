import type { RGB, WCAGResult } from '../types';
import { relativeLuminance, hexToRgb } from './color';

export function contrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function contrastRatioFromHex(fg: string, bg: string): number {
  const l1 = relativeLuminance(hexToRgb(fg));
  const l2 = relativeLuminance(hexToRgb(bg));
  return contrastRatio(l1, l2);
}

export function contrastRatioFromRgb(fg: RGB, bg: RGB): number {
  return contrastRatio(relativeLuminance(fg), relativeLuminance(bg));
}

export function evaluateWCAG(ratio: number): WCAGResult {
  return {
    ratio: Number(ratio.toFixed(2)),
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3.0,
    aaaNormal: ratio >= 7.0,
    aaaLarge: ratio >= 4.5,
  };
}

export function checkContrast(fg: string, bg: string): WCAGResult {
  const ratio = contrastRatioFromHex(fg, bg);
  return evaluateWCAG(ratio);
}

export type WCAGThreshold = 'aaNormal' | 'aaLarge' | 'aaaNormal' | 'aaaLarge';

export const WCAG_THRESHOLDS: Record<WCAGThreshold, { ratio: number; label: string }> = {
  aaNormal: { ratio: 4.5, label: 'AA 普通文本 (≥ 4.5:1)' },
  aaLarge: { ratio: 3.0, label: 'AA 大文本 (≥ 3:1)' },
  aaaNormal: { ratio: 7.0, label: 'AAA 普通文本 (≥ 7:1)' },
  aaaLarge: { ratio: 4.5, label: 'AAA 大文本 (≥ 4.5:1)' },
};

export function getWCAGLevel(ratio: number): 'fail' | 'aa' | 'aaa' {
  if (ratio >= 7.0) return 'aaa';
  if (ratio >= 4.5) return 'aa';
  return 'fail';
}

export function formatRatio(ratio: number): string {
  return ratio.toFixed(2) + ':1';
}
