import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeGraphicProps {
  url: string;
  customImage?: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
}

export function QrCodeGraphic({
  url,
  customImage,
  size = 148,
  darkColor = '#1E1E1E',
  lightColor = '#FFFFFF',
}: QrCodeGraphicProps) {
  const [svgMarkup, setSvgMarkup] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    const target = (url || 'https://linkedin.com').trim();
    QRCode.toString(target, {
      type: 'svg',
      margin: 1,
      width: size,
      color: {
        dark: darkColor,
        light: lightColor,
      },
    })
      .then((svg) => {
        if (!cancelled) setSvgMarkup(svg);
      })
      .catch(() => {
        if (!cancelled) setSvgMarkup('');
      });
    return () => {
      cancelled = true;
    };
  }, [url, size, darkColor, lightColor]);

  if (customImage) {
    return (
      <div
        className="overflow-hidden rounded-md bg-white p-2 flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <img
          src={customImage}
          alt="Portfolio QR Code"
          className="w-full h-full object-contain"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div
      className="rounded-md bg-white p-2.5 flex items-center justify-center shadow-sm"
      style={{ width: size, height: size }}
      aria-label={`QR code linking to ${url}`}
    >
      {svgMarkup ? (
        <div
          className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      ) : (
        <div className="w-full h-full bg-neutral-100 rounded flex items-center justify-center text-xs text-neutral-500">
          QR
        </div>
      )}
    </div>
  );
}
