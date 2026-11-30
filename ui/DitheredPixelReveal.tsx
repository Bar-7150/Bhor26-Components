'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

export interface DitheredPixelRevealProps {
  /** Image URL to render with fine 1px Bayer dithering */
  src: string;
  /** Scroll-driven reveal progress from 0 (hidden/black) to 1 (fully revealed) */
  revealProgress: number;
  /** Dither dot scale in physical pixels (default 1 for crisp 1px fine dithering without blocky pixelation) */
  pixelSize?: number;
  /** Size of the macro pixel blocks for the top-and-bottom opening mask in CSS px (default 22) */
  revealBlockSize?: number;
  /** Quantized color levels per RGB channel for dithering (default 7) */
  colorLevels?: number;
  /** Optional className */
  className?: string;
  /** Optional inline styles */
  style?: CSSProperties;
}

const VERTEX_SHADER = `#version 300 es
const vec2 corners[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uImageSize;
uniform float uDpr;
uniform float uPixelSize;
uniform float uBlockSize;
uniform float uColorLevels;
uniform float uReveal;
uniform float uTime;

out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 41.37);
  return fract(p.x * p.y);
}

// Normalized 8x8 Bayer threshold matrix in [0, 1)
float bayer8(vec2 pos) {
  int x = int(mod(pos.x, 8.0));
  int y = int(mod(pos.y, 8.0));
  int index = 0;
  // Compute 8x8 Bayer recursively via bit-interleaving
  for (int i = 0; i < 3; i++) {
    int bx = (x >> (2 - i)) & 1;
    int by = (y >> (2 - i)) & 1;
    int cell = ((bx ^ by) << 1) | by;
    index = (index << 2) | cell;
  }
  return (float(index) + 0.5) / 64.0;
}

vec2 coverUv(vec2 fragCoord, vec2 res, vec2 imgSize) {
  vec2 uv = fragCoord / res;
  // Flip Y for HTML image texture orientation
  uv.y = 1.0 - uv.y;
  float screenAspect = res.x / max(1.0, res.y);
  float imgAspect = imgSize.x / max(1.0, imgSize.y);
  vec2 scale = vec2(1.0);
  if (screenAspect > imgAspect) {
    scale.y = imgAspect / screenAspect;
  } else {
    scale.x = screenAspect / imgAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

void main() {
  if (uReveal <= 0.001) {
    fragColor = vec4(0.0);
    return;
  }

  float dpr = max(1.0, uDpr);
  float blockStep = max(6.0, uBlockSize * dpr);

  // Macro grid for top-and-bottom pixelated opening
  vec2 blockCoord = floor(gl_FragCoord.xy / blockStep);
  vec2 blockCenter = (blockCoord + 0.5) * blockStep;
  float normY = clamp(blockCenter.y / max(1.0, uResolution.y), 0.0, 1.0);

  // Distance from vertical center: 0 at center, 1 at top/bottom edges
  // New screen opens pixelated from the center outward toward top & bottom borders
  float fromCenter = abs(normY - 0.5) * 2.0;

  // Stepped wave + Bayer + deterministic hash so pixel squares snap open organically
  float colWave = 0.08 * sin(blockCoord.x * 0.37) + 0.05 * cos(blockCoord.x * 0.83);
  float blockNoise = hash(blockCoord);
  float bayerMacro = bayer8(blockCoord);
  float threshold = clamp(
    fromCenter * 0.72 + blockNoise * 0.19 + bayerMacro * 0.09 + colWave * 0.5,
    0.0,
    1.0
  );

  // Sub-pixel 2x2 stepped dissolve at the leading edge of the opening
  vec2 subCoord = floor(gl_FragCoord.xy / (blockStep * 0.5));
  float subJitter = (hash(subCoord) - 0.5) * 0.08;
  float revealFront = uReveal * 1.14 - 0.04;
  float revealed = step(threshold + subJitter, revealFront);

  if (revealed < 0.5) {
    fragColor = vec4(0.0);
    return;
  }

  // Sample texture at native full resolution (no blocky pixelation) with fine 1px Bayer dithering
  vec2 uv = coverUv(gl_FragCoord.xy, uResolution, uImageSize);
  vec2 ditherCoord = floor(gl_FragCoord.xy / max(1.0, uPixelSize));

  vec3 tex = texture(uTexture, clamp(uv, 0.0, 1.0)).rgb;

  // Boost contrast & vibrance so the dithered colors stay rich and vivid
  float lum = dot(tex, vec3(0.299, 0.587, 0.114));
  vec3 saturated = mix(vec3(lum), tex, 1.24);
  vec3 graded = clamp((saturated - 0.025) * 1.12, 0.0, 1.0);

  // Vignette on the new screen (applied before dithering so shadows stipple naturally)
  vec2 screenPos = gl_FragCoord.xy / max(vec2(1.0), uResolution);
  float radialDist = length((screenPos - 0.5) * vec2(1.3, 1.45));
  float radialVig = 1.0 - smoothstep(0.35, 1.02, radialDist);
  float edgeVig = smoothstep(0.0, 0.18, screenPos.y) * smoothstep(1.0, 0.82, screenPos.y);
  float vignette = clamp(radialVig * (0.35 + 0.65 * edgeVig), 0.0, 1.0);
  graded *= mix(0.14, 1.0, vignette);

  // Apply 8x8 ordered Bayer dithering at crisp 1px scale (no blocky pixel grid)
  float dither = bayer8(ditherCoord) - 0.5;
  float levels = max(2.0, uColorLevels);
  vec3 dithered = floor(clamp(graded + dither / levels, 0.0, 1.0) * levels + 0.5) / levels;

  // Subtle frontier glow on newly opened edge pixels
  float edgeSpark = smoothstep(0.08, 0.0, abs(revealFront - (threshold + subJitter)))
    * (1.0 - smoothstep(0.92, 1.0, uReveal));
  float twinkle = 0.85 + 0.15 * sin(uTime * 3.0 + blockNoise * 18.0);
  vec3 finalColor = mix(dithered, max(dithered, vec3(0.32, 0.65, 0.62) * twinkle), edgeSpark * 0.35);

  // Soft outer vignette polish so borders blend cleanly into black
  finalColor *= mix(0.42, 1.0, vignette);

  fragColor = vec4(finalColor, 1.0);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function DitheredPixelReveal({
  src,
  revealProgress,
  pixelSize = 1,
  revealBlockSize = 22,
  colorLevels = 7,
  className = '',
  style,
}: DitheredPixelRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(revealProgress);
  progressRef.current = Math.min(1, Math.max(0, revealProgress));

  const settingsRef = useRef({ pixelSize, revealBlockSize, colorLevels });
  settingsRef.current = { pixelSize, revealBlockSize, colorLevels };

  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    wakeRef.current?.();
  }, [revealProgress, pixelSize, revealBlockSize, colorLevels]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return;
    }

    const vao = gl.createVertexArray();
    const texture = gl.createTexture();
    let imageSize = { w: 1920, h: 1080 };
    let textureReady = false;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (gl.isContextLost()) return;
      imageSize = { w: img.naturalWidth || 1920, h: img.naturalHeight || 1080 };
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      textureReady = true;
      wakeRef.current?.();
    };
    img.src = src;

    const uniforms = {
      uTexture: gl.getUniformLocation(program, 'uTexture'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uImageSize: gl.getUniformLocation(program, 'uImageSize'),
      uDpr: gl.getUniformLocation(program, 'uDpr'),
      uPixelSize: gl.getUniformLocation(program, 'uPixelSize'),
      uBlockSize: gl.getUniformLocation(program, 'uBlockSize'),
      uColorLevels: gl.getUniformLocation(program, 'uColorLevels'),
      uReveal: gl.getUniformLocation(program, 'uReveal'),
      uTime: gl.getUniformLocation(program, 'uTime'),
    };

    let dpr = 1;
    let rafId = 0;
    const startTime = performance.now();

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const draw = (now: number) => {
      rafId = 0;
      if (!textureReady || gl.isContextLost()) return;

      const s = settingsRef.current;
      const reveal = progressRef.current;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uniforms.uTexture, 0);
      gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
      gl.uniform2f(uniforms.uImageSize, imageSize.w, imageSize.h);
      gl.uniform1f(uniforms.uDpr, dpr);
      gl.uniform1f(uniforms.uPixelSize, s.pixelSize);
      gl.uniform1f(uniforms.uBlockSize, s.revealBlockSize);
      gl.uniform1f(uniforms.uColorLevels, s.colorLevels);
      gl.uniform1f(uniforms.uReveal, reveal);
      gl.uniform1f(uniforms.uTime, (now - startTime) * 0.001);

      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Keep subtle shimmer alive while partially opening
      if (reveal > 0.01 && reveal < 0.99) {
        rafId = requestAnimationFrame(draw);
      }
    };

    wakeRef.current = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const observer = new ResizeObserver(() => {
      resize();
      wakeRef.current?.();
    });
    observer.observe(container);
    resize();

    return () => {
      cancelAnimationFrame(rafId);
      wakeRef.current = null;
      observer.disconnect();
      if (!gl.isContextLost()) {
        gl.deleteTexture(texture);
        gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
      }
    };
  }, [src]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none relative h-full w-full overflow-hidden ${className}`.trim()}
      style={style}
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  );
}

export default DitheredPixelReveal;
