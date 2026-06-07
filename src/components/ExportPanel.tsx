import { useColorStore } from '../store';
import { generateMarkdownReport, downloadTextFile } from '../utils/export';
import { FileDown, FileJson } from 'lucide-react';

export function ExportPanel() {
  const { foreground, background } = useColorStore();

  const handleExportMarkdown = () => {
    const md = generateMarkdownReport({
      foreground,
      background,
      checkedAt: new Date().toLocaleString('zh-CN'),
    });
    downloadTextFile(md, `contrast-report-${Date.now()}.md`);
  };

  const handleCopyMarkdown = async () => {
    const md = generateMarkdownReport({
      foreground,
      background,
      checkedAt: new Date().toLocaleString('zh-CN'),
    });
    try {
      await navigator.clipboard.writeText(md);
      alert('Markdown 报告已复制到剪贴板');
    } catch {
      alert('复制失败，请手动导出');
    }
  };

  return (
    <div className="panel animate-stagger-in" style={{ animationDelay: '480ms' }}>
      <div className="panel-title">
        <span className="font-mono text-xs uppercase tracking-widest text-ink-400">
          导出报告
        </span>
        <span className="chip chip-warn">Export</span>
      </div>
      <div className="panel-body space-y-2">
        <button onClick={handleExportMarkdown} className="btn w-full">
          <FileDown size={12} />
          下载 Markdown 报告
        </button>
        <button onClick={handleCopyMarkdown} className="btn w-full">
          <FileJson size={12} />
          复制 Markdown 到剪贴板
        </button>
        <div className="pt-2 text-[10px] text-ink-600 font-mono leading-relaxed border-t border-ink-700">
          PDF 导出功能为占位，可将 Markdown
          转为 PDF 使用。
        </div>
      </div>
    </div>
  );
}
