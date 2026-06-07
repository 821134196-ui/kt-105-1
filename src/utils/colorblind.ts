import type { RGB, ColorBlindType } from '../types';
import { hexToRgb, rgbToHex, clamp } from './color';

function applyMatrix(rgb: RGB, m: number[][]): RGB {
  const r = rgb.r * m[0][0] + rgb.g * m[0][1] + rgb.b * m[0][2];
  const g = rgb.r * m[1][0] + rgb.g * m[1][1] + rgb.b * m[1][2];
  const b = rgb.r * m[2][0] + rgb.g * m[2][1] + rgb.b * m[2][2];
  return {
    r: clamp(Math.round(r), 0, 255),
    g: clamp(Math.round(g), 0, 255),
    b: clamp(Math.round(b), 0, 255),
  };
}

const PROTANOPIA_MATRIX: number[][] = [
  [0.567, 0.433, 0.000],
  [0.558, 0.442, 0.000],
  [0.000, 0.242, 0.758],
];

const DEUTERANOPIA_MATRIX: number[][] = [
  [0.625, 0.375, 0.000],
  [0.700, 0.300, 0.000],
  [0.000, 0.300, 0.700],
];

const TRITANOPIA_MATRIX: number[][] = [
  [0.950, 0.050, 0.000],
  [0.000, 0.433, 0.567],
  [0.000, 0.475, 0.525],
];

const NORMAL_MATRIX: number[][] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

const MATRICES: Record<ColorBlindType, number[][]> = {
  normal: NORMAL_MATRIX,
  protanopia: PROTANOPIA_MATRIX,
  deuteranopia: DEUTERANOPIA_MATRIX,
  tritanopia: TRITANOPIA_MATRIX,
};

export const COLOR_BLIND_LABELS: Record<ColorBlindType, { short: string; full: string }> = {
  normal: { short: '正常', full: '正常视觉' },
  protanopia: { short: 'P', full: '红色盲 (Protanopia)' },
  deuteranopia: { short: 'D', full: '绿色盲 (Deuteranopia)' },
  tritanopia: { short: 'T', full: '蓝黄色盲 (Tritanopia)' },
};

export function simulateColorBlind(rgb: RGB, type: ColorBlindType): RGB {
  return applyMatrix(rgb, MATRICES[type]);
}

export function simulateColorBlindHex(hex: string, type: ColorBlindType): string {
  const rgb = hexToRgb(hex);
  const simulated = simulateColorBlind(rgb, type);
  return rgbToHex(simulated);
}
