export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface Lab {
  L: number;
  a: number;
  b: number;
}

export interface XYZ {
  x: number;
  y: number;
  z: number;
}

export interface ColorValue {
  hex: string;
  rgb: RGB;
  hsl: HSL;
}

export interface WCAGResult {
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
}

export type ColorBlindType = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia';

export interface PaletteColor {
  id: string;
  name: string;
  hex: string;
}

export interface Palette {
  id: string;
  name: string;
  colors: PaletteColor[];
  createdAt: number;
}

export interface ColorSuggestion {
  hex: string;
  ratio: number;
  target: 'foreground' | 'background';
  deltaE: number;
  passes: {
    aaNormal: boolean;
    aaaNormal: boolean;
  };
}

export interface BatchCheckResult {
  foreground: string;
  background: string;
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
}
