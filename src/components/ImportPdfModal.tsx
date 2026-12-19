import React, { useState } from 'react';
import { CheckCircle2, FileUp, FileJson, X } from 'lucide-react';
import { ParsedPdfCandidate, PortfolioData } from '../types/portfolio';
import { parseImportedPdf } from '../utils/pdfImport';

interface ImportPdfModalProps {
  open: boolean;
  onClose: () => void;
  onApplyParsedPdf: (candidate: ParsedPdfCandidate, selectedFields: Record<string, boolean>) => void;
  onApplyFullRestore: (portfolio: PortfolioData) => void;
}

export function ImportPdfModal({
  open,
  onClose,
  onApplyParsedPdf,
  onApplyFullRestore,
}: ImportPdfModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [candidate, setCandidate] = useState<ParsedPdfCandidate | null>(null);
  const [selectedFields, setSelectedFields] = useState<Record<string, boolean>>({
    name: true,
    email: true,
    phone: true,
    linkedin: true,
    websiteOrGithub: true,
    institution: true,
    degree: true,
    location: true,
    bio: true,
    tools: true,
  });

  if (!open) return null;

  const handleFile = async (file: File) => {
    setError(null);
    setLoading(true);
    try {
      if (file.name.toLowerCase().endsWith('.json')) {
        const text = await file.text();
        const parsed = JSON.parse(text) as PortfolioData;
        if (!parsed || !parsed.profile || !parsed.pages) {
          throw new Error('This JSON file does not match the portfolio data schema.');
        }
        onApplyFullRestore(parsed);
        onClose();
        return;
      }

      const result = await parseImportedPdf(file);
      setCandidate(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read this file.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const extractedEntries = candidate
    ? (
        [
          ['name', 'Name', candidate.extracted.name],
          ['email', 'Email', candidate.extracted.email],
          ['phone', 'Phone', candidate.extracted.phone],
          ['linkedin', 'LinkedIn', candidate.extracted.linkedin],
          ['websiteOrGithub', 'Website / GitHub', candidate.extracted.websiteOrGithub],
          ['institution', 'Institution', candidate.extracted.institution],
          ['degree', 'Degree', candidate.extracted.degree],
          ['location', 'Location', candidate.extracted.location],
          ['bio', 'Bio / Summary', candidate.extracted.bio],
          [
            'tools',
            'Detected Software / Tools',
            candidate.extracted.tools?.join(', '),
          ],
        ] as const
      ).filter(([, , val]) => Boolean(val))
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Import PDF or JSON Portfolio"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-white border border-[#E2E3DF] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E3DF]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#202120]">
              Import from PDF or JSON
            </h2>
            <p className="text-xs text-[#5A5D5B] mt-0.5">
              Extract contact details, bio, education, and CAD/FEA tools from any PDF resume/portfolio, or restore a previously exported portfolio PDF/JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#F1F2EE] text-[#5A5D5B] cursor-pointer"
            aria-label="Close import modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            className="flex flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed border-[#C7CBC6] bg-[#F8F8F6] hover:border-[#3A6B6E] hover:bg-[#F1F6F6] p-8 text-center transition-colors cursor-pointer"
          >
            <FileUp className="w-8 h-8 text-[#3A6B6E]" />
            <div className="text-sm font-semibold text-[#202120]">
              {loading ? 'Parsing PDF pages...' : 'Drop a PDF or JSON file here, or click to browse'}
            </div>
            <div className="text-xs text-[#6B6E6C]">
              Supports multi-page PDFs (parsed locally in your browser) and portfolio backup `.json`
            </div>
            <input
              type="file"
              accept=".pdf,.json,application/pdf,application/json"
              onChange={handleInputChange}
              className="sr-only"
            />
          </label>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          {candidate && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F1F6F6] border border-[#C6DCDC] px-4 py-3">
                <div className="flex items-center gap-2.5 text-xs font-medium text-[#1E4447]">
                  <CheckCircle2 className="w-4 h-4 text-[#3A6B6E] shrink-0" />
                  <span>
                    Parsed <strong>{candidate.fileName}</strong> ({candidate.pageCount} page
                    {candidate.pageCount === 1 ? '' : 's'})
                  </span>
                </div>
                {candidate.hasEmbeddedBackup && candidate.embeddedPortfolio && (
                  <button
                    type="button"
                    onClick={() => {
                      onApplyFullRestore(candidate.embeddedPortfolio!);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-md bg-[#3A6B6E] hover:bg-[#2F595C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileJson className="w-3.5 h-3.5" />
                    Restore Full Portfolio Snapshot
                  </button>
                )}
              </div>

              {extractedEntries.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#202120]">
                    Select fields to import into your portfolio:
                  </div>
                  <div className="divide-y divide-[#E2E3DF] border border-[#E2E3DF] rounded-lg">
                    {extractedEntries.map(([key, label, value]) => (
                      <label
                        key={key}
                        className="flex items-start gap-3 px-4 py-2.5 text-xs hover:bg-[#F8F8F6] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(selectedFields[key])}
                          onChange={(e) =>
                            setSelectedFields((prev) => ({
                              ...prev,
                              [key]: e.target.checked,
                            }))
                          }
                          className="mt-0.5 accent-[#3A6B6E]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-[#202120]">{label}</div>
                          <div className="text-[#5A5D5B] break-words mt-0.5">{value}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#5A5D5B]">
                  No structured contact fields were matched automatically. Review the extracted text below to copy details manually.
                </p>
              )}

              <div>
                <div className="text-xs font-semibold text-[#202120] mb-1.5">
                  Extracted PDF Text Preview
                </div>
                <pre className="rounded-lg border border-[#E2E3DF] bg-[#F8F8F6] p-3 text-[11px] font-mono text-[#4B4E4C] max-h-36 overflow-y-auto whitespace-pre-wrap">
                  {candidate.rawTextPreview || '(No selectable text found in this PDF; it may be rasterized images.)'}
                </pre>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#E2E3DF] bg-[#F8F8F6]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#D4D6D1] bg-white hover:bg-[#F1F2EE] text-xs font-semibold text-[#202120] cursor-pointer"
          >
            Cancel
          </button>
          {candidate && extractedEntries.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onApplyParsedPdf(candidate, selectedFields);
                onClose();
              }}
              className="px-4 py-2 rounded-lg bg-[#3A6B6E] hover:bg-[#2F595C] text-white text-xs font-semibold cursor-pointer"
            >
              Apply Selected Fields
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
