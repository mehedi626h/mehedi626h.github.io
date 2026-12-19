import React from 'react';
import { FigureItem, PageId, PortfolioData } from '../types/portfolio';
import { QrCodeGraphic } from './QrCodeGraphic';

interface A4PageProps {
  data: PortfolioData;
  pageId: PageId;
  onInspectFigure?: (figure: FigureItem) => void;
  showEmptyHints?: boolean;
}

function DisciplineLine({ items, dark = false }: { items: string[]; dark?: boolean }) {
  if (!items.length) return null;
  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-medium ${
        dark ? 'text-[#A8A8A8]' : 'text-[#5A5A5A]'
      }`}
    >
      {items.map((item, idx) => (
        <React.Fragment key={`${item}-${idx}`}>
          {idx > 0 && (
            <span aria-hidden="true" className={dark ? 'text-[#555555]' : 'text-[#B5B5AE]'}>
              ·
            </span>
          )}
          <span>{item}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

function FigureBox({
  figure,
  className = '',
  style,
  onInspect,
}: {
  figure: FigureItem;
  className?: string;
  style?: React.CSSProperties;
  onInspect?: (fig: FigureItem) => void;
}) {
  const objectClass = figure.fit === 'contain' ? 'object-contain' : 'object-cover';
  const Wrapper = onInspect ? 'button' : 'div';
  return (
    <Wrapper
      type={onInspect ? 'button' : undefined}
      onClick={onInspect ? () => onInspect(figure) : undefined}
      className={`rounded-md overflow-hidden flex items-center justify-center w-full text-left ring-1 ring-inset ring-black/10 ${
        onInspect ? 'cursor-zoom-in transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-[#3A6B6E]' : ''
      } ${className}`}
      style={{ backgroundColor: figure.bg || '#F4F3EF', ...style }}
    >
      <img
        src={figure.src}
        alt={figure.alt}
        referrerPolicy="no-referrer"
        className={`w-full h-full block ${objectClass}`}
      />
    </Wrapper>
  );
}

export function CoverPage({
  data,
  showEmptyHints = false,
}: {
  data: PortfolioData;
  showEmptyHints?: boolean;
}) {
  const { profile, experience, education } = data;
  const nameTokens = (profile.fullName || profile.name || 'M')
    .split(/\s+/)
    .filter((t) => !/^md\.?$/i.test(t));
  const initials = (nameTokens.length ? nameTokens : ['M'])
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() || '')
    .join('');

  const contactItems = [
    profile.email ? { label: 'Email', value: profile.email } : null,
    profile.phone ? { label: 'Phone', value: profile.phone } : null,
    profile.linkedin ? { label: 'LinkedIn', value: profile.linkedin } : null,
    profile.websiteOrGithub ? { label: 'GrabCAD', value: profile.websiteOrGithub } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  const educationList =
    education && education.length > 0
      ? education
      : [
          {
            id: 'edu-fallback',
            institution: 'Rajshahi University of Engineering & Technology',
            degree: profile.degree,
            period: profile.graduationWindow,
          },
        ];

  return (
    <div className="a4-sheet bg-[#2E2E2E] text-white flex flex-col">
      <div className="h-[14px] w-full bg-[#3A6B6E] shrink-0" />
      <div className="flex-1 flex flex-col px-[64px] pt-[36px] pb-[32px] gap-[16px]">
        {/* Header */}
        <div className="flex items-center gap-[22px]">
          {profile.photoUrl ? (
            <div className="w-[98px] h-[98px] rounded-full overflow-hidden border border-white/15 shrink-0 bg-[#232323]">
              <img
                src={profile.photoUrl}
                alt={`${profile.fullName || profile.name} portrait`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-[98px] h-[98px] rounded-full border border-[#3A6B6E]/60 bg-[#232627] flex items-center justify-center shrink-0">
              <span className="font-display text-[30px] font-bold tracking-tight text-[#8CC0C3]">
                {initials}
              </span>
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h1 className="m-0 font-display text-[36px] leading-[1.06] font-bold tracking-tight text-white">
              {profile.name || profile.fullName}
            </h1>
            <div className="text-[14.5px] font-medium text-[#8CC0C3] mt-1.5 leading-[1.35]">
              {profile.headline}
            </div>
            <div className="text-[12.5px] text-[#B8B8B8] mt-1 leading-[1.35]">
              {profile.subheadline}
            </div>
          </div>
        </div>

        {/* Contact strip - balanced 2x2 grid */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-[12px] text-[#E4E4E4] py-0.5">
          {contactItems.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5 min-w-0">
              <span className="text-[#8CC0C3] font-semibold shrink-0">{item.label}:</span>
              <span className="truncate">{item.value}</span>
            </div>
          ))}
          {showEmptyHints && !profile.email && (
            <span className="text-[12px] text-[#8A8A8A] italic">
              Add email &amp; phone in Edit Studio
            </span>
          )}
        </div>

        {/* Info strip - proportional single-line columns */}
        <div className="grid grid-cols-12 gap-4 py-3 border-y border-[#464646]">
          <div className="col-span-3">
            <div className="text-[#9A9A9A] text-[11.5px] font-medium mb-0.5">Institution</div>
            <div className="text-[#E0E0E0] text-[12.5px] font-medium truncate">
              {profile.institution}
            </div>
          </div>
          <div className="col-span-3">
            <div className="text-[#9A9A9A] text-[11.5px] font-medium mb-0.5">Location</div>
            <div className="text-[#E0E0E0] text-[12.5px] font-medium truncate">
              {profile.location}
            </div>
          </div>
          <div className="col-span-6">
            <div className="text-[#9A9A9A] text-[11.5px] font-medium mb-0.5">Core Stack</div>
            <div className="text-[#E0E0E0] text-[12.5px] font-medium truncate">
              {profile.softwareStrip}
            </div>
          </div>
        </div>

        {/* About */}
        <div>
          <h2 className="m-0 mb-2 font-display text-[17px] font-bold text-white">About Me</h2>
          {profile.bio ? (
            <p className="m-0 text-[13px] leading-[1.55] text-[#D0D0D0] text-justify">{profile.bio}</p>
          ) : (
            <div className="rounded-md border border-white/10 bg-[#262626] px-4 py-3 text-[13px] leading-[1.5] text-[#A8A8A8] text-justify">
              {showEmptyHints
                ? 'Bio not added yet. Open Edit Studio to write a 3–4 sentence engineering summary.'
                : `${profile.headline} at ${profile.institution} focusing on ${profile.subheadline.toLowerCase()}.`}
            </div>
          )}
        </div>

        {/* Education */}
        <div>
          <h2 className="m-0 mb-2 font-display text-[17px] font-bold text-white">Education</h2>
          <div className="rounded-md border border-white/10 bg-[#262626] px-4 py-2.5 divide-y divide-white/10">
            {educationList.map((edu) => (
              <div key={edu.id} className="py-2 first:pt-0.5 last:pb-0.5 flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold text-white text-[14.5px] leading-snug">
                    {edu.institution}
                  </div>
                  <div className="text-[#C7C7C7] text-[13px] mt-0.5">{edu.degree}</div>
                </div>
                <div className="font-mono tabular-nums text-[#8E8E8E] text-[11.5px] whitespace-nowrap pt-0.5">
                  {edu.period}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div className="flex-1 min-h-0">
          <h2 className="m-0 mb-1.5 font-display text-[17px] font-bold text-white">
            Work &amp; Team Experience
          </h2>
          <div className="divide-y divide-[#3C3C3C]">
            {experience.map((exp) => (
              <div key={exp.id} className="flex items-start justify-between gap-4 py-2.5">
                <div className="min-w-0">
                  <div className="font-semibold text-white text-[14.5px] leading-snug">
                    {exp.role} · {exp.organization}
                    {exp.current && (
                      <span className="text-[#7AB3B6] font-medium text-[11.5px] ml-2">
                        · Active
                      </span>
                    )}
                  </div>
                  {exp.summary && (
                    <div className="text-[#9E9E9E] text-[12px] mt-0.5 leading-[1.4] text-justify">
                      {exp.summary}
                    </div>
                  )}
                </div>
                <div className="font-mono tabular-nums text-[#8E8E8E] text-[11.5px] whitespace-nowrap pt-0.5 shrink-0">
                  {exp.period}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TopologyPage({
  data,
  onInspectFigure,
}: {
  data: PortfolioData;
  onInspectFigure?: (fig: FigureItem) => void;
}) {
  const { vesaProject } = data;
  const deformFigure = vesaProject.supportingFigures[0];
  const protoFigure = vesaProject.supportingFigures[1];
  const posterFigure = vesaProject.posterFigure;

  return (
    <div className="a4-sheet bg-white text-[#2E2E2E] px-[58px] pt-[46px] pb-[40px] flex flex-col gap-[12px]">
      <div>
        <h1 className="m-0 font-display text-[28px] font-bold leading-[1.14] tracking-tight text-[#2E2E2E]">
          <span className="text-[#3A6B6E] mr-2.5">
            {(vesaProject.sectionLabel.match(/\d+/)?.[0] || vesaProject.sectionLabel).replace(/\.$/, '')}.
          </span>
          {vesaProject.title}
        </h1>
        <div className="mt-2">
          <DisciplineLine items={vesaProject.disciplines} />
        </div>
      </div>

      <div className="text-[12.5px] leading-[1.48] text-[#4A4A4A] bg-[#F4F3EF] rounded-md px-[16px] py-[11px] text-justify">
        {vesaProject.description}
      </div>

      <div className="grid grid-cols-2 gap-[14px]">
        <div>
          <FigureBox
            figure={vesaProject.heroFigure}
            className="h-[176px]"
            onInspect={onInspectFigure}
          />
          <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
            {vesaProject.heroFigure.caption}
          </div>
        </div>
        {deformFigure && (
          <div>
            <FigureBox
              figure={deformFigure}
              className="h-[176px]"
              onInspect={onInspectFigure}
            />
            <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
              {deformFigure.caption}
            </div>
          </div>
        )}
      </div>

      {posterFigure ? (
        <div className="grid grid-cols-2 gap-[14px] items-start">
          <div className="flex flex-col gap-[10px]">
            {protoFigure && (
              <div>
                <FigureBox
                  figure={protoFigure}
                  className="h-[214px]"
                  onInspect={onInspectFigure}
                />
                <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
                  {protoFigure.caption}
                </div>
              </div>
            )}
            <div>
              <FigureBox
                figure={vesaProject.drawingFigure}
                className="h-[216px]"
                onInspect={onInspectFigure}
              />
              <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
                {vesaProject.drawingFigure.caption}
              </div>
            </div>
          </div>

          <div className="flex flex-col">
            <FigureBox
              figure={posterFigure}
              className="h-[458px]"
              onInspect={onInspectFigure}
            />
            <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
              {posterFigure.caption}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-[14px]">
          {protoFigure && (
            <div>
              <FigureBox
                figure={protoFigure}
                className="h-[236px]"
                onInspect={onInspectFigure}
              />
              <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
                {protoFigure.caption}
              </div>
            </div>
          )}
          <div>
            <FigureBox
              figure={vesaProject.drawingFigure}
              className="h-[236px]"
              onInspect={onInspectFigure}
            />
            <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
              {vesaProject.drawingFigure.caption}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-[14px] mt-auto">
        {vesaProject.metrics.map((metric) => (
          <div
            key={metric.id}
            className="bg-[#2E2E2E] rounded-md px-3.5 py-2.5 text-center flex flex-col justify-center"
          >
            <div className="font-mono tabular-nums text-[#7AB3B6] text-[21px] font-bold leading-tight">
              {metric.value}
            </div>
            <div className="text-[#D4D4D4] text-[11px] font-semibold mt-0.5">
              {metric.label}
            </div>
            <div className="text-[#9A9A9A] text-[10px]">{metric.sublabel}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FreelancePageA({
  data,
  onInspectFigure,
}: {
  data: PortfolioData;
  onInspectFigure?: (fig: FigureItem) => void;
}) {
  const { freelancePageA } = data;
  const hasDenseGrid = freelancePageA.projects.some((p) => p.figures.length > 3);
  return (
    <div
      className={`a4-sheet bg-white text-[#2E2E2E] px-[64px] flex flex-col ${
        hasDenseGrid ? 'pt-[42px] pb-[30px] gap-[10px]' : 'pt-[52px] pb-[36px] gap-[12px]'
      }`}
    >
      <div className="mb-0.5">
        <h1 className="m-0 font-display text-[26px] font-bold tracking-tight text-[#2E2E2E]">
          <span className="text-[#3A6B6E] mr-2">
            {(freelancePageA.sectionLabel.match(/\d+/)?.[0] || freelancePageA.sectionLabel).replace(/\.$/, '')}.
          </span>
          {freelancePageA.title}
        </h1>
      </div>

      {freelancePageA.projects.map((proj, idx) => {
        const cleanClient = proj.clientLabel.replace(/^[A-Z]\s*[—–-]\s*/, '').trim();
        const metaItems =
          cleanClient &&
          cleanClient.toLowerCase() !== 'reverse engineering' &&
          !proj.disciplines.some((d) => d.toLowerCase() === cleanClient.toLowerCase())
            ? [cleanClient, ...proj.disciplines]
            : proj.disciplines;
        const figHeightClass =
          proj.figures.length > 3
            ? 'h-[118px]'
            : idx === 0
              ? 'h-[154px]'
              : hasDenseGrid
                ? 'h-[146px]'
                : 'h-[164px]';
        return (
          <React.Fragment key={proj.id}>
            {idx > 0 && <div className="h-px bg-[#E4E4E0] my-0.5" />}
            <div>
              <h2 className="m-0 font-display text-[17px] font-bold text-[#2E2E2E] leading-[1.25]">
                <span className="text-[#3A6B6E] mr-1.5">{proj.code}.</span>
                {proj.title}
              </h2>
            <div className="mt-1 mb-2">
              <DisciplineLine items={metaItems} />
            </div>

            <div className="grid grid-cols-3 gap-x-[12px] gap-y-[8px] mb-2">
              {proj.figures.map((fig) => (
                <div key={fig.id} className="flex flex-col">
                  <FigureBox
                    figure={fig}
                    className={figHeightClass}
                    onInspect={onInspectFigure}
                  />
                  <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-snug min-h-[24px] flex items-start justify-center">
                    {fig.caption}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-[12.5px] leading-[1.48] text-[#4A4A4A] bg-[#F4F3EF] rounded-md px-3.5 py-2 text-justify">
              {proj.description}
            </div>
            </div>
          </React.Fragment>
        );
      })}

      {freelancePageA.footerNote && (
        <div className="text-[11px] text-[#9A9A92] text-center mt-auto pt-1">
          {freelancePageA.footerNote}
        </div>
      )}
    </div>
  );
}

export function FreelancePageB({
  data,
  onInspectFigure,
}: {
  data: PortfolioData;
  onInspectFigure?: (fig: FigureItem) => void;
}) {
  const { freelancePageB } = data;
  return (
    <div className="a4-sheet bg-white text-[#2E2E2E] px-[58px] pt-[48px] pb-[42px] flex flex-col justify-between gap-[16px]">
      {(freelancePageB.sectionLabel || freelancePageB.title) && (
        <div className="mb-0.5">
          <h1 className="m-0 font-display text-[26px] font-bold tracking-tight text-[#2E2E2E]">
            {freelancePageB.sectionLabel && (
              <span className="text-[#3A6B6E] mr-2">
                {(freelancePageB.sectionLabel.match(/\d+/)?.[0] || freelancePageB.sectionLabel).replace(/\.$/, '')}.
              </span>
            )}
            {freelancePageB.title}
          </h1>
        </div>
      )}

      {freelancePageB.projects.map((proj, idx) => {
        const cleanClient = proj.clientLabel.replace(/^[A-Z]\s*[—–-]\s*/, '').trim();
        const metaItems =
          cleanClient &&
          cleanClient.toLowerCase() !== 'reverse engineering' &&
          !proj.disciplines.some((d) => d.toLowerCase() === cleanClient.toLowerCase())
            ? [cleanClient, ...proj.disciplines]
            : proj.disciplines;
        const isThreeUp = proj.figures.length === 3;
        return (
          <React.Fragment key={proj.id}>
            {idx > 0 && <div className="h-px bg-[#E4E4E0]" />}
            <div>
              <h2 className="m-0 font-display text-[17px] font-bold text-[#2E2E2E] leading-[1.25]">
                <span className="text-[#3A6B6E] mr-1.5">{proj.code}.</span>
                {proj.title}
              </h2>
              <div className="mt-1 mb-2.5">
                <DisciplineLine items={metaItems} />
              </div>

              {isThreeUp ? (
                <div className="space-y-2.5 mb-2.5">
                  <div className="grid grid-cols-2 gap-[14px]">
                    {proj.figures.slice(0, 2).map((fig) => (
                      <div key={fig.id} className="flex flex-col">
                        <FigureBox
                          figure={fig}
                          className="h-[214px]"
                          onInspect={onInspectFigure}
                        />
                        <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
                          {fig.caption}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <FigureBox
                      figure={proj.figures[2]}
                      className="h-[204px]"
                      onInspect={onInspectFigure}
                    />
                    <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
                      {proj.figures[2].caption}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className={`grid gap-[14px] mb-2.5 ${
                    proj.figures.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                  }`}
                >
                  {proj.figures.map((fig) => (
                    <div key={fig.id} className="flex flex-col">
                      <FigureBox
                        figure={fig}
                        className={proj.figures.length === 2 ? 'aspect-video w-full' : 'h-[168px]'}
                        onInspect={onInspectFigure}
                      />
                      <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
                        {fig.caption}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="text-[12.5px] leading-[1.5] text-[#4A4A4A] bg-[#F4F3EF] rounded-md px-3.5 py-2.5 text-justify">
                {proj.description}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}

export function SimulationsPage({
  data,
  onInspectFigure,
}: {
  data: PortfolioData;
  onInspectFigure?: (fig: FigureItem) => void;
}) {
  const { simulationsProject } = data;
  const useStackedRows = simulationsProject.figures.length <= 4;

  return (
    <div className="a4-sheet bg-white text-[#2E2E2E] px-[58px] pt-[48px] pb-[40px] flex flex-col gap-[12px]">
      <div>
        <h1 className="m-0 font-display text-[28px] font-bold leading-[1.15] tracking-tight text-[#2E2E2E]">
          <span className="text-[#3A6B6E] mr-2.5">
            {(simulationsProject.sectionLabel.match(/\d+/)?.[0] || simulationsProject.sectionLabel).replace(/\.$/, '')}.
          </span>
          {simulationsProject.title}
        </h1>
        <div className="mt-2">
          <DisciplineLine items={simulationsProject.disciplines} />
        </div>
      </div>

      <div className="text-[12.5px] leading-[1.5] text-[#4A4A4A] bg-[#F4F3EF] rounded-md px-4 py-2.5 text-justify">
        {simulationsProject.description}
      </div>

      {useStackedRows ? (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-[10px]">
          {simulationsProject.figures.map((fig, idx) => {
            const parts = fig.caption.split('·').map((s) => s.trim()).filter(Boolean);
            const domainLabel = parts.length > 1 ? parts[0] : 'Simulation Study';
            const rawTitle = parts.length > 1 ? parts.slice(1).join(' · ') : fig.caption;
            const formattedTitle = rawTitle
              ? rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1)
              : '';
            return (
              <div
                key={fig.id}
                className="flex-1 min-h-0 rounded-md border border-[#E4E4DF] bg-[#F7F7F4] p-2.5 grid grid-cols-12 gap-4 items-center"
              >
                <div className="col-span-7 h-full flex items-center justify-center min-h-0">
                  <FigureBox
                    figure={fig}
                    className="w-full h-full max-h-[192px] aspect-[1907/1015]"
                    onInspect={onInspectFigure}
                  />
                </div>
                <div className="col-span-5 flex flex-col justify-center pr-1.5">
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#3A6B6E]">
                    0{idx + 1} · {domainLabel}
                  </div>
                  <h2 className="m-0 font-display text-[15px] font-bold text-[#2E2E2E] leading-snug mt-1">
                    {formattedTitle}
                  </h2>
                  <p className="m-0 text-[12px] leading-[1.48] text-[#555856] mt-1.5 text-justify">
                    {fig.alt}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-[16px] gap-y-[16px] flex-1 min-h-0">
          {simulationsProject.figures.map((fig) => (
            <div
              key={fig.id}
              className="rounded-md border border-[#E4E4DF] bg-[#F7F7F4] p-2.5 flex flex-col"
            >
              <FigureBox figure={fig} className="aspect-video w-full" onInspect={onInspectFigure} />
              <div className="text-[10.5px] text-[#555856] mt-2 text-center leading-snug min-h-[28px] flex items-center justify-center">
                {fig.caption}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function FsaePage({
  data,
  onInspectFigure,
}: {
  data: PortfolioData;
  onInspectFigure?: (fig: FigureItem) => void;
}) {
  const { fsaeProject } = data;
  const specs = fsaeProject.specs || [];
  const chassisChecklist = [
    { label: 'Roll Hoops', detail: 'Main & front hoops with rear & diagonal bracing' },
    { label: 'Side-Impact', detail: 'Triangulated cockpit rails & lateral node paths' },
    { label: 'Front Bulkhead', detail: 'Multi-rail forward bay & nose mounting frame' },
    { label: 'Weldment CAD', detail: 'Parametric structural profiles in SolidWorks' },
  ];

  return (
    <div className="a4-sheet bg-white text-[#2E2E2E] px-[58px] pt-[46px] pb-[40px] flex flex-col justify-between gap-[12px]">
      <div>
        <h1 className="m-0 font-display text-[28px] font-bold leading-[1.15] tracking-tight text-[#2E2E2E]">
          <span className="text-[#3A6B6E] mr-2.5">
            {(fsaeProject.sectionLabel.match(/\d+/)?.[0] || fsaeProject.sectionLabel).replace(/\.$/, '')}.
          </span>
          {fsaeProject.title}
        </h1>
        <div className="mt-2">
          <DisciplineLine items={fsaeProject.disciplines} />
        </div>
      </div>

      <div className="text-[12.5px] leading-[1.48] text-[#4A4A4A] bg-[#F4F3EF] rounded-md px-4 py-2.5 text-justify">
        {fsaeProject.description}
      </div>

      <div className="grid grid-cols-12 gap-[14px] items-stretch">
        <div className="col-span-8 flex flex-col">
          <FigureBox
            figure={fsaeProject.heroFigure}
            className="w-full aspect-[2576/1821]"
            onInspect={onInspectFigure}
          />
          <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
            {fsaeProject.heroFigure.caption}
          </div>
        </div>
        <div className="col-span-4 rounded-md border border-[#E2E2DC] bg-[#F7F7F4] p-3.5 flex flex-col justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#3A6B6E]">
              Standard Design Basis
            </div>
            <div className="font-display text-[14px] font-bold text-[#2E2E2E] mt-0.5 leading-snug">
              Team Crack Platoon · RUET
            </div>
          </div>
          <div className="divide-y divide-[#E4E4DF] my-1.5">
            {chassisChecklist.map((item) => (
              <div key={item.label} className="py-2 first:pt-1 last:pb-1">
                <div className="text-[11px] font-bold text-[#2E2E2E] leading-tight">
                  {item.label}
                </div>
                <div className="text-[10.5px] text-[#5A5D5B] leading-snug mt-0.5">
                  {item.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {specs.length > 0 && (
        <div className="grid grid-cols-3 gap-[12px]">
          {specs.map((spec) => (
            <div
              key={spec.id}
              className="bg-[#2E2E2E] rounded-md px-3.5 py-2.5 flex flex-col justify-start"
            >
              <div className="font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#7AB3B6]">
                {spec.standard}
              </div>
              <div className="font-display text-[13px] font-bold text-white mt-0.5 leading-snug">
                {spec.title}
              </div>
              <p className="m-0 text-[10.5px] leading-[1.42] text-[#D0D0D0] mt-1 text-justify">
                {spec.details}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-[14px]">
        {fsaeProject.supportingFigures.map((fig) => (
          <div key={fig.id} className="flex flex-col">
            <FigureBox
              figure={fig}
              className="w-full aspect-[2576/1821]"
              onInspect={onInspectFigure}
            />
            <div className="text-[10.5px] text-[#6B6B6B] mt-1 text-center leading-tight">
              {fig.caption}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductDesignPage({
  data,
  onInspectFigure,
}: {
  data: PortfolioData;
  onInspectFigure?: (fig: FigureItem) => void;
}) {
  const { productDesignProject } = data;
  return (
    <div className="a4-sheet bg-white text-[#2E2E2E] px-[60px] pt-[48px] pb-[36px] flex flex-col gap-[12px]">
      <div>
        <h1 className="m-0 font-display text-[28px] font-bold leading-[1.15] tracking-tight text-[#2E2E2E]">
          <span className="text-[#3A6B6E] mr-2.5">
            {(productDesignProject.sectionLabel.match(/\d+/)?.[0] || productDesignProject.sectionLabel).replace(/\.$/, '')}.
          </span>
          {productDesignProject.title}
        </h1>
        <div className="mt-2">
          <DisciplineLine items={productDesignProject.disciplines} />
        </div>
      </div>

      <div className="text-[12.5px] leading-[1.5] text-[#4A4A4A] bg-[#F4F3EF] rounded-md px-4 py-2.5 text-justify">
        {productDesignProject.description}
      </div>

      <div className="grid grid-cols-2 grid-rows-4 gap-x-[16px] gap-y-[10px] flex-1 min-h-0">
        {productDesignProject.figures.map((fig) => (
          <div key={fig.id} className="flex flex-col min-h-0">
            <FigureBox figure={fig} className="flex-1 min-h-0" onInspect={onInspectFigure} />
            <div className="text-[10.5px] text-[#5E615F] mt-1 text-center leading-tight min-h-[18px] flex items-center justify-center">
              {fig.caption}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CredentialsPage({ data }: { data: PortfolioData }) {
  const { credentials } = data;
  const skillGroups = credentials.skills || [];
  const toolColsClass = credentials.tools.length > 6 ? 'grid-cols-5' : 'grid-cols-3';

  return (
    <div className="a4-sheet bg-white text-[#2E2E2E] px-[64px] pt-[52px] pb-[42px] flex flex-col gap-[22px]">
      <div>
        <h1 className="m-0 font-display text-[30px] font-bold tracking-tight text-[#2E2E2E]">
          <span className="text-[#3A6B6E] mr-2.5">
            {(credentials.sectionLabel.match(/\d+/)?.[0] || credentials.sectionLabel).replace(/\.$/, '')}.
          </span>
          {credentials.title}
        </h1>
      </div>

      {skillGroups.length > 0 && (
        <div>
          <h2 className="m-0 mb-2.5 font-display text-[17.5px] font-bold text-[#2E2E2E]">
            Technical Capabilities
          </h2>
          <div className="divide-y divide-[#E4E4E0] border-y border-[#E4E4E0]">
            {skillGroups.map((sk) => (
              <div key={sk.id} className="py-2.5 grid grid-cols-12 gap-4 items-baseline">
                <div className="col-span-5 text-[13.5px] font-bold text-[#2E2E2E]">
                  {sk.category}
                </div>
                <div className="col-span-7 text-[13.5px] text-[#4F5250]">{sk.details}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="m-0 mb-2.5 font-display text-[17.5px] font-bold text-[#2E2E2E]">
          Software &amp; Tools
        </h2>
        <div className={`grid ${toolColsClass} gap-[10px]`}>
          {credentials.tools.map((tool, i) => (
            <div
              key={`${tool}-${i}`}
              className="bg-[#F4F3EF] border border-[#E2E2DC] rounded-md py-[12px] px-2 text-center text-[13px] font-bold text-[#2E2E2E]"
            >
              {tool}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <h2 className="m-0 mb-2 font-display text-[17.5px] font-bold text-[#2E2E2E]">
          Certifications &amp; Courses
        </h2>
        <div className="divide-y divide-[#E4E4E0]">
          {credentials.certifications.map((cert) => (
            <div key={cert.id} className="flex justify-between items-baseline gap-4 py-[11px]">
              <div>
                <div className="text-[#2E2E2E] font-bold text-[14.5px]">{cert.name}</div>
                <div className="text-[#6B6B6B] text-[12.5px] mt-0.5">{cert.issuer}</div>
              </div>
              {cert.date && (
                <div className="font-mono tabular-nums text-[#8A8A82] text-[12px] whitespace-nowrap">
                  {cert.date}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ContactPage({
  data,
  showEmptyHints = false,
}: {
  data: PortfolioData;
  showEmptyHints?: boolean;
}) {
  const { profile, referenceLinks } = data;
  const rows = [
    {
      label: 'Email',
      value: profile.email || (showEmptyHints ? 'Add email in Edit Studio' : 'Available on request'),
      muted: !profile.email,
      glyph: '@',
    },
    {
      label: 'Phone',
      value: profile.phone || (showEmptyHints ? 'Add phone in Edit Studio' : 'Available on request'),
      muted: !profile.phone,
      glyph: '☎',
    },
    {
      label: 'LinkedIn',
      value: profile.linkedin || 'Add LinkedIn URL',
      muted: !profile.linkedin,
      glyph: 'in',
    },
    {
      label: 'Portfolio / GrabCAD',
      value:
        profile.websiteOrGithub ||
        (showEmptyHints ? 'Add website or GrabCAD in Edit Studio' : profile.linkedin),
      muted: !profile.websiteOrGithub,
      glyph: '◎',
    },
  ];

  const refs = referenceLinks || [];

  return (
    <div className="a4-sheet bg-[#2E2E2E] text-white px-[72px] py-[58px] flex flex-col gap-[26px]">
      <div>
        <h1 className="m-0 font-display text-[36px] font-bold tracking-tight text-white">
          <span className="text-[#8CC0C3] mr-3">07.</span>
          Let&apos;s Connect
        </h1>
      </div>

      <div className="divide-y divide-[#3C3C3C]">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-[18px] py-[14px]">
            <div className="w-[40px] h-[40px] rounded-full bg-[#3A6B6E] shrink-0 flex items-center justify-center text-white font-bold text-[14px]">
              {row.glyph}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[#9A9A9A] text-[12px] font-medium">
                {row.label}
              </div>
              <div
                className={`text-[15.5px] mt-0.5 truncate ${
                  row.muted ? 'text-[#9A9A9A]' : 'text-white'
                }`}
              >
                {row.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {refs.length > 0 && (
        <div className="rounded-md border border-white/10 bg-[#252525] px-4 py-3">
          <div className="text-[#8CC0C3] text-[13px] font-semibold mb-2">
            Reference &amp; Portfolios
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[12px]">
            {refs.map((ref) => (
              <div key={ref.id} className="truncate">
                <span className="font-semibold text-white mr-1.5">{ref.label}:</span>
                <span className="text-[#B8BCBA]">{ref.url.replace(/^https?:\/\/(www\.)?/, '')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col items-center gap-2.5 mt-1">
        <QrCodeGraphic
          url={profile.qrUrl || profile.websiteOrGithub || `https://${profile.linkedin}`}
          customImage={profile.customQrImage}
          size={140}
        />
        <div className="text-[11.5px] text-[#9A9A9A] tracking-wide">
          Scan to view LinkedIn / digital profile
        </div>
      </div>

      <div className="mt-auto text-center text-[#8E8E8E] text-[13px] pt-4 border-t border-[#3C3C3C]">
        {profile.fullName || profile.name} · {profile.location}
      </div>
    </div>
  );
}

export function RenderA4Page({ data, pageId, onInspectFigure, showEmptyHints }: A4PageProps) {
  switch (pageId) {
    case 'cover':
      return <CoverPage data={data} showEmptyHints={showEmptyHints} />;
    case 'vesa':
      return <TopologyPage data={data} onInspectFigure={onInspectFigure} />;
    case 'freelance-a':
      return <FreelancePageA data={data} onInspectFigure={onInspectFigure} />;
    case 'freelance-b':
      return <FreelancePageB data={data} onInspectFigure={onInspectFigure} />;
    case 'simulations':
      return <SimulationsPage data={data} onInspectFigure={onInspectFigure} />;
    case 'fsae':
      return <FsaePage data={data} onInspectFigure={onInspectFigure} />;
    case 'product-design':
      return <ProductDesignPage data={data} onInspectFigure={onInspectFigure} />;
    case 'credentials':
      return <CredentialsPage data={data} />;
    case 'contact':
      return <ContactPage data={data} showEmptyHints={showEmptyHints} />;
  }
}
