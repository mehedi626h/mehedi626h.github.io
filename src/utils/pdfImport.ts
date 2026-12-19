import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ParsedPdfCandidate, PortfolioData } from '../types/portfolio';
import { PORTFOLIO_PDF_MARKER } from './pdfExport';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const KNOWN_ENGINEERING_TOOLS = [
  'ANSYS',
  'SolidWorks',
  'Autodesk Fusion',
  'COMSOL',
  'Fusion 360',
  'AutoCAD',
  'MATLAB',
  'Python',
  'KeyShot',
  'Meshmixer',
  'Bambu Studio',
  'Abaqus',
  'CATIA',
  'Creo',
  'Inventor',
  'Blender',
  'OpenFOAM',
  'Simulink',
  'Power BI',
  'Excel',
  'SSMS',
  'C++',
  'TypeScript',
  'React',
];

function extractCandidateBio(lines: string[]): string | undefined {
  // Look for a paragraph following About / Summary / Profile
  const aboutIdx = lines.findIndex((line) =>
    /^(about me|about|summary|profile|objective)\b/i.test(line.trim()),
  );
  if (aboutIdx >= 0) {
    const collected: string[] = [];
    for (let i = aboutIdx + 1; i < Math.min(lines.length, aboutIdx + 8); i++) {
      const l = lines[i].trim();
      if (!l) continue;
      if (/^(education|experience|skills|projects|certifications|contact)\b/i.test(l)) break;
      collected.push(l);
      if (collected.join(' ').length > 360) break;
    }
    if (collected.length > 0) {
      return collected.join(' ');
    }
  }

  // Fallback: pick the longest natural sentence-like line block
  const proseLine = lines.find(
    (l) => l.length > 80 && /[.!?]/.test(l) && !/@|http|linkedin\.com/i.test(l),
  );
  return proseLine?.trim();
}

export async function parseImportedPdf(file: File): Promise<ParsedPdfCandidate> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;

  let embeddedPortfolio: PortfolioData | undefined;
  let hasEmbeddedBackup = false;

  try {
    const meta = await pdf.getMetadata();
    const info = meta?.info as Record<string, unknown> | undefined;
    const keywords = typeof info?.Keywords === 'string' ? info.Keywords : '';
    const markerIndex = keywords.indexOf(PORTFOLIO_PDF_MARKER);
    if (markerIndex !== -1) {
      const jsonStr = keywords.slice(markerIndex + PORTFOLIO_PDF_MARKER.length).trim();
      const parsed = JSON.parse(jsonStr) as PortfolioData;
      if (parsed && parsed.profile && parsed.pages) {
        embeddedPortfolio = parsed;
        hasEmbeddedBackup = true;
      }
    }
  } catch {
    // No embedded JSON backup; continue with text extraction
  }

  const pageTexts: string[] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentLine = '';
    let lastY: number | null = null;

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const textItem = item as { str: string; transform?: number[] };
      const y = textItem.transform?.[5] ?? null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = textItem.str;
      } else {
        currentLine += (currentLine && textItem.str ? ' ' : '') + textItem.str;
      }
      if (y !== null) lastY = y;
    }
    if (currentLine.trim()) lines.push(currentLine.trim());
    pageTexts.push(lines.join('\n'));
  }

  const fullText = pageTexts.join('\n');
  const allLines = fullText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const emailMatch = fullText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = fullText.match(/(?:\+?\d[\d\s().-]{7,}\d)/);
  const linkedinMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const githubMatch = fullText.match(
    /(?:https?:\/\/)?(?:www\.)?(?:github\.com\/[a-zA-Z0-9_.-]+|[a-zA-Z0-9-]+\.(?:dev|io|me|com|org)(?:\/[^\s,)]*)?)/i,
  );

  const institutionMatch = allLines.find((l) =>
    /(university|institute|college|ruet|buet|mit|tech)/i.test(l),
  );
  const degreeMatch = allLines.find((l) =>
    /(b\.?sc|m\.?sc|bachelor|master|materials science|mechanical engineering)/i.test(l),
  );
  const locationMatch = allLines.find((l) =>
    /(rajshahi|dhaka|bangladesh|auckland|new zealand|,\s*[A-Z][a-z]+)/i.test(l),
  );

  const firstLikelyName = allLines.find(
    (l) =>
      l.length >= 3 &&
      l.length <= 42 &&
      /^[A-Z][a-zA-Z.\s-]+$/.test(l) &&
      !/portfolio|resume|curriculum|engineering|project/i.test(l),
  );

  const detectedTools = KNOWN_ENGINEERING_TOOLS.filter((tool) =>
    new RegExp(`\\b${tool.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(fullText),
  );

  const bio = extractCandidateBio(allLines);

  const websiteCandidate =
    githubMatch && (!linkedinMatch || githubMatch[0] !== linkedinMatch[0])
      ? githubMatch[0]
      : undefined;

  return {
    fileName: file.name,
    pageCount: pdf.numPages,
    rawTextPreview: fullText.slice(0, 2500),
    hasEmbeddedBackup,
    embeddedPortfolio,
    extracted: {
      name: embeddedPortfolio?.profile.fullName || firstLikelyName,
      email: embeddedPortfolio?.profile.email || emailMatch?.[0],
      phone: embeddedPortfolio?.profile.phone || phoneMatch?.[0]?.trim(),
      linkedin: embeddedPortfolio?.profile.linkedin || linkedinMatch?.[0],
      websiteOrGithub: embeddedPortfolio?.profile.websiteOrGithub || websiteCandidate,
      institution: embeddedPortfolio?.profile.institution || institutionMatch,
      degree: embeddedPortfolio?.profile.degree || degreeMatch,
      location: embeddedPortfolio?.profile.location || locationMatch,
      bio: embeddedPortfolio?.profile.bio || bio,
      tools:
        embeddedPortfolio?.credentials.tools ||
        (detectedTools.length > 0 ? detectedTools : undefined),
    },
  };
}
