import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type ShaderCanvasVariant = 'global' | 'hero' | 'subtle';

export interface ShaderCanvasProps {
  className?: string;
  variant?: ShaderCanvasVariant;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  uniform float u_mouseActive;
  uniform float u_velocity;
  uniform float u_scroll;
  uniform float u_density;
  uniform float u_strength;
  uniform float u_motionScale;

  varying vec2 vUv;

  // Static archival paper-tooth hash dither
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // Classic Ashima 2D Simplex Noise
  vec3 mod289(vec3 x) {
    return x - floor(x * (1.0 / 289.0)) * 289.0;
  }

  vec2 mod289(vec2 x) {
    return x - floor(x * (1.0 / 289.0)) * 289.0;
  }

  vec3 permute(vec3 x) {
    return mod289(((x * 34.0) + 1.0) * x);
  }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,  // (3.0 - sqrt(3.0)) / 6.0
      0.366025403784439,  // 0.5 * (sqrt(3.0) - 1.0)
      -0.577350269189626, // -1.0 + 2.0 * C.x
      0.024390243902439   // 1.0 / 41.0
    );

    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);

    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;

    i = mod289(i);
    vec3 p = permute(
      permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
    );

    vec3 m = max(
      0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
      0.0
    );
    m = m * m;
    m = m * m;

    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;

    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  // Smooth 4-octave FBM for clean breathable Swisstopo relief
  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      value += amp * snoise(p);
      p = rot * p * 1.96 + vec2(17.1, 31.7);
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 uv = vUv;
    vec2 st = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mouseSt = (u_mouse - 0.5) * vec2(aspect, 1.0);

    float t = u_time * 0.068 * u_motionScale;
    float mapScale = 1.18;

    // Continuous scroll-linked cartographic glide across all pages
    vec2 p = st * mapScale + vec2(0.0, -u_scroll * 0.32);

    // Gentle fluid liquid-ink cursor displacement (breathable, zero harsh blotch)
    vec2 delta = st - mouseSt;
    float dist = length(delta);
    vec2 dir = delta / max(dist, 0.0001);
    vec2 tangent = vec2(-dir.y, dir.x);

    float cursorField = exp(-dist * dist * 5.6) * u_mouseActive;
    float rippleWave = sin(dist * 17.5 - u_time * 3.1) * exp(-dist * 3.4);

    p -= dir * cursorField * (0.095 + u_velocity * 0.21);
    p += tangent * cursorField * (0.045 + u_velocity * 0.13);
    p += dir * rippleWave * u_velocity * u_mouseActive * 0.038;

    // Two-stage domain warping for flowing organic Swisstopo contour lines
    vec2 q = vec2(
      fbm(p + vec2(0.0, t * 0.62)),
      fbm(p + vec2(5.2, 1.3) - vec2(t * 0.48, 0.0))
    );

    vec2 r = vec2(
      fbm(p + 1.65 * q + vec2(1.7, 9.2) + vec2(t * 0.72, -t * 0.42)),
      fbm(p + 1.65 * q + vec2(8.3, 2.8) + vec2(-t * 0.48, t * 0.64))
    );

    float elevation = fbm(p + 1.32 * r);
    // Subtle graceful elevation lift around cursor without clumping contours
    elevation += cursorField * (0.11 + u_velocity * 0.24);
    elevation += rippleWave * u_velocity * u_mouseActive * 0.055;

    // Anti-aliased Swisstopo iso-contour extraction via screen-space derivatives
    float scaled = elevation * u_density;
    float frac = abs(fract(scaled - 0.5) - 0.5);
    float fw = max(fwidth(scaled), 0.002);
    float minorContour = 1.0 - smoothstep(0.0, fw * 1.36, frac);

    // Every 4th contour is a major cartographic index line
    float majorScaled = scaled * 0.25;
    float majorFrac = abs(fract(majorScaled - 0.5) - 0.5);
    float majorFw = max(fwidth(majorScaled), 0.0012);
    float majorContour = 1.0 - smoothstep(0.0, majorFw * 1.72, majorFrac);

    // Swiss Cartographic Mineral-Sage & Forest Green Palette
    vec3 bone = vec3(0.9529, 0.9451, 0.9176);        // #F3F1EA archival paper
    vec3 mineralSage = vec3(0.8863, 0.9176, 0.8863); // #E2EAE2 soft elevation wash
    vec3 celadonMist = vec3(0.8471, 0.8980, 0.8627); // #D8E5DC high plateau tint
    vec3 pineInk = vec3(0.0863, 0.1373, 0.1098);     // #16231C deep pine-ink contours
    vec3 forestGreen = vec3(0.1059, 0.4196, 0.3098); // #1B6B4F Swiss cartographic green
    vec3 emeraldSage = vec3(0.1725, 0.5412, 0.4078); // #2C8A68 luminous velocity bloom

    // Soft stepped mineral-sage relief tinting across elevation bands
    float bandLow = smoothstep(-0.48, 0.42, elevation);
    float bandHigh = smoothstep(0.18, 0.72, elevation);
    vec3 col = mix(bone, mineralSage, bandLow * 0.60 * u_strength);
    col = mix(col, celadonMist, bandHigh * 0.32 * u_strength);

    // Subtle localized emerald-sage vellum aura on active cursor ripples
    float velZone = exp(-dist * dist * 4.4) * u_mouseActive;
    float cursorBloom = clamp(
      velZone * (0.28 + smoothstep(0.03, 0.55, u_velocity) * 0.88),
      0.0,
      1.0
    );
    col = mix(col, mineralSage, velZone * 0.22);

    // Clean, breathable contour line hierarchy (~10% cleaner print contrast behind foreground type)
    float minorAlpha = minorContour * 0.095 * u_strength;
    float majorAlpha = majorContour * 0.198 * u_strength;
    float lineAlpha = max(minorAlpha, majorAlpha);

    // Major index contours naturally carry refined Swiss forest green + pine-ink
    vec3 baseContourCol = mix(pineInk, forestGreen, 0.26 + majorContour * 0.34);

    // Cursor velocity smoothly blooms nearby contours into forest green & emerald-sage
    vec3 activeContourCol = mix(forestGreen, emeraldSage, clamp(u_velocity * 0.85 + majorContour * 0.25, 0.0, 1.0));
    vec3 contourColor = mix(baseContourCol, activeContourCol, cursorBloom);
    float finalLineAlpha = mix(
      lineAlpha,
      min(lineAlpha * 1.9 + majorContour * 0.20, 0.58),
      cursorBloom
    );

    col = mix(col, contourColor, finalLineAlpha);

    // Static tactile archival paper-tooth grain
    float grain = (hash12(gl_FragCoord.xy) - 0.5) * 0.013;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function variantParams(variant: ShaderCanvasVariant): { density: number; strength: number } {
  if (variant === 'subtle') {
    return { density: 9.0, strength: 0.82 };
  }
  if (variant === 'hero') {
    return { density: 11.0, strength: 1.05 };
  }
  // 'global': clean, breathable Swisstopo cartographic relief flowing across every page
  return { density: 10.2, strength: 1.0 };
}

