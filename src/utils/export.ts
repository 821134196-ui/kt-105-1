import type { Palette, BatchCheckResult } from '../types';
import { checkContrast, formatRatio } from './wcag';

export interface ExportReportOptions {
  foreground: string;
  background: string;
  checkedAt: string;
}

export function generateMarkdownReport(opts: ExportReportOptions): string {
  const wcag = checkContrast(opts.foreground, opts.background);
  const level = wcag.aaaNormal ? 'AAA' : wcag.aaNormal ? 'AA' : '未通过';

  return `# WCAG 对比度检测报告

> 生成时间：${opts.checkedAt}

## 检测配色

| 项目 | 色值 |
|------|------|
| 前景色 | \`${opts.foreground}\` |
| 背景色 | \`${opts.background}\` |

## 对比度结果

- **对比度比值**：${formatRatio(wcag.ratio)}
- **综合评级**：${level}

## WCAG 合规性

| 标准 | 阈值 | 结果 |
|------|------|------|
| AA 普通文本 | ≥ 4.5:1 | ${wcag.aaNormal ? '✅ 通过' : '❌ 未通过'} |
| AA 大文本 | ≥ 3:1 | ${wcag.aaLarge ? '✅ 通过' : '❌ 未通过'} |
| AAA 普通文本 | ≥ 7:1 | ${wcag.aaaNormal ? '✅ 通过' : '❌ 未通过'} |
| AAA 大文本 | ≥ 4.5:1 | ${wcag.aaaLarge ? '✅ 通过' : '❌ 未通过'} |

## 说明

本报告由「设计无障碍对比度检测工具」自动生成，遵循 WCAG 2.1 标准。
- 普通文本：字号小于 18pt（或 14pt 粗体）
- 大文本：字号 ≥ 18pt（或 14pt 粗体）
`;
}

export function generateBatchMarkdownReport(results: BatchCheckResult[], paletteName: string): string {
  const passed = results.filter(r => r.aaNormal).length;
  const total = results.length;

  const rows = results.map(r => {
    const level = r.aaaNormal ? 'AAA' : r.aaNormal ? 'AA' : 'FAIL';
    return `| \`${r.foreground}\` | \`${r.background}\` | ${formatRatio(r.ratio)} | ${level} | ${r.aaNormal ? '✅' : '❌'} | ${r.aaaNormal ? '✅' : '❌'} |`;
  }).join('\n');

  return `# 调色板批量检测报告

> 调色板名称：${paletteName}
> 生成时间：${new Date().toLocaleString('zh-CN')}

## 概览

- 检测组合数：${total}
- AA 合规数：${passed}
- AA 合规率：${total === 0 ? '0%' : Math.round((passed / total) * 100)}%

## 详细结果

| 前景色 | 背景色 | 对比度 | 评级 | AA | AAA |
|--------|--------|--------|------|----|----|
${rows}
`;
}

export function batchCheckPalette(palette: Palette): BatchCheckResult[] {
  const results: BatchCheckResult[] = [];
  const colors = palette.colors;
  for (let i = 0; i < colors.length; i++) {
    for (let j = 0; j < colors.length; j++) {
      if (i === j) continue;
      const fg = colors[i].hex;
      const bg = colors[j].hex;
      const wcag = checkContrast(fg, bg);
      results.push({
        foreground: fg,
        background: bg,
        ratio: wcag.ratio,
        aaNormal: wcag.aaNormal,
        aaLarge: wcag.aaLarge,
        aaaNormal: wcag.aaaNormal,
        aaaLarge: wcag.aaaLarge,
      });
    }
  }
  return results;
}

export function downloadTextFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadJsonFile<T>(data: T, filename: string): void {
  const content = JSON.stringify(data, null, 2);
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function readJsonFile<T>(file: File): Promise<T> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(reader.result as string) as T);
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file, 'utf-8');
  });
}
