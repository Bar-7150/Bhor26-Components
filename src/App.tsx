import { useCallback, useEffect, useRef, useState } from 'react';
import BhorPreloader from '../ui/BhorPreloader';
import ButterflyStage from '../ui/ButterflyStage';
import DitheredPixelReveal from '../ui/DitheredPixelReveal';
import type { SideRaysProps } from '../ui/SideRays';
import meadowBg from './assets/meadow-bg.jpg';
import butterflyVideoOne from '../video/dithered-video (1).mp4';
import butterflyVideoTwo from '../video/dithered-video (2).mp4';

type RayOrigin = NonNullable<SideRaysProps['origin']>;

interface RayPreset {
  id: string;
  label: string;
  color1: string;
  color2: string;
}

const RAY_PRESETS: RayPreset[] = [
  { id: 'moonlight', label: 'Moonlight', color1: '#eef4ff', color2: '#7aa7ff' },
  { id: 'noir', label: 'Silver Noir', color1: '#ffffff', color2: '#8a92a6' },
  { id: 'amber', label: 'Warm Dust', color1: '#fff3db', color2: '#d4944c' },
  { id: 'violet', label: 'Midnight', color1: '#e6d9ff', color2: '#7a5cff' },
];

const RAY_ORIGINS: RayOrigin[] = [
  'top-right',
  'top-left',
  'right',
  'left',
  'bottom-right',
  'bottom-left',
];

