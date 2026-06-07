import { create } from 'zustand';
import type { Palette, PaletteColor } from '../types';
import { hexToColorValue, normalizeHex } from '../utils/color';

interface ColorState {
  foreground: string;
  background: string;
  setForeground: (hex: string) => void;
  setBackground: (hex: string) => void;
  swapColors: () => void;
}

const STORAGE_KEY_PALETTES = 'a11y-contrast-palettes-v1';

function loadPalettes(): Palette[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PALETTES);
    if (!raw) return getDefaultPalettes();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return getDefaultPalettes();
    return parsed;
  } catch {
    return getDefaultPalettes();
  }
}

function getDefaultPalettes(): Palette[] {
  return [{
    id: 'default-' + Date.now(),
    name: '示例调色板',
    createdAt: Date.now(),
    colors: [
      { id: 'c1', name: '主色', hex: '#111111' },
      { id: 'c2', name: '白', hex: '#FFFFFF' },
      { id: 'c3', name: '品牌蓝', hex: '#3b82f6' },
      { id: 'c4', name: '通过绿', hex: '#22c55e' },
    ],
  }];
}

export const useColorStore = create<ColorState>((set) => ({
  foreground: '#FFFFFF',
  background: '#111111',
  setForeground: (hex) => set({ foreground: normalizeHex(hex) }),
  setBackground: (hex) => set({ background: normalizeHex(hex) }),
  swapColors: () => set((s) => ({ foreground: s.background, background: s.foreground })),
}));

interface PaletteState {
  palettes: Palette[];
  activePaletteId: string | null;
  addPalette: (name: string) => void;
  removePalette: (id: string) => void;
  renamePalette: (id: string, name: string) => void;
  setActivePalette: (id: string) => void;
  addColorToPalette: (paletteId: string, name: string, hex: string) => void;
  removeColorFromPalette: (paletteId: string, colorId: string) => void;
  importPalettes: (data: Palette[]) => void;
}

export const usePaletteStore = create<PaletteState>((set, get) => {
  const initial = loadPalettes();
  return {
    palettes: initial,
    activePaletteId: initial[0]?.id ?? null,
    addPalette: (name) => {
      const newPalette: Palette = {
        id: 'palette-' + Date.now(),
        name,
        colors: [],
        createdAt: Date.now(),
      };
      const next = [...get().palettes, newPalette];
      set({ palettes: next, activePaletteId: newPalette.id });
      localStorage.setItem(STORAGE_KEY_PALETTES, JSON.stringify(next));
    },
    removePalette: (id) => {
      const next = get().palettes.filter(p => p.id !== id);
      const active = get().activePaletteId === id ? (next[0]?.id ?? null) : get().activePaletteId;
      set({ palettes: next, activePaletteId: active });
      localStorage.setItem(STORAGE_KEY_PALETTES, JSON.stringify(next));
    },
    renamePalette: (id, name) => {
      const next = get().palettes.map(p => p.id === id ? { ...p, name } : p);
      set({ palettes: next });
      localStorage.setItem(STORAGE_KEY_PALETTES, JSON.stringify(next));
    },
    setActivePalette: (id) => set({ activePaletteId: id }),
    addColorToPalette: (paletteId, name, hex) => {
      const color: PaletteColor = { id: 'color-' + Date.now(), name, hex };
      const next = get().palettes.map(p =>
        p.id === paletteId ? { ...p, colors: [...p.colors, color] } : p
      );
      set({ palettes: next });
      localStorage.setItem(STORAGE_KEY_PALETTES, JSON.stringify(next));
    },
    removeColorFromPalette: (paletteId, colorId) => {
      const next = get().palettes.map(p =>
        p.id === paletteId ? { ...p, colors: p.colors.filter(c => c.id !== colorId) } : p
      );
      set({ palettes: next });
      localStorage.setItem(STORAGE_KEY_PALETTES, JSON.stringify(next));
    },
    importPalettes: (data) => {
      const normalized = data.map(p => ({
        ...p,
        colors: p.colors.map(c => ({ ...c, hex: normalizeHex(c.hex) })),
      }));
      set({ palettes: normalized, activePaletteId: normalized[0]?.id ?? null });
      localStorage.setItem(STORAGE_KEY_PALETTES, JSON.stringify(normalized));
    },
  };
});

export { hexToColorValue };
