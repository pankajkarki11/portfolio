import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface JourneyPathProps {
  id?: string;
  className?: string;
}

interface Waypoint {
  code: string;
  year: string;
  elevation: string;
  elevationMeters: number;
  location: string;
  title: string;
  subtitle: string;
  description: string;
  coords: string;
  stack: readonly string[];
  threshold: number;
  side: 'left' | 'right';
}

const WAYPOINTS: readonly Waypoint[] = [
  {
    code: '01',
    year: '2021',
    elevation: '1,350M',
    elevationMeters: 1350,
    location: 'KATHMANDU',
    title: 'Web Foundations & Interface Craft',
    subtitle: 'BASE CAMP // SEMANTIC ARCHITECTURE',
    description:
      'Built strong fundamentals in semantic HTML, modern CSS grid systems, vanilla JavaScript, and responsive layouts engineered for crisp typography across every screen size.',
    coords: '27.7172° N, 85.3240° E',
    stack: ['HTML5', 'CSS GRID', 'JAVASCRIPT', 'RESPONSIVE UI'],
    threshold: 0.04,
    side: 'left',
  },
  {
    code: '02',
    year: '2022',
    elevation: '1,820M',
    elevationMeters: 1820,
    location: 'COMPONENT SYSTEMS',
    title: 'React & TypeScript Systems',
    subtitle: 'ASCENT // STRICT TYPE DISCIPLINE',
    description:
      'Transitioned to strict TypeScript and modular React architecture—designing composable component systems, predictable state machines, and fluid interactive interfaces.',
    coords: '27.7340° N, 85.3412° E',
    stack: ['REACT', 'TYPESCRIPT', 'STATE DESIGN', 'TAILWIND'],
    threshold: 0.25,
    side: 'right',
  },
  {
    code: '03',
    year: '2023',
    elevation: '2,400M',
    elevationMeters: 2400,
    location: 'SYSTEMS LAYER',
    title: 'Go Backends & API Design',
    subtitle: 'RIDGE // CONCURRENT SERVICES',
    description:
      'Expanded down the stack into Go and Gin—building high-throughput REST APIs, structured middleware, JWT authentication flows, and resilient concurrent data pipelines.',
    coords: '27.7615° N, 85.3680° E',
    stack: ['GO', 'GIN', 'REST APIS', 'JWT AUTH'],
    threshold: 0.48,
    side: 'left',
  },
  {
    code: '04',
    year: '2024',
    elevation: '3,150M',
    elevationMeters: 3150,
    location: 'PRODUCTION INFRA',
    title: 'Cloud-Native & Firestore',
    subtitle: 'HIGH PASS // DISTRIBUTED CLOUD',
    description:
      'Shipped containerized multi-stage Docker workloads on Google Cloud Run backed by Native Firestore, Google OAuth 2.0 admin studios, and zero-downtime edge deployments.',
    coords: '27.7980° N, 85.4025° E',
    stack: ['DOCKER', 'CLOUD RUN', 'FIRESTORE', 'OAUTH 2.0'],
    threshold: 0.71,
    side: 'right',
  },
  {
    code: '05',
    year: '2025–2026',
    elevation: '4,000M',
    elevationMeters: 4000,
    location: 'SUMMIT',
    title: 'Creative Engineering & Live Studio',
    subtitle: 'SUMMIT // PANKAJKARKI.CLOUD.RUN',
    description:
      'Fusing raw GLSL fragment shaders, GSAP scroll choreography, and Swiss typographic rigor with full-stack Go + React architecture inside a live self-hosted engineering studio.',
    coords: '27.8420° N, 85.4480° E',
    stack: ['GLSL SHADERS', 'GSAP', 'GO + REACT', 'LIVE STUDIO'],
    threshold: 0.9,
    side: 'left',
  },
] as const;

interface Point2D {
  x: number;
  y: number;
}

