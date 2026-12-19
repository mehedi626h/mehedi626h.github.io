import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Plus,
  RotateCcw,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { ASSET_LIBRARY, DEFAULT_PORTFOLIO } from '../data/defaultPortfolio';
import { FigureItem, PageId, PortfolioData } from '../types/portfolio';
import { RenderA4Page } from './A4Pages';

interface EditStudioViewProps {
  data: PortfolioData;
  activeTab: PageId | 'order';
  onChangeTab: (tab: PageId | 'order') => void;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
  onResetDefaults: () => void;
}

function compressImageFile(file: File, maxDimension = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function FieldLabel({ label, hint }: { label: string; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 mb-1.5">
      <label className="text-xs font-semibold text-[#202120]">{label}</label>
      {hint && <span className="text-[11px] text-[#6B6E6C]">{hint}</span>}
    </div>
  );
}

const inputCls =
  'w-full rounded-lg border border-[#D4D6D1] bg-white px-3 py-2 text-sm text-[#202120] focus:outline-none focus:border-[#3A6B6E] focus:ring-1 focus:ring-[#3A6B6E]';

function FigureEditor({
  figure,
  onUpdate,
}: {
  figure: FigureItem;
  onUpdate: (next: FigureItem) => void;
}) {
  const [pickingAsset, setPickingAsset] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file, 1400);
    onUpdate({ ...figure, src: dataUrl });
  };

  return (
    <div className="rounded-lg border border-[#E2E3DF] bg-[#F8F8F6] p-3.5 space-y-2.5">
      <div className="flex items-start gap-3">
        <img
          src={figure.src}
          alt={figure.alt}
          referrerPolicy="no-referrer"
          className="w-20 h-16 rounded object-cover border border-[#D4D6D1] shrink-0 bg-neutral-200"
        />
        <div className="flex-1 min-w-0 space-y-2">
          <input
            type="text"
            value={figure.caption}
            onChange={(e) => onUpdate({ ...figure, caption: e.target.value })}
            placeholder="Figure caption"
            className={inputCls}
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className="px-2.5 py-1.5 rounded-md bg-white border border-[#D4D6D1] hover:bg-[#F1F2EE] text-xs font-medium text-[#202120] inline-flex items-center gap-1.5 cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5 text-[#3A6B6E]" />
              Upload Image
              <input type="file" accept="image/*" onChange={handleUpload} className="sr-only" />
            </label>
            <button
              type="button"
              onClick={() => setPickingAsset((v) => !v)}
              className="px-2.5 py-1.5 rounded-md bg-white border border-[#D4D6D1] hover:bg-[#F1F2EE] text-xs font-medium text-[#202120] cursor-pointer"
            >
              {pickingAsset ? 'Close Asset Library' : 'Pick From 30 Assets'}
            </button>
            <select
              value={figure.fit || 'cover'}
              onChange={(e) =>
                onUpdate({ ...figure, fit: e.target.value as 'cover' | 'contain' })
              }
              className="px-2 py-1.5 rounded-md bg-white border border-[#D4D6D1] text-xs text-[#202120]"
            >
              <option value="cover">Fill (cover)</option>
              <option value="contain">Fit (contain)</option>
            </select>
          </div>
        </div>
      </div>

      {pickingAsset && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-2 border-t border-[#E2E3DF] max-h-48 overflow-y-auto">
          {ASSET_LIBRARY.map((asset) => (
            <button
              key={asset.src}
              type="button"
              onClick={() => {
                onUpdate({ ...figure, src: asset.src });
                setPickingAsset(false);
              }}
              className={`rounded border p-1 text-left transition-colors cursor-pointer ${
                figure.src === asset.src
                  ? 'border-[#3A6B6E] bg-[#EAF2F2]'
                  : 'border-[#E2E3DF] bg-white hover:border-[#9CA3A0]'
              }`}
            >
              <img
                src={asset.src}
                alt={asset.label}
                className="w-full h-12 object-cover rounded-sm"
              />
              <div className="text-[10px] text-[#3A3D3B] truncate mt-1">{asset.label}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function EditStudioView({
  data,
  activeTab,
  onChangeTab,
  onChange,
  onResetDefaults,
}: EditStudioViewProps) {
  const previewPageId: PageId = activeTab === 'order' ? 'cover' : activeTab;

  const missingFields = [
    !data.profile.photoUrl && 'Profile Photo',
    !data.profile.email && 'Email',
    !data.profile.phone && 'Phone',
    !data.profile.bio && 'About Me Bio',
    !data.profile.websiteOrGithub && 'Portfolio / GitHub URL',
  ].filter(Boolean) as string[];

  const tabs: { id: PageId | 'order'; label: string }[] = [
    { id: 'cover', label: '01 Cover & Bio' },
    { id: 'vesa', label: '02 VESA Study' },
    { id: 'freelance-a', label: '03 Freelance I' },
    { id: 'freelance-b', label: '04 Freelance II' },
    { id: 'simulations', label: '05 Simulations' },
    { id: 'fsae', label: '06 FSAE' },
    { id: 'product-design', label: '07 Renders' },
    { id: 'credentials', label: '08 Tools & Certs' },
    { id: 'contact', label: '09 Contact & QR' },
    { id: 'order', label: 'Page Order' },
  ];

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await compressImageFile(file, 600);
    onChange((prev) => ({ ...prev, profile: { ...prev.profile, photoUrl: url } }));
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await compressImageFile(file, 600);
    onChange((prev) => ({ ...prev, profile: { ...prev.profile, customQrImage: url } }));
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= data.pages.length) return;
    onChange((prev) => {
      const next = [...prev.pages];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, pages: next };
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Studio Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E2E3DF]">
        <div>
          <h1 className="font-display text-xl font-bold text-[#202120]">
            Portfolio Edit Studio
          </h1>
          <p className="text-xs text-[#5A5D5B] mt-0.5">
            Changes auto-save to your browser and update the live A4 print sheet on the right.
            {missingFields.length > 0 && (
              <span className="text-[#3A6B6E] font-medium ml-1.5">
                · Unfilled placeholders: {missingFields.join(', ')}
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDefaults}
          className="px-3 py-1.5 rounded-lg border border-[#D4D6D1] bg-white hover:bg-[#F6F6F4] text-xs font-semibold text-[#4B4E4C] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset to Original Import
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#E9EAE6] rounded-xl mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChangeTab(tab.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-[#202120] shadow-sm'
                : 'text-[#5A5D5B] hover:text-[#202120]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left: Form Editor */}
        <div className="xl:col-span-7 rounded-xl bg-white border border-[#E2E3DF] p-6 space-y-6">
          {activeTab === 'cover' && (
            <>
              <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-[#E2E3DF]">
                {data.profile.photoUrl ? (
                  <img
                    src={data.profile.photoUrl}
                    alt="Profile preview"
                    className="w-16 h-16 rounded-full object-cover border border-[#D4D6D1]"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-[#2E2E2E] text-[#8CC0C3] flex items-center justify-center font-display font-bold text-lg">
                    {(data.profile.fullName || data.profile.name || 'M')[0]}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <label className="px-3.5 py-2 rounded-lg bg-[#3A6B6E] hover:bg-[#2F595C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                    <ImagePlus className="w-4 h-4" />
                    {data.profile.photoUrl ? 'Replace Headshot' : 'Upload Headshot'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                  {data.profile.photoUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          profile: { ...prev.profile, photoUrl: '' },
                        }))
                      }
                      className="px-3 py-2 rounded-lg border border-[#D4D6D1] text-xs font-medium text-[#5A5D5B] hover:text-red-700 cursor-pointer"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel label="Cover Display Name" />
                  <input
                    type="text"
                    value={data.profile.name}
                    onChange={(e) =>
                      onChange((p) => ({ ...p, profile: { ...p.profile, name: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <FieldLabel label="Full Name (Header / PDF)" />
                  <input
                    type="text"
                    value={data.profile.fullName}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        profile: { ...p.profile, fullName: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <FieldLabel label="Email Address" hint="Replaces ADD YOUR EMAIL" />
                  <input
                    type="email"
                    value={data.profile.email}
                    placeholder="mehedi@example.com"
                    onChange={(e) =>
                      onChange((p) => ({ ...p, profile: { ...p.profile, email: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <FieldLabel label="Phone Number" hint="Replaces ADD PHONE" />
                  <input
                    type="text"
                    value={data.profile.phone}
                    placeholder="+880 1XXX-XXXXXX"
                    onChange={(e) =>
                      onChange((p) => ({ ...p, profile: { ...p.profile, phone: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="Headline" />
                  <input
                    type="text"
                    value={data.profile.headline}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        profile: { ...p.profile, headline: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="Subheadline / Focus Areas" />
                  <input
                    type="text"
                    value={data.profile.subheadline}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        profile: { ...p.profile, subheadline: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="About Me Bio" hint="3–4 sentences recommended" />
                  <textarea
                    rows={4}
                    value={data.profile.bio}
                    placeholder="Write 3–4 sentences about your mechanical/materials engineering focus, simulation work, and CAD design background..."
                    onChange={(e) =>
                      onChange((p) => ({ ...p, profile: { ...p.profile, bio: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <FieldLabel label="Institution" />
                  <input
                    type="text"
                    value={data.profile.institution}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        profile: { ...p.profile, institution: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <FieldLabel label="Location" />
                  <input
                    type="text"
                    value={data.profile.location}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        profile: { ...p.profile, location: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <FieldLabel label="Degree" />
                  <input
                    type="text"
                    value={data.profile.degree}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        profile: { ...p.profile, degree: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <FieldLabel label="Graduation Window" />
                  <input
                    type="text"
                    value={data.profile.graduationWindow}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        profile: { ...p.profile, graduationWindow: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Education Editor */}
              <div className="pt-4 border-t border-[#E2E3DF] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#202120]">Education</h3>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        education: [
                          ...(p.education || []),
                          {
                            id: `edu-${Date.now()}`,
                            institution: 'Institution Name',
                            degree: 'Degree / Program',
                            period: '2024 – Present',
                          },
                        ],
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-md bg-[#F1F2EE] hover:bg-[#E4E6E0] text-xs font-semibold text-[#202120] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Education
                  </button>
                </div>

                {(data.education || []).map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-lg border border-[#E2E3DF] p-3 bg-[#F8F8F6]"
                  >
                    <input
                      type="text"
                      value={edu.institution}
                      placeholder="Institution"
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...(p.education || [])];
                          next[idx] = { ...edu, institution: e.target.value };
                          return { ...p, education: next };
                        })
                      }
                      className={`${inputCls} sm:col-span-5`}
                    />
                    <input
                      type="text"
                      value={edu.degree}
                      placeholder="Degree"
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...(p.education || [])];
                          next[idx] = { ...edu, degree: e.target.value };
                          return { ...p, education: next };
                        })
                      }
                      className={`${inputCls} sm:col-span-4`}
                    />
                    <input
                      type="text"
                      value={edu.period}
                      placeholder="Period"
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...(p.education || [])];
                          next[idx] = { ...edu, period: e.target.value };
                          return { ...p, education: next };
                        })
                      }
                      className={`${inputCls} sm:col-span-2`}
                    />
                    <div className="sm:col-span-1 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            education: (p.education || []).filter((item) => item.id !== edu.id),
                          }))
                        }
                        className="p-1.5 rounded text-[#6B6E6C] hover:text-red-700 cursor-pointer"
                        aria-label="Delete education"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Experience Editor */}
              <div className="pt-4 border-t border-[#E2E3DF] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#202120]">Experience</h3>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        experience: [
                          ...p.experience,
                          {
                            id: `exp-${Date.now()}`,
                            role: 'New Role',
                            organization: 'Organization',
                            period: '2026 – Present',
                            current: true,
                            summary: '',
                          },
                        ],
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-md bg-[#F1F2EE] hover:bg-[#E4E6E0] text-xs font-semibold text-[#202120] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Experience
                  </button>
                </div>

                {data.experience.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="rounded-lg border border-[#E2E3DF] p-3 bg-[#F8F8F6] space-y-2"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      <input
                        type="text"
                        value={exp.role}
                        placeholder="Role"
                        onChange={(e) =>
                          onChange((p) => {
                            const next = [...p.experience];
                            next[idx] = { ...exp, role: e.target.value };
                            return { ...p, experience: next };
                          })
                        }
                        className={`${inputCls} sm:col-span-4`}
                      />
                      <input
                        type="text"
                        value={exp.organization}
                        placeholder="Organization"
                        onChange={(e) =>
                          onChange((p) => {
                            const next = [...p.experience];
                            next[idx] = { ...exp, organization: e.target.value };
                            return { ...p, experience: next };
                          })
                        }
                        className={`${inputCls} sm:col-span-4`}
                      />
                      <input
                        type="text"
                        value={exp.period}
                        placeholder="Dates"
                        onChange={(e) =>
                          onChange((p) => {
                            const next = [...p.experience];
                            next[idx] = { ...exp, period: e.target.value };
                            return { ...p, experience: next };
                          })
                        }
                        className={`${inputCls} sm:col-span-3`}
                      />
                      <div className="sm:col-span-1 flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onChange((p) => ({
                              ...p,
                              experience: p.experience.filter((item) => item.id !== exp.id),
                            }))
                          }
                          className="p-1.5 rounded text-[#6B6E6C] hover:text-red-700 cursor-pointer"
                          aria-label="Delete experience"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={exp.summary || ''}
                      placeholder="1-line highlight (e.g. DFM of 3D printed parts, CAD modeling, technical drawings)"
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...p.experience];
                          next[idx] = { ...exp, summary: e.target.value };
                          return { ...p, experience: next };
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'vesa' && (
            <div className="space-y-4">
              <div>
                <FieldLabel label="Project Title" />
                <input
                  type="text"
                  value={data.vesaProject.title}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      vesaProject: { ...p.vesaProject, title: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <FieldLabel label="Disciplines (comma-separated)" />
                <input
                  type="text"
                  value={data.vesaProject.disciplines.join(', ')}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      vesaProject: {
                        ...p.vesaProject,
                        disciplines: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <FieldLabel label="Summary Description" />
                <textarea
                  rows={4}
                  value={data.vesaProject.description}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      vesaProject: { ...p.vesaProject, description: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {data.vesaProject.metrics.map((m, idx) => (
                  <div key={m.id} className="rounded-lg border border-[#E2E3DF] p-3 space-y-2">
                    <input
                      type="text"
                      value={m.value}
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...p.vesaProject.metrics];
                          next[idx] = { ...m, value: e.target.value };
                          return { ...p, vesaProject: { ...p.vesaProject, metrics: next } };
                        })
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      value={m.label}
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...p.vesaProject.metrics];
                          next[idx] = { ...m, label: e.target.value };
                          return { ...p, vesaProject: { ...p.vesaProject, metrics: next } };
                        })
                      }
                      className={inputCls}
                    />
                    <input
                      type="text"
                      value={m.sublabel}
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...p.vesaProject.metrics];
                          next[idx] = { ...m, sublabel: e.target.value };
                          return { ...p, vesaProject: { ...p.vesaProject, metrics: next } };
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-2">
                <FieldLabel label="Hero & Supporting Figures" />
                <FigureEditor
                  figure={data.vesaProject.heroFigure}
                  onUpdate={(fig) =>
                    onChange((p) => ({
                      ...p,
                      vesaProject: { ...p.vesaProject, heroFigure: fig },
                    }))
                  }
                />
                {data.vesaProject.supportingFigures.map((fig, idx) => (
                  <FigureEditor
                    key={fig.id}
                    figure={fig}
                    onUpdate={(nextFig) =>
                      onChange((p) => {
                        const next = [...p.vesaProject.supportingFigures];
                        next[idx] = nextFig;
                        return {
                          ...p,
                          vesaProject: { ...p.vesaProject, supportingFigures: next },
                        };
                      })
                    }
                  />
                ))}
                <FigureEditor
                  figure={data.vesaProject.drawingFigure}
                  onUpdate={(fig) =>
                    onChange((p) => ({
                      ...p,
                      vesaProject: { ...p.vesaProject, drawingFigure: fig },
                    }))
                  }
                />
                {(data.vesaProject.posterFigure || DEFAULT_PORTFOLIO.vesaProject.posterFigure) && (
                  <FigureEditor
                    figure={
                      data.vesaProject.posterFigure || DEFAULT_PORTFOLIO.vesaProject.posterFigure!
                    }
                    onUpdate={(fig) =>
                      onChange((p) => ({
                        ...p,
                        vesaProject: { ...p.vesaProject, posterFigure: fig },
                      }))
                    }
                  />
                )}
              </div>
            </div>
          )}

          {(activeTab === 'freelance-a' || activeTab === 'freelance-b') && (
            <div className="space-y-6">
              {(activeTab === 'freelance-a'
                ? data.freelancePageA.projects
                : data.freelancePageB.projects
              ).map((proj, pIdx) => (
                <div
                  key={proj.id}
                  className="rounded-xl border border-[#E2E3DF] p-4 space-y-3 bg-[#FCFCFB]"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <FieldLabel label="Client / Project Label" />
                      <input
                        type="text"
                        value={proj.clientLabel}
                        onChange={(e) =>
                          onChange((prev) => {
                            const key =
                              activeTab === 'freelance-a' ? 'freelancePageA' : 'freelancePageB';
                            const projects = [...prev[key].projects];
                            projects[pIdx] = { ...proj, clientLabel: e.target.value };
                            return { ...prev, [key]: { ...prev[key], projects } };
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <FieldLabel label="Project Title" />
                      <input
                        type="text"
                        value={proj.title}
                        onChange={(e) =>
                          onChange((prev) => {
                            const key =
                              activeTab === 'freelance-a' ? 'freelancePageA' : 'freelancePageB';
                            const projects = [...prev[key].projects];
                            projects[pIdx] = { ...proj, title: e.target.value };
                            return { ...prev, [key]: { ...prev[key], projects } };
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <FieldLabel label="Description" />
                    <textarea
                      rows={3}
                      value={proj.description}
                      onChange={(e) =>
                        onChange((prev) => {
                          const key =
                            activeTab === 'freelance-a' ? 'freelancePageA' : 'freelancePageB';
                          const projects = [...prev[key].projects];
                          projects[pIdx] = { ...proj, description: e.target.value };
                          return { ...prev, [key]: { ...prev[key], projects } };
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-2.5">
                    {proj.figures.map((fig, fIdx) => (
                      <FigureEditor
                        key={fig.id}
                        figure={fig}
                        onUpdate={(nextFig) =>
                          onChange((prev) => {
                            const key =
                              activeTab === 'freelance-a' ? 'freelancePageA' : 'freelancePageB';
                            const projects = [...prev[key].projects];
                            const figures = [...proj.figures];
                            figures[fIdx] = nextFig;
                            projects[pIdx] = { ...proj, figures };
                            return { ...prev, [key]: { ...prev[key], projects } };
                          })
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'simulations' && (
            <div className="space-y-4">
              <div>
                <FieldLabel label="Section Title" />
                <input
                  type="text"
                  value={data.simulationsProject.title}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      simulationsProject: { ...p.simulationsProject, title: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <FieldLabel label="Description" />
                <textarea
                  rows={3}
                  value={data.simulationsProject.description}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      simulationsProject: {
                        ...p.simulationsProject,
                        description: e.target.value,
                      },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div className="space-y-3">
                {data.simulationsProject.figures.map((fig, idx) => (
                  <FigureEditor
                    key={fig.id}
                    figure={fig}
                    onUpdate={(nextFig) =>
                      onChange((p) => {
                        const figures = [...p.simulationsProject.figures];
                        figures[idx] = nextFig;
                        return { ...p, simulationsProject: { ...p.simulationsProject, figures } };
                      })
                    }
                  />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'fsae' && (
            <div className="space-y-4">
              <div>
                <FieldLabel label="FSAE Title" />
                <input
                  type="text"
                  value={data.fsaeProject.title}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      fsaeProject: { ...p.fsaeProject, title: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <FieldLabel label="Description" />
                <textarea
                  rows={3}
                  value={data.fsaeProject.description}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      fsaeProject: { ...p.fsaeProject, description: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <FigureEditor
                figure={data.fsaeProject.heroFigure}
                onUpdate={(fig) =>
                  onChange((p) => ({ ...p, fsaeProject: { ...p.fsaeProject, heroFigure: fig } }))
                }
              />
              {data.fsaeProject.supportingFigures.map((fig, idx) => (
                <FigureEditor
                  key={fig.id}
                  figure={fig}
                  onUpdate={(nextFig) =>
                    onChange((p) => {
                      const supportingFigures = [...p.fsaeProject.supportingFigures];
                      supportingFigures[idx] = nextFig;
                      return { ...p, fsaeProject: { ...p.fsaeProject, supportingFigures } };
                    })
                  }
                />
              ))}
              {(data.fsaeProject.specs || DEFAULT_PORTFOLIO.fsaeProject.specs || []).length > 0 && (
                <div className="pt-2 space-y-2.5">
                  <FieldLabel label="Standard CAD & FSAE Specifications" />
                  {(data.fsaeProject.specs || DEFAULT_PORTFOLIO.fsaeProject.specs || []).map(
                    (spec, idx) => (
                      <div
                        key={spec.id}
                        className="rounded-lg border border-[#E2E3DF] p-3 bg-[#FCFCFB] space-y-2"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={spec.title}
                            placeholder="Subsystem Title"
                            onChange={(e) =>
                              onChange((p) => {
                                const base =
                                  p.fsaeProject.specs || DEFAULT_PORTFOLIO.fsaeProject.specs || [];
                                const next = [...base];
                                next[idx] = { ...spec, title: e.target.value };
                                return { ...p, fsaeProject: { ...p.fsaeProject, specs: next } };
                              })
                            }
                            className={inputCls}
                          />
                          <input
                            type="text"
                            value={spec.standard}
                            placeholder="Standard / Compliance Focus"
                            onChange={(e) =>
                              onChange((p) => {
                                const base =
                                  p.fsaeProject.specs || DEFAULT_PORTFOLIO.fsaeProject.specs || [];
                                const next = [...base];
                                next[idx] = { ...spec, standard: e.target.value };
                                return { ...p, fsaeProject: { ...p.fsaeProject, specs: next } };
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={spec.details}
                          placeholder="Technical details..."
                          onChange={(e) =>
                            onChange((p) => {
                              const base =
                                p.fsaeProject.specs || DEFAULT_PORTFOLIO.fsaeProject.specs || [];
                              const next = [...base];
                              next[idx] = { ...spec, details: e.target.value };
                              return { ...p, fsaeProject: { ...p.fsaeProject, specs: next } };
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                    ),
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'product-design' && (
            <div className="space-y-4">
              <div>
                <FieldLabel label="Gallery Title" />
                <input
                  type="text"
                  value={data.productDesignProject.title}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      productDesignProject: {
                        ...p.productDesignProject,
                        title: e.target.value,
                      },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <FieldLabel label="Description" />
                <textarea
                  rows={3}
                  value={data.productDesignProject.description}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      productDesignProject: {
                        ...p.productDesignProject,
                        description: e.target.value,
                      },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div className="space-y-3">
                {data.productDesignProject.figures.map((fig, idx) => (
                  <FigureEditor
                    key={fig.id}
                    figure={fig}
                    onUpdate={(nextFig) =>
                      onChange((p) => {
                        const figures = [...p.productDesignProject.figures];
                        figures[idx] = nextFig;
                        return {
                          ...p,
                          productDesignProject: { ...p.productDesignProject, figures },
                        };
                      })
                    }
                  />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'credentials' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#202120]">
                    Technical Skills &amp; Capabilities
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        credentials: {
                          ...p.credentials,
                          skills: [
                            ...(p.credentials.skills || []),
                            {
                              id: `sk-${Date.now()}`,
                              category: 'Skill Area',
                              details: 'Tools or methodology',
                            },
                          ],
                        },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-md bg-[#F1F2EE] hover:bg-[#E4E6E0] text-xs font-semibold text-[#202120] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Skill Row
                  </button>
                </div>

                {(data.credentials.skills || []).map((sk, idx) => (
                  <div
                    key={sk.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-lg border border-[#E2E3DF] p-3 bg-[#F8F8F6]"
                  >
                    <input
                      type="text"
                      value={sk.category}
                      placeholder="Category"
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...(p.credentials.skills || [])];
                          next[idx] = { ...sk, category: e.target.value };
                          return { ...p, credentials: { ...p.credentials, skills: next } };
                        })
                      }
                      className={`${inputCls} sm:col-span-4`}
                    />
                    <input
                      type="text"
                      value={sk.details}
                      placeholder="Skills & tools"
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...(p.credentials.skills || [])];
                          next[idx] = { ...sk, details: e.target.value };
                          return { ...p, credentials: { ...p.credentials, skills: next } };
                        })
                      }
                      className={`${inputCls} sm:col-span-7`}
                    />
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            credentials: {
                              ...p.credentials,
                              skills: (p.credentials.skills || []).filter((s) => s.id !== sk.id),
                            },
                          }))
                        }
                        className="p-1.5 text-[#6B6E6C] hover:text-red-700 cursor-pointer"
                        aria-label="Delete skill"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E2E3DF]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-sm font-bold text-[#202120]">
                    Software &amp; Tools
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        credentials: {
                          ...p.credentials,
                          tools: [...p.credentials.tools, 'MATLAB'],
                        },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-md bg-[#F1F2EE] hover:bg-[#E4E6E0] text-xs font-semibold text-[#202120] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Tool
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {data.credentials.tools.map((tool, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={tool}
                        onChange={(e) =>
                          onChange((p) => {
                            const next = [...p.credentials.tools];
                            next[idx] = e.target.value;
                            return { ...p, credentials: { ...p.credentials, tools: next } };
                          })
                        }
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            credentials: {
                              ...p.credentials,
                              tools: p.credentials.tools.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                        className="p-1.5 text-[#6B6E6C] hover:text-red-700 cursor-pointer"
                        aria-label="Remove tool"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E3DF] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#202120]">
                    Certifications &amp; Courses
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        credentials: {
                          ...p.credentials,
                          certifications: [
                            ...p.credentials.certifications,
                            {
                              id: `cert-${Date.now()}`,
                              name: 'New Certification',
                              issuer: 'Issuer',
                              date: '2026',
                            },
                          ],
                        },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-md bg-[#F1F2EE] hover:bg-[#E4E6E0] text-xs font-semibold text-[#202120] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Certification
                  </button>
                </div>

                {data.credentials.certifications.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-lg border border-[#E2E3DF] p-3 bg-[#F8F8F6]"
                  >
                    <input
                      type="text"
                      value={cert.name}
                      placeholder="Certification Name"
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...p.credentials.certifications];
                          next[idx] = { ...cert, name: e.target.value };
                          return {
                            ...p,
                            credentials: { ...p.credentials, certifications: next },
                          };
                        })
                      }
                      className={`${inputCls} sm:col-span-5`}
                    />
                    <input
                      type="text"
                      value={cert.issuer}
                      placeholder="Issuer"
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...p.credentials.certifications];
                          next[idx] = { ...cert, issuer: e.target.value };
                          return {
                            ...p,
                            credentials: { ...p.credentials, certifications: next },
                          };
                        })
                      }
                      className={`${inputCls} sm:col-span-4`}
                    />
                    <input
                      type="text"
                      value={cert.date}
                      placeholder="Date"
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...p.credentials.certifications];
                          next[idx] = { ...cert, date: e.target.value };
                          return {
                            ...p,
                            credentials: { ...p.credentials, certifications: next },
                          };
                        })
                      }
                      className={`${inputCls} sm:col-span-2`}
                    />
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            credentials: {
                              ...p.credentials,
                              certifications: p.credentials.certifications.filter(
                                (c) => c.id !== cert.id,
                              ),
                            },
                          }))
                        }
                        className="p-1.5 text-[#6B6E6C] hover:text-red-700 cursor-pointer"
                        aria-label="Delete certification"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel label="Email" />
                  <input
                    type="email"
                    value={data.profile.email}
                    placeholder="you@example.com"
                    onChange={(e) =>
                      onChange((p) => ({ ...p, profile: { ...p.profile, email: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <FieldLabel label="Phone" />
                  <input
                    type="text"
                    value={data.profile.phone}
                    placeholder="+880 1XXX-XXXXXX"
                    onChange={(e) =>
                      onChange((p) => ({ ...p, profile: { ...p.profile, phone: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <FieldLabel label="LinkedIn" />
                  <input
                    type="text"
                    value={data.profile.linkedin}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        profile: { ...p.profile, linkedin: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <FieldLabel label="Website / GitHub" />
                  <input
                    type="text"
                    value={data.profile.websiteOrGithub}
                    placeholder="github.com/mehedi"
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        profile: { ...p.profile, websiteOrGithub: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Reference & Websites Editor */}
              <div className="pt-4 border-t border-[#E2E3DF] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#202120]">
                    Reference &amp; Portfolio Links
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        referenceLinks: [
                          ...(p.referenceLinks || []),
                          { id: `ref-${Date.now()}`, label: 'Website', url: 'https://' },
                        ],
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-md bg-[#F1F2EE] hover:bg-[#E4E6E0] text-xs font-semibold text-[#202120] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Link
                  </button>
                </div>

                {(data.referenceLinks || []).map((ref, idx) => (
                  <div
                    key={ref.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-lg border border-[#E2E3DF] p-3 bg-[#F8F8F6]"
                  >
                    <input
                      type="text"
                      value={ref.label}
                      placeholder="Platform (e.g. GrabCAD)"
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...(p.referenceLinks || [])];
                          next[idx] = { ...ref, label: e.target.value };
                          return { ...p, referenceLinks: next };
                        })
                      }
                      className={`${inputCls} sm:col-span-4`}
                    />
                    <input
                      type="text"
                      value={ref.url}
                      placeholder="https://..."
                      onChange={(e) =>
                        onChange((p) => {
                          const next = [...(p.referenceLinks || [])];
                          next[idx] = { ...ref, url: e.target.value };
                          return { ...p, referenceLinks: next };
                        })
                      }
                      className={`${inputCls} sm:col-span-7`}
                    />
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            referenceLinks: (p.referenceLinks || []).filter(
                              (item) => item.id !== ref.id,
                            ),
                          }))
                        }
                        className="p-1.5 text-[#6B6E6C] hover:text-red-700 cursor-pointer"
                        aria-label="Delete link"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E2E3DF] space-y-3">
                <FieldLabel
                  label="Auto-Generated QR Code Target URL"
                  hint="Live scannable SVG QR"
                />
                <input
                  type="url"
                  value={data.profile.qrUrl}
                  placeholder="https://linkedin.com/in/mehedi-hasan-812032324"
                  onChange={(e) =>
                    onChange((p) => ({ ...p, profile: { ...p.profile, qrUrl: e.target.value } }))
                  }
                  className={inputCls}
                />

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <label className="px-3 py-2 rounded-lg border border-[#D4D6D1] bg-[#F6F6F4] hover:bg-[#EAECE8] text-xs font-medium text-[#202120] inline-flex items-center gap-1.5 cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5 text-[#3A6B6E]" />
                    Or Upload Custom QR Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQrUpload}
                      className="sr-only"
                    />
                  </label>
                  {data.profile.customQrImage && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange((p) => ({
                          ...p,
                          profile: { ...p.profile, customQrImage: '' },
                        }))
                      }
                      className="text-xs text-red-700 hover:underline cursor-pointer"
                    >
                      Switch Back to Live SVG QR
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'order' && (
            <div className="space-y-3">
              <p className="text-xs text-[#5A5D5B]">
                Reorder A4 pages or toggle visibility before exporting your PDF.
              </p>
              <div className="divide-y divide-[#E2E3DF] border border-[#E2E3DF] rounded-lg">
                {data.pages.map((page, idx) => (
                  <div
                    key={page.id}
                    className="flex items-center justify-between gap-4 px-4 py-3 bg-white"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono tabular-nums text-xs font-bold text-[#3A6B6E]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-semibold text-[#202120]">{page.title}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePage(idx, -1)}
                        className="p-1.5 rounded hover:bg-[#F1F2EE] disabled:opacity-30 cursor-pointer"
                        aria-label={`Move ${page.title} up`}
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === data.pages.length - 1}
                        onClick={() => movePage(idx, 1)}
                        className="p-1.5 rounded hover:bg-[#F1F2EE] disabled:opacity-30 cursor-pointer"
                        aria-label={`Move ${page.title} down`}
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            pages: p.pages.map((pg) =>
                              pg.id === page.id ? { ...pg, visible: !pg.visible } : pg,
                            ),
                          }))
                        }
                        className="p-1.5 rounded hover:bg-[#F1F2EE] cursor-pointer"
                        aria-label={`Toggle ${page.title}`}
                      >
                        {page.visible ? (
                          <Eye className="w-4 h-4 text-[#3A6B6E]" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-[#8B8E8C]" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Scaled A4 Preview */}
        <div className="xl:col-span-5 xl:sticky xl:top-24 flex flex-col items-center">
          <div className="w-full max-w-[492px] flex items-center justify-between mb-2.5 text-xs text-[#5A5D5B]">
            <span className="font-semibold">Live A4 Sheet Preview</span>
            <span className="font-mono tabular-nums">794×1123 px (62%)</span>
          </div>
          <div
            style={{ width: 794 * 0.62, height: 1123 * 0.62 }}
            className="rounded-lg shadow-[0_12px_36px_rgba(0,0,0,0.12)] border border-black/10 overflow-hidden bg-white"
          >
            <div
              style={{
                width: 794,
                height: 1123,
                transform: 'scale(0.62)',
                transformOrigin: 'top left',
              }}
            >
              <RenderA4Page data={data} pageId={previewPageId} showEmptyHints />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
