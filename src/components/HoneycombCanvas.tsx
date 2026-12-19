import { useEffect, useRef } from 'react';

interface HoneycombCanvasProps {
  darkMode?: boolean;
}

interface HexCell {
  cx: number;
  cy: number;
  phase: number;
  energy: number;
}

export function HoneycombCanvas({ darkMode = false }: HoneycombCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const darkRef = useRef(darkMode);
  darkRef.current = darkMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const radius = 22;
    const hexWidth = Math.sqrt(3) * radius;
    const rowStep = radius * 1.5;

    let width = 0;
    let height = 0;
    let cells: HexCell[] = [];
    let pointerX = -9999;
    let pointerY = -9999;
    let rafId = 0;
    let startTime = performance.now();

    const buildGrid = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cells = [];
      const rows = Math.ceil(height / rowStep) + 2;
      const cols = Math.ceil(width / hexWidth) + 2;

      for (let r = -1; r < rows; r++) {
        const y = r * rowStep;
        const offsetX = Math.abs(r) % 2 === 0 ? 0 : hexWidth / 2;
        for (let c = -1; c < cols; c++) {
          const x = c * hexWidth + offsetX;
          cells.push({
            cx: x,
            cy: y,
            phase: (r * 0.45 + c * 0.31) * 1.1,
            energy: 0,
          });
        }
      }
    };

    const drawHexPath = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 180) * (60 * i - 30);
        const px = cx + r * Math.cos(angle);
        const py = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const renderFrame = (now: number) => {
      const t = (now - startTime) * 0.001;
      const isDark = darkRef.current;

      ctx.clearRect(0, 0, width, height);

      const baseStroke = isDark ? 'rgba(51, 65, 85, 0.38)' : 'rgba(203, 213, 225, 0.48)';
      const glowRadius = 150;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        const dx = cell.cx - pointerX;
        const dy = cell.cy - pointerY;
        const dist = Math.hypot(dx, dy);

        const targetEnergy = dist < glowRadius ? Math.pow(1 - dist / glowRadius, 1.6) : 0;
        cell.energy += (targetEnergy - cell.energy) * (prefersReduced ? 1 : 0.14);

        const ambientWave = prefersReduced
          ? 0
          : Math.max(0, Math.sin(t * 0.72 + cell.phase) * Math.cos(t * 0.38 - cell.cx * 0.004));
        const subtleAmbient = ambientWave > 0.8 ? (ambientWave - 0.8) / 0.2 : 0;

        drawHexPath(cell.cx, cell.cy, radius);

        if (cell.energy > 0.015 || subtleAmbient > 0.01) {
          const fillAlpha = isDark
            ? cell.energy * 0.18 + subtleAmbient * 0.04
            : cell.energy * 0.12 + subtleAmbient * 0.03;
          ctx.fillStyle = isDark
            ? `rgba(45, 212, 191, ${fillAlpha.toFixed(3)})`
            : `rgba(13, 148, 136, ${fillAlpha.toFixed(3)})`;
          ctx.fill();
        }

        if (cell.energy > 0.02) {
          const strokeAlpha = isDark
            ? 0.32 + cell.energy * 0.56
            : 0.2 + cell.energy * 0.58;
          ctx.strokeStyle = isDark
            ? `rgba(45, 212, 191, ${strokeAlpha.toFixed(3)})`
            : `rgba(13, 148, 136, ${strokeAlpha.toFixed(3)})`;
          ctx.lineWidth = 0.85 + cell.energy * 0.65;
        } else {
          ctx.strokeStyle = baseStroke;
          ctx.lineWidth = 0.8;
        }

        ctx.stroke();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      if (prefersReduced) {
        renderFrame(performance.now());
      }
    };

    const handlePointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      if (prefersReduced) {
        renderFrame(performance.now());
      }
    };

    buildGrid();
    renderFrame(performance.now());

    const parent = canvas.parentElement;
    const resizeObserver = new ResizeObserver(() => {
      buildGrid();
      if (prefersReduced) renderFrame(performance.now());
    });
    if (parent) {
      resizeObserver.observe(parent);
      parent.addEventListener('pointermove', handlePointerMove);
      parent.addEventListener('pointerleave', handlePointerLeave);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      if (parent) {
        parent.removeEventListener('pointermove', handlePointerMove);
        parent.removeEventListener('pointerleave', handlePointerLeave);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
