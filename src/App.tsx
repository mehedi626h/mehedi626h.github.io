import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  FileJson,
  FileText,
  FileUp,
  LayoutGrid,
  Moon,
  Pencil,
  Printer,
  Sun,
} from 'lucide-react';
import { RenderA4Page } from './components/A4Pages';
import { A4SheetsView } from './components/A4SheetsView';
import { EditStudioView } from './components/EditStudioView';
import { ImportPdfModal } from './components/ImportPdfModal';
import { LightboxModal } from './components/LightboxModal';
import { ShowcaseView } from './components/ShowcaseView';
import { DEFAULT_PORTFOLIO } from './data/defaultPortfolio';
import { FigureItem, PageId, ParsedPdfCandidate, PortfolioData } from './types/portfolio';
import { exportPortfolioJson, exportPortfolioToPdf } from './utils/pdfExport';

const STORAGE_KEY = 'mehedi_engineering_portfolio_v2';
const THEME_KEY = 'mehedi_theme';

const IS_PUBLIC_SITE =
  import.meta.env.VITE_PUBLIC_SHOWCASE === 'true' ||
  (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io'));

type WorkspaceMode = 'showcase' | 'a4' | 'edit';

function compressPortraitFile(file: File, maxSize = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function stripEmDashes<T>(value: T): T {
  if (typeof value === 'string') {
    return value.replace(/\s*—\s*/g, ', ') as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripEmDashes(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = k === 'src' || k === 'photoUrl' || k === 'customQrImage' || k === 'qrUrl' || k === 'url' ? v : stripEmDashes(v);
    }
    return out as T;
  }
  return value;
}

function loadInitialPortfolio(): PortfolioData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO;
    const parsed = JSON.parse(raw) as PortfolioData;
    if (parsed && parsed.profile && Array.isArray(parsed.pages)) {
      if (!parsed.profile.photoUrl) {
        parsed.profile.photoUrl = DEFAULT_PORTFOLIO.profile.photoUrl;
      }
      if (parsed.vesaProject?.sectionLabel === '02 — Project 01' || parsed.vesaProject?.sectionLabel === '01 — Featured Project') {
        parsed.vesaProject.sectionLabel = DEFAULT_PORTFOLIO.vesaProject.sectionLabel;
      }
      if (parsed.freelancePageA?.sectionLabel === '03 — Freelance Work' || parsed.freelancePageA?.sectionLabel === '02 — Freelance Work') {
        parsed.freelancePageA.sectionLabel = DEFAULT_PORTFOLIO.freelancePageA.sectionLabel;
      }
      if (parsed.freelancePageB?.sectionLabel === '04 — Freelance Work') {
        parsed.freelancePageB.sectionLabel = '';
        if (parsed.freelancePageB.title === 'Freelance Projects') {
          parsed.freelancePageB.title = '';
        }
      }
      if (parsed.simulationsProject?.sectionLabel === '05 — Self-Learning' || parsed.simulationsProject?.sectionLabel === '03 — Self-Learning') {
        parsed.simulationsProject.sectionLabel = DEFAULT_PORTFOLIO.simulationsProject.sectionLabel;
      }
      if (parsed.simulationsProject?.title === 'Simulation Studies — CFD, FEA & Thermal') {
        parsed.simulationsProject.title = DEFAULT_PORTFOLIO.simulationsProject.title;
      }
      if (parsed.fsaeProject?.sectionLabel === '06 — FSAE' || parsed.fsaeProject?.sectionLabel === '04 — FSAE') {
        parsed.fsaeProject.sectionLabel = DEFAULT_PORTFOLIO.fsaeProject.sectionLabel;
      }
      if (parsed.fsaeProject?.title === 'Formula SAE — Chassis, Bodywork & Suspension') {
        parsed.fsaeProject.title = DEFAULT_PORTFOLIO.fsaeProject.title;
      }
      if (parsed.productDesignProject?.sectionLabel === '07 — Product Design' || parsed.productDesignProject?.sectionLabel === '05 — Product Design') {
        parsed.productDesignProject.sectionLabel = DEFAULT_PORTFOLIO.productDesignProject.sectionLabel;
      }
      if (parsed.credentials?.sectionLabel === '08 — Background' || parsed.credentials?.sectionLabel === '06 — Background') {
        parsed.credentials.sectionLabel = DEFAULT_PORTFOLIO.credentials.sectionLabel;
      }
      // Fix swapped Project C (silicone grip) render & mesh images from earlier defaults
      const gripProj = parsed.freelancePageB?.projects?.find((p) => p.id === 'fl-grip');
      if (gripProj && gripProj.figures?.length >= 3) {
        const fig1 = gripProj.figures[0];
        const fig3 = gripProj.figures[2];
        if (
          fig1?.src?.includes('a435ad0b7a834148a36f8e3b75b24151') &&
          fig3?.src?.includes('74d1f56c63995f9d2eba067cbff447c7')
        ) {
          gripProj.figures[0] = {
            ...fig1,
            src: DEFAULT_PORTFOLIO.freelancePageB.projects[0].figures[0].src,
            fit: 'contain',
            bg: '#FFFFFF',
          };
          gripProj.figures[2] = {
            ...fig3,
            src: DEFAULT_PORTFOLIO.freelancePageB.projects[0].figures[2].src,
            alt: DEFAULT_PORTFOLIO.freelancePageB.projects[0].figures[2].alt,
            caption: DEFAULT_PORTFOLIO.freelancePageB.projects[0].figures[2].caption,
            fit: 'contain',
            bg: '#F4F3EF',
          };
        } else if (
          gripProj.figures[2]?.src?.includes('a435ad0b7a834148a36f8e3b75b24151') &&
          gripProj.figures[2]?.caption === 'Mesh / print-fit check'
        ) {
          gripProj.figures[2] = {
            ...gripProj.figures[2],
            alt: DEFAULT_PORTFOLIO.freelancePageB.projects[0].figures[2].alt,
            caption: DEFAULT_PORTFOLIO.freelancePageB.projects[0].figures[2].caption,
          };
        }
      }
      // Ensure full 16:9 simulation captures and Ansys/coilover figures are not cropped
      if (parsed.simulationsProject?.figures) {
        parsed.simulationsProject.figures = parsed.simulationsProject.figures.map((fig) => ({
          ...fig,
          fit: 'contain',
          bg: fig.bg || '#1A1A1A',
        }));
      }
      if (parsed.vesaProject?.heroFigure?.src?.includes('7bc14449')) {
        parsed.vesaProject.heroFigure.fit = 'contain';
        parsed.vesaProject.heroFigure.bg = '#232525';
      }
      if (parsed.vesaProject?.supportingFigures?.[0]?.src?.includes('638da402')) {
        parsed.vesaProject.supportingFigures[0].fit = 'contain';
        parsed.vesaProject.supportingFigures[0].bg = '#232525';
      }
      if (parsed.vesaProject && !parsed.vesaProject.posterFigure) {
        parsed.vesaProject.posterFigure = DEFAULT_PORTFOLIO.vesaProject.posterFigure;
      }
      if (parsed.fsaeProject) {
        if (parsed.fsaeProject.heroFigure?.src?.includes('6fc7fcdf')) {
          parsed.fsaeProject.heroFigure = {
            ...parsed.fsaeProject.heroFigure,
            caption: DEFAULT_PORTFOLIO.fsaeProject.heroFigure.caption,
            fit: 'contain',
            bg: DEFAULT_PORTFOLIO.fsaeProject.heroFigure.bg,
          };
        }
        if (parsed.fsaeProject.supportingFigures?.[0]?.src?.includes('0a0537e5')) {
          parsed.fsaeProject.supportingFigures[0] = {
            ...parsed.fsaeProject.supportingFigures[0],
            caption: DEFAULT_PORTFOLIO.fsaeProject.supportingFigures[0].caption,
            fit: 'contain',
            bg: DEFAULT_PORTFOLIO.fsaeProject.supportingFigures[0].bg,
          };
        }
        if (parsed.fsaeProject.supportingFigures?.[1]?.src?.includes('2fc01bfa')) {
          parsed.fsaeProject.supportingFigures[1] = {
            ...parsed.fsaeProject.supportingFigures[1],
            caption: DEFAULT_PORTFOLIO.fsaeProject.supportingFigures[1].caption,
            fit: 'contain',
            bg: DEFAULT_PORTFOLIO.fsaeProject.supportingFigures[1].bg,
          };
        }
        if (!parsed.fsaeProject.specs || parsed.fsaeProject.specs.length === 0) {
          parsed.fsaeProject.specs = DEFAULT_PORTFOLIO.fsaeProject.specs;
        }
        if (
          parsed.fsaeProject.disciplines?.length === 3 &&
          parsed.fsaeProject.disciplines[0] === 'SolidWorks'
        ) {
          parsed.fsaeProject.disciplines = DEFAULT_PORTFOLIO.fsaeProject.disciplines;
        }
        if (
          parsed.fsaeProject.description?.startsWith(
            'Design work on a Formula SAE vehicle: a triangulated tubular space-frame chassis',
          )
        ) {
          parsed.fsaeProject.description = DEFAULT_PORTFOLIO.fsaeProject.description;
        }
      }
      const manholeProj = parsed.freelancePageA?.projects?.find((p) => p.id === 'fl-infrapipe');
      const defaultManholeFigures = DEFAULT_PORTFOLIO.freelancePageA.projects[0].figures;
      if (manholeProj && Array.isArray(manholeProj.figures)) {
        for (const extra of defaultManholeFigures.slice(3)) {
          if (!manholeProj.figures.some((f) => f.src === extra.src)) {
            manholeProj.figures.push(extra);
          }
        }
        if (manholeProj.title === 'Manhole & Pipe-Fitting Prototyping') {
          manholeProj.title = DEFAULT_PORTFOLIO.freelancePageA.projects[0].title;
          manholeProj.clientLabel = DEFAULT_PORTFOLIO.freelancePageA.projects[0].clientLabel;
          manholeProj.disciplines = DEFAULT_PORTFOLIO.freelancePageA.projects[0].disciplines;
        }
      }
      const bikeProj = parsed.freelancePageA?.projects?.find((p) => p.id === 'fl-bike');
      if (bikeProj && bikeProj.title === 'Bike Part Reconstruction from 3D Scan') {
        bikeProj.title = DEFAULT_PORTFOLIO.freelancePageA.projects[1].title;
        bikeProj.clientLabel = DEFAULT_PORTFOLIO.freelancePageA.projects[1].clientLabel;
      }
      if (gripProj && gripProj.title === 'Custom Magnetic Silicone Grip') {
        gripProj.title = DEFAULT_PORTFOLIO.freelancePageB.projects[0].title;
        gripProj.disciplines = DEFAULT_PORTFOLIO.freelancePageB.projects[0].disciplines;
      }
      const coinsProj = parsed.freelancePageB?.projects?.find((p) => p.id === 'fl-coins');
      if (coinsProj && !coinsProj.disciplines?.some((d) => d === 'Remote Client')) {
        coinsProj.disciplines = DEFAULT_PORTFOLIO.freelancePageB.projects[1].disciplines;
      }
      return stripEmDashes(parsed);
    }
  } catch {
    // Fallback to default dataset
  }
  return DEFAULT_PORTFOLIO;
}

