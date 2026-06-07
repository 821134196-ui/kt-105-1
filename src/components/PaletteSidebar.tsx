import { useState, useRef } from 'react';
import type { Palette, BatchCheckResult } from '../types';
import { usePaletteStore, useColorStore } from '../store';
import { formatRatio } from '../utils/wcag';
import { batchCheckPalette, generateBatchMarkdownReport, downloadTextFile, downloadJsonFile, readJsonFile } from '../utils/export';
import { normalizeHex } from '../utils/color';
import {
  Plus,
  Trash2,
  ChevronRight,
  Download,
  Upload,
  Palette as PaletteIcon,
  Check,
  X,
  Pencil,
  Eye,
} from 'lucide-react';

export function PaletteSidebar() {
  const {
    palettes,
    activePaletteId,
    addPalette,
    removePalette,
    renamePalette,
    setActivePalette,
    addColorToPalette,
    removeColorFromPalette,
    importPalettes,
  } = usePaletteStore();
  const { foreground, background, setForeground } = useColorStore();
  const [showBatch, setShowBatch] = useState(false);
  const [batchResults, setBatchResults] = useState<BatchCheckResult[] | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [newPaletteName, setNewPaletteName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activePalette = palettes.find(p => p.id === activePaletteId);

  const handleAddPalette = () => {
    const name = newPaletteName.trim() || `调色板 ${palettes.length + 1}`;
    addPalette(name);
    setNewPaletteName('');
  };

  const handleAddCurrent = (target: 'foreground' | 'background') => {
    if (!activePalette) return;
    const hex = target === 'foreground' ? foreground : background;
    addColorToPalette(activePalette.id, target === 'foreground' ? '前景色' : '背景色', hex);
  };

  const handleRunBatch = () => {
    if (!activePalette) return;
    const results = batchCheckPalette(activePalette);
    setBatchResults(results);
    setShowBatch(true);
  };

  const handleExportBatch = () => {
    if (!activePalette || !batchResults) return;
    const md = generateBatchMarkdownReport(batchResults, activePalette.name);
    downloadTextFile(md, `${activePalette.name}-report.md`);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await readJsonFile<Palette[]>(file);
      if (Array.isArray(data)) {
        importPalettes(data);
      }
    } catch {
      alert('导入失败：JSON 格式无效');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <aside className="panel flex flex-col h-full animate-stagger-in" style={{ animationDelay: '400ms' }}>
      <div className="panel-title">
        <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-ink-400">
          <PaletteIcon size={14} />
          调色板
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 text-ink-500 hover:text-white border border-ink-700 transition-colors"
            title="导入 JSON"
          >
            <Upload size={12} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImport}
          />
          <button
            onClick={() => activePalette && downloadJsonFile(palettes, 'palettes.json')}
            className="p-1.5 text-ink-500 hover:text-white border border-ink-700 transition-colors"
            title="导出 JSON"
          >
            <Download size={12} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="p-3 space-y-1">
          {palettes.map(p => (
            <div key={p.id}>
              <div
                className={`group flex items-center justify-between px-2 py-1.5 border transition-all cursor-pointer ${
                  activePaletteId === p.id
                    ? 'border-accent bg-accent/10 text-white'
                    : 'border-transparent hover:border-ink-700 hover:bg-ink-800 text-ink-400'
                }`}
                onClick={() => setActivePalette(p.id)}
              >
                {editingId === p.id ? (
                  <input
                    autoFocus
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={() => {
                      if (editingName.trim()) renamePalette(p.id, editingName.trim());
                      setEditingId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="flex-1 bg-ink-900 border border-ink-600 px-1 py-0.5 text-sm font-mono outline-none"
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span className="font-mono text-xs truncate flex-1">{p.name}</span>
                )}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingId(p.id);
                      setEditingName(p.name);
                    }}
                    className="p-1 text-ink-500 hover:text-white"
                  >
                    <Pencil size={10} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`删除调色板「${p.name}」？`)) removePalette(p.id);
                    }}
                    className="p-1 text-ink-500 hover:text-fail"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              </div>
              {activePaletteId === p.id && (
                <div className="ml-2 mt-1 mb-2 space-y-1 border-l border-ink-700 pl-2">
                  {p.colors.map(c => (
                    <div
                      key={c.id}
                      className="group flex items-center justify-between px-2 py-1 hover:bg-ink-800 border border-transparent hover:border-ink-700"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div
                          className="w-5 h-5 border border-ink-600 flex-shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        <div className="min-w-0">
                          <div className="text-[10px] text-ink-300 truncate">{c.name}</div>
                          <div className="font-mono text-[10px] text-ink-500">{c.hex}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => { setForeground(c.hex); }}
                          className="p-1 text-ink-500 hover:text-hi"
                          title="设为前景色"
                        >
                          <Eye size={10} />
                        </button>
                        <button
                          onClick={() => removeColorFromPalette(p.id, c.id)}
                          className="p-1 text-ink-500 hover:text-fail"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {p.colors.length === 0 && (
                    <div className="text-[10px] text-ink-600 font-mono py-2 italic">
                      暂无颜色
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="p-3 border-t border-ink-700 space-y-2">
        <div className="flex gap-1">
          <input
            value={newPaletteName}
            onChange={(e) => setNewPaletteName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddPalette()}
            placeholder="新建调色板..."
            className="input flex-1 text-xs"
          />
          <button onClick={handleAddPalette} className="btn btn-primary !py-1 !px-2">
            <Plus size={12} />
          </button>
        </div>
        {activePalette && (
          <>
            <div className="flex gap-1">
              <button onClick={() => handleAddCurrent('foreground')} className="btn !py-1 !px-2 flex-1 text-[10px]">
                <Eye size={10} style={{ color: foreground }} />
                存前景
              </button>
              <button onClick={() => handleAddCurrent('background')} className="btn !py-1 !px-2 flex-1 text-[10px]">
                <Eye size={10} style={{ color: background }} />
                存背景
              </button>
            </div>
            <button
              onClick={handleRunBatch}
              className="btn w-full !py-1.5"
              disabled={activePalette.colors.length < 2}
            >
              <ChevronRight size={12} />
              批量检测 ({activePalette.colors.length})
            </button>
          </>
        )}
      </div>

      {showBatch && activePalette && batchResults && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowBatch(false)}
        >
          <div
            className="panel w-full max-w-3xl max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="panel-title">
              <span className="font-mono text-xs uppercase tracking-widest text-white">
                批量检测结果 — {activePalette.name}
              </span>
              <div className="flex gap-2">
                <button onClick={handleExportBatch} className="btn btn-primary !py-1 !px-2 text-[10px]">
                  <Download size={10} /> 导出 MD
                </button>
                <button onClick={() => setShowBatch(false)} className="btn !py-1 !px-2 text-[10px]">
                  <X size={10} /> 关闭
                </button>
              </div>
            </div>
            <div className="panel-body flex-1 overflow-auto scrollbar-thin">
              <div className="grid grid-cols-12 gap-2 px-2 py-2 font-mono text-[10px] uppercase tracking-wider text-ink-500 border-b border-ink-700">
                <div className="col-span-3">前景</div>
                <div className="col-span-3">背景</div>
                <div className="col-span-2 text-right">比值</div>
                <div className="col-span-1 text-center">AA</div>
                <div className="col-span-1 text-center">AAA</div>
                <div className="col-span-2 text-right">示例</div>
              </div>
              <div className="divide-y divide-ink-700/50">
                {batchResults.slice(0, 200).map((r, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 px-2 py-2 items-center text-xs">
                    <div className="col-span-3 flex items-center gap-2 font-mono">
                      <div className="w-4 h-4 border border-ink-600" style={{ backgroundColor: r.foreground }} />
                      <span className="text-ink-300">{normalizeHex(r.foreground)}</span>
                    </div>
                    <div className="col-span-3 flex items-center gap-2 font-mono">
                      <div className="w-4 h-4 border border-ink-600" style={{ backgroundColor: r.background }} />
                      <span className="text-ink-300">{normalizeHex(r.background)}</span>
                    </div>
                    <div className="col-span-2 text-right font-mono text-white">{formatRatio(r.ratio)}</div>
                    <div className="col-span-1 text-center">
                      {r.aaNormal ? <Check size={14} className="inline text-pass" /> : <X size={14} className="inline text-fail" />}
                    </div>
                    <div className="col-span-1 text-center">
                      {r.aaaNormal ? <Check size={14} className="inline text-pass" /> : <X size={14} className="inline text-fail" />}
                    </div>
                    <div
                      className="col-span-2 text-right font-mono text-[10px] py-1 border border-ink-700"
                      style={{ backgroundColor: r.background, color: r.foreground }}
                    >
                      Aa
                    </div>
                  </div>
                ))}
                {batchResults.length > 200 && (
                  <div className="px-2 py-3 text-center text-xs text-ink-500 font-mono">
                    仅显示前 200 条，共 {batchResults.length} 条组合
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
