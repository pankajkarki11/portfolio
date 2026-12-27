import { useEffect, useRef, useState } from 'react';

export interface HoverPlateItem {
  index: string;
  title: string;
  category: string;
  year?: string;
  image?: string;
  techStack?: string[];
}

export interface HoverPlateProps {
  activeItem: HoverPlateItem | null;
}

const PLATE_WIDTH = 320;
const PLATE_HEIGHT = 258;
const VIEWPORT_MARGIN = 18;
const CURSOR_OFFSET_X = 32;
const CURSOR_OFFSET_Y = -Math.round(PLATE_HEIGHT / 2);

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function GenerativeSwissSpecimen({ item }: { item: HoverPlateItem }) {
  const seed = item.title.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cx = 110 + (seed % 110);
  const cy = 62 + ((seed * 7) % 68);
  const r1 = 38 + (seed % 18);
  const r2 = r1 + 26;
  const r3 = r2 + 28;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#E2EAE2]">
      <svg
        viewBox="0 0 320 200"
        className="h-full w-full block"
        aria-hidden="true"
      >
        {/* Swiss architectural millimeter grid */}
        <defs>
          <pattern
            id={`swiss-grid-${seed}`}
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="rgba(22,35,28,0.12)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="320" height="200" fill={`url(#swiss-grid-${seed})`} />

        {/* Architectural diagonal axis & registration hairlines */}
        <line
          x1="0"
          y1={cy}
          x2="320"
          y2={cy}
          stroke="rgba(22,35,28,0.28)"
          strokeWidth="0.75"
        />
        <line
          x1={cx}
          y1="0"
          x2={cx}
          y2="200"
          stroke="rgba(22,35,28,0.28)"
          strokeWidth="0.75"
        />
        <line
          x1="0"
          y1="200"
          x2="320"
          y2="0"
          stroke="rgba(22,35,28,0.14)"
          strokeWidth="0.75"
          strokeDasharray="3 3"
        />

        {/* Topographic drafting arcs */}
        <circle
          cx={cx}
          cy={cy}
          r={r1}
          fill="none"
          stroke="#1B6B4F"
          strokeWidth="0.95"
          strokeOpacity="0.65"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r2}
          fill="none"
          stroke="#16231C"
          strokeWidth="0.75"
          strokeOpacity="0.28"
          strokeDasharray="4 3"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r3}
          fill="none"
          stroke="#16231C"
          strokeWidth="0.65"
          strokeOpacity="0.18"
        />

        {/* Swiss Cartographic Forest Green registration node */}
        <rect
          x={cx - 4}
          y={cy - 4}
          width="8"
          height="8"
          fill="#1B6B4F"
        />

        {/* Corner crop marks */}
        <path d="M 10 18 L 10 10 L 18 10" fill="none" stroke="#16231C" strokeWidth="1" />
        <path d="M 302 10 L 310 10 L 310 18" fill="none" stroke="#16231C" strokeWidth="1" />
        <path d="M 10 182 L 10 190 L 18 190" fill="none" stroke="#16231C" strokeWidth="1" />
        <path d="M 302 190 L 310 190 L 310 182" fill="none" stroke="#16231C" strokeWidth="1" />
      </svg>

      {/* Monumental editorial specimen watermark */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3.5">
        <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-[#57554F]">
          <span>SPECIMEN // {item.index}</span>
          <span>
            {cx.toString().padStart(3, '0')}·{cy.toString().padStart(3, '0')}
          </span>
        </div>
        <div className="font-serif italic text-[40px] leading-none tracking-[-0.02em] text-[#111110]/85 truncate">
          {item.index}
        </div>
      </div>
    </div>
  );
}

