import { useState } from 'react';
import { Eye, EyeOff, Pencil, Printer, Download } from 'lucide-react';
import { FigureItem, PageId, PortfolioData } from '../types/portfolio';
import { RenderA4Page } from './A4Pages';

interface A4SheetsViewProps {
  data: PortfolioData;
  onTogglePageVisibility: (pageId: PageId) => void;
  onEditPage: (pageId: PageId) => void;
  onInspectFigure: (fig: FigureItem) => void;
  onDownloadPdf: () => void;
  onPrintPdf: () => void;
  isExporting: boolean;
}

const ZOOM_OPTIONS = [
  { label: '60%', value: 0.6 },
  { label: '75%', value: 0.75 },
  { label: '90%', value: 0.9 },
  { label: '100%', value: 1 },
];

export function A4SheetsView({
  data,
  onTogglePageVisibility,
  onEditPage,
  onInspectFigure,
  onDownloadPdf,
  onPrintPdf,
  isExporting,
}: A4SheetsViewProps) {
  const [zoom, setZoom] = useState<number>(0.75);

  const visiblePages = data.pages.filter((p) => p.visible);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: Page Navigator & Visibility */}
        <aside className="lg:col-span-3 lg:sticky lg:top-24 rounded-xl bg-white border border-[#E2E3DF] p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E3DF]">
            <h2 className="font-display text-sm font-bold text-[#202120]">
              A4 Print Sheets ({visiblePages.length}/{data.pages.length})
            </h2>
            <span className="font-mono tabular-nums text-[11px] text-[#6B6E6C]">
              794×1123 px
            </span>
          </div>

          <div className="mt-3 space-y-1.5">
            {data.pages.map((page) => (
              <div
                key={page.id}
                className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                  page.visible
                    ? 'bg-[#F6F6F4] text-[#202120]'
                    : 'bg-transparent text-[#8B8E8C] opacity-65'
                }`}
              >
                <a
                  href={`#sheet-${page.id}`}
                  className="flex items-center gap-2.5 min-w-0 flex-1 hover:text-[#3A6B6E]"
                >
                  <span className="font-mono tabular-nums font-semibold text-[#3A6B6E]">
                    {page.numberLabel}
                  </span>
                  <span className="truncate font-medium">{page.title}</span>
                </a>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditPage(page.id)}
                    title={`Edit ${page.title}`}
                    className="p-1.5 rounded hover:bg-black/5 text-[#5A5D5B] hover:text-[#202120] cursor-pointer"
                    aria-label={`Edit ${page.title}`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onTogglePageVisibility(page.id)}
                    title={page.visible ? 'Hide from PDF export' : 'Include in PDF export'}
                    className="p-1.5 rounded hover:bg-black/5 text-[#5A5D5B] hover:text-[#202120] cursor-pointer"
                    aria-label={page.visible ? `Hide ${page.title}` : `Show ${page.title}`}
                  >
                    {page.visible ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-[#E2E3DF] space-y-2.5">
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={isExporting || visiblePages.length === 0}
              className="w-full py-2.5 px-4 rounded-lg bg-[#3A6B6E] hover:bg-[#2F595C] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Generating PDF...' : 'Download Multi-Page PDF'}
            </button>
            <button
              type="button"
              onClick={onPrintPdf}
              disabled={visiblePages.length === 0}
              className="w-full py-2 px-4 rounded-lg border border-[#D4D6D1] bg-white hover:bg-[#F6F6F4] text-[#202120] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print / Browser Vector PDF
            </button>
          </div>
        </aside>

        {/* Main Canvas Area */}
        <div className="lg:col-span-9 flex flex-col items-center">
          <div className="w-full flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E2E3DF]">
            <p className="text-sm text-[#4B4E4C]">
              Exact A4 artboards migrated from your HTML sheets. Click any image to inspect full
              resolution, or toggle pages on the left before exporting.
            </p>
            <div className="flex items-center gap-1 p-1 bg-[#E9EAE6] rounded-lg shrink-0">
              {ZOOM_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setZoom(opt.value)}
                  className={`px-2.5 py-1 text-xs font-mono tabular-nums font-medium rounded-md transition-colors cursor-pointer ${
                    zoom === opt.value
                      ? 'bg-white text-[#202120] shadow-sm'
                      : 'text-[#5A5D5B] hover:text-[#202120]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {visiblePages.length === 0 ? (
            <div className="w-full rounded-xl bg-white border border-[#E2E3DF] p-12 text-center">
              <p className="text-sm text-[#5A5D5B]">
                All pages are currently hidden. Enable at least one page in the sidebar to preview
                and export.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-10 w-full overflow-x-auto pb-12">
              {visiblePages.map((page) => (
                <div
                  key={page.id}
                  id={`sheet-${page.id}`}
                  className="flex flex-col items-center"
                >
                  <div
                    className="flex items-center justify-between w-full mb-2 text-xs text-[#5A5D5B]"
                    style={{ maxWidth: 794 * zoom }}
                  >
                    <span className="font-mono tabular-nums font-semibold">
                      Sheet {page.numberLabel} · {page.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => onEditPage(page.id)}
                      className="text-[#3A6B6E] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  </div>
                  <div
                    style={{
                      width: 794 * zoom,
                      height: 1123 * zoom,
                    }}
                    className="relative rounded-md shadow-[0_12px_36px_rgba(0,0,0,0.12)] border border-black/10 overflow-hidden bg-white"
                  >
                    <div
                      style={{
                        width: 794,
                        height: 1123,
                        transform: `scale(${zoom})`,
                        transformOrigin: 'top left',
                      }}
                    >
                      <RenderA4Page
                        data={data}
                        pageId={page.id}
                        onInspectFigure={onInspectFigure}
                        showEmptyHints
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