function canCreateWebGLContext(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2', { antialias: true, alpha: false }) ??
      testCanvas.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) return false;
    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) {
      loseExt.loseContext();
    }
    return true;
  } catch {
    return false;
  }
}

function mountCanvas2DFallback(
  container: HTMLDivElement,
  variant: ShaderCanvasVariant,
  reducedMotionQuery: MediaQueryList,
): () => void {
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.pointerEvents = 'none';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return () => {
      canvas.remove();
    };
  }

  let width = Math.max(container.clientWidth, 1);
  let height = Math.max(container.clientHeight, 1);
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = 0;
  let reducedMotion = reducedMotionQuery.matches;
  let isVisible = true;
  let isHidden = document.hidden;

  const { strength } = variantParams(variant);
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: 0, targetActive: 0, vel: 0 };
  let scrollYNorm = window.scrollY / Math.max(window.innerHeight, 1);

  const resize = () => {
    const rect = container.getBoundingClientRect();
    width = Math.max(Math.floor(rect.width), 1);
    height = Math.max(Math.floor(rect.height), 1);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const field = (nx: number, ny: number, t: number): number => {
    const dx = nx - mouse.x;
    const dy = ny - mouse.y;
    const d2 = dx * dx + dy * dy;
    const warp = Math.exp(-d2 * 10.5) * mouse.active * (0.2 + mouse.vel * 0.34);
    const wx = nx - dx * warp + Math.sin(ny * 2.9 + t * 0.36) * 0.16;
    const wy = ny - dy * warp + Math.cos(nx * 2.6 - t * 0.3 + scrollYNorm * 0.45) * 0.16;
    return (
      Math.sin(wx * 4.8 + Math.cos(wy * 4.1 + t * 0.25)) * 0.5 +
      Math.cos(wy * 5.6 - Math.sin(wx * 3.4 - t * 0.22)) * 0.35 +
      Math.sin((wx + wy) * 4.0 + t * 0.18) * 0.2 +
      warp * 0.85
    );
  };

  const renderFrame = (timeSec: number) => {
    // Archival bone base with soft mineral-sage diagonal relief gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#F3F1EA');
    bgGrad.addColorStop(0.52, '#ECEFE8');
    bgGrad.addColorStop(1, '#E2EAE2');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const t = reducedMotion ? 0.4 : timeSec;
    const cols = width < 768 ? 42 : 70;
    const rows = Math.max(24, Math.round((cols * height) / Math.max(width, 1)));
    const cellW = width / cols;
    const cellH = height / rows;

    const vals = new Float32Array((rows + 1) * (cols + 1));
    const stride = cols + 1;
    for (let r = 0; r <= rows; r += 1) {
      const ny = r / rows;
      for (let c = 0; c <= cols; c += 1) {
        vals[r * stride + c] = field(c / cols, ny, t);
      }
    }

    const levels = variant === 'subtle' ? 9 : 11;
    for (let lv = 0; lv < levels; lv += 1) {
      const iso = -1.02 + (lv / (levels - 1)) * 2.04;
      const isMajor = lv % 3 === 0;
      const baseAlpha = (isMajor ? 0.19 : 0.092) * strength;

      ctx.lineWidth = isMajor ? 1.15 : 0.75;
      ctx.beginPath();
      const greenSegments: Array<[number, number, number, number]> = [];

      for (let r = 0; r < rows; r += 1) {
        const y0 = r * cellH;
        const y1 = y0 + cellH;
        for (let c = 0; c < cols; c += 1) {
          const x0 = c * cellW;
          const x1 = x0 + cellW;
          const i00 = r * stride + c;
          const v00 = vals[i00];
          const v10 = vals[i00 + 1];
          const v11 = vals[i00 + stride + 1];
          const v01 = vals[i00 + stride];

          const pts: Array<[number, number]> = [];
          if ((v00 < iso) !== (v10 < iso)) {
            const f = (iso - v00) / (v10 - v00 || 0.0001);
            pts.push([x0 + f * cellW, y0]);
          }
          if ((v10 < iso) !== (v11 < iso)) {
            const f = (iso - v10) / (v11 - v10 || 0.0001);
            pts.push([x1, y0 + f * cellH]);
          }
          if ((v11 < iso) !== (v01 < iso)) {
            const f = (iso - v01) / (v11 - v01 || 0.0001);
            pts.push([x0 + f * cellW, y1]);
          }
          if ((v01 < iso) !== (v00 < iso)) {
            const f = (iso - v00) / (v01 - v00 || 0.0001);
            pts.push([x0, y0 + f * cellH]);
          }

          if (pts.length >= 2) {
            const mx = (pts[0][0] + pts[1][0]) * 0.5 / width - mouse.x;
            const my = (pts[0][1] + pts[1][1]) * 0.5 / height - mouse.y;
            const nearCursor = mx * mx + my * my < 0.055 && mouse.active > 0.2;
            if (nearCursor) {
              greenSegments.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]);
            } else {
              ctx.moveTo(pts[0][0], pts[0][1]);
              ctx.lineTo(pts[1][0], pts[1][1]);
            }
          }
        }
      }

      ctx.strokeStyle = isMajor
        ? `rgba(27, 107, 79, ${(baseAlpha * 0.92).toFixed(3)})`
        : `rgba(22, 35, 28, ${baseAlpha.toFixed(3)})`;
      ctx.stroke();

      if (greenSegments.length > 0) {
        ctx.beginPath();
        for (let i = 0; i < greenSegments.length; i += 1) {
          const s = greenSegments[i];
          ctx.moveTo(s[0], s[1]);
          ctx.lineTo(s[2], s[3]);
        }
        const bloomAlpha = Math.min(0.56, baseAlpha + 0.14 + mouse.vel * 0.3);
        ctx.strokeStyle =
          mouse.vel > 0.25
            ? `rgba(44, 138, 104, ${bloomAlpha.toFixed(3)})`
            : `rgba(27, 107, 79, ${bloomAlpha.toFixed(3)})`;
        ctx.stroke();
      }
    }
  };

  let lastTs = performance.now();
  let elapsed = 0;

  const tick = (now: number) => {
    const dt = Math.min((now - lastTs) * 0.001, 0.05);
    lastTs = now;
    elapsed += dt;

    const ease = 1 - Math.exp(-6.5 * dt);
    const prevX = mouse.x;
    const prevY = mouse.y;
    mouse.x += (mouse.tx - mouse.x) * ease;
    mouse.y += (mouse.ty - mouse.y) * ease;
    mouse.active += (mouse.targetActive - mouse.active) * (1 - Math.exp(-4.5 * dt));

    const speed = Math.hypot(mouse.x - prevX, mouse.y - prevY) / Math.max(dt, 0.008);
    const targetVel = Math.min(speed * 1.05, 1);
    mouse.vel += (targetVel - mouse.vel) * (1 - Math.exp(-4.5 * dt));

    renderFrame(elapsed);

    if (!reducedMotion && isVisible && !isHidden) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  };

  const startLoop = () => {
    if (rafId !== 0) return;
    lastTs = performance.now();
    if (reducedMotion) {
      renderFrame(0.4);
      return;
    }
    if (isVisible && !isHidden) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (reducedMotion) return;
    const rect = container.getBoundingClientRect();
    const inside =
      e.clientX >= rect.left - 80 &&
      e.clientX <= rect.right + 80 &&
      e.clientY >= rect.top - 80 &&
      e.clientY <= rect.bottom + 80;
    mouse.targetActive = inside ? 1 : 0;
    if (inside && rect.width > 0 && rect.height > 0) {
      mouse.tx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      mouse.ty = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    }
  };

  const handlePointerLeave = () => {
    mouse.targetActive = 0;
  };

  const handleScroll = () => {
    scrollYNorm = window.scrollY / Math.max(window.innerHeight, 1);
  };

  const handleVisibility = () => {
    isHidden = document.hidden;
    if (isHidden && rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!isHidden) {
      startLoop();
    }
  };

  const handleMotionChange = (e: MediaQueryListEvent) => {
    reducedMotion = e.matches;
    if (reducedMotion && rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      renderFrame(0.4);
    } else {
      startLoop();
    }
  };

  const ro = new ResizeObserver(() => {
    resize();
    if (reducedMotion) renderFrame(0.4);
  });
  ro.observe(container);

  const io = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isVisible = entry ? entry.isIntersecting : true;
      if (!isVisible && rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (isVisible) {
        startLoop();
      }
    },
    { threshold: 0.01 },
  );
  io.observe(container);

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
  window.addEventListener('scroll', handleScroll, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);
  reducedMotionQuery.addEventListener('change', handleMotionChange);

  resize();
  startLoop();

  return () => {
    if (rafId !== 0) window.cancelAnimationFrame(rafId);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerleave', handlePointerLeave);
    window.removeEventListener('scroll', handleScroll);
    document.removeEventListener('visibilitychange', handleVisibility);
    reducedMotionQuery.removeEventListener('change', handleMotionChange);
    canvas.remove();
  };
}

