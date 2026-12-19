import React, { useState } from 'react';
import { ArrowUpRight, Mail, MapPin, Phone, ExternalLink, FileText, Pencil } from 'lucide-react';
import { FigureItem, PageId, PortfolioData } from '../types/portfolio';
import { QrCodeGraphic } from './QrCodeGraphic';

interface ShowcaseViewProps {
  data: PortfolioData;
  onInspectFigure: (figure: FigureItem) => void;
  onSwitchToA4: () => void;
  onEditSection: (tab: PageId) => void;
  publicMode?: boolean;
}

function UnboxedMeta({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#5A5D5B]">
      {items.map((item, i) => (
        <React.Fragment key={`${item}-${i}`}>
          {i > 0 && <span aria-hidden="true" className="text-[#B8BBB8]">·</span>}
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

  const nameTokens = (profile.fullName || profile.name || 'MH')
    .split(/\s+/)
    .filter((t) => !/^md\.?$/i.test(t));
  const initials = (nameTokens.length ? nameTokens : ['MH'])
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="w-full">
      {/* Section 1: Editorial Split Hero */}
      <section id="overview" className="bg-[#242626] text-white border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-8">
              <div>
                <div className="flex items-center gap-4 mb-6">
                  {profile.photoUrl ? (
                    <img
                      src={profile.photoUrl}
                      alt={profile.fullName || profile.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-full object-cover border border-white/15 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-[#3A6B6E]/25 border border-[#3A6B6E]/60 flex items-center justify-center shrink-0">
                      <span className="font-display font-bold text-lg text-[#8CC0C3]">
                        {initials}
                      </span>
                    </div>
                  )}
                  <div className="text-sm font-display font-semibold text-[#8CC0C3]">
                    {profile.kicker}
                  </div>
                </div>

                <h1
                  className="font-display font-bold tracking-tight text-white text-[clamp(2.4rem,4.5vw,3.75rem)] leading-[1.04]"
                  style={{ textWrap: 'balance' }}
                >
                  {profile.fullName || profile.name}
                </h1>

                <p className="text-lg text-[#D5D8D6] mt-4 leading-relaxed font-medium">
                  {profile.headline}
                </p>
                <p className="text-sm text-[#9CA3A0] mt-1.5">{profile.subheadline}</p>

                <p className="text-[15px] text-[#C2C7C4] leading-[1.65] mt-6 max-w-[60ch] text-justify">
                  {profile.bio ||
                    `Undergraduate in Materials Science & Engineering at ${profile.institution} (${profile.graduationWindow}). Focusing on FEA structural validation, SIMP topology optimization, CFD airflow studies, and precision SolidWorks modeling for motorsport and freelance hardware prototyping.`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#projects"
                  className="px-5 py-2.5 rounded-lg bg-[#3A6B6E] hover:bg-[#467E82] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
                >
                  Explore Case Studies
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                {publicMode ? (
                  <a
                    href="#contact"
                    className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    Contact
                  </a>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onSwitchToA4}
                      className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer"
                    >
                      <FileText className="w-4 h-4" />
                      View A4 Print Sheets
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditSection('cover')}
                      className="px-4 py-2.5 rounded-lg text-[#B5BCBA] hover:text-white hover:bg-white/5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit Profile
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Right Dominant Hero Visual */}
            <div className="lg:col-span-6 flex items-center">
              <button
                type="button"
                onClick={() => onInspectFigure(vesaProject.heroFigure)}
                className="group relative w-full aspect-[1907/1014] rounded-xl overflow-hidden bg-[#232525] border border-white/10 text-left cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#7AB3B6]"
              >
                <img
                  src={vesaProject.heroFigure.src}
                  alt={vesaProject.heroFigure.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-5 pt-8 pb-4">
                  <div className="text-xs font-medium text-[#8CC0C3]">
                    Featured Study · Ansys Mechanical
                  </div>
                  <div className="font-display font-semibold text-base text-white mt-0.5">
                    {vesaProject.title}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Full-width 4-Column Key Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-12 pt-8 border-t border-white/10">
            <div className="rounded-lg bg-white/[0.04] border border-white/10 px-5 py-4">
              <div className="font-mono tabular-nums text-2xl font-bold text-[#8CC0C3]">
                {vesaProject.metrics[0]?.value || '27%'}
              </div>
              <div className="text-xs font-medium text-[#D5D8D6] mt-1">
                VESA Mount Mass Reduction
              </div>
            </div>
            <div className="rounded-lg bg-white/[0.04] border border-white/10 px-5 py-4">
              <div className="font-mono tabular-nums text-2xl font-bold text-[#8CC0C3]">
                {allFreelance.length}
              </div>
              <div className="text-xs font-medium text-[#D5D8D6] mt-1">
                Client CAD &amp; Print Engagements
              </div>
            </div>
            <div className="rounded-lg bg-white/[0.04] border border-white/10 px-5 py-4">
              <div className="font-mono tabular-nums text-2xl font-bold text-[#8CC0C3]">
                {credentials.tools.length}
              </div>
              <div className="text-xs font-medium text-[#D5D8D6] mt-1">
                CAD, FEA &amp; Rendering Suites
              </div>
            </div>
            <div className="rounded-lg bg-white/[0.04] border border-white/10 px-5 py-4">
              <div className="font-mono tabular-nums text-2xl font-bold text-[#8CC0C3]">
                CSWP
              </div>
              <div className="text-xs font-medium text-[#D5D8D6] mt-1">
                SolidWorks Professional Certified
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Engineering Case Studies (VESA + FSAE) */}
      <section id="projects" className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-8 border-b border-[#E2E3DF]">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#202120]">
              <span className="text-[#3A6B6E] mr-2.5">01.</span>
              Featured Engineering Case Studies
            </h2>
          </div>
          {!publicMode && (
            <button
              type="button"
              onClick={() => onEditSection('vesa')}
              className="text-xs font-semibold text-[#3A6B6E] hover:text-[#284D4F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Case Studies
            </button>
          )}
        </div>

        {/* Project 1: VESA Topology Optimization */}
        <article className="mt-10 pb-14 border-b border-[#E2E3DF]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <UnboxedMeta items={vesaProject.disciplines} />
              <h3 className="font-display text-2xl font-bold text-[#202120] mt-2 leading-snug">
                {vesaProject.title}
              </h3>
              <p className="text-[15px] leading-[1.68] text-[#4B4E4C] mt-4 text-justify">
                {vesaProject.description}
              </p>

              <div className="grid grid-cols-3 gap-3 mt-6">
                {vesaProject.metrics.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg bg-white border border-[#E2E3DF] px-3.5 py-3"
                  >
                    <div className="font-mono tabular-nums text-xl font-bold text-[#3A6B6E]">
                      {m.value}
                    </div>
                    <div className="text-[11px] font-semibold text-[#202120] mt-0.5 leading-tight">
                      {m.label}
                    </div>
                    <div className="text-[11px] text-[#6B6E6C]">{m.sublabel}</div>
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
                        className="w-full aspect-[1907/1014] rounded-xl overflow-hidden border border-[#E2E3DF] block cursor-zoom-in hover:opacity-95 transition-opacity"
                        style={{ backgroundColor: fig.bg || '#232525' }}
                      >
                        <img
                          src={fig.src}
                          alt={fig.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </button>
                      <p className="text-xs text-[#6B6E6C] mt-2 leading-snug">{fig.caption}</p>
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
                        className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#E2E3DF] block cursor-zoom-in hover:opacity-95 transition-opacity"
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
                      <p className="text-xs text-[#6B6E6C] mt-2 leading-snug">{fig.caption}</p>
                    </div>
                  ))}
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => onInspectFigure(vesaProject.drawingFigure)}
                      className="w-full aspect-[2576/1821] rounded-xl overflow-hidden border border-[#E2E3DF] block cursor-zoom-in hover:opacity-95 transition-opacity"
                      style={{ backgroundColor: vesaProject.drawingFigure.bg || '#EFEEE7' }}
                    >
                      <img
                        src={vesaProject.drawingFigure.src}
                        alt={vesaProject.drawingFigure.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </button>
                    <p className="text-xs text-[#6B6E6C] mt-2 leading-snug">
                      {vesaProject.drawingFigure.caption}
                    </p>
                  </div>
                </div>

                {vesaProject.posterFigure && (
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => onInspectFigure(vesaProject.posterFigure!)}
                      className="w-full aspect-[3179/4494] rounded-xl overflow-hidden border border-[#E2E3DF] block cursor-zoom-in hover:opacity-95 transition-opacity"
                      style={{ backgroundColor: vesaProject.posterFigure.bg || '#F4F3EF' }}
                    >
                      <img
                        src={vesaProject.posterFigure.src}
                        alt={vesaProject.posterFigure.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </button>
                    <p className="text-xs text-[#6B6E6C] mt-2 leading-snug">
                      {vesaProject.posterFigure.caption}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </article>

        {/* Project 2: Formula SAE */}
        <article className="mt-12 pb-14 border-b border-[#E2E3DF]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <UnboxedMeta items={fsaeProject.disciplines} />
              <h3 className="font-display text-2xl font-bold text-[#202120] mt-2 leading-snug">
                {fsaeProject.title}
              </h3>
              <p className="text-[15px] leading-[1.68] text-[#4B4E4C] mt-4 text-justify">
                {fsaeProject.description}
              </p>

              {fsaeProject.specs && fsaeProject.specs.length > 0 && (
                <div className="mt-5 space-y-2.5">
                  {fsaeProject.specs.map((spec) => (
                    <div
                      key={spec.id}
                      className="rounded-lg bg-white border border-[#E2E3DF] px-4 py-3"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-sm font-bold text-[#202120]">
                          {spec.title}
                        </span>
                        <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#3A6B6E]">
                          {spec.standard}
                        </span>
                      </div>
                      <p className="text-xs leading-[1.55] text-[#555856] mt-1 text-justify">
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
                  className="mt-5 text-xs font-semibold text-[#3A6B6E] hover:text-[#284D4F] inline-flex items-center gap-1.5 cursor-pointer"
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
                  className="w-full aspect-[2576/1821] rounded-xl overflow-hidden border border-[#E2E3DF] block cursor-zoom-in hover:opacity-95 transition-opacity"
                  style={{ backgroundColor: fsaeProject.heroFigure.bg || '#EFF2F6' }}
                >
                  <img
                    src={fsaeProject.heroFigure.src}
                    alt={fsaeProject.heroFigure.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </button>
                <p className="text-xs text-[#6B6E6C] mt-2">{fsaeProject.heroFigure.caption}</p>
              </div>
              {fsaeProject.supportingFigures.map((fig) => (
                <div key={fig.id} className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => onInspectFigure(fig)}
                    className="w-full aspect-[2576/1821] rounded-xl overflow-hidden border border-[#E2E3DF] block cursor-zoom-in hover:opacity-95 transition-opacity"
                    style={{ backgroundColor: fig.bg || '#EFF2F6' }}
                  >
                    <img
                      src={fig.src}
                      alt={fig.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </button>
                  <p className="text-xs text-[#6B6E6C] mt-2 min-h-[20px]">{fig.caption}</p>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Freelance CAD & Reverse Engineering */}
        <div className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#202120]">
                <span className="text-[#3A6B6E] mr-2">02.</span>
                Freelance CAD &amp; Prototyping
              </h3>
            </div>

            {/* Interactive Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E9EAE6] rounded-lg">
              <button
                type="button"
                onClick={() => setFreelanceFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  freelanceFilter === 'all'
                    ? 'bg-white text-[#202120] shadow-sm'
                    : 'text-[#5A5D5B] hover:text-[#202120]'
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
                      ? 'bg-white text-[#202120] shadow-sm'
                      : 'text-[#5A5D5B] hover:text-[#202120]'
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
                className="rounded-xl bg-white border border-[#E2E3DF] p-6 flex flex-col gap-4"
              >
                <div>
                  <h4 className="font-display text-lg font-bold text-[#202120] leading-snug">
                    <span className="text-[#3A6B6E] mr-1.5">{proj.code}.</span>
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
                        } rounded-lg overflow-hidden border border-[#E2E3DF] block cursor-zoom-in hover:opacity-95 transition-opacity`}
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
                      <p className="text-[11px] text-[#6B6E6C] mt-1.5 leading-tight min-h-[28px]">
                        {fig.caption}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="text-sm leading-relaxed text-[#4B4E4C] mt-auto text-justify">
                  {proj.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Simulation Studies */}
      <section id="simulations" className="bg-white border-y border-[#E2E3DF]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#202120]">
                <span className="text-[#3A6B6E] mr-2.5">03.</span>
                {simulationsProject.title}
              </h2>
              <div className="mt-2">
                <UnboxedMeta items={simulationsProject.disciplines} />
              </div>
              <p className="text-[15px] text-[#4B4E4C] leading-relaxed mt-3 text-justify">
                {simulationsProject.description}
              </p>
            </div>
            {!publicMode && (
              <button
                type="button"
                onClick={() => onEditSection('simulations')}
                className="text-xs font-semibold text-[#3A6B6E] hover:text-[#284D4F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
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
                  className="w-full aspect-video rounded-xl overflow-hidden border border-[#E2E3DF] bg-[#181A1A] block cursor-zoom-in"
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
                <p className="text-sm font-medium text-[#3A3D3B] mt-2.5 min-h-[24px]">{fig.caption}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Product Design & Rendering */}
      <section id="product-design" className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#202120]">
              <span className="text-[#3A6B6E] mr-2.5">04.</span>
              {productDesignProject.title}
            </h2>
            <div className="mt-2">
              <UnboxedMeta items={productDesignProject.disciplines} />
            </div>
            <p className="text-[15px] text-[#4B4E4C] leading-relaxed mt-3 text-justify">
              {productDesignProject.description}
            </p>
          </div>
          {!publicMode && (
            <button
              type="button"
              onClick={() => onEditSection('product-design')}
              className="text-xs font-semibold text-[#3A6B6E] hover:text-[#284D4F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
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
                className="group w-full aspect-[3/2] rounded-xl overflow-hidden border border-[#E2E3DF] block cursor-zoom-in"
                style={{ backgroundColor: fig.bg || '#1A1A1A' }}
              >
                <img
                  src={fig.src}
                  alt={fig.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>
              <p className="text-xs font-medium text-[#4B4E4C] mt-2 min-h-[20px]">{fig.caption}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Background, Credentials & Contact */}
      <section id="credentials" className="bg-white border-t border-[#E2E3DF]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Experience & Education */}
            <div className="lg:col-span-6 space-y-10">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#202120]">
                  <span className="text-[#3A6B6E] mr-2">05.</span>
                  Education &amp; Experience
                </h2>

                <div className="mt-5 rounded-xl bg-[#F6F6F4] border border-[#E2E3DF] divide-y divide-[#E2E3DF]">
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
                        <div className="font-semibold text-[#202120] text-[15px]">
                          {edu.institution}
                        </div>
                        <div className="text-sm text-[#4B4E4C] mt-0.5">{edu.degree}</div>
                      </div>
                      <div className="font-mono tabular-nums text-xs text-[#6B6E6C] whitespace-nowrap pt-0.5">
                        {edu.period}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 divide-y divide-[#E2E3DF]">
                  {experience.map((exp) => (
                    <div key={exp.id} className="py-4 flex items-start justify-between gap-4">
                      <div>
                        <div className="font-semibold text-[#202120] text-[15px]">
                          {exp.role}
                          {exp.current && (
                            <span className="text-[#3A6B6E] font-medium text-xs ml-2">
                              · Present
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-medium text-[#5A5D5B] mt-0.5">
                          {exp.organization}
                        </div>
                        {exp.summary && (
                          <p className="text-xs text-[#6B6E6C] mt-1.5 leading-relaxed text-justify">
                            {exp.summary}
                          </p>
                        )}
                      </div>
                      <div className="font-mono tabular-nums text-xs text-[#6B6E6C] whitespace-nowrap pt-0.5 shrink-0">
                        {exp.period}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Technical Skills, Software & Certifications */}
            <div className="lg:col-span-6 space-y-8">
              {credentials.skills && credentials.skills.length > 0 && (
                <div>
                  <h3 className="font-display text-xl font-bold text-[#202120]">
                    Technical Skills &amp; Capabilities
                  </h3>
                  <div className="mt-3 divide-y divide-[#E2E3DF] border-y border-[#E2E3DF]">
                    {credentials.skills.map((sk) => (
                      <div
                        key={sk.id}
                        className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline"
                      >
                        <div className="sm:col-span-5 text-sm font-semibold text-[#3A6B6E]">
                          {sk.category}
                        </div>
                        <div className="sm:col-span-7 text-sm text-[#202120]">{sk.details}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-display text-xl font-bold text-[#202120]">
                  Software &amp; Engineering Tools
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
                  {credentials.tools.map((tool, i) => (
                    <div
                      key={`${tool}-${i}`}
                      className="rounded-lg bg-[#F6F6F4] border border-[#E2E3DF] px-4 py-3 text-sm font-semibold text-[#202120] text-center"
                    >
                      {tool}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display text-xl font-bold text-[#202120]">
                  Certifications &amp; Courses
                </h3>
                <div className="mt-3 divide-y divide-[#E2E3DF]">
                  {credentials.certifications.map((cert) => (
                    <div
                      key={cert.id}
                      className="py-3.5 flex items-baseline justify-between gap-4"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#202120]">{cert.name}</div>
                        <div className="text-xs text-[#6B6E6C] mt-0.5">{cert.issuer}</div>
                      </div>
                      {cert.date && (
                        <div className="font-mono tabular-nums text-xs text-[#6B6E6C] whitespace-nowrap">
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

      {/* Footer Contact Band */}
      <footer id="contact" className="bg-[#242626] text-white border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Let&apos;s Connect
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 text-sm text-[#D5D8D6]">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#8CC0C3] shrink-0" />
                  {profile.email ? (
                    <a
                      href={`mailto:${profile.email}`}
                      className="hover:text-white underline-offset-4 hover:underline"
                    >
                      {profile.email}
                    </a>
                  ) : (
                    <span>Add email in Edit Studio</span>
                  )}
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#8CC0C3] shrink-0" />
                  {profile.phone ? (
                    <a
                      href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                      className="hover:text-white underline-offset-4 hover:underline"
                    >
                      {profile.phone}
                    </a>
                  ) : (
                    <span>Add phone in Edit Studio</span>
                  )}
                </div>
                <div className="flex items-center gap-2.5">
                  <ExternalLink className="w-4 h-4 text-[#8CC0C3] shrink-0" />
                  <a
                    href={
                      profile.linkedin.startsWith('http')
                        ? profile.linkedin
                        : `https://${profile.linkedin}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="truncate hover:text-white underline-offset-4 hover:underline"
                  >
                    {profile.linkedin}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#8CC0C3] shrink-0" />
                  <span>{profile.location}</span>
                </div>
              </div>

              {data.referenceLinks && data.referenceLinks.length > 0 && (
                <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                  <span className="text-[#8CC0C3] font-semibold">
                    Profiles:
                  </span>
                  {data.referenceLinks.map((ref) => (
                    <a
                      key={ref.id}
                      href={ref.url.startsWith('http') ? ref.url : `https://${ref.url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#D5D8D6] hover:text-white inline-flex items-center gap-1 underline-offset-4 hover:underline"
                    >
                      {ref.label}
                      <ArrowUpRight className="w-3 h-3 text-[#8CC0C3]" />
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div className="md:col-span-4 flex md:justify-end">
              <div className="flex flex-col items-center gap-2">
                <QrCodeGraphic
                  url={profile.qrUrl || profile.websiteOrGithub || `https://${profile.linkedin}`}
                  customImage={profile.customQrImage}
                  size={120}
                />
                <span className="text-xs text-[#9CA3A0]">Scan digital profile</span>
              </div>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#8D9491]">
            <span>
              {profile.fullName || profile.name} · {profile.institution}
            </span>
            <span>
              {publicMode ? profile.location : 'Ready for A4 multi-page PDF export & PDF import'}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
