import { toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { PortfolioData } from '../types/portfolio';

export const PORTFOLIO_PDF_MARKER = 'MEHEDI_PORTFOLIO_JSON_V1:';

async function waitForImages(container: HTMLElement): Promise<void> {
  const images = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          setTimeout(done, 4000);
        }),
    ),
  );
}

export async function exportPortfolioToPdf(
  sheetElements: HTMLElement[],
  data: PortfolioData,
  onProgress?: (current: number, total: number) => void,
): Promise<void> {
  if (sheetElements.length === 0) {
    throw new Error('No visible portfolio pages selected for export.');
  }

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'px',
    format: [794, 1123],
    hotfixes: ['px_scaling'],
    compress: true,
  });

  // Embed structured JSON without large base64 data URIs so round-trip PDF import stays compact
  const compactBackup: PortfolioData = {
    ...data,
    profile: {
      ...data.profile,
      photoUrl: data.profile.photoUrl.startsWith('data:') ? '' : data.profile.photoUrl,
      customQrImage: data.profile.customQrImage.startsWith('data:')
        ? ''
        : data.profile.customQrImage,
    },
  };

  pdf.setProperties({
    title: `${data.profile.fullName || data.profile.name} · Engineering & Design Portfolio`,
    subject: data.profile.headline,
    author: data.profile.fullName || data.profile.name,
    keywords: `${PORTFOLIO_PDF_MARKER}${JSON.stringify(compactBackup)}`,
    creator: 'Engineering Portfolio Studio',
  });

  for (let i = 0; i < sheetElements.length; i++) {
    const el = sheetElements[i];
    onProgress?.(i + 1, sheetElements.length);
    await waitForImages(el);

    const dataUrl = await toJpeg(el, {
      quality: 0.94,
      pixelRatio: 2,
      width: 794,
      height: 1123,
      cacheBust: false,
      style: {
        transform: 'none',
        margin: '0',
      },
    });

    if (i > 0) {
      pdf.addPage([794, 1123], 'portrait');
    }
    pdf.addImage(dataUrl, 'JPEG', 0, 0, 794, 1123, undefined, 'FAST');
  }

  const safeName = (data.profile.fullName || data.profile.name || 'Portfolio')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-');
  pdf.save(`${safeName}-Engineering-Portfolio.pdf`);
}

export function exportPortfolioJson(data: PortfolioData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (data.profile.fullName || data.profile.name || 'Portfolio')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-');
  a.href = url;
  a.download = `${safeName}-portfolio-data.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
