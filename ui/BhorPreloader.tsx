'use client';

import { useEffect, useRef, useState } from 'react';
import ParticleText from './ParticleText';

export interface BhorPreloaderProps {
  /** Total duration in ms for the slow particle convergence into ভোর (default 4200) */
  durationMs?: number;
  /** Called once the hold and slow crossfade transition into ButterflyStage completes */
  onComplete: () => void;
}

export function BhorPreloader({
  durationMs = 4200,
  onComplete,
}: BhorPreloaderProps) {
  const [rawProgress, setRawProgress] = useState(0);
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

      // Slow, gentle ease-in-out curve so particles gracefully converge into ভোর
      const eased =
        t < 0.5
          ? 2 * t * t
          : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setRawProgress(eased);

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setRawProgress(1);
        setPhase('ready');
        // Hold briefly once formed, then transition slowly into ButterflyStage
        holdTimer = setTimeout(() => {
          setPhase('exiting');
          exitTimer = setTimeout(() => {
            document.body.style.overflow = previousOverflow;
            onCompleteRef.current();
          }, 1550);
        }, 650);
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
      aria-label="Loading Bhor 26"
      className={`fixed inset-0 z-50 bg-black transition-opacity duration-[1500ms] ease-in-out ${
        isExiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Full-screen particle canvas: particles sweep slowly from all edges to form centered ভোর ২৬ */}
      <div className="pointer-events-none absolute inset-0">
        <ParticleText
          text="ভোর ২৬"
          progress={rawProgress}
          centerYRatio={0.5}
          fontFamily='"Noto Serif Bengali", "Tiro Bangla", "Vrinda", serif'
          fontWeight={700}
          colors={['#ffffff', '#fafafa', '#e4e4e7', '#f4f4f5']}
          particleSize={1.85}
          particleGap={2}
          mouseControls={{ enabled: false }}
          friction={0.87}
          ease={0.034}
          autoFit
          scatterOut={isExiting}
        />
      </div>
    </div>
  );
}

export default BhorPreloader;