export function ShaderCanvas({ className = '', variant = 'global' }: ShaderCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cleanupFallback: (() => void) | null = null;

    if (!canCreateWebGLContext()) {
      cleanupFallback = mountCanvas2DFallback(container, variant, reducedMotionQuery);
      return () => {
        cleanupFallback?.();
      };
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
        depth: false,
        stencil: false,
      });
    } catch {
      cleanupFallback = mountCanvas2DFallback(container, variant, reducedMotionQuery);
      return () => {
        cleanupFallback?.();
      };
    }

    const initialW = Math.max(container.clientWidth, 1);
    const initialH = Math.max(container.clientHeight, 1);
    const initialDpr = Math.min(window.devicePixelRatio || 1, 2);

    renderer.setPixelRatio(initialDpr);
    renderer.setSize(initialW, initialH, false);
    renderer.setClearColor(0xf3f1ea, 1);

    const glCanvas = renderer.domElement;
    glCanvas.style.width = '100%';
    glCanvas.style.height = '100%';
    glCanvas.style.display = 'block';
    glCanvas.style.pointerEvents = 'none';
    glCanvas.setAttribute('aria-hidden', 'true');
    container.appendChild(glCanvas);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const { density, strength } = variantParams(variant);
    const uniforms = {
      u_time: { value: 0 },
      u_resolution: { value: new THREE.Vector2(initialW * initialDpr, initialH * initialDpr) },
      u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
      u_mouseActive: { value: 0 },
      u_velocity: { value: 0 },
      u_scroll: { value: window.scrollY / Math.max(window.innerHeight, 1) },
      u_density: { value: density },
      u_strength: { value: strength },
      u_motionScale: { value: reducedMotionQuery.matches ? 0.0 : 1.0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    let rafId = 0;
    let disposed = false;
    let contextLost = false;
    let reducedMotion = reducedMotionQuery.matches;
    let isVisible = true;
    let isHidden = document.hidden;
    let elapsed = 0;
    let lastTs = performance.now();

    const mouseTarget = { x: 0.5, y: 0.5, active: 0 };
    const mouseSmooth = { x: 0.5, y: 0.5, active: 0, velocity: 0 };
    let scrollTarget = window.scrollY / Math.max(window.innerHeight, 1);
    let scrollSmooth = scrollTarget;

    const syncSize = (w: number, h: number) => {
      const safeW = Math.max(Math.floor(w), 1);
      const safeH = Math.max(Math.floor(h), 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(safeW, safeH, false);
      uniforms.u_resolution.value.set(safeW * dpr, safeH * dpr);
    };

    const renderOnce = (t: number) => {
      uniforms.u_time.value = t;
      uniforms.u_mouse.value.set(mouseSmooth.x, mouseSmooth.y);
      uniforms.u_mouseActive.value = mouseSmooth.active;
      uniforms.u_velocity.value = mouseSmooth.velocity;
      uniforms.u_scroll.value = scrollSmooth;
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      if (disposed || contextLost) return;
      const dt = Math.min((now - lastTs) * 0.001, 0.05);
      lastTs = now;
      elapsed += dt;

      const posEase = 1 - Math.exp(-7.0 * dt);
      const prevX = mouseSmooth.x;
      const prevY = mouseSmooth.y;
      mouseSmooth.x += (mouseTarget.x - mouseSmooth.x) * posEase;
      mouseSmooth.y += (mouseTarget.y - mouseSmooth.y) * posEase;
      mouseSmooth.active += (mouseTarget.active - mouseSmooth.active) * (1 - Math.exp(-4.2 * dt));

      const rawSpeed = Math.hypot(mouseSmooth.x - prevX, mouseSmooth.y - prevY) / Math.max(dt, 0.008);
      const targetVel = Math.min(rawSpeed * 1.1, 1.0);
      const velRate = targetVel > mouseSmooth.velocity ? 10.0 : 2.6;
      mouseSmooth.velocity += (targetVel - mouseSmooth.velocity) * (1 - Math.exp(-velRate * dt));

      scrollSmooth += (scrollTarget - scrollSmooth) * (1 - Math.exp(-6.5 * dt));

      renderOnce(elapsed);

      if (!reducedMotion && isVisible && !isHidden) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (disposed || contextLost || rafId !== 0) return;
      lastTs = performance.now();
      if (reducedMotion) {
        uniforms.u_motionScale.value = 0;
        mouseSmooth.active = 0;
        mouseSmooth.velocity = 0;
        renderOnce(0.5);
        return;
      }
      uniforms.u_motionScale.value = 1;
      if (isVisible && !isHidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = container.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left - 80 &&
        e.clientX <= rect.right + 80 &&
        e.clientY >= rect.top - 80 &&
        e.clientY <= rect.bottom + 80;
      mouseTarget.active = inside ? 1 : 0;
      if (inside && rect.width > 0 && rect.height > 0) {
        const nx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
        const ny = 1.0 - Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
        mouseTarget.x = nx;
        mouseTarget.y = ny;
      }
    };

    const handlePointerLeave = () => {
      mouseTarget.active = 0;
    };

    const handleScroll = () => {
      scrollTarget = window.scrollY / Math.max(window.innerHeight, 1);
    };

    const handleVisibility = () => {
      isHidden = document.hidden;
      if (isHidden && rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!isHidden) {
        startLoop();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        uniforms.u_motionScale.value = 0;
        mouseSmooth.active = 0;
        mouseSmooth.velocity = 0;
        renderOnce(0.5);
      } else {
        startLoop();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      glCanvas.style.display = 'none';
      if (!cleanupFallback) {
        cleanupFallback = mountCanvas2DFallback(container, variant, reducedMotionQuery);
      }
    };

    const ro = new ResizeObserver((entries) => {
      if (disposed || contextLost) return;
      const entry = entries[0];
      const w = entry ? entry.contentRect.width : container.clientWidth;
      const h = entry ? entry.contentRect.height : container.clientHeight;
      if (w > 0 && h > 0) {
        syncSize(w, h);
        if (reducedMotion) {
          renderOnce(0.5);
        }
      }
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = entry ? entry.isIntersecting : true;
        if (!isVisible && rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        } else if (isVisible) {
          startLoop();
        }
      },
      { threshold: 0.01 },
    );
    io.observe(container);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    reducedMotionQuery.addEventListener('change', handleMotionChange);
    glCanvas.addEventListener('webglcontextlost', handleContextLost, false);

    startLoop();

    return () => {
      disposed = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
      glCanvas.removeEventListener('webglcontextlost', handleContextLost, false);

      cleanupFallback?.();

      geometry.dispose();
      material.dispose();
      renderer.dispose();
      glCanvas.remove();
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden bg-bone ${className}`}
    />
  );
}

export default ShaderCanvas;