const VIDEO_SOURCES = [butterflyVideoOne, butterflyVideoTwo];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export function App() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const targetScrollRef = useRef(0);
  const currentScrollRef = useRef(0);

  const [isPreloading, setIsPreloading] = useState<boolean>(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [preset, setPreset] = useState<RayPreset>(RAY_PRESETS[0]);
  const [origin, setOrigin] = useState<RayOrigin>('top-right');
  const [count, setCount] = useState<number>(8);
  const [flightSpeed, setFlightSpeed] = useState<number>(1);
  const [showContent, setShowContent] = useState<boolean>(true);
  const [controlsOpen, setControlsOpen] = useState<boolean>(false);

  const handlePreloadComplete = useCallback(() => {
    setIsPreloading(false);
  }, []);

  useEffect(() => {
    const updateTarget = () => {
      const el = scrollContainerRef.current;
      if (!el) return;
      const maxScroll = Math.max(1, el.scrollHeight - window.innerHeight);
      targetScrollRef.current = clamp01(window.scrollY / maxScroll);
    };

    updateTarget();
    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', updateTarget, { passive: true });

    let rafId = 0;
    const tick = () => {
      const diff = targetScrollRef.current - currentScrollRef.current;
      if (Math.abs(diff) > 0.0004) {
        currentScrollRef.current += diff * 0.14;
        setScrollProgress(currentScrollRef.current);
      } else if (currentScrollRef.current !== targetScrollRef.current) {
        currentScrollRef.current = targetScrollRef.current;
        setScrollProgress(currentScrollRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', updateTarget);
    };
  }, []);

  // Phase 1 (0.04 -> 0.66): Pixelated top-and-bottom opening reveals the dithered colorful meadow
  const revealProgress = smoothstep(0.04, 0.66, scrollProgress);
  // Phase 2 (0.60 -> 0.94): After the meadow appears, butterflies bloom into vivid color
  const butterflyColorProgress = smoothstep(0.6, 0.94, scrollProgress);

  // Fade intro hero away while opening; show quiet meadow caption once colorized
  const introOpacity = 1 - smoothstep(0.02, 0.2, scrollProgress);
  const finaleOpacity = smoothstep(0.76, 0.95, scrollProgress);

  // Keep SideRays radiant on black intro, softer over the bright dithered meadow
  const raysOpacity = 0.95 - revealProgress * 0.38;

  return (
    <div ref={scrollContainerRef} className="relative h-[320vh] w-full bg-black text-white">
      {isPreloading && <BhorPreloader durationMs={2500} onComplete={handlePreloadComplete} />}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <ButterflyStage
          videoSources={VIDEO_SOURCES}
          count={count}
          flightSpeed={flightSpeed}
          butterflyColorProgress={butterflyColorProgress}
          mouseParallax
          dualRays
          backgroundLayer={
            <DitheredPixelReveal
              src={meadowBg}
              revealProgress={revealProgress}
              pixelSize={1}
              revealBlockSize={22}
              colorLevels={7}
            />
          }
          sideRaysProps={{
            origin,
            rayColor1: preset.color1,
            rayColor2: preset.color2,
            speed: 1.8,
            intensity: 1.9,
            spread: 2.2,
            density: 5.5,
            sharpness: 0.48,
            falloff: 1.5,
            glow: 1.8,
            dust: 0.35,
            followMouse: true,
            mouseInfluence: 0.58,
            opacity: raysOpacity,
          }}
        >
          <div className="relative flex h-screen flex-col justify-between px-6 py-8 sm:px-12 sm:py-10">
            {/* Minimal Top Navigation */}
            <header className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="inline-block h-2 w-2 rounded-full bg-white/80 shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                <span className="font-mono text-xs tracking-[0.28em] text-white/75 uppercase">
                  Bhor · 2026
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPreloading(true)}
                  className="rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 font-mono text-[11px] tracking-wider text-white/75 uppercase backdrop-blur-md transition hover:border-white/35 hover:text-white"
                >
                  Replay Intro
                </button>
                <button
                  type="button"
                  onClick={() => setShowContent((prev) => !prev)}
                  className="rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 font-mono text-[11px] tracking-wider text-white/75 uppercase backdrop-blur-md transition hover:border-white/35 hover:text-white"
                >
                  {showContent ? 'Pure Stage' : 'Show Title'}
                </button>
                <button
                  type="button"
                  onClick={() => setControlsOpen((prev) => !prev)}
                  className="rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 font-mono text-[11px] tracking-wider text-white/75 uppercase backdrop-blur-md transition hover:border-white/35 hover:text-white"
                >
                  {controlsOpen ? 'Close Controls' : 'Tune Scene'}
                </button>
              </div>
            </header>

            {/* Center Editorial Copy (fades cleanly during scroll transition) */}
            {showContent ? (
              <section className="relative mx-auto my-auto max-w-3xl text-center select-none">
                <div
                  style={{
                    opacity: introOpacity,
                    transform: `translateY(${(-scrollProgress * 36).toFixed(1)}px)`,
                    pointerEvents: introOpacity < 0.1 ? 'none' : 'auto',
                  }}
                >
                  <p className="mb-4 font-mono text-xs tracking-[0.35em] text-white/55 uppercase">
                    3D Spatial Flight · Side Rays
                  </p>
                  <h1 className="text-4xl font-light tracking-tight text-white/95 sm:text-6xl md:text-7xl">
                    Dithered Wings
                    <span className="block bg-gradient-to-b from-white via-white/85 to-white/40 bg-clip-text font-extralight text-transparent">
                      in Volumetric Light
                    </span>
                  </h1>
                  <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
                    Eight stippled butterflies glide along independent 3D harmonic paths—scroll
                    to part the darkness and awaken the dithered garden.
                  </p>
                </div>

                {finaleOpacity > 0.02 && (
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center"
                    style={{
                      opacity: finaleOpacity,
                      transform: `translateY(${((1 - finaleOpacity) * 20).toFixed(1)}px)`,
                      pointerEvents: 'none',
                    }}
                  >
                    <p className="mb-3 font-mono text-xs tracking-[0.35em] text-amber-200/80 uppercase drop-shadow">
                      Nocturnal Bloom
                    </p>
                    <h2 className="text-3xl font-light tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] sm:text-5xl">
                      Awakened in Color
                    </h2>
                  </div>
                )}
              </section>
            ) : (
              <div />
            )}

            {/* Bottom Bar + Optional Live Tuning Drawer */}
            <footer className="flex flex-col items-center gap-4">
              {controlsOpen && (
                <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-black/75 p-4 backdrop-blur-xl sm:p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="mb-2 font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                        Ray Palette
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {RAY_PRESETS.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setPreset(item)}
                            className={`rounded-full border px-3 py-1 text-xs transition ${
                              preset.id === item.id
                                ? 'border-white/60 bg-white/15 text-white'
                                : 'border-white/10 bg-white/5 text-white/65 hover:border-white/30'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                        Ray Origin
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {RAY_ORIGINS.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setOrigin(item)}
                            className={`rounded-full border px-2.5 py-1 text-xs transition ${
                              origin === item
                                ? 'border-white/60 bg-white/15 text-white'
                                : 'border-white/10 bg-white/5 text-white/65 hover:border-white/30'
                            }`}
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-1.5 flex justify-between font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                        <span>Butterflies</span>
                        <span className="text-white/80">{count}</span>
                      </div>
                      <input
                        type="range"
                        min={2}
                        max={8}
                        step={1}
                        value={count}
                        onChange={(e) => setCount(Number(e.target.value))}
                        className="w-full accent-white"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex justify-between font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                        <span>Flight Speed</span>
                        <span className="text-white/80">{flightSpeed.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min={0.4}
                        max={1.8}
                        step={0.1}
                        value={flightSpeed}
                        onChange={(e) => setFlightSpeed(Number(e.target.value))}
                        className="w-full accent-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4">
                <p className="font-mono text-[11px] tracking-[0.22em] text-white/55 uppercase">
                  {scrollProgress < 0.05
                    ? 'Scroll down to open pixel reveal · Move cursor for 3D rays'
                    : scrollProgress < 0.9
                      ? `Revealing · ${Math.round(scrollProgress * 100)}%`
                      : 'Scroll up to return to monochrome'}
                </p>
              </div>
            </footer>
          </div>
        </ButterflyStage>
      </div>
    </div>
  );
}

export default App;
