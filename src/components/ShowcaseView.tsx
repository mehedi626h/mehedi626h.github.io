import React, { useState } from 'react';
import {
  ArrowDownRight,
  Camera,
  Check,
  Copy,
  FileText,
  Globe,
  Linkedin,
  Mail,
  Pencil,
  Send,
  Trash2,
} from 'lucide-react';
import { FigureItem, PageId, PortfolioData } from '../types/portfolio';
import { HoneycombCanvas } from './HoneycombCanvas';

interface ShowcaseViewProps {
  data: PortfolioData;
  onInspectFigure: (figure: FigureItem) => void;
  onSwitchToA4: () => void;
  onEditSection: (tab: PageId) => void;
  publicMode?: boolean;
  darkMode?: boolean;
  onUploadPhoto?: (file: File) => void;
  onRemovePhoto?: () => void;
}

const MARQUEE_TOOLS = [
  'MATLAB',
  'Python',
  'ANSYS SpaceClaim',
  'ANSYS Mechanical',
  'ANSYS Fluent',
  'SolidWorks',
  'Autodesk Fusion 360',
  'KeyShot',
  'COMSOL',
  'Blender',
  'Meshmixer',
  'Power BI',
  'Excel',
  'SSMS',
];

function UnboxedMeta({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#64748B] dark:text-slate-400">
      {items.map((item, i) => (
        <React.Fragment key={`${item}-${i}`}>
          {i > 0 && (
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-600">
              ·
            </span>
          )}
          <span>{item}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

export function ShowcaseView({
  data,
  onInspectFigure,
  onSwitchToA4,
  onEditSection,
  publicMode = false,
  darkMode = false,
  onUploadPhoto,
  onRemovePhoto,
}: ShowcaseViewProps) {
  const {
    profile,
    experience,
    vesaProject,
    freelancePageA,
    freelancePageB,
    simulationsProject,
    fsaeProject,
    productDesignProject,
    credentials,
  } = data;

  const allFreelance = [...freelancePageA.projects, ...freelancePageB.projects];
  const [freelanceFilter, setFreelanceFilter] = useState<string>('all');

  const visibleFreelance =
    freelanceFilter === 'all'
      ? allFreelance
      : allFreelance.filter((p) => p.id === freelanceFilter);

  const heroDisplayName = (profile.fullName || profile.name).replace(/^Md\.\s*/i, '');
  const shortFirstName = heroDisplayName.trim().split(/\s+/)[0] || 'Mehedi';

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [draftPrepared, setDraftPrepared] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUploadPhoto) {
      onUploadPhoto(file);
    }
    e.target.value = '';
  };

  const handleCopyEmail = async () => {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const formatDraftBody = () => {
    const sender = [contactName.trim(), contactEmail.trim() ? `<${contactEmail.trim()}>` : '']
      .filter(Boolean)
      .join(' ');
    return `${contactMessage.trim()}\n\n--\nFrom: ${sender || 'Portfolio visitor'}`;
  };

  const handlePrepareEmail = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError('Please enter your name, email, and message.');
      setDraftPrepared(false);
      return;
    }
    setContactError(null);
    const subject =
      contactSubject.trim() || `Portfolio Inquiry from ${contactName.trim()}`;
    const body = formatDraftBody();
    const mailtoUrl = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const link = document.createElement('a');
    link.href = mailtoUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDraftPrepared(true);
    setCopiedDraft(false);
  };

  const handleCopyDraft = async () => {
    const subject =
      contactSubject.trim() || `Portfolio Inquiry from ${contactName.trim() || 'Visitor'}`;
    const fullText = `To: ${profile.email}\nSubject: ${subject}\n\n${formatDraftBody()}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const stripProtocol = (url: string) =>
    url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

  const toHref = (url: string) => (url.startsWith('http') ? url : `https://${url}`);

  return (
    <div className="w-full">
      {/* Section 1: Dynamic Honeycomb Engineering Hero */}
      <section
        id="overview"
        className="relative overflow-hidden bg-[#F7F9FB] dark:bg-[#0B1120] border-b border-[#E2E8F0] dark:border-slate-800/80 min-h-[clamp(480px,74vh,640px)] flex flex-col justify-between transition-colors duration-200"
      >
        {/* Interactive Honeycomb Background Canvas */}
        <HoneycombCanvas darkMode={darkMode} />

        {/* Hero Main Content */}
        <div className="relative z-10 max-w-[1200px] w-full mx-auto px-6 lg:px-10 py-10 lg:py-14 flex-1 flex items-center">
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-8 sm:gap-6 lg:gap-12">
            {/* Left Copy Column */}
            <div className="w-full sm:flex-1 min-w-0 flex flex-col items-start">
              <div className="text-[13px] font-semibold tracking-tight text-[#0D9488] dark:text-[#2DD4BF]">
                RUET · {profile.location}
              </div>

              <h1
                className="font-display font-extrabold tracking-[-0.03em] text-[#0F172A] dark:text-white text-[clamp(2rem,4.2vw,3.35rem)] leading-[1.06] mt-2.5"
                style={{ textWrap: 'balance' }}
              >
                {heroDisplayName}
              </h1>

              <p className="text-[15px] md:text-[17px] text-[#334155] dark:text-slate-300 mt-3.5 leading-[1.5] font-medium max-w-[38ch]">
                Materials Science &amp; Engineering Student
                <br />
                <span className="text-[#475569] dark:text-slate-400">
                  | FEA/CFD &amp; CAD Optimization Engineer
                </span>
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-7">
                <a
                  href="#projects"
                  className="px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 shadow-sm"
                >
                  <span>View Projects</span>
                  <ArrowDownRight className="w-4 h-4" />
                </a>
                <a
                  href="#contact"
                  className="px-5 py-2.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-[#CBD5E1] dark:border-slate-700 hover:bg-[#F8FAFC] dark:hover:bg-slate-800 text-[#0F172A] dark:text-slate-100 text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  <span>Contact</span>
                </a>
              </div>

              {!publicMode && (
                <div className="flex flex-wrap items-center gap-3.5 mt-5 text-xs font-medium text-[#64748B] dark:text-slate-400">
                  <button
                    type="button"
                    onClick={onSwitchToA4}
                    className="inline-flex items-center gap-1.5 hover:text-[#0D9488] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View A4 Print Sheets</span>
                  </button>
                  <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-700">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => onEditSection('cover')}
                    className="inline-flex items-center gap-1.5 hover:text-[#0D9488] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                </div>
              )}
            </div>

            {/* Right Circular Portrait Frame with Upload Option */}
            <div className="shrink-0 flex flex-col items-center justify-center gap-2.5">
              <div className="relative p-2.5 md:p-3.5 rounded-full border border-[#0D9488]/20 dark:border-teal-400/20">
                {!publicMode ? (
                  <label
                    title={
                      profile.photoUrl
                        ? 'Click to change profile picture'
                        : 'Click to upload circular profile picture'
                    }
                    className="group relative w-[195px] h-[195px] sm:w-[205px] sm:h-[205px] md:w-[240px] md:h-[240px] lg:w-[280px] lg:h-[280px] rounded-full border-2 border-[#0D9488] dark:border-teal-400 overflow-hidden flex items-center justify-center cursor-pointer transition-transform duration-300 hover:scale-[1.01] bg-[#F1F5F7] dark:bg-slate-900"
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="sr-only"
                    />
                    {profile.photoUrl ? (
                      <>
                        <img
                          src={profile.photoUrl}
                          alt={profile.fullName || profile.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-[50%_18%]"
                        />
                        <div className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 text-white">
                          <Camera className="w-5 h-5" />
                          <span className="text-xs font-semibold">Change photo</span>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full portrait-grid-bg flex flex-col items-center justify-center gap-1.5 md:gap-2.5 px-4 text-center select-none">
                        <svg
                          viewBox="0 0 120 120"
                          className="w-14 h-14 md:w-20 md:h-20 lg:w-[88px] lg:h-[88px] text-[#334155] dark:text-slate-400"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle
                            cx="60"
                            cy="44"
                            r="22"
                            stroke="#0D9488"
                            strokeWidth="1.5"
                            strokeDasharray="4 4"
                            opacity="0.7"
                          />
                          <circle
                            cx="60"
                            cy="44"
                            r="15"
                            stroke="currentColor"
                            strokeWidth="2.2"
                          />
                          <path
                            d="M30 96c0-16.5 13.4-28 30-28s30 11.5 30 28"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="px-3 py-1 rounded border border-[#CBD5E1] dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 font-mono text-[9.5px] md:text-[10.5px] font-semibold tracking-[0.14em] text-[#334155] dark:text-slate-200 uppercase">
                          PROFILE_PHOTO
                        </div>
                        <span className="text-[9.5px] md:text-[10.5px] leading-tight text-[#64748B] dark:text-slate-400">
                          Click to upload circular portrait
                        </span>
                      </div>
                    )}
                  </label>
                ) : (
                  <div className="relative w-[195px] h-[195px] sm:w-[205px] sm:h-[205px] md:w-[240px] md:h-[240px] lg:w-[280px] lg:h-[280px] rounded-full border-2 border-[#0D9488] dark:border-teal-400 overflow-hidden flex items-center justify-center bg-[#F1F5F7] dark:bg-slate-900">
                    {profile.photoUrl ? (
                      <img
                        src={profile.photoUrl}
                        alt={profile.fullName || profile.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-[50%_18%]"
                      />
                    ) : (
                      <div className="w-full h-full portrait-grid-bg flex flex-col items-center justify-center gap-1.5 md:gap-2.5 px-4 text-center select-none">
                        <svg
                          viewBox="0 0 120 120"
                          className="w-14 h-14 md:w-20 md:h-20 lg:w-[88px] lg:h-[88px] text-[#334155] dark:text-slate-400"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle
                            cx="60"
                            cy="44"
                            r="22"
                            stroke="#0D9488"
                            strokeWidth="1.5"
                            strokeDasharray="4 4"
                            opacity="0.7"
                          />
                          <circle
                            cx="60"
                            cy="44"
                            r="15"
                            stroke="currentColor"
                            strokeWidth="2.2"
                          />
                          <path
                            d="M30 96c0-16.5 13.4-28 30-28s30 11.5 30 28"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="px-3 py-1 rounded border border-[#CBD5E1] dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 font-mono text-[9.5px] md:text-[10.5px] font-semibold tracking-[0.14em] text-[#334155] dark:text-slate-200 uppercase">
                          PROFILE_PHOTO
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Subtle photo action strip inside AI Studio */}
              {!publicMode && profile.photoUrl && onRemovePhoto && (
                <button
                  type="button"
                  onClick={onRemovePhoto}
                  className="text-[11px] font-medium text-[#64748B] hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Remove photo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Rolling Software Marquee Strip */}
        <div className="relative z-10 w-full max-w-[1200px] mx-auto px-6 lg:px-10 pb-6">
          <div className="border-t border-[#E2E8F0] dark:border-slate-800/80 pt-5 marquee-container marquee-mask overflow-hidden">
            <div className="marquee-track">
              {[...MARQUEE_TOOLS, ...MARQUEE_TOOLS].map((tool, i) => (
                <div
                  key={`${tool}-${i}`}
                  className="inline-flex items-center gap-2 pr-9 sm:pr-11 text-[13px] font-semibold text-[#1E293B] dark:text-slate-200 whitespace-nowrap"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block w-1.5 h-1.5 rotate-45 bg-[#0D9488] dark:bg-[#2DD4BF] shrink-0"
                  />
                  <span>{tool}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: About */}
      <section
        id="about"
        className="bg-white dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-slate-800/80 scroll-mt-16 transition-colors duration-200"
      >
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                About Me
              </h2>
              <p className="text-sm text-[#0D9488] dark:text-[#2DD4BF] font-medium mt-1.5">
                {profile.degree}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                {profile.institution} · {profile.graduationWindow}
              </p>
            </div>
            <div className="lg:col-span-8">
              <p className="text-[15.5px] leading-[1.72] text-[#334155] dark:text-slate-300 text-justify">
                {profile.bio}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Featured Engineering Case Studies (VESA + FSAE + Freelance) */}
      <section
        id="projects"
        className="max-w-[1200px] mx-auto px-6 lg:px-10 py-16 lg:py-20 scroll-mt-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 pb-8 border-b border-[#E2E8F0] dark:border-slate-800">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            <span className="text-[#0D9488] dark:text-[#2DD4BF] mr-2.5">01.</span>
            Featured Engineering Case Studies
          </h2>
          {!publicMode && (
            <button
              type="button"
              onClick={() => onEditSection('vesa')}
              className="text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF] hover:opacity-80 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Case Studies
            </button>
          )}
        </div>

        {/* Project 1: VESA Topology Optimization */}
        <article className="mt-10 pb-14 border-b border-[#E2E8F0] dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <UnboxedMeta items={vesaProject.disciplines} />
              <h3 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white mt-2 leading-snug">
                {vesaProject.title}
              </h3>
              <p className="text-[15px] leading-[1.68] text-[#475569] dark:text-slate-300 mt-4 text-justify">
                {vesaProject.description}
              </p>

              <div className="grid grid-cols-3 gap-3 mt-6">
                {vesaProject.metrics.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 px-3.5 py-3"
                  >
                    <div className="font-mono tabular-nums text-xl font-bold text-[#0D9488] dark:text-[#2DD4BF]">
                      {m.value}
                    </div>
                    <div className="text-[11px] font-semibold text-[#0F172A] dark:text-slate-100 mt-0.5 leading-tight">
                      {m.label}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                      {m.sublabel}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {/* Row 1: Matched Ansys Topology & Deformation Plots */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[vesaProject.heroFigure, vesaProject.supportingFigures[0]]
                  .filter((fig): fig is FigureItem => Boolean(fig))
                  .map((fig) => (
                    <div key={fig.id} className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => onInspectFigure(fig)}
                        className="w-full aspect-[1907/1014] rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-slate-800 block cursor-zoom-in hover:opacity-95 transition-opacity"
                        style={{ backgroundColor: fig.bg || '#232525' }}
                      >
                        <img
                          src={fig.src}
                          alt={fig.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </button>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 mt-2 leading-snug">
                        {fig.caption}
                      </p>
                    </div>
                  ))}
              </div>

              {/* Row 2: Prototype + Engineering Drawing paired with Portrait RUET Poster */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div className="flex flex-col gap-4">
                  {vesaProject.supportingFigures.slice(1).map((fig) => (
                    <div key={fig.id} className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => onInspectFigure(fig)}
                        className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-slate-800 block cursor-zoom-in hover:opacity-95 transition-opacity"
                        style={{ backgroundColor: fig.bg || '#F4F3EF' }}
                      >
                        <img
                          src={fig.src}
                          alt={fig.alt}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full ${
                            fig.fit === 'contain' ? 'object-contain' : 'object-cover'
                          }`}
                        />
                      </button>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 mt-2 leading-snug">
                        {fig.caption}
                      </p>
                    </div>
                  ))}
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => onInspectFigure(vesaProject.drawingFigure)}
                      className="w-full aspect-[2576/1821] rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-slate-800 block cursor-zoom-in hover:opacity-95 transition-opacity"
                      style={{ backgroundColor: vesaProject.drawingFigure.bg || '#EFEEE7' }}
                    >
                      <img
                        src={vesaProject.drawingFigure.src}
                        alt={vesaProject.drawingFigure.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </button>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-2 leading-snug">
                      {vesaProject.drawingFigure.caption}
                    </p>
                  </div>
                </div>

                {vesaProject.posterFigure && (
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => onInspectFigure(vesaProject.posterFigure!)}
                      className="w-full aspect-[3179/4494] rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-slate-800 block cursor-zoom-in hover:opacity-95 transition-opacity"
                      style={{ backgroundColor: vesaProject.posterFigure.bg || '#F4F3EF' }}
                    >
                      <img
                        src={vesaProject.posterFigure.src}
                        alt={vesaProject.posterFigure.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </button>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-2 leading-snug">
                      {vesaProject.posterFigure.caption}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </article>

        {/* Project 2: Formula SAE */}
        <article className="mt-12 pb-14 border-b border-[#E2E8F0] dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <UnboxedMeta items={fsaeProject.disciplines} />
              <h3 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white mt-2 leading-snug">
                {fsaeProject.title}
              </h3>
              <p className="text-[15px] leading-[1.68] text-[#475569] dark:text-slate-300 mt-4 text-justify">
                {fsaeProject.description}
              </p>

              {fsaeProject.specs && fsaeProject.specs.length > 0 && (
                <div className="mt-5 space-y-2.5">
                  {fsaeProject.specs.map((spec) => (
                    <div
                      key={spec.id}
                      className="rounded-lg bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 px-4 py-3"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-sm font-bold text-[#0F172A] dark:text-slate-100">
                          {spec.title}
                        </span>
                        <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
                          {spec.standard}
                        </span>
                      </div>
                      <p className="text-xs leading-[1.55] text-[#475569] dark:text-slate-400 mt-1 text-justify">
                        {spec.details}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {!publicMode && (
                <button
                  type="button"
                  onClick={() => onEditSection('fsae')}
                  className="mt-5 text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF] hover:opacity-80 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit FSAE Entry
                </button>
              )}
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={() => onInspectFigure(fsaeProject.heroFigure)}
                  className="w-full aspect-[2576/1821] rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-slate-800 block cursor-zoom-in hover:opacity-95 transition-opacity"
                  style={{ backgroundColor: fsaeProject.heroFigure.bg || '#EFF2F6' }}
                >
                  <img
                    src={fsaeProject.heroFigure.src}
                    alt={fsaeProject.heroFigure.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </button>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-2">
                  {fsaeProject.heroFigure.caption}
                </p>
              </div>
              {fsaeProject.supportingFigures.map((fig) => (
                <div key={fig.id} className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => onInspectFigure(fig)}
                    className="w-full aspect-[2576/1821] rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-slate-800 block cursor-zoom-in hover:opacity-95 transition-opacity"
                    style={{ backgroundColor: fig.bg || '#EFF2F6' }}
                  >
                    <img
                      src={fig.src}
                      alt={fig.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </button>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-2 min-h-[20px]">
                    {fig.caption}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Freelance CAD & Reverse Engineering */}
        <div className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <h3 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">
              <span className="text-[#0D9488] dark:text-[#2DD4BF] mr-2">02.</span>
              Freelance CAD &amp; Prototyping
            </h3>

            {/* Interactive Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E2E8F0]/80 dark:bg-slate-800/80 rounded-lg">
              <button
                type="button"
                onClick={() => setFreelanceFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  freelanceFilter === 'all'
                    ? 'bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white shadow-sm'
                    : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                All ({allFreelance.length})
              </button>
              {allFreelance.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setFreelanceFilter(p.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    freelanceFilter === p.id
                      ? 'bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white shadow-sm'
                      : 'text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {p.code}. {p.title.split(' ').slice(0, 2).join(' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {visibleFreelance.map((proj) => (
              <div
                key={proj.id}
                className="rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 p-6 flex flex-col gap-4"
              >
                <div>
                  <h4 className="font-display text-lg font-bold text-[#0F172A] dark:text-white leading-snug">
                    <span className="text-[#0D9488] dark:text-[#2DD4BF] mr-1.5">{proj.code}.</span>
                    {proj.title}
                  </h4>
                  <div className="mt-1.5">
                    <UnboxedMeta
                      items={(() => {
                        const cleanClient = proj.clientLabel.replace(/^[A-Z]\s*[—–-]\s*/, '').trim();
                        return cleanClient &&
                          cleanClient.toLowerCase() !== 'reverse engineering' &&
                          !proj.disciplines.some((d) => d.toLowerCase() === cleanClient.toLowerCase())
                          ? [cleanClient, ...proj.disciplines]
                          : proj.disciplines;
                      })()}
                    />
                  </div>
                </div>

                <div
                  className={`grid gap-3 ${
                    proj.figures.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                  }`}
                >
                  {proj.figures.map((fig) => (
                    <div key={fig.id} className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => onInspectFigure(fig)}
                        className={`w-full ${
                          proj.figures.length === 2 ? 'aspect-video' : 'aspect-[4/3]'
                        } rounded-lg overflow-hidden border border-[#E2E8F0] dark:border-slate-800 block cursor-zoom-in hover:opacity-95 transition-opacity`}
                        style={{ backgroundColor: fig.bg || '#F4F3EF' }}
                      >
                        <img
                          src={fig.src}
                          alt={fig.alt}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full ${
                            fig.fit === 'contain' ? 'object-contain' : 'object-cover'
                          }`}
                        />
                      </button>
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-1.5 leading-tight min-h-[28px]">
                        {fig.caption}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300 mt-auto text-justify">
                  {proj.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Simulation Studies */}
      <section
        id="simulations"
        className="bg-white dark:bg-[#0F172A] border-y border-[#E2E8F0] dark:border-slate-800/80 scroll-mt-16 transition-colors duration-200"
      >
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                <span className="text-[#0D9488] dark:text-[#2DD4BF] mr-2.5">03.</span>
                {simulationsProject.title}
              </h2>
              <div className="mt-2">
                <UnboxedMeta items={simulationsProject.disciplines} />
              </div>
              <p className="text-[15px] text-[#475569] dark:text-slate-300 leading-relaxed mt-3 text-justify">
                {simulationsProject.description}
              </p>
            </div>
            {!publicMode && (
              <button
                type="button"
                onClick={() => onEditSection('simulations')}
                className="text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF] hover:opacity-80 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Simulations
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {simulationsProject.figures.map((fig) => (
              <div key={fig.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => onInspectFigure(fig)}
                  className="w-full aspect-video rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-slate-800 bg-[#181A1A] block cursor-zoom-in"
                >
                  <img
                    src={fig.src}
                    alt={fig.alt}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full ${
                      fig.fit === 'contain' ? 'object-contain' : 'object-cover'
                    } transition-transform duration-300 group-hover:scale-[1.015]`}
                  />
                </button>
                <p className="text-sm font-medium text-[#334155] dark:text-slate-300 mt-2.5 min-h-[24px]">
                  {fig.caption}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Product Design & Rendering */}
      <section
        id="product-design"
        className="max-w-[1200px] mx-auto px-6 lg:px-10 py-16 lg:py-20 scroll-mt-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              <span className="text-[#0D9488] dark:text-[#2DD4BF] mr-2.5">04.</span>
              {productDesignProject.title}
            </h2>
            <div className="mt-2">
              <UnboxedMeta items={productDesignProject.disciplines} />
            </div>
            <p className="text-[15px] text-[#475569] dark:text-slate-300 leading-relaxed mt-3 text-justify">
              {productDesignProject.description}
            </p>
          </div>
          {!publicMode && (
            <button
              type="button"
              onClick={() => onEditSection('product-design')}
              className="text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF] hover:opacity-80 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Gallery
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {productDesignProject.figures.map((fig) => (
            <div key={fig.id} className="flex flex-col">
              <button
                type="button"
                onClick={() => onInspectFigure(fig)}
                className="group w-full aspect-[3/2] rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-slate-800 block cursor-zoom-in"
                style={{ backgroundColor: fig.bg || '#1A1A1A' }}
              >
                <img
                  src={fig.src}
                  alt={fig.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>
              <p className="text-xs font-medium text-[#475569] dark:text-slate-400 mt-2 min-h-[20px]">
                {fig.caption}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6: Experience & Skills */}
      <section
        id="credentials"
        className="bg-white dark:bg-[#0F172A] border-t border-[#E2E8F0] dark:border-slate-800/80 transition-colors duration-200"
      >
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Experience & Education */}
            <div id="experience" className="lg:col-span-6 scroll-mt-24">
              <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white">
                Education &amp; Experience
              </h2>

              <div className="mt-5 rounded-xl bg-[#F8FAFC] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {(data.education && data.education.length > 0
                  ? data.education
                  : [
                      {
                        id: 'edu-default',
                        institution: 'Rajshahi University of Engineering & Technology (RUET)',
                        degree: profile.degree,
                        period: profile.graduationWindow,
                      },
                    ]
                ).map((edu) => (
                  <div key={edu.id} className="p-4 sm:p-5 flex items-start justify-between gap-4">
                    <div>
                      <div className="font-semibold text-[#0F172A] dark:text-white text-[15px]">
                        {edu.institution}
                      </div>
                      <div className="text-sm text-[#475569] dark:text-slate-300 mt-0.5">
                        {edu.degree}
                      </div>
                    </div>
                    <div className="font-mono tabular-nums text-xs text-[#64748B] dark:text-slate-400 whitespace-nowrap pt-0.5">
                      {edu.period}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {experience.map((exp) => (
                  <div key={exp.id} className="py-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="font-semibold text-[#0F172A] dark:text-white text-[15px]">
                        {exp.role}
                        {exp.current && (
                          <span className="text-[#0D9488] dark:text-[#2DD4BF] font-medium text-xs ml-2">
                            · Present
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-medium text-[#475569] dark:text-slate-300 mt-0.5">
                        {exp.organization}
                      </div>
                      {exp.summary && (
                        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1.5 leading-relaxed text-justify">
                          {exp.summary}
                        </p>
                      )}
                    </div>
                    <div className="font-mono tabular-nums text-xs text-[#64748B] dark:text-slate-400 whitespace-nowrap pt-0.5 shrink-0">
                      {exp.period}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Technical Skills, Software & Certifications */}
            <div id="skills" className="lg:col-span-6 space-y-8 scroll-mt-24">
              {credentials.skills && credentials.skills.length > 0 && (
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                    Technical Skills &amp; Capabilities
                  </h3>
                  <div className="mt-3 divide-y divide-[#E2E8F0] dark:divide-slate-800 border-y border-[#E2E8F0] dark:border-slate-800">
                    {credentials.skills.map((sk) => (
                      <div
                        key={sk.id}
                        className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline"
                      >
                        <div className="sm:col-span-5 text-sm font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
                          {sk.category}
                        </div>
                        <div className="sm:col-span-7 text-sm text-[#0F172A] dark:text-slate-200">
                          {sk.details}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                  Software &amp; Engineering Tools
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
                  {credentials.tools.map((tool, i) => (
                    <div
                      key={`${tool}-${i}`}
                      className="rounded-lg bg-[#F8FAFC] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 px-4 py-3 text-sm font-semibold text-[#0F172A] dark:text-slate-100 text-center"
                    >
                      {tool}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                  Certifications &amp; Courses
                </h3>
                <div className="mt-3 divide-y divide-[#E2E8F0] dark:divide-slate-800">
                  {credentials.certifications.map((cert) => (
                    <div
                      key={cert.id}
                      className="py-3.5 flex items-baseline justify-between gap-4"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                          {cert.name}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                          {cert.issuer}
                        </div>
                      </div>
                      {cert.date && (
                        <div className="font-mono tabular-nums text-xs text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                          {cert.date}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Contact & Send a Message */}
      <section
        id="contact"
        className="relative overflow-hidden bg-[#F7F9FB] dark:bg-[#0B1120] border-t border-[#E2E8F0] dark:border-slate-800/80 scroll-mt-16 transition-colors duration-200"
      >
        <HoneycombCanvas darkMode={darkMode} />

        <div className="relative z-10 max-w-[1200px] mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            {/* Left Column: Direct Contact Info */}
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl sm:text-[34px] font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                Contact
              </h2>
              <p className="text-[15.5px] leading-[1.68] text-[#475569] dark:text-slate-300 mt-3.5 max-w-[38ch]">
                Open to FEA/CFD simulation collaborations, CAD design projects, research
                discussions, and engineering opportunities.
              </p>

              <div className="mt-9 border-y border-[#E2E8F0] dark:border-slate-800 divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {/* Email row with Copy button */}
                {profile.email && (
                  <div className="py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Mail className="w-5 h-5 text-[#0D9488] dark:text-[#2DD4BF] shrink-0" />
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                          Email
                        </div>
                        <a
                          href={`mailto:${profile.email}`}
                          className="block text-[14.5px] font-semibold text-[#0F172A] dark:text-white hover:text-[#0D9488] dark:hover:text-[#2DD4BF] truncate transition-colors"
                        >
                          {profile.email}
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 hover:bg-[#F8FAFC] dark:hover:bg-slate-800 text-xs font-semibold text-[#0F172A] dark:text-slate-100 inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0D9488] dark:text-[#2DD4BF]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#475569] dark:text-slate-400" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* LinkedIn row */}
                {profile.linkedin && (
                  <div className="py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Linkedin className="w-5 h-5 text-[#0D9488] dark:text-[#2DD4BF] shrink-0" />
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                          LinkedIn
                        </div>
                        <a
                          href={toHref(profile.linkedin)}
                          target="_blank"
                          rel="noreferrer"
                          className="block text-[14.5px] font-semibold text-[#0F172A] dark:text-white hover:text-[#0D9488] dark:hover:text-[#2DD4BF] truncate transition-colors"
                        >
                          {stripProtocol(profile.linkedin)}
                        </a>
                      </div>
                    </div>
                    <a
                      href={toHref(profile.linkedin)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-medium text-[#64748B] dark:text-slate-400 hover:text-[#0D9488] dark:hover:text-[#2DD4BF] shrink-0 transition-colors"
                    >
                      Open
                    </a>
                  </div>
                )}

                {/* Additional Profile Links (GrabCAD, Upwork, etc.) */}
                {data.referenceLinks &&
                  data.referenceLinks.map((ref) => (
                    <div key={ref.id} className="py-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <Globe className="w-5 h-5 text-[#0D9488] dark:text-[#2DD4BF] shrink-0" />
                        <div className="min-w-0">
                          <div className="font-mono text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                            {ref.label}
                          </div>
                          <a
                            href={toHref(ref.url)}
                            target="_blank"
                            rel="noreferrer"
                            className="block text-[14.5px] font-semibold text-[#0F172A] dark:text-white hover:text-[#0D9488] dark:hover:text-[#2DD4BF] truncate transition-colors"
                          >
                            {stripProtocol(ref.url)}
                          </a>
                        </div>
                      </div>
                      <a
                        href={toHref(ref.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-medium text-[#64748B] dark:text-slate-400 hover:text-[#0D9488] dark:hover:text-[#2DD4BF] shrink-0 transition-colors"
                      >
                        Open
                      </a>
                    </div>
                  ))}
              </div>
            </div>

            {/* Right Column: Send a Message Card */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-[#E2E8F0] dark:border-slate-800 shadow-[0_8px_30px_rgba(15,23,42,0.04)] p-6 sm:p-8 lg:p-9">
                <h3 className="font-display text-xl sm:text-[22px] font-bold tracking-tight text-[#0F172A] dark:text-white">
                  Send a Message
                </h3>
                <p className="text-sm text-[#475569] dark:text-slate-400 mt-1.5">
                  Composes a formatted email draft directly to{' '}
                  <span className="font-medium text-[#0F172A] dark:text-slate-200">
                    {profile.email}
                  </span>
                  .
                </p>

                <form onSubmit={handlePrepareEmail} className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        className="w-full h-11 px-3.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-950 border border-[#CBD5E1] dark:border-slate-700 text-sm text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/30 focus:border-[#0D9488] transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-11 px-3.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-950 border border-[#CBD5E1] dark:border-slate-700 text-sm text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/30 focus:border-[#0D9488] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
                    >
                      Subject{' '}
                      <span className="font-normal text-[#64748B] dark:text-slate-400">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={contactSubject}
                      onChange={(e) => setContactSubject(e.target.value)}
                      placeholder="FEA/CFD collaboration, CAD project, or inquiry"
                      className="w-full h-11 px-3.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-950 border border-[#CBD5E1] dark:border-slate-700 text-sm text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/30 focus:border-[#0D9488] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Share a brief overview of your project, timeline, or question..."
                      className="w-full px-3.5 py-3 rounded-lg bg-[#F8FAFC] dark:bg-slate-950 border border-[#CBD5E1] dark:border-slate-700 text-sm text-[#0F172A] dark:text-white placeholder:text-[#94A3B8] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D9488]/30 focus:border-[#0D9488] transition-colors resize-y"
                    />
                  </div>

                  {contactError && (
                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                      {contactError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
                    >
                      <Send className="w-4 h-4" />
                      <span>Prepare Email</span>
                    </button>

                    {draftPrepared && (
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#0F766E] dark:text-[#2DD4BF]">
                        <span className="font-medium">
                          Email draft opened in your mail app.
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyDraft}
                          className="underline underline-offset-2 font-semibold hover:opacity-80 cursor-pointer"
                        >
                          {copiedDraft ? 'Copied draft!' : 'Copy message'}
                        </button>
                      </div>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Slim Footer Strip */}
      <footer className="bg-[#F7F9FB] dark:bg-[#0B1120] border-t border-[#E2E8F0] dark:border-slate-800/80 transition-colors duration-200">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-6 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-[#64748B] dark:text-slate-400">
          <span>
            © {new Date().getFullYear()} {shortFirstName} · Materials Science &amp; Engineering,
            RUET.
          </span>
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('overview')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="hover:text-[#0D9488] dark:hover:text-[#2DD4BF] transition-colors"
          >
            Back to top
          </a>
        </div>
      </footer>
    </div>
  );
}
