'use client';

import { useEffect, useRef, useState } from 'react';
import ParticleText from './ParticleText';

export interface BhorPreloaderProps {
  /** Total duration in ms for the 0 -> 100 load progression (default 2400) */
  durationMs?: number;
  /** Called once the 100% hold and particle scatter fade-out completes */
  onComplete: () => void;
}

export function BhorPreloader({
  durationMs = 2400,
  onComplete,
}: BhorPreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'ready' | 'exiting'>('loading');
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    let rafId = 0;
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);

      // Smooth organic progression curve from 0 to 100
      const eased =
        t < 0.5
          ? 2 * t * t
          : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setProgress(100);
        setPhase('ready');
        holdTimer = setTimeout(() => {
          setPhase('exiting');
          exitTimer = setTimeout(() => {
            document.body.style.overflow = previousOverflow;
            onCompleteRef.current();
          }, 720);
        }, 360);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      if (holdTimer) clearTimeout(holdTimer);
      if (exitTimer) clearTimeout(exitTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [durationMs]);

  const isExiting = phase === 'exiting';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${progress} percent`}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 transition-opacity duration-700 ${
        isExiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle radial glow behind Bengali particle wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(166, 200, 255, 0.45) 0%, rgba(0, 0, 0, 0) 70%)',
        }}
      />

      {/* React Bits ParticleText rendering BHOR in Bengali */}
      <div className="relative h-44 w-full max-w-3xl sm:h-60">
        <ParticleText
          text="ভোর"
          colors={['#ffffff', '#eef4ff', '#a8c7ff', '#dbeafe']}
          particleSize={2.3}
          particleGap={2}
          mouseControls={{ enabled: true, radius: 120, strength: 6 }}
          friction={0.78}
          ease={0.072}
          autoFit
          scatterOut={isExiting}
        />
      </div>

      {/* Horizontal / Linear Loading Bar (0 -> 100) */}
      <div
        className={`mt-4 flex w-full max-w-xs flex-col gap-3 transition-opacity duration-500 sm:max-w-sm ${
          isExiting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/12">
          <div
            className="relative h-full rounded-full bg-gradient-to-r from-white/60 via-white to-[#a8c7ff]"
            style={{
              width: `${progress}%`,
              boxShadow: '0 0 14px rgba(168, 199, 255, 0.75)',
            }}
          />
        </div>

        <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.28em] text-white/55 uppercase">
          <span>BHOR · ভোর</span>
          <span className="tabular-nums text-white/85">{progress}%</span>
        </div>
      </div>
    </div>
  );
}

export default BhorPreloader;