interface RouteGeometry {
  width: number;
  height: number;
  desktopStartY: number;
  desktopEndY: number;
  desktopPath: string;
  desktopNodes: Point2D[];
  mobileHeight: number;
  mobilePath: string;
  mobileNodes: Point2D[];
}

function buildDesktopPath(width: number, height: number, nodeYs: number[]): {
  path: string;
  nodes: Point2D[];
  startY: number;
  endY: number;
} {
  const safeW = Math.max(width, 320);
  const safeH = Math.max(height, 560);
  const cx = safeW * 0.5;
  const swing = Math.min(safeW * 0.055, 62);

  const nodes: Point2D[] = WAYPOINTS.map((wp, idx) => {
    const fallbackY = ((idx + 0.5) / WAYPOINTS.length) * safeH;
    const y = nodeYs[idx] ?? fallbackY;
    const x =
      idx === WAYPOINTS.length - 1
        ? cx
        : wp.side === 'left'
          ? cx - swing
          : cx + swing;
    return { x, y };
  });

  const startY = Math.max(14, (nodes[0]?.y ?? 64) - 52);
  const endY = Math.min(safeH - 14, (nodes[nodes.length - 1]?.y ?? safeH - 56) + 52);

  const allPts: Point2D[] = [{ x: cx, y: startY }, ...nodes, { x: cx, y: endY }];
  let d = `M ${allPts[0].x.toFixed(1)} ${allPts[0].y.toFixed(1)}`;

  for (let i = 0; i < allPts.length - 1; i += 1) {
    const p0 = allPts[i];
    const p1 = allPts[i + 1];
    const midY = (p0.y + p1.y) * 0.5;
    d += ` C ${p0.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  return { path: d, nodes, startY, endY };
}

function buildMobilePath(height: number, nodeYs: number[]): {
  path: string;
  nodes: Point2D[];
} {
  const safeH = Math.max(height, 560);
  const railX = 20;
  const nodes: Point2D[] = WAYPOINTS.map((_, idx) => ({
    x: railX,
    y: nodeYs[idx] ?? ((idx + 0.5) / WAYPOINTS.length) * safeH,
  }));

  const startY = Math.max(12, (nodes[0]?.y ?? 42) - 26);
  const endY = Math.min(safeH - 12, (nodes[nodes.length - 1]?.y ?? safeH - 42) + 28);

  return {
    path: `M ${railX} ${startY.toFixed(1)} L ${railX} ${endY.toFixed(1)}`,
    nodes,
  };
}

// Inline elevation profile sparkline points (160x24 viewBox)
const SPARKLINE_POINTS = '4,21 38,17.5 78,13 118,8 156,3';
const SPARKLINE_AREA = '4,23 4,21 38,17.5 78,13 118,8 156,3 156,23';

export function JourneyPath({ id = 'journey', className = '' }: JourneyPathProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const desktopCardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mobileCardRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Direct DOM refs updated smoothly inside ScrollTrigger onUpdate (zero per-frame React re-renders)
  const desktopInkPathRef = useRef<SVGPathElement | null>(null);
  const desktopHaloPathRef = useRef<SVGPathElement | null>(null);
  const desktopBeaconRef = useRef<SVGGElement | null>(null);

  const mobileInkPathRef = useRef<SVGPathElement | null>(null);
  const mobileBeaconRef = useRef<SVGGElement | null>(null);

  const percentTextRef = useRef<HTMLSpanElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const sparkClipRectRef = useRef<SVGRectElement | null>(null);
  const sparkDotRef = useRef<SVGRectElement | null>(null);
  const sparkLineRef = useRef<SVGPolylineElement | null>(null);

  const progressRef = useRef(0);
  const activeIdxRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [reachedMask, setReachedMask] = useState<number>(1);
  const [geometry, setGeometry] = useState<RouteGeometry>(() => {
    const initialDesktop = buildDesktopPath(1120, 1140, [110, 330, 560, 790, 1020]);
    const initialMobile = buildMobilePath(1220, [75, 320, 570, 825, 1080]);
    return {
      width: 1120,
      height: 1140,
      desktopStartY: initialDesktop.startY,
      desktopEndY: initialDesktop.endY,
      desktopPath: initialDesktop.path,
      desktopNodes: initialDesktop.nodes,
      mobileHeight: 1220,
      mobilePath: initialMobile.path,
      mobileNodes: initialMobile.nodes,
    };
  });

  const applyProgress = useCallback((rawProgress: number) => {
    const p = Math.min(Math.max(rawProgress, 0), 1);
    progressRef.current = p;

    // 1. Desktop SVG inked route draw + exact curve-following Cartographic Beacon
    const dPath = desktopInkPathRef.current;
    if (dPath) {
      const len = dPath.getTotalLength();
      if (len > 0) {
        dPath.style.strokeDasharray = `${len}`;
        dPath.style.strokeDashoffset = `${len * (1 - p)}`;

        const halo = desktopHaloPathRef.current;
        if (halo) {
          halo.style.strokeDasharray = `${len}`;
          halo.style.strokeDashoffset = `${len * (1 - p)}`;
        }

        const beacon = desktopBeaconRef.current;
        if (beacon) {
          const pt = dPath.getPointAtLength(p * len);
          beacon.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
        }
      }
    }

    // 2. Mobile left-rail SVG inked draw + traveling beacon
    const mPath = mobileInkPathRef.current;
    if (mPath) {
      const len = mPath.getTotalLength();
      if (len > 0) {
        mPath.style.strokeDasharray = `${len}`;
        mPath.style.strokeDashoffset = `${len * (1 - p)}`;

        const beacon = mobileBeaconRef.current;
        if (beacon) {
          const pt = mPath.getPointAtLength(p * len);
          beacon.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
        }
      }
    }

    // 3. Sticky telemetry bar readout, bottom hairline progress & elevation sparkline
    if (percentTextRef.current) {
      const pct = Math.round(p * 100);
      percentTextRef.current.textContent = `${pct.toString().padStart(2, '0')}%`;
    }
    if (barFillRef.current) {
      barFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
    }
    if (sparkClipRectRef.current) {
      sparkClipRectRef.current.setAttribute('width', (4 + p * 152).toFixed(1));
    }
    if (sparkDotRef.current && sparkLineRef.current) {
      const sLen = sparkLineRef.current.getTotalLength();
      if (sLen > 0) {
        const sPt = sparkLineRef.current.getPointAtLength(p * sLen);
        sparkDotRef.current.setAttribute('x', (sPt.x - 2.5).toFixed(1));
        sparkDotRef.current.setAttribute('y', (sPt.y - 2.5).toFixed(1));
      }
    }

    // 4. Update active waypoint index & reached bitmask only when thresholds cross
    let nextActive = 0;
    let nextMask = 1;
    for (let i = 0; i < WAYPOINTS.length; i += 1) {
      if (p >= WAYPOINTS[i].threshold) {
        nextActive = i;
        nextMask |= 1 << i;
      }
    }

    if (nextActive !== activeIdxRef.current) {
      activeIdxRef.current = nextActive;
      setActiveIndex(nextActive);
    }
    setReachedMask((prev) => (prev === nextMask ? prev : nextMask));
  }, []);

  // Measure actual card positions via ResizeObserver so SVG path coordinates stay razor-sharp
  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;

    const measure = () => {
      const rect = trackEl.getBoundingClientRect();
      const width = Math.max(Math.round(rect.width), 320);
      const height = Math.max(Math.round(trackEl.scrollHeight), 640);

      const desktopYs: number[] = [];
      for (let i = 0; i < WAYPOINTS.length; i += 1) {
        const card = desktopCardRefs.current[i];
        if (card && card.offsetHeight > 0) {
          desktopYs.push(card.offsetTop + Math.min(card.offsetHeight * 0.36, 78));
        }
      }

      const mobileYs: number[] = [];
      for (let i = 0; i < WAYPOINTS.length; i += 1) {
        const card = mobileCardRefs.current[i];
        if (card && card.offsetHeight > 0) {
          mobileYs.push(card.offsetTop + 34);
        }
      }

      const desktopBuilt = buildDesktopPath(width, height, desktopYs);
      const mobileBuilt = buildMobilePath(height, mobileYs);

      setGeometry((prev) => {
        if (
          prev.width === width &&
          prev.height === height &&
          prev.desktopStartY === desktopBuilt.startY &&
          prev.desktopEndY === desktopBuilt.endY &&
          prev.desktopPath === desktopBuilt.path &&
          prev.mobilePath === mobileBuilt.path
        ) {
          return prev;
        }
        return {
          width,
          height,
          desktopStartY: desktopBuilt.startY,
          desktopEndY: desktopBuilt.endY,
          desktopPath: desktopBuilt.path,
          desktopNodes: desktopBuilt.nodes,
          mobileHeight: height,
          mobilePath: mobileBuilt.path,
          mobileNodes: mobileBuilt.nodes,
        };
      });
    };

    const ro = new ResizeObserver(() => {
      measure();
      ScrollTrigger.refresh();
    });
    ro.observe(trackEl);

    const rafInit = window.requestAnimationFrame(measure);
    return () => {
      window.cancelAnimationFrame(rafInit);
      ro.disconnect();
    };
  }, []);

  // Re-apply current progress whenever SVG path length changes on resize
  useEffect(() => {
    applyProgress(progressRef.current);
  }, [geometry, applyProgress]);

  // GSAP ScrollTrigger scrubbed progress choreography (synced with Lenis ticker in App.tsx)
  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotionQuery.matches) {
      const rafStatic = window.requestAnimationFrame(() => {
        applyProgress(1);
      });
      return () => {
        window.cancelAnimationFrame(rafStatic);
      };
    }

    const proxy = { p: 0 };
    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: () => {
          applyProgress(proxy.p);
        },
        scrollTrigger: {
          trigger: trackEl,
          start: 'top 62%',
          end: 'bottom 70%',
          scrub: 0.5,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            proxy.p = self.progress;
            applyProgress(self.progress);
          },
        },
      });
    }, trackEl);

    return () => {
      ctx.revert();
    };
  }, [applyProgress]);

  const activeWp = WAYPOINTS[activeIndex] ?? WAYPOINTS[0];

  return (
    <section
      id={id}
      aria-label="Engineering Journey Route"
      className={`relative rule-b bg-transparent ${className}`}
    >
      {/* Sticky Cartographic Telemetry Header Bar (opaque bg-bone prevents scroll ghosting) */}
      <div className="sticky top-14 z-20 bg-bone border-b border-ink/15">
        <div className="container-swiss py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          {/* Left: Section index & active waypoint elevation */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
            <span className="swiss-meta text-ink font-semibold">
              01 <span className="text-signal">//</span> ROUTE &amp; JOURNEY
            </span>
            <span className="hidden sm:inline-block h-3 w-px bg-ink/20" aria-hidden="true" />
            <span className="swiss-meta text-graphite truncate">
              <span className="text-signal font-semibold">WP {activeWp.code}</span> ·{' '}
              {activeWp.year} · {activeWp.elevation}
            </span>
          </div>

          {/* Center: Live SVG Elevation Profile Sparkline */}
          <div className="hidden lg:flex items-center gap-3" aria-hidden="true">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ash">
              1,350M
            </span>
            <svg width="160" height="24" viewBox="0 0 160 24" className="block overflow-visible">
              <defs>
                <clipPath id="journey-spark-clip">
                  <rect ref={sparkClipRectRef} x="0" y="0" width="4" height="24" />
                </clipPath>
              </defs>
              {/* Unfilled baseline profile */}
              <polyline
                points={SPARKLINE_POINTS}
                fill="none"
                stroke="rgba(22, 35, 28, 0.22)"
                strokeWidth="1.25"
                strokeDasharray="3 3"
              />
              {/* Filled ascent profile clipped to live scroll progress */}
              <g clipPath="url(#journey-spark-clip)">
                <polygon points={SPARKLINE_AREA} fill="rgba(27, 107, 79, 0.16)" />
                <polyline
                  ref={sparkLineRef}
                  points={SPARKLINE_POINTS}
                  fill="none"
                  stroke="#1B6B4F"
                  strokeWidth="1.75"
                />
              </g>
              {/* Waypoint elevation ticks */}
              {[4, 38, 78, 118, 156].map((xTick, idx) => (
                <line
                  key={xTick}
                  x1={xTick}
                  y1="21"
                  x2={xTick}
                  y2="24"
                  stroke={idx <= activeIndex ? '#1B6B4F' : 'rgba(17,17,16,0.22)'}
                  strokeWidth="1"
                />
              ))}
              {/* Live elevation beacon dot */}
              <rect
                ref={sparkDotRef}
                x="1.5"
                y="18.5"
                width="5"
                height="5"
                fill="#1B6B4F"
              />
            </svg>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal font-semibold">
              4,000M
            </span>
          </div>

          {/* Right: Live Route Completion Readout */}
          <div className="flex items-center gap-3">
            <span className="swiss-meta text-graphite tabular-nums">
              ROUTE:{' '}
              <span ref={percentTextRef} className="text-signal font-semibold">
                00%
              </span>
            </span>
          </div>
        </div>

        {/* Razor-sharp 1px signal progress edge along sticky telemetry bar */}
        <div className="h-[2px] w-full bg-ink/8 overflow-hidden">
          <div
            ref={barFillRef}
            className="h-full w-full origin-left bg-signal"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* Editorial Section Intro */}
      <div className="container-swiss pt-10 pb-6 md:pt-14 md:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-8">
            <div className="swiss-meta text-signal mb-3">
              [ TOPOGRAPHIC CHRONOLOGY // 2021 — 2026 ]
            </div>
            <h2 className="swiss-display text-[clamp(2.1rem,5.2vw,4.4rem)] text-ink">
              THE PATH FROM <span className="swiss-serif italic font-normal">Foundations</span> TO{' '}
              <span className="swiss-serif italic font-normal">Live Systems</span>.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="text-sm text-ink/80 leading-relaxed max-w-md lg:ml-auto">
              Scroll to trace the ascent across five engineering milestones—from early interface
              discipline in Kathmandu to full-stack Go, Cloud Run, and real-time GLSL graphics.
            </p>
          </div>
        </div>
      </div>

      {/* Scroll-Driven Route Track Container */}
      <div className="container-swiss pb-10 md:pb-12">
        <div ref={trackRef} className="relative w-full">
          {/* ============ DESKTOP WINDING TOPOGRAPHIC SVG ROUTE ============ */}
          <svg
            aria-hidden="true"
            width={geometry.width}
            height={geometry.height}
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            className="hidden md:block pointer-events-none absolute inset-0 h-full w-full overflow-visible z-0"
          >
            {/* Origin triangulation datum marker */}
            <g
              transform={`translate(${(geometry.width * 0.5).toFixed(1)}, ${geometry.desktopStartY.toFixed(1)})`}
            >
              <polygon
                points="0,-7 6,4 -6,4"
                fill="#F3F1EA"
                stroke="#1B6B4F"
                strokeWidth="1.25"
              />
              <text
                x="12"
                y="3"
                fill="#57554F"
                fontFamily="JetBrains Mono, monospace"
                fontSize="9"
                letterSpacing="1.6"
              >
                ORIGIN // 1,350M
              </text>
            </g>

            {/* Background dashed surveyor route */}
            <path
              d={geometry.desktopPath}
              fill="none"
              stroke="rgba(22, 35, 28, 0.24)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />

            {/* Soft mineral-green double-track cartographic halo */}
            <path
              ref={desktopHaloPathRef}
              d={geometry.desktopPath}
              fill="none"
              stroke="rgba(27, 107, 79, 0.14)"
              strokeWidth="8"
              strokeLinecap="square"
            />

            {/* Foreground scrubbed Forest Green inked route */}
            <path
              ref={desktopInkPathRef}
              d={geometry.desktopPath}
              fill="none"
              stroke="#1B6B4F"
              strokeWidth="2.5"
              strokeLinecap="square"
            />

            {/* Waypoint survey anchor nodes + horizontal 1px card connector ticks */}
            {geometry.desktopNodes.map((pt, idx) => {
              const wp = WAYPOINTS[idx];
              const isReached = (reachedMask & (1 << idx)) !== 0;
              const isCurrent = activeIndex === idx;
              const cardEdgeX =
                wp.side === 'left' ? geometry.width * 0.42 : geometry.width * 0.58;

              return (
                <g key={wp.code}>
                  {/* Horizontal architectural connector hairline from route node to card */}
                  <line
                    x1={pt.x}
                    y1={pt.y}
                    x2={cardEdgeX}
                    y2={pt.y}
                    stroke={isReached ? '#1B6B4F' : 'rgba(17, 17, 16, 0.2)'}
                    strokeWidth="1"
                    strokeDasharray={isReached ? undefined : '3 3'}
                  />
                  {/* Outer 0px square survey benchmark */}
                  <rect
                    x={pt.x - 8}
                    y={pt.y - 8}
                    width="16"
                    height="16"
                    fill="#F3F1EA"
                    stroke={isReached ? '#1B6B4F' : 'rgba(17, 17, 16, 0.35)'}
                    strokeWidth={isCurrent ? '1.75' : '1'}
                  />
                  {/* Inner solid benchmark core */}
                  <rect
                    x={pt.x - 3.5}
                    y={pt.y - 3.5}
                    width="7"
                    height="7"
                    fill={isReached ? '#1B6B4F' : 'rgba(17, 17, 16, 0.25)'}
                  />
                </g>
              );
            })}

            {/* Summit triangulation marker */}
            <g
              transform={`translate(${(geometry.width * 0.5).toFixed(1)}, ${geometry.desktopEndY.toFixed(1)})`}
            >
              <polygon
                points="0,-8 7,5 -7,5"
                fill={(reachedMask & (1 << (WAYPOINTS.length - 1))) !== 0 ? '#1B6B4F' : '#F3F1EA'}
                stroke="#1B6B4F"
                strokeWidth="1.5"
              />
              <text
                x="13"
                y="4"
                fill="#1B6B4F"
                fontFamily="JetBrains Mono, monospace"
                fontSize="9"
                fontWeight="600"
                letterSpacing="1.6"
              >
                SUMMIT // 4,000M
              </text>
            </g>

            {/* Live Traveling Cartographic Beacon riding exact curve coordinates */}
            <g
              ref={desktopBeaconRef}
              transform={`translate(${(geometry.width * 0.5).toFixed(1)}, ${geometry.desktopStartY.toFixed(1)})`}
            >
              {/* Radar pulse square */}
              <rect
                x="-14"
                y="-14"
                width="28"
                height="28"
                fill="none"
                stroke="#1B6B4F"
                strokeWidth="1"
                opacity="0.45"
              >
                <animate
                  attributeName="opacity"
                  values="0.55;0.08;0.55"
                  dur="2.2s"
                  repeatCount="indefinite"
                />
              </rect>
              {/* Precision drafting crosshair */}
              <line x1="-18" y1="0" x2="-9" y2="0" stroke="#1B6B4F" strokeWidth="1" />
              <line x1="9" y1="0" x2="18" y2="0" stroke="#1B6B4F" strokeWidth="1" />
              <line x1="0" y1="-18" x2="0" y2="-9" stroke="#1B6B4F" strokeWidth="1" />
              <line x1="0" y1="9" x2="0" y2="18" stroke="#1B6B4F" strokeWidth="1" />
              {/* Rotated forest-green cartographic diamond core */}
              <polygon
                points="0,-9 9,0 0,9 -9,0"
                fill="#1B6B4F"
                stroke="#111110"
                strokeWidth="1"
              />
              <rect x="-2" y="-2" width="4" height="4" fill="#F3F1EA" />
            </g>
          </svg>

          {/* ============ MOBILE LEFT-RAIL TOPOGRAPHIC SVG ROUTE (375px SAFE) ============ */}
          <svg
            aria-hidden="true"
            width="40"
            height={geometry.mobileHeight}
            viewBox={`0 0 40 ${geometry.mobileHeight}`}
            className="md:hidden pointer-events-none absolute top-0 left-0 h-full w-10 overflow-visible z-0"
          >
            <path
              d={geometry.mobilePath}
              fill="none"
              stroke="rgba(22, 35, 28, 0.24)"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
            <path
              ref={mobileInkPathRef}
              d={geometry.mobilePath}
              fill="none"
              stroke="#1B6B4F"
              strokeWidth="2.5"
              strokeLinecap="square"
            />
            {geometry.mobileNodes.map((pt, idx) => {
              const isReached = (reachedMask & (1 << idx)) !== 0;
              return (
                <g key={WAYPOINTS[idx].code}>
                  <line
                    x1={pt.x + 6}
                    y1={pt.y}
                    x2={40}
                    y2={pt.y}
                    stroke={isReached ? '#1B6B4F' : 'rgba(17, 17, 16, 0.2)'}
                    strokeWidth="1"
                  />
                  <rect
                    x={pt.x - 6}
                    y={pt.y - 6}
                    width="12"
                    height="12"
                    fill="#F3F1EA"
                    stroke={isReached ? '#1B6B4F' : 'rgba(17, 17, 16, 0.35)'}
                    strokeWidth="1.25"
                  />
                  <rect
                    x={pt.x - 2.5}
                    y={pt.y - 2.5}
                    width="5"
                    height="5"
                    fill={isReached ? '#1B6B4F' : 'rgba(17, 17, 16, 0.22)'}
                  />
                </g>
              );
            })}
            <g ref={mobileBeaconRef} transform="translate(20, 24)">
              <polygon
                points="0,-7.5 7.5,0 0,7.5 -7.5,0"
                fill="#1B6B4F"
                stroke="#111110"
                strokeWidth="1"
              />
              <rect x="-1.75" y="-1.75" width="3.5" height="3.5" fill="#F3F1EA" />
            </g>
          </svg>

          {/* ============ DESKTOP ALTERNATING 5 WAYPOINT CARDS ============ */}
          <div className="hidden md:flex flex-col gap-12 pt-14 pb-12 relative z-10">
            {WAYPOINTS.map((wp, idx) => {
              const isReached = (reachedMask & (1 << idx)) !== 0;
              const isCurrent = activeIndex === idx;
              const isLeft = wp.side === 'left';

              return (
                <div
                  key={wp.code}
                  ref={(el) => {
                    desktopCardRefs.current[idx] = el;
                  }}
                  className={`flex w-full ${isLeft ? 'justify-start' : 'justify-end'}`}
                >
                  <article
                    className={`w-[42%] border bg-bone/[0.94] transition-[border-color,transform,opacity] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                      isCurrent
                        ? 'border-signal shadow-[4px_4px_0px_#1B6B4F] translate-y-0 opacity-100'
                        : isReached
                          ? 'border-ink/45 translate-y-0 opacity-100'
                          : 'border-ink/18 translate-y-3 opacity-80'
                    }`}
                  >
                    {/* Top archival stamp bar */}
                    <div
                      className={`flex items-center justify-between gap-2 px-4 py-2 border-b font-mono text-[10px] uppercase tracking-[0.16em] transition-colors duration-300 ${
                        isCurrent
                          ? 'bg-ink text-bone border-ink'
                          : isReached
                            ? 'bg-sage-wash/75 text-ink border-ink/16'
                            : 'bg-putty/55 text-graphite border-ink/14'
                      }`}
                    >
                      <span>
                        [ WP{' '}
                        <span className={isCurrent ? 'text-[#4CC396]' : 'text-signal'}>
                          {wp.code}
                        </span>{' '}
                        // {wp.year} ]
                      </span>
                      <span className={isCurrent ? 'text-bone/85' : 'text-graphite'}>
                        {wp.elevation} · {wp.location}
                      </span>
                    </div>

                    {/* Waypoint content body */}
                    <div className="p-5 lg:p-6">
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal mb-2">
                        {wp.subtitle}
                      </div>
                      <h3 className="font-display text-xl lg:text-2xl font-bold tracking-[-0.03em] leading-[1.08] text-ink mb-3">
                        {wp.title}
                      </h3>
                      <p className="text-sm text-graphite leading-relaxed mb-4">
                        {wp.description}
                      </p>

                      {/* Tech stack & surveyor coordinates footer */}
                      <div className="pt-3 border-t border-ink/14 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {wp.stack.map((tech) => (
                            <span
                              key={tech}
                              className="font-mono text-[10px] uppercase tracking-[0.12em] px-2 py-0.5 border border-ink/16 bg-bone/75 text-ink"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ash">
                          {wp.coords}
                        </span>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          {/* ============ MOBILE STACKED 5 WAYPOINT CARDS (375px SAFE) ============ */}
          <div className="md:hidden flex flex-col gap-5 pl-10 py-4 relative z-10">
            {WAYPOINTS.map((wp, idx) => {
              const isReached = (reachedMask & (1 << idx)) !== 0;
              const isCurrent = activeIndex === idx;

              return (
                <div
                  key={wp.code}
                  ref={(el) => {
                    mobileCardRefs.current[idx] = el;
                  }}
                  className="min-w-0 w-full"
                >
                  <article
                    className={`w-full min-w-0 border bg-bone/[0.94] transition-[border-color,opacity] duration-300 ${
                      isCurrent
                        ? 'border-signal shadow-[3px_3px_0px_#1B6B4F]'
                        : isReached
                          ? 'border-ink/40'
                          : 'border-ink/18 opacity-85'
                    }`}
                  >
                    <div
                      className={`flex flex-wrap items-center justify-between gap-1.5 px-3 py-2 border-b font-mono text-[10px] uppercase tracking-[0.14em] ${
                        isCurrent
                          ? 'bg-ink text-bone border-ink'
                          : 'bg-sage-wash/70 text-ink border-ink/14'
                      }`}
                    >
                      <span>
                        [ WP{' '}
                        <span className={isCurrent ? 'text-[#4CC396]' : 'text-signal'}>
                          {wp.code}
                        </span>{' '}
                        · {wp.year} ]
                      </span>
                      <span className={isCurrent ? 'text-bone/80' : 'text-graphite'}>
                        {wp.elevation}
                      </span>
                    </div>

                    <div className="p-4">
                      <div className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-signal mb-1.5">
                        {wp.location}
                      </div>
                      <h3 className="font-display text-lg font-bold tracking-[-0.025em] leading-[1.12] text-ink mb-2">
                        {wp.title}
                      </h3>
                      <p className="text-[13px] text-graphite leading-relaxed mb-3">
                        {wp.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-ink/12">
                        {wp.stack.map((tech) => (
                          <span
                            key={tech}
                            className="font-mono text-[9.5px] uppercase tracking-[0.1em] px-1.5 py-0.5 border border-ink/15 bg-bone text-ink"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default JourneyPath;