export default function App() {
  const [data, setData] = useState<PortfolioData>(() =>
    IS_PUBLIC_SITE ? DEFAULT_PORTFOLIO : loadInitialPortfolio(),
  );
  const [mode, setMode] = useState<WorkspaceMode>('showcase');
  const [editTab, setEditTab] = useState<PageId | 'order'>('cover');
  const [lightboxFigure, setLightboxFigure] = useState<FigureItem | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [exportProgress, setExportProgress] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const exportContainerRef = useRef<HTMLDivElement | null>(null);
  const [stagingPdfExport, setStagingPdfExport] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const handleUploadProfilePhoto = async (file: File) => {
    try {
      const dataUrl = await compressPortraitFile(file);
      setData((prev) => ({
        ...prev,
        profile: { ...prev.profile, photoUrl: dataUrl },
      }));
      setNotice('Updated profile photo.');
    } catch {
      setNotice('Could not read the selected image file.');
    }
  };

  const handleRemoveProfilePhoto = () => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, photoUrl: '' },
    }));
    setNotice('Removed profile photo.');
  };

  useEffect(() => {
    if (IS_PUBLIC_SITE) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const allFigures = useMemo<FigureItem[]>(() => {
    return [
      data.vesaProject.heroFigure,
      ...data.vesaProject.supportingFigures,
      data.vesaProject.drawingFigure,
      ...(data.vesaProject.posterFigure ? [data.vesaProject.posterFigure] : []),
      ...data.freelancePageA.projects.flatMap((p) => p.figures),
      ...data.freelancePageB.projects.flatMap((p) => p.figures),
      ...data.simulationsProject.figures,
      data.fsaeProject.heroFigure,
      ...data.fsaeProject.supportingFigures,
      ...data.productDesignProject.figures,
    ];
  }, [data]);

  const visiblePages = useMemo(() => data.pages.filter((p) => p.visible), [data.pages]);

  const handleNavJump = (sectionId: string) => {
    if (mode !== 'showcase') {
      setMode('showcase');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDownloadPdf = async () => {
    if (stagingPdfExport || visiblePages.length === 0) return;
    setStagingPdfExport(true);
    setExportProgress(`Preparing ${visiblePages.length} A4 pages...`);

    // Allow React to mount the off-screen staging A4 sheets cleanly
    await new Promise((r) => setTimeout(r, 120));

    try {
      const container = exportContainerRef.current;
      if (!container) throw new Error('PDF staging container unavailable.');
      const sheetNodes = Array.from(
        container.querySelectorAll<HTMLElement>('[data-pdf-sheet="true"]'),
      );
      await exportPortfolioToPdf(sheetNodes, data, (current, total) => {
        setExportProgress(`Rendering PDF page ${current} of ${total}...`);
      });
      setNotice('Downloaded multi-page A4 PDF successfully.');
    } catch (err) {
      setNotice(
        err instanceof Error ? `PDF export failed: ${err.message}` : 'PDF export failed.',
      );
    } finally {
      setStagingPdfExport(false);
      setExportProgress(null);
    }
  };

  const handlePrintVectorPdf = () => {
    window.print();
  };

  const handleApplyParsedPdf = (
    candidate: ParsedPdfCandidate,
    selectedFields: Record<string, boolean>,
  ) => {
    const ext = candidate.extracted;
    setData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        fullName: selectedFields.name && ext.name ? ext.name : prev.profile.fullName,
        name:
          selectedFields.name && ext.name ? ext.name.split(/\s+/)[0] : prev.profile.name,
        email: selectedFields.email && ext.email ? ext.email : prev.profile.email,
        phone: selectedFields.phone && ext.phone ? ext.phone : prev.profile.phone,
        linkedin:
          selectedFields.linkedin && ext.linkedin ? ext.linkedin : prev.profile.linkedin,
        websiteOrGithub:
          selectedFields.websiteOrGithub && ext.websiteOrGithub
            ? ext.websiteOrGithub
            : prev.profile.websiteOrGithub,
        institution:
          selectedFields.institution && ext.institution
            ? ext.institution
            : prev.profile.institution,
        degree: selectedFields.degree && ext.degree ? ext.degree : prev.profile.degree,
        location:
          selectedFields.location && ext.location ? ext.location : prev.profile.location,
        bio: selectedFields.bio && ext.bio ? ext.bio : prev.profile.bio,
      },
      credentials: {
        ...prev.credentials,
        tools:
          selectedFields.tools && ext.tools && ext.tools.length > 0
            ? Array.from(new Set([...prev.credentials.tools, ...ext.tools]))
            : prev.credentials.tools,
      },
    }));
    setMode('edit');
    setEditTab('cover');
    setNotice(`Imported selected fields from ${candidate.fileName}.`);
  };

  return (
    <>
      <div className="min-h-screen flex flex-col bg-[#F7F9FB] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-200 no-print">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-sm border-b border-[#E2E8F0] dark:border-slate-800/80 transition-colors duration-200">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
            <a
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                handleNavJump('overview');
              }}
              className="font-display text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap shrink-0"
            >
              Mehedi
            </a>

            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569] dark:text-slate-300">
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavJump('about');
                }}
                className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                About
              </a>
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavJump('projects');
                }}
                className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Projects
              </a>
              <a
                href="#experience"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavJump('experience');
                }}
                className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Experience
              </a>
              <a
                href="#skills"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavJump('skills');
                }}
                className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Skills
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavJump('contact');
                }}
                className="hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Contact
              </a>
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                className="h-9 px-3.5 rounded-lg bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 hover:bg-[#F8FAFC] dark:hover:bg-slate-800 text-xs font-semibold text-[#0F172A] dark:text-slate-100 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {darkMode ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#0F766E]" />
                    <span>Dark</span>
                  </>
                )}
              </button>

              {!IS_PUBLIC_SITE && (
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={stagingPdfExport}
                  className="px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {exportProgress ? 'Exporting...' : 'Download PDF'}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Workspace Toolbar (AI Studio only — hidden on live GitHub Pages site) */}
        {!IS_PUBLIC_SITE && (
          <div className="bg-[#EFEFEA] border-b border-[#E2E3DF]">
            <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#E2E3DF] rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('showcase')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === 'showcase'
                      ? 'bg-white text-[#202120] shadow-sm'
                      : 'text-[#5A5D5B] hover:text-[#202120]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Web Showcase
                </button>
                <button
                  type="button"
                  onClick={() => setMode('a4')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === 'a4'
                      ? 'bg-white text-[#202120] shadow-sm'
                      : 'text-[#5A5D5B] hover:text-[#202120]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  A4 Print Sheets ({visiblePages.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMode('edit')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === 'edit'
                      ? 'bg-white text-[#202120] shadow-sm'
                      : 'text-[#5A5D5B] hover:text-[#202120]'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Studio
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setImportOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#D4D6D1] hover:bg-[#F8F8F6] text-xs font-semibold text-[#202120] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileUp className="w-3.5 h-3.5 text-[#3A6B6E]" />
                  Import PDF / JSON
                </button>
                <button
                  type="button"
                  onClick={handlePrintVectorPdf}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#D4D6D1] hover:bg-[#F8F8F6] text-xs font-semibold text-[#202120] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[#5A5D5B]" />
                  Print Vector PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportPortfolioJson(data);
                    setNotice('Exported portfolio JSON backup.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#D4D6D1] hover:bg-[#F8F8F6] text-xs font-semibold text-[#202120] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5 text-[#5A5D5B]" />
                  Export JSON
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Status Feedback Toast */}
        {(exportProgress || notice) && (
          <div className="fixed bottom-5 right-5 z-40 rounded-lg bg-[#242626] text-white px-4 py-2.5 text-xs font-medium shadow-xl border border-white/15">
            {exportProgress || notice}
          </div>
        )}

        {/* Active Workspace View */}
        <main className="flex-1">
          {(IS_PUBLIC_SITE || mode === 'showcase') && (
            <ShowcaseView
              data={data}
              onInspectFigure={setLightboxFigure}
              onSwitchToA4={() => setMode('a4')}
              onEditSection={(tab) => {
                setEditTab(tab);
                setMode('edit');
              }}
              publicMode={IS_PUBLIC_SITE}
              darkMode={darkMode}
              onUploadPhoto={handleUploadProfilePhoto}
              onRemovePhoto={handleRemoveProfilePhoto}
            />
          )}

          {!IS_PUBLIC_SITE && mode === 'a4' && (
            <A4SheetsView
              data={data}
              onTogglePageVisibility={(pageId) =>
                setData((prev) => ({
                  ...prev,
                  pages: prev.pages.map((p) =>
                    p.id === pageId ? { ...p, visible: !p.visible } : p,
                  ),
                }))
              }
              onEditPage={(pageId) => {
                setEditTab(pageId);
                setMode('edit');
              }}
              onInspectFigure={setLightboxFigure}
              onDownloadPdf={handleDownloadPdf}
              onPrintPdf={handlePrintVectorPdf}
              isExporting={stagingPdfExport}
            />
          )}

          {!IS_PUBLIC_SITE && mode === 'edit' && (
            <EditStudioView
              data={data}
              activeTab={editTab}
              onChangeTab={setEditTab}
              onChange={setData}
              onResetDefaults={() => {
                setData(DEFAULT_PORTFOLIO);
                setNotice('Restored original imported portfolio pages.');
              }}
            />
          )}
        </main>
      </div>

      {/* Off-screen staging area rendered only during direct PDF capture */}
      {!IS_PUBLIC_SITE && stagingPdfExport && (
        <div
          ref={exportContainerRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '-12000px',
            top: 0,
            width: 794,
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          {visiblePages.map((page) => (
            <div key={page.id} data-pdf-sheet="true" style={{ width: 794, height: 1123 }}>
              <RenderA4Page data={data} pageId={page.id} />
            </div>
          ))}
        </div>
      )}

      {/* Print-only Vector A4 Sheets for window.print() */}
      {!IS_PUBLIC_SITE && (
        <div className="print-only-container" aria-hidden="true">
          {visiblePages.map((page) => (
            <div key={page.id} className="print-sheet-wrapper">
              <RenderA4Page data={data} pageId={page.id} />
            </div>
          ))}
        </div>
      )}

      <LightboxModal
        figure={lightboxFigure}
        allFigures={allFigures}
        onClose={() => setLightboxFigure(null)}
        onSelect={setLightboxFigure}
      />

      {!IS_PUBLIC_SITE && (
        <ImportPdfModal
          open={importOpen}
          onClose={() => setImportOpen(false)}
          onApplyParsedPdf={handleApplyParsedPdf}
          onApplyFullRestore={(restored) => {
            setData(restored);
            setNotice('Restored full portfolio data from imported snapshot.');
          }}
        />
      )}
    </>
  );
}