export function HoverPlate({ activeItem }: HoverPlateProps) {
  const plateRef = useRef<HTMLDivElement | null>(null);
  const shutterRef = useRef<HTMLDivElement | null>(null);

  const [isFinePointer, setIsFinePointer] = useState(false);
  const [renderedItem, setRenderedItem] = useState<HoverPlateItem | null>(activeItem);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Sync renderedItem during render so exit transition can retain last item without setState-in-effect
  if (activeItem && activeItem !== renderedItem) {
    setRenderedItem(activeItem);
  }

  const activeKey = activeItem ? `${activeItem.index}::${activeItem.title}` : '';

  const isActiveRef = useRef(false);
  const hasPointerRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const posRef = useRef({ x: 0, y: 0, skewX: 0, rotate: 0 });
  const reducedMotionRef = useRef(false);

  // Detect desktop fine pointer (hide completely on touch devices)
  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapabilities = () => {
      setIsFinePointer(pointerQuery.matches);
      reducedMotionRef.current = motionQuery.matches;
    };

    syncCapabilities();
    pointerQuery.addEventListener('change', syncCapabilities);
    motionQuery.addEventListener('change', syncCapabilities);

    return () => {
      pointerQuery.removeEventListener('change', syncCapabilities);
      motionQuery.removeEventListener('change', syncCapabilities);
    };
  }, []);

  // Clear retained plate item after exit fade completes
  useEffect(() => {
    isActiveRef.current = Boolean(activeItem);
    if (activeItem) return;

    const timer = window.setTimeout(() => {
      if (!isActiveRef.current) {
        setRenderedItem(null);
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeItem]);

  // Trigger crisp ink/vermilion shutter wipe directly in DOM when switching rows
  useEffect(() => {
    const shutter = shutterRef.current;
    if (!shutter || !activeKey || reducedMotionRef.current) return;

    shutter.style.transition = 'none';
    shutter.style.transform = 'scaleY(1)';
    shutter.style.opacity = '1';

    const frame = window.requestAnimationFrame(() => {
      shutter.style.transition =
        'transform 340ms cubic-bezier(0.19, 1, 0.22, 1), opacity 340ms cubic-bezier(0.19, 1, 0.22, 1)';
      shutter.style.transform = 'scaleY(0)';
      shutter.style.opacity = '0.9';
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [activeKey]);

  // Weighted lerp pointer tracking + velocity-proportional skew/tilt
  useEffect(() => {
    if (!isFinePointer) return;

    let rafId = 0;
    let lastTs = performance.now();

    const computeTarget = (clientX: number, clientY: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let tx = clientX + CURSOR_OFFSET_X;
      if (tx + PLATE_WIDTH + VIEWPORT_MARGIN > vw) {
        tx = clientX - PLATE_WIDTH - CURSOR_OFFSET_X;
      }
      tx = clamp(tx, VIEWPORT_MARGIN, Math.max(VIEWPORT_MARGIN, vw - PLATE_WIDTH - VIEWPORT_MARGIN));
      const ty = clamp(
        clientY + CURSOR_OFFSET_Y,
        VIEWPORT_MARGIN,
        Math.max(VIEWPORT_MARGIN, vh - PLATE_HEIGHT - VIEWPORT_MARGIN),
      );
      return { tx, ty };
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      if (!hasPointerRef.current) {
        hasPointerRef.current = true;
        const initial = computeTarget(e.clientX, e.clientY);
        posRef.current.x = initial.tx;
        posRef.current.y = initial.ty;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) * 0.001, 0.05);
      lastTs = now;

      const el = plateRef.current;
      if (el && hasPointerRef.current) {
        const { tx, ty } = computeTarget(pointerRef.current.x, pointerRef.current.y);
        // Frame-rate normalized ~0.12 lerp inertia at 60fps
        const lerpFactor = reducedMotionRef.current
          ? 1
          : 1 - Math.pow(1 - 0.12, dt * 60);

        const prevX = posRef.current.x;
        const prevY = posRef.current.y;
        posRef.current.x += (tx - posRef.current.x) * lerpFactor;
        posRef.current.y += (ty - posRef.current.y) * lerpFactor;

        if (reducedMotionRef.current) {
          posRef.current.skewX = 0;
          posRef.current.rotate = 0;
        } else {
          const vx = (posRef.current.x - prevX) / Math.max(dt * 60, 0.2);
          const targetSkew = clamp(vx * -0.26, -6, 6);
          const targetRotate = clamp(vx * 0.16, -3.5, 3.5);
          const tiltEase = 1 - Math.exp(-10 * dt);
          posRef.current.skewX += (targetSkew - posRef.current.skewX) * tiltEase;
          posRef.current.rotate += (targetRotate - posRef.current.rotate) * tiltEase;
        }

        const moved =
          Math.abs(posRef.current.x - prevX) > 0.01 ||
          Math.abs(posRef.current.y - prevY) > 0.01 ||
          Math.abs(posRef.current.skewX) > 0.02 ||
          Math.abs(posRef.current.rotate) > 0.02;

        if (isActiveRef.current || moved) {
          el.style.transform = `translate3d(${posRef.current.x.toFixed(2)}px, ${posRef.current.y.toFixed(2)}px, 0) rotate(${posRef.current.rotate.toFixed(2)}deg) skewX(${posRef.current.skewX.toFixed(2)}deg)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [isFinePointer]);

  if (!isFinePointer) return null;

  const isVisible = Boolean(activeItem && renderedItem);
  const item = renderedItem;
  const imageUrl = item?.image?.trim() ?? '';
  const showImage = Boolean(imageUrl && !failedImages[imageUrl]);
  const topStack = item?.techStack?.slice(0, 3) ?? [];

  return (
    <div
      ref={plateRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-40 pointer-events-none select-none will-change-transform"
      style={{
        width: `${PLATE_WIDTH}px`,
        transform: 'translate3d(-9999px, -9999px, 0)',
      }}
    >
      <div
        className="w-full border border-[#111110] bg-[#F3F1EA] text-[#111110] overflow-hidden shadow-[6px_6px_0_#111110] transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.19,1,0.22,1)]"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'scale(1)' : 'scale(0.94)',
        }}
      >
        {item ? (
          <>
            {/* Top Archival Plate Stamp */}
            <div className="flex items-center justify-between gap-2 bg-[#111110] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F3F1EA]">
              <span className="truncate">
                [ FIG. <span className="text-[#4CC396]">{item.index}</span> // {item.category}
                {item.year ? ` · ${item.year}` : ''} ]
              </span>
              <span className="shrink-0 text-[#4CC396] leading-none">+</span>
            </div>

            {/* Editorial Image or Generative Swiss Architectural Specimen */}
            <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#111110]/20 bg-[#E2EAE2]">
              {showImage ? (
                <img
                  key={imageUrl}
                  src={imageUrl}
                  alt=""
                  loading="eager"
                  decoding="async"
                  onError={() => {
                    setFailedImages((prev) =>
                      prev[imageUrl] ? prev : { ...prev, [imageUrl]: true },
                    );
                  }}
                  className="h-full w-full object-cover grayscale-[28%] contrast-[1.06]"
                />
              ) : (
                <GenerativeSwissSpecimen item={item} />
              )}

              {/* Subtle print scanline texture overlay */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, #111110 0px, #111110 1px, transparent 1px, transparent 4px)',
                }}
              />

              {/* Crisp darkroom ink shutter wipe on row transition */}
              <div
                ref={shutterRef}
                className="pointer-events-none absolute inset-0 origin-top bg-[#111110] border-b-2 border-[#1B6B4F]"
                style={{ transform: 'scaleY(0)', opacity: 0 }}
              />
            </div>

            {/* Footer Metadata Strip */}
            <div className="flex items-center justify-between gap-2 bg-[#F3F1EA] px-2.5 py-2">
              <div className="min-w-0">
                <div className="truncate font-display text-[12px] font-bold uppercase tracking-[-0.02em] text-[#111110]">
                  {item.title}
                </div>
                {topStack.length > 0 ? (
                  <div className="mt-0.5 truncate font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#57554F]">
                    {topStack.join(' · ')}
                  </div>
                ) : null}
              </div>
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-[#1B6B4F]">
                [ VIEW ↗ ]
              </span>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

export default HoverPlate;
