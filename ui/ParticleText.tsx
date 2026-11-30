'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

export interface ParticleTextMouseControls {
  enabled?: boolean;
  radius?: number;
  strength?: number;
}

export interface ParticleTextProps {
  /** Text to construct out of interactive particles (supports Bengali/Unicode glyphs) */
  text?: string;
  /** Palette assigned across individual particles */
  colors?: string[];
  /** Size of each rendered particle dot in CSS pixels */
  particleSize?: number;
  /** Pixel sampling step; smaller values increase particle density */
  particleGap?: number;
  /** Font family used when sampling glyph pixels */
  fontFamily?: string;
  /** Base font size when autoFit is false */
  fontSize?: number;
  /** Font weight used to rasterize glyph strokes */
  fontWeight?: string | number;
  /** Pointer repulsion configuration */
  mouseControls?: ParticleTextMouseControls;
  /** Velocity damping factor (0 to 1) */
  friction?: number;
  /** Spring return speed toward target glyph pixel (0 to 1) */
  ease?: number;
  /** Automatically scale text size to fit container bounds */
  autoFit?: boolean;
  /** Trigger outward particle dispersion (used during preloader exit) */
  scatterOut?: boolean;
  /** Optional className */
  className?: string;
  /** Optional inline styles */
  style?: CSSProperties;
}

interface Particle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  scatterVx: number;
  scatterVy: number;
}

const DEFAULT_COLORS = ['#ffffff', '#e6efff', '#a6c8ff', '#dbeafe'];

export function ParticleText({
  text = 'ভোর',
  colors = DEFAULT_COLORS,
  particleSize = 2.2,
  particleGap = 2,
  fontFamily = '"Noto Sans Bengali", "Hind Siliguri", "Nirmala UI", sans-serif',
  fontSize = 150,
  fontWeight = 700,
  mouseControls = { enabled: true, radius: 130, strength: 6 },
  friction = 0.78,
  ease = 0.068,
  autoFit = true,
  scatterOut = false,
  className = '',
  style,
}: ParticleTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scatterRef = useRef(scatterOut);
  scatterRef.current = scatterOut;

  const propsRef = useRef({
    colors,
    particleSize,
    particleGap,
    mouseControls,
    friction,
    ease,
  });
  propsRef.current = {
    colors,
    particleSize,
    particleGap,
    mouseControls,
    friction,
    ease,
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let rafId = 0;
    let particles: Particle[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const buildParticles = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(200, Math.round(rect.width));
      const height = Math.max(120, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Offscreen rasterization canvas in CSS pixels so glyph sampling is crisp
      const offscreen = document.createElement('canvas');
      offscreen.width = width;
      offscreen.height = height;
      const octx = offscreen.getContext('2d');
      if (!octx) return;

      let fittedSize = fontSize;
      if (autoFit) {
        fittedSize = Math.min(height * 0.55, width * 0.28);
        octx.font = `${fontWeight} ${fittedSize}px ${fontFamily}`;
        const metrics = octx.measureText(text);
        if (metrics.width > width * 0.76 && metrics.width > 0) {
          fittedSize = fittedSize * ((width * 0.76) / metrics.width);
        }
        fittedSize = Math.max(48, fittedSize);
      }

      octx.clearRect(0, 0, width, height);
      octx.fillStyle = '#ffffff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.font = `${fontWeight} ${fittedSize}px ${fontFamily}`;
      octx.fillText(text, width / 2, height / 2);

      const imgData = octx.getImageData(0, 0, width, height).data;
      const step = Math.max(1, Math.round(propsRef.current.particleGap));
      const palette = propsRef.current.colors.length > 0 ? propsRef.current.colors : DEFAULT_COLORS;
      const baseSize = propsRef.current.particleSize;

      const nextParticles: Particle[] = [];
      const cx = width / 2;
      const cy = height / 2;

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alphaByte = imgData[(y * width + x) * 4 + 3];
          if (alphaByte > 96) {
            // Spawn particles scattered smoothly around the canvas so they assemble into BHOR
            const angle = Math.random() * Math.PI * 2;
            const spread = 80 + Math.random() * Math.max(width, height) * 0.45;
            const outAngle = Math.atan2(y - cy, x - cx) + (Math.random() - 0.5) * 0.6;
            const outSpeed = 4 + Math.random() * 14;

            nextParticles.push({
              x: cx + Math.cos(angle) * spread,
              y: cy + Math.sin(angle) * spread,
              originX: x,
              originY: y,
              vx: 0,
              vy: 0,
              size: baseSize * (0.75 + Math.random() * 0.5),
              color: palette[Math.floor(Math.random() * palette.length)],
              alpha: alphaByte / 255,
              scatterVx: Math.cos(outAngle) * outSpeed,
              scatterVy: Math.sin(outAngle) * outSpeed - Math.random() * 2.5,
            });
          }
        }
      }

      particles = nextParticles;
    };

    const init = async () => {
      try {
        // Ensure Bengali webfont glyphs are ready before sampling canvas pixels
        await Promise.race([
          document.fonts.load(`${fontWeight} 96px ${fontFamily}`, text).then(() => document.fonts.ready),
          new Promise((resolve) => setTimeout(resolve, 1200)),
        ]);
      } catch {
        // Fallback safely to system Bengali font if FontFace API throws
      }
      if (!cancelled) {
        buildParticles();
      }
    };

    void init();

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      if (particles.length > 0) buildParticles();
    });
    resizeObserver.observe(container);

    const tick = () => {
      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      ctx.clearRect(0, 0, width, height);

      const { mouseControls: mc, friction: f, ease: k } = propsRef.current;
      const mouseEnabled = mc.enabled ?? true;
      const radius = mc.radius ?? 130;
      const strength = mc.strength ?? 6;
      const isScattering = scatterRef.current;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (isScattering) {
          p.vx += p.scatterVx * 0.18;
          p.vy += p.scatterVy * 0.18;
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.x += p.vx;
          p.y += p.vy;
          p.alpha = Math.max(0, p.alpha - 0.032);
        } else {
          if (mouseEnabled && pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            const maxDistSq = radius * radius;
            if (distSq < maxDistSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const force = ((radius - dist) / radius) * strength;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx += (p.originX - p.x) * k;
          p.vy += (p.originY - p.y) * k;
          p.vx *= f;
          p.vy *= f;
          p.x += p.vx;
          p.y += p.vy;
        }

        if (p.alpha <= 0.01) continue;
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [text, fontFamily, fontSize, fontWeight, autoFit]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden ${className}`.trim()}
      style={style}
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-label={text} />
    </div>
  );
}

export default ParticleText;
