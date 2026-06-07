import type { ColorSuggestion, Lab } from '../types';
import {
  hexToRgb,
  rgbToHex,
  rgbToLab,
  labToRgb,
  deltaE76,
  clamp,
} from './color';
import { checkContrast } from './wcag';

export function generateSuggestions(
  sourceHex: string,
  pairHex: string,
  target: 'foreground' | 'background',
  targetLevel: 'aa' | 'aaa' = 'aa',
  maxResults: number = 8
): ColorSuggestion[] {
  const targetRatio = targetLevel === 'aaa' ? 7.0 : 4.5;
  const sourceLab = rgbToLab(hexToRgb(sourceHex));
  const results: ColorSuggestion[] = [];
  const seen = new Set<string>();

  const ranges = [
    { dL: 2, dA: 1, dB: 1, iterations: 1 },
    { dL: 4, dA: 2, dB: 2, iterations: 1 },
    { dL: 8, dA: 4, dB: 2, iterations: 1 },
    { dL: 15, dA: 6, dB: 4, iterations: 1 },
    { dL: 25, dA: 8, dB: 6, iterations: 1 },
  ];

  for (const range of ranges) {
    for (let dL = -range.dL; dL <= range.dL; dL += range.iterations * 2) {
      for (let dA = -range.dA; dA <= range.dA; dA += range.iterations * 2) {
        for (let dB = -range.dB; dB <= range.dB; dB += range.iterations * 2) {
          if (dL === 0 && dA === 0 && dB === 0) continue;
          const candidateLab: Lab = {
            L: clamp(sourceLab.L + dL, 0, 100),
            a: clamp(sourceLab.a + dA, -128, 127),
            b: clamp(sourceLab.b + dB, -128, 127),
          };
          const candidateRgb = labToRgb(candidateLab);
          const candidateHex = rgbToHex(candidateRgb);
          if (seen.has(candidateHex)) continue;
          seen.add(candidateHex);

          const fg = target === 'foreground' ? candidateHex : pairHex;
          const bg = target === 'foreground' ? pairHex : candidateHex;
          const wcag = checkContrast(fg, bg);

          if (wcag.ratio >= targetRatio) {
            const deltaE = deltaE76(sourceLab, rgbToLab(hexToRgb(candidateHex)));
            results.push({
              hex: candidateHex,
              ratio: wcag.ratio,
              target,
              deltaE,
              passes: {
                aaNormal: wcag.aaNormal,
                aaaNormal: wcag.aaaNormal,
              },
            });
          }
        }
      }
    }
    if (results.length >= maxResults * 2) break;
  }

  if (results.length === 0) {
    for (let dL = -40; dL <= 40; dL += 4) {
      if (dL === 0) continue;
      const candidateLab: Lab = {
        L: clamp(sourceLab.L + dL, 0, 100),
        a: sourceLab.a,
        b: sourceLab.b,
      };
      const candidateRgb = labToRgb(candidateLab);
      const candidateHex = rgbToHex(candidateRgb);
      if (seen.has(candidateHex)) continue;
      seen.add(candidateHex);

      const fg = target === 'foreground' ? candidateHex : pairHex;
      const bg = target === 'foreground' ? pairHex : candidateHex;
      const wcag = checkContrast(fg, bg);
      const deltaE = deltaE76(sourceLab, rgbToLab(hexToRgb(candidateHex)));
      results.push({
        hex: candidateHex,
        ratio: wcag.ratio,
        target,
        deltaE,
        passes: {
          aaNormal: wcag.aaNormal,
          aaaNormal: wcag.aaaNormal,
        },
      });
    }
  }

  results.sort((a, b) => a.deltaE - b.deltaE);
  return results.slice(0, maxResults);
}
