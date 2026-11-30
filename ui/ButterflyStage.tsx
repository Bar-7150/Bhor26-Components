'use client';

import {
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react';
import SideRays, { type SideRaysProps } from './SideRays';

export interface ButterflyFlightPath {
  id: string;
  /** Index into videoSources array (e.g., 0 or 1) */
  videoIndex: number;
  /** Anchor center X as percentage of stage width (0-100) */
  anchorX: number;
  /** Anchor center Y as percentage of stage height (0-100) */
  anchorY: number;
  /** Horizontal roam radius as percentage of stage width */
  radiusX: number;
  /** Vertical roam radius as percentage of stage height */
  radiusY: number;
  /** X oscillation frequency multiplier */
  freqX: number;
  /** Y oscillation frequency multiplier */
  freqY: number;
  /** Depth (Z) oscillation frequency multiplier */
  freqZ: number;
  /** Phase offset in radians */
  phase: number;
  /** Overall path traversal speed */
  speed: number;
  /** Minimum scale when farthest in background (3D depth = 0) */
  minScale: number;
  /** Maximum scale when closest in foreground (3D depth = 1) */
  maxScale: number;
  /** Base video element width in px before 3D depth scaling */
  baseWidth: number;
  /** Video playback rate multiplier */
  playbackRate: number;
  /** Initial video timestamp offset in seconds */
  startTimeOffset: number;
  /** Mirror the video horizontally for varied flight direction */
  mirror?: boolean;
  /** Base tilt offset in degrees */
  baseTilt?: number;
}

export interface ButterflyStageProps {
  /** Array of MP4/WebM butterfly video URLs (black background, white/light subject) */
  videoSources: string[];
  /** Custom flight paths; uses a choreographed 3D swarm by default */
  flights?: ButterflyFlightPath[];
  /** Number of butterflies to render from the flight presets (1-8) */
  count?: number;
  /** Overall flight speed multiplier */
  flightSpeed?: number;
  /** Color transition progress from 0 (white dithered) to 1 (vivid colored dithered) */
  butterflyColorProgress?: number;
  /** Optional revealed background layer rendered behind SideRays and butterflies */
  backgroundLayer?: ReactNode;
  /** Props forwarded to React Bits SideRays background component */
  sideRaysProps?: SideRaysProps;
  /** Show a subtle second counter-ray layer for deeper atmosphere */
  dualRays?: boolean;
  /** Enable subtle 3D mouse parallax across depth layers */
  mouseParallax?: boolean;
  /** Foreground UI / website content rendered inside the stage */
  children?: ReactNode;
  /** Optional className for the outer stage container */
  className?: string;
  /** Optional inline styles for the outer stage container */
  style?: CSSProperties;
}

export const DEFAULT_BUTTERFLY_FLIGHTS: ButterflyFlightPath[] = [
  {
    id: 'foreground-swooper',
    videoIndex: 0,
    anchorX: 52,
    anchorY: 54,
    radiusX: 34,
    radiusY: 24,
    freqX: 0.42,
    freqY: 0.63,
    freqZ: 0.31,
    phase: 0.4,
    speed: 0.45,
    minScale: 0.48,
    maxScale: 1.24,
    baseWidth: 360,
    playbackRate: 1.04,
    startTimeOffset: 0.5,
    mirror: false,
    baseTilt: -6,
  },
  {
    id: 'ray-dancer-top-right',
    videoIndex: 1,
    anchorX: 74,
    anchorY: 28,
    radiusX: 20,
    radiusY: 16,
    freqX: 0.55,
    freqY: 0.82,
    freqZ: 0.38,
    phase: 2.1,
    speed: 0.52,
    minScale: 0.32,
    maxScale: 0.86,
    baseWidth: 340,
    playbackRate: 0.94,
    startTimeOffset: 4.2,
    mirror: true,
    baseTilt: 8,
  },
  {
    id: 'mid-left-glider',
    videoIndex: 1,
    anchorX: 24,
    anchorY: 42,
    radiusX: 22,
    radiusY: 22,
    freqX: 0.48,
    freqY: 0.35,
    freqZ: 0.29,
    phase: 3.9,
    speed: 0.48,
    minScale: 0.34,
    maxScale: 0.96,
    baseWidth: 350,
    playbackRate: 1.12,
    startTimeOffset: 9.0,
    mirror: false,
    baseTilt: -10,
  },
  {
    id: 'deep-horizon-wanderer',
    videoIndex: 0,
    anchorX: 38,
    anchorY: 24,
    radiusX: 30,
    radiusY: 13,
    freqX: 0.36,
    freqY: 0.58,
    freqZ: 0.24,
    phase: 5.1,
    speed: 0.38,
    minScale: 0.17,
    maxScale: 0.44,
    baseWidth: 320,
    playbackRate: 0.88,
    startTimeOffset: 2.8,
    mirror: true,
    baseTilt: 5,
  },
  {
    id: 'lower-right-cruiser',
    videoIndex: 0,
    anchorX: 70,
    anchorY: 74,
    radiusX: 25,
    radiusY: 15,
    freqX: 0.51,
    freqY: 0.74,
    freqZ: 0.41,
    phase: 1.35,
    speed: 0.5,
    minScale: 0.3,
    maxScale: 0.9,
    baseWidth: 340,
    playbackRate: 1.18,
    startTimeOffset: 6.4,
    mirror: false,
    baseTilt: -4,
  },
  {
    id: 'far-top-left-drift',
    videoIndex: 1,
    anchorX: 18,
    anchorY: 20,
    radiusX: 16,
    radiusY: 14,
    freqX: 0.44,
    freqY: 0.67,
    freqZ: 0.27,
    phase: 4.5,
    speed: 0.42,
    minScale: 0.16,
    maxScale: 0.4,
    baseWidth: 310,
    playbackRate: 0.9,
    startTimeOffset: 12.5,
    mirror: false,
    baseTilt: 10,
  },
  {
    id: 'lower-left-phantom',
    videoIndex: 1,
    anchorX: 28,
    anchorY: 76,
    radiusX: 21,
    radiusY: 14,
    freqX: 0.47,
    freqY: 0.61,
    freqZ: 0.34,
    phase: 0.95,
    speed: 0.46,
    minScale: 0.22,
    maxScale: 0.64,
    baseWidth: 330,
    playbackRate: 1.06,
    startTimeOffset: 17.2,
    mirror: true,
    baseTilt: -8,
  },
  {
    id: 'distant-beam-keeper',
    videoIndex: 0,
    anchorX: 84,
    anchorY: 50,
    radiusX: 14,
    radiusY: 24,
    freqX: 0.39,
    freqY: 0.54,
    freqZ: 0.32,
    phase: 2.85,
    speed: 0.41,
    minScale: 0.18,
    maxScale: 0.5,
    baseWidth: 310,
    playbackRate: 0.97,
    startTimeOffset: 8.1,
    mirror: true,
    baseTilt: 12,
  },
];

// Complementary inner-wing & outer-wing colors for each butterfly in RGB [0..1]
interface WingColorPair {
  inner: [number, number, number];
  outer: [number, number, number];
}

const WING_PALETTES: WingColorPair[] = [
  { inner: [1.0, 0.78, 0.22], outer: [1.0, 0.36, 0.08] }, // Monarch Gold -> Ember Orange
  { inner: [0.35, 0.96, 1.0], outer: [0.16, 0.48, 1.0] }, // Morpho Cyan -> Sapphire
  { inner: [1.0, 0.54, 0.25], outer: [0.98, 0.2, 0.48] }, // Marigold -> Coral Rose
  { inner: [0.76, 0.58, 1.0], outer: [0.32, 0.78, 1.0] }, // Lavender -> Sky Teal
  { inner: [0.74, 1.0, 0.34], outer: [0.12, 0.84, 0.54] }, // Chartreuse -> Emerald
  { inner: [1.0, 0.84, 0.45], outer: [0.95, 0.35, 0.68] }, // Honey -> Magenta Mist
  { inner: [0.42, 0.92, 0.95], outer: [0.48, 0.34, 1.0] }, // Aqua -> Indigo
  { inner: [1.0, 0.9, 0.3], outer: [0.95, 0.48, 0.14] }, // Sunlit Amber -> Tangerine
];

const BF_VERTEX_SHADER = `#version 300 es
const vec2 corners[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
out vec2 vUv;
void main() {
  vec2 p = corners[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const BF_FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform sampler2D uVideo;
uniform vec3 uColorInner;
uniform vec3 uColorOuter;
uniform float uColorMix;
uniform float uMirror;

in vec2 vUv;
out vec4 fragColor;

void main() {
  vec2 uv = vec2(uMirror > 0.5 ? 1.0 - vUv.x : vUv.x, 1.0 - vUv.y);
  vec3 tex = texture(uVideo, uv).rgb;
  float lum = dot(tex, vec3(0.299, 0.587, 0.114));

  // Key out the pure black background cleanly (kills MP4 dark block artifacts)
  float alpha = smoothstep(0.08, 0.3, lum);
  if (alpha <= 0.005) {
    fragColor = vec4(0.0);
    return;
  }

  // Radial wing gradient from body center to wingtips
  float radial = clamp(length((vUv - vec2(0.5, 0.52)) * vec2(1.45, 1.75)), 0.0, 1.0);
  vec3 wingHue = mix(uColorInner, uColorOuter, radial);

  // Preserve crisp dithered luminance structure while tinting smoothly
  float shade = smoothstep(0.05, 0.92, lum);
  vec3 monoColor = vec3(shade);
  vec3 vividColor = wingHue * (0.38 + 0.72 * shade);
  vec3 rgb = mix(monoColor, vividColor, uColorMix);

  // Premultiplied alpha for clean 2D canvas compositing
  fragColor = vec4(rgb * alpha, alpha);
}`;

interface SharedButterflyProcessor {
  canvas: HTMLCanvasElement;
  renderVideo: (
    video: HTMLVideoElement,
    palette: WingColorPair,
    colorMix: number,
    mirror: boolean
  ) => boolean;
  dispose: () => void;
}

function createSharedButterflyProcessor(): SharedButterflyProcessor | null {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 270;

  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vs = compile(gl.VERTEX_SHADER, BF_VERTEX_SHADER);
  const fs = compile(gl.FRAGMENT_SHADER, BF_FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const vao = gl.createVertexArray();
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const uVideo = gl.getUniformLocation(program, 'uVideo');
  const uColorInner = gl.getUniformLocation(program, 'uColorInner');
  const uColorOuter = gl.getUniformLocation(program, 'uColorOuter');
  const uColorMix = gl.getUniformLocation(program, 'uColorMix');
  const uMirror = gl.getUniformLocation(program, 'uMirror');

  return {
    canvas,
    renderVideo(video, palette, colorMix, mirror) {
      if (gl.isContextLost() || video.readyState < 2 || video.videoWidth <= 0) {
        return false;
      }

      const targetW = Math.min(480, video.videoWidth);
      const targetH = Math.min(270, Math.round((targetW * video.videoHeight) / video.videoWidth));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);

      gl.uniform1i(uVideo, 0);
      gl.uniform3f(uColorInner, palette.inner[0], palette.inner[1], palette.inner[2]);
      gl.uniform3f(uColorOuter, palette.outer[0], palette.outer[1], palette.outer[2]);
      gl.uniform1f(uColorMix, clamp(colorMix, 0, 1));
      gl.uniform1f(uMirror, mirror ? 1 : 0);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
    dispose() {
      if (!gl.isContextLost()) {
        gl.deleteTexture(texture);
        gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
      }
    },
  };
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface PathSample {
  xPct: number;
  yPct: number;
  depth: number; // 0 (far) -> 1 (near)
}

function sampleFlightPath(flight: ButterflyFlightPath, time: number): PathSample {
  const t = time * flight.speed + flight.phase;

  // Multi-harmonic Lissajous curve so trajectories never feel robotic
  const xWave =
    Math.sin(t * flight.freqX) * 0.72 +
    Math.cos(t * flight.freqX * 1.618 + 0.8) * 0.28;
  const yWave =
    Math.sin(t * flight.freqY + 0.7) * 0.68 +
    Math.sin(t * flight.freqY * 2.15 + 1.9) * 0.22 +
    Math.cos(t * 2.4 + flight.phase) * 0.1; // gentle wing-beat lift

  // Depth wave mapped smoothly to [0, 1]
  const rawZ =
    Math.sin(t * flight.freqZ + 1.1) * 0.75 +
    Math.cos(t * flight.freqZ * 1.7 + 2.4) * 0.25;
  const depth = clamp(0.5 + 0.5 * rawZ, 0, 1);

  return {
    xPct: flight.anchorX + xWave * flight.radiusX,
    yPct: flight.anchorY + yWave * flight.radiusY,
    depth,
  };
}

export function ButterflyStage({
  videoSources,
  flights = DEFAULT_BUTTERFLY_FLIGHTS,
  count,
  flightSpeed = 1,
  butterflyColorProgress = 0,
  backgroundLayer,
  sideRaysProps,
  dualRays = true,
  mouseParallax = true,
  children,
  className = '',
  style,
}: ButterflyStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const butterflyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const pointerRef = useRef({ targetX: 0, targetY: 0, x: 0, y: 0 });
  const speedRef = useRef(flightSpeed);
  speedRef.current = flightSpeed;

  const colorProgressRef = useRef(butterflyColorProgress);
  colorProgressRef.current = clamp(butterflyColorProgress, 0, 1);

  const activeFlights = useMemo(() => {
    const limit = count ?? flights.length;
    return flights.slice(0, clamp(limit, 1, flights.length));
  }, [flights, count]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || activeFlights.length === 0) return;

    const processor = createSharedButterflyProcessor();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let simTime = 0;
    let lastNow = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      if (!mouseParallax) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current.targetX = clamp(nx, -1, 1);
      pointerRef.current.targetY = clamp(ny, -1, 1);
    };

    const onPointerLeave = () => {
      pointerRef.current.targetX = 0;
      pointerRef.current.targetY = 0;
    };

    if (mouseParallax) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
    }

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;

      if (!reducedMotion) {
        simTime += dt * speedRef.current;
      }

      // Smoothly damp pointer parallax
      const pointer = pointerRef.current;
      const damp = 1 - Math.exp(-5.5 * dt);
      pointer.x += (pointer.targetX - pointer.x) * damp;
      pointer.y += (pointer.targetY - pointer.y) * damp;

      const width = stage.clientWidth || window.innerWidth;
      const height = stage.clientHeight || window.innerHeight;
      const sampleStep = 0.08;
      const colorMix = colorProgressRef.current;

      for (let i = 0; i < activeFlights.length; i += 1) {
        const flight = activeFlights[i];
        const el = butterflyRefs.current[i];
        if (!el) continue;

        // 1. Update 3D spatial position & scale (unchanged flight choreography)
        const curr = sampleFlightPath(flight, simTime);
        const next = sampleFlightPath(flight, simTime + sampleStep);

        const vx = ((next.xPct - curr.xPct) / 100) * width;
        const vy = ((next.yPct - curr.yPct) / 100) * height;
        const vz = next.depth - curr.depth;

        const parallaxFactor = lerp(10, 54, curr.depth);
        const px =
          (curr.xPct / 100) * width -
          (mouseParallax ? pointer.x * parallaxFactor : 0);
        const py =
          (curr.yPct / 100) * height -
          (mouseParallax ? pointer.y * parallaxFactor * 0.75 : 0);

        const easedDepth = Math.pow(curr.depth, 1.25);
        const scale = lerp(flight.minScale, flight.maxScale, easedDepth);
        const zTranslatePx = lerp(-420, 220, curr.depth);

        const bankZ = clamp(vx * 0.9 + (flight.baseTilt ?? 0), -22, 22);
        const yawY = clamp(vx * 1.15, -28, 28);
        const pitchX = clamp(-vy * 1.1 + vz * 180, -20, 20);

        const opacity = lerp(0.36, 1, Math.pow(curr.depth, 0.78));
        const blurPx = curr.depth < 0.35 ? lerp(1.6, 0, curr.depth / 0.35) : 0;
        const zIndex = 10 + Math.round(curr.depth * 40);

        el.style.transform =
          `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, ${zTranslatePx.toFixed(1)}px) ` +
          `translate(-50%, -50%) ` +
          `rotateX(${pitchX.toFixed(2)}deg) ` +
          `rotateY(${yawY.toFixed(2)}deg) ` +
          `rotateZ(${bankZ.toFixed(2)}deg) ` +
          `scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        el.style.zIndex = String(zIndex);

        // 2. Render alpha-keyed & colorized butterfly frame onto 2D canvas
        const vid = videoRefs.current[i];
        const outCanvas = canvasRefs.current[i];
        if (processor && vid && outCanvas) {
          const palette = WING_PALETTES[i % WING_PALETTES.length];
          if (processor.renderVideo(vid, palette, colorMix, Boolean(flight.mirror))) {
            const cw = processor.canvas.width;
            const ch = processor.canvas.height;
            if (outCanvas.width !== cw || outCanvas.height !== ch) {
              outCanvas.width = cw;
              outCanvas.height = ch;
            }
            const ctx = outCanvas.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, cw, ch);
              ctx.drawImage(processor.canvas, 0, 0, cw, ch);
            }
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      processor?.dispose();
      if (mouseParallax) {
        window.removeEventListener('pointermove', onPointerMove);
        document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, [activeFlights, mouseParallax]);

  const mergedRaysProps: SideRaysProps = {
    origin: 'top-right',
    rayColor1: '#eef4ff',
    rayColor2: '#7aa7ff',
    blend: 0.5,
    speed: 1.8,
    intensity: 1.85,
    spread: 2.2,
    density: 5.5,
    sharpness: 0.48,
    falloff: 1.5,
    glow: 1.8,
    saturation: 0.95,
    dust: 0.35,
    followMouse: true,
    mouseInfluence: 0.55,
    intro: true,
    opacity: 0.95,
    ...sideRaysProps,
  };

  return (
    <div
      ref={stageRef}
      className={`relative min-h-screen w-full overflow-hidden bg-black text-white ${className}`.trim()}
      style={{
        backgroundColor: '#000000',
        ...style,
      }}
    >
      {/* Source videos kept inside viewport at near-zero opacity so Chrome never throttles decoding */}
      <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-2 w-2 overflow-hidden opacity-[0.001]">
        {activeFlights.map((flight, index) => {
          const src = videoSources[flight.videoIndex % videoSources.length];
          return (
            <video
              key={`src-${flight.id}`}
              ref={(el) => {
                videoRefs.current[index] = el;
              }}
              src={src}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              onLoadedMetadata={(e) => {
                const vid = e.currentTarget;
                vid.playbackRate = flight.playbackRate;
                if (vid.duration && Number.isFinite(vid.duration)) {
                  vid.currentTime = flight.startTimeOffset % vid.duration;
                }
                void vid.play().catch(() => {});
              }}
            />
          );
        })}
      </div>

      {/* Optional Revealed Background (e.g., DitheredPixelReveal) */}
      {backgroundLayer && (
        <div className="pointer-events-none absolute inset-0 z-[1]">
          {backgroundLayer}
        </div>
      )}

      {/* React Bits Side Rays Primary Layer */}
      <div className="pointer-events-none absolute inset-0 z-[2] mix-blend-screen">
        <SideRays {...mergedRaysProps} />
      </div>

      {/* Subtle Secondary Counter-Ray Layer for Depth */}
      {dualRays && (
        <div className="pointer-events-none absolute inset-0 z-[3] mix-blend-screen">
          <SideRays
            origin={mergedRaysProps.origin === 'bottom-left' ? 'top-right' : 'bottom-left'}
            rayColor1="#9cb8ff"
            rayColor2="#354f8f"
            blend={0.5}
            speed={0.6}
            intensity={0.45}
            spread={2.4}
            density={4}
            sharpness={0.35}
            falloff={1.75}
            glow={1.1}
            dust={0.18}
            followMouse={false}
            intro={true}
            opacity={0.42}
          />
        </div>
      )}

      {/* Subtle Vignette behind foreground butterflies */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 45%, rgba(0, 0, 0, 0.45) 100%)',
        }}
      />

      {/* 3D Butterfly Flight Stage — true alpha-keyed canvases (black bg removed) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        style={{
          perspective: '1200px',
          perspectiveOrigin: '50% 50%',
        }}
      >
        {activeFlights.map((flight, index) => (
          <div
            key={flight.id}
            ref={(el) => {
              butterflyRefs.current[index] = el;
            }}
            className="pointer-events-none absolute top-0 left-0 will-change-transform"
            style={{
              width: `${flight.baseWidth}px`,
            }}
          >
            <canvas
              ref={(el) => {
                canvasRefs.current[index] = el;
              }}
              width={480}
              height={270}
              className="block h-auto w-full select-none bg-transparent"
            />
          </div>
        ))}
      </div>

      {/* Website Content Slot */}
      {children && <div className="relative z-30 min-h-screen w-full">{children}</div>}
    </div>
  );
}

export default ButterflyStage;
