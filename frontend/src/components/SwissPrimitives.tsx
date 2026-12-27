import {
  useEffect,
  useRef,
  useState,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// oxlint-disable-next-line react/only-export-components
export const EASE_SWISS = [0.19, 1, 0.22, 1] as const;

interface SwissWindow extends Window {
  __swissScrollVelocity?: number;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* ============================================================================
 * 1. CurtainReveal — GSAP Masked Baseline Slide-Up (expo.out)
 * ========================================================================== */
export interface CurtainRevealProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  delay?: number;
  duration?: number;
  immediate?: boolean;
  yPercent?: number;
}

export function CurtainReveal({
  children,
  className = '',
  as: Tag = 'div',
  delay = 0,
  duration = 0.92,
  immediate = false,
  yPercent = 108,
}: CurtainRevealProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.fromTo(
          inner,
          { yPercent, opacity: 0.001 },
          {
            yPercent: 0,
            opacity: 1,
            duration,
            delay,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          }
        );
      } else {
        gsap.fromTo(
          inner,
          { yPercent, opacity: 0.001 },
          {
            yPercent: 0,
            opacity: 1,
            duration,
            delay,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: outer,
              start: 'top 93%',
              once: true,
            },
          }
        );
      }
    }, outer);

    return () => ctx.revert();
  }, [delay, duration, immediate, yPercent]);

  const isInline = Tag === 'span';

  return (
    <div
      ref={outerRef}
      className={`${
        isInline ? 'inline-block align-bottom' : 'block'
      } overflow-hidden pb-[0.08em] -mb-[0.08em]`}
    >
      <Tag className={className}>
        <span
          ref={innerRef}
          className={`${isInline ? 'inline-block' : 'block'} will-change-transform`}
        >
          {children}
        </span>
      </Tag>
    </div>
  );
}

/* ============================================================================
 * 2. VelocitySkewStrip — Kinetic Marquee Reacting to Real Lenis Velocity
 * ========================================================================== */
export interface VelocitySkewStripProps {
  items?: ReactNode[];
  children?: ReactNode;
  baseVelocity?: number;
  maxSkew?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  className?: string;
  trackClassName?: string;
}

export function VelocitySkewStrip({
  items,
  children,
  baseVelocity = 56,
  maxSkew = 9,
  reverse = false,
  pauseOnHover = false,
  className = '',
  trackClassName = '',
}: VelocitySkewStripProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstCopyRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);

  useEffect(() => {
    const track = trackRef.current;
    const firstCopy = firstCopyRef.current;
    if (!track || !firstCopy || prefersReducedMotion()) return;

    let offset = 0;
    let currentSkew = 0;
    let lastScrollY = window.scrollY;
    let fallbackVelocity = 0;
    let copyWidth = firstCopy.offsetWidth || 1;

    const resizeObserver = new ResizeObserver(() => {
      copyWidth = firstCopy.offsetWidth || 1;
    });
    resizeObserver.observe(firstCopy);

    const tick = (_time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime / 1000, 0.05);
      const sw = window as SwissWindow;

      let scrollVel = sw.__swissScrollVelocity;
      if (typeof scrollVel !== 'number') {
        const sy = window.scrollY;
        const rawDelta = sy - lastScrollY;
        lastScrollY = sy;
        fallbackVelocity += (rawDelta * 0.85 - fallbackVelocity) * 0.16;
        scrollVel = fallbackVelocity;
      }

      const direction = reverse ? 1 : -1;
      const pauseFactor = pauseOnHover && hoveredRef.current ? 0.15 : 1;
      const boost = Math.min(Math.abs(scrollVel) * 6.5, 420);
      const velocityDir =
        Math.abs(scrollVel) > 0.35
          ? scrollVel > 0
            ? -1
            : 1
          : direction;

      const speed = (baseVelocity + boost) * pauseFactor;
      offset += velocityDir * speed * dt;

      if (offset <= -copyWidth) {
        offset += copyWidth;
      } else if (offset > 0) {
        offset -= copyWidth;
      }

      const targetSkew = Math.max(
        -maxSkew,
        Math.min(maxSkew, scrollVel * 0.32)
      );
      currentSkew += (targetSkew - currentSkew) * 0.12;

      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0) skewX(${currentSkew.toFixed(2)}deg)`;
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      resizeObserver.disconnect();
    };
  }, [baseVelocity, maxSkew, reverse, pauseOnHover]);

  const renderCopy = (index: number) => (
    <div
      key={index}
      ref={index === 0 ? firstCopyRef : undefined}
      aria-hidden={index > 0}
      className={`flex shrink-0 items-center ${trackClassName}`}
    >
      {items
        ? items.map((item, idx) => (
            <div key={`${index}-${idx}`} className="shrink-0">
              {item}
            </div>
          ))
        : children}
    </div>
  );

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      className={`relative w-full overflow-hidden select-none ${className}`}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        {renderCopy(0)}
        {renderCopy(1)}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. BracketButton — Sharp 0px Architectural Curtain-Wipe Button [ LABEL ↗ ]
 * ========================================================================== */
export interface BracketButtonProps {
  children: ReactNode;
  className?: string;
  variant?: 'ink' | 'outline' | 'signal';
  size?: 'sm' | 'md' | 'lg';
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  'aria-label'?: string;
  cursorLabel?: string;
  showBrackets?: boolean;
}

const SIZE_STYLES: Record<NonNullable<BracketButtonProps['size']>, string> = {
  sm: 'min-h-[40px] px-3.5 py-2 text-[11px]',
  md: 'min-h-[44px] px-5 py-2.5 text-xs',
  lg: 'min-h-[52px] px-6 py-3 text-xs sm:text-[13px]',
};

const VARIANT_STYLES: Record<
  NonNullable<BracketButtonProps['variant']>,
  {
    base: string;
    wipe: string;
    bracket: string;
  }
> = {
  outline: {
    base: 'bg-bone/85 text-ink border border-ink hover:text-bone',
    wipe: 'bg-ink',
    bracket: 'text-signal group-hover:text-emerald-sage',
  },
  ink: {
    base: 'bg-ink text-bone border border-ink hover:text-bone hover:border-signal',
    wipe: 'bg-signal',
    bracket: 'text-emerald-sage group-hover:text-bone',
  },
  signal: {
    base: 'bg-signal text-bone border border-signal hover:text-bone hover:border-ink',
    wipe: 'bg-ink',
    bracket: 'text-bone group-hover:text-emerald-sage',
  },
};

export function BracketButton({
  children,
  className = '',
  variant = 'outline',
  size = 'md',
  to,
  href,
  target,
  rel,
  type = 'button',
  disabled = false,
  onClick,
  'aria-label': ariaLabel,
  cursorLabel = 'OPEN',
  showBrackets = true,
}: BracketButtonProps) {
  const style = VARIANT_STYLES[variant];
  const commonClasses = [
    'group relative inline-flex items-center justify-center gap-2 overflow-hidden font-mono uppercase tracking-[0.16em] font-medium transition-colors duration-300 select-none',
    SIZE_STYLES[size],
    style.base,
    disabled ? 'opacity-45 pointer-events-none' : 'cursor-pointer',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 origin-bottom scale-y-0 transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-y-100 ${style.wipe}`}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {showBrackets && (
          <span aria-hidden className={`transition-colors duration-200 ${style.bracket}`}>
            [
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">{children}</span>
        {showBrackets && (
          <span aria-hidden className={`transition-colors duration-200 ${style.bracket}`}>
            ]
          </span>
        )}
      </span>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        onClick={onClick as MouseEventHandler<HTMLAnchorElement> | undefined}
        aria-label={ariaLabel}
        data-cursor={cursorLabel}
        className={commonClasses}
      >
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        onClick={onClick as MouseEventHandler<HTMLAnchorElement> | undefined}
        aria-label={ariaLabel}
        data-cursor={cursorLabel}
        className={commonClasses}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick as MouseEventHandler<HTMLButtonElement> | undefined}
      aria-label={ariaLabel}
      data-cursor={cursorLabel}
      className={commonClasses}
    >
      {content}
    </button>
  );
}

/* ============================================================================
 * 4. GridRule — 1px Architectural Hairline Drawing Left-to-Right on Scroll
 * ========================================================================== */
export interface GridRuleProps {
  className?: string;
  tone?: 'rule' | 'ink' | 'signal';
  delay?: number;
  immediate?: boolean;
}

const RULE_TONES: Record<NonNullable<GridRuleProps['tone']>, string> = {
  rule: 'bg-rule',
  ink: 'bg-ink',
  signal: 'bg-signal',
};

export function GridRule({
  className = '',
  tone = 'rule',
  delay = 0,
  immediate = false,
}: GridRuleProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.9,
            delay,
            ease: 'expo.out',
            clearProps: 'transform',
          }
        );
      } else {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.95,
            delay,
            ease: 'expo.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              once: true,
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, [delay, immediate]);

  return (
    <div
      ref={ref}
      aria-hidden
      className={`h-px w-full origin-left ${RULE_TONES[tone]} ${className}`}
    />
  );
}

/* ============================================================================
 * 5. CrosshairCursor — Desktop Swiss Drafting Crosshair + Live X/Y Stamp
 * ========================================================================== */
export interface CrosshairCursorProps {
  enabled?: boolean;
}

export function CrosshairCursor({ enabled = true }: CrosshairCursorProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const coordsRef = useRef<HTMLSpanElement>(null);
  const stampTextRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [stampMode, setStampMode] = useState(false);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || prefersReducedMotion()) {
      return;
    }
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let tx = -200;
    let ty = -200;
    let cx = -200;
    let cy = -200;
    let shown = false;
    let currentStamp = false;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        shown = true;
        cx = tx;
        cy = ty;
        setVisible(true);
      }

      if (coordsRef.current) {
        const sx = String(Math.round(tx)).padStart(4, '0');
        const sy = String(Math.round(ty)).padStart(4, '0');
        coordsRef.current.textContent = `X:${sx} Y:${sy}`;
      }

      const target = e.target as HTMLElement | null;
      const customTarget = target?.closest<HTMLElement>('[data-cursor]');
      const interactiveTarget = target?.closest<HTMLElement>(
        'a, button, [role="button"]'
      );

      let label: string | null = null;
      if (customTarget) {
        const val = customTarget.getAttribute('data-cursor')?.trim();
        label = val && val.toLowerCase() !== 'interactive' ? val.toUpperCase() : 'VIEW';
      } else if (interactiveTarget) {
        label = interactiveTarget.tagName === 'A' ? 'OPEN' : 'ACT';
      }

      const nextStamp = Boolean(label);
      if (nextStamp && stampTextRef.current && label) {
        stampTextRef.current.textContent = label;
      }
      if (nextStamp !== currentStamp) {
        currentStamp = nextStamp;
        setStampMode(nextStamp);
      }
    };

    const onLeave = () => {
      shown = false;
      setVisible(false);
    };

    const loop = () => {
      cx += (tx - cx) * 0.24;
      cy += (ty - cy) * 0.24;
      if (wrapperRef.current) {
        wrapperRef.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={wrapperRef}
      aria-hidden
      className={`fixed top-0 left-0 z-[9999] hidden lg:block pointer-events-none will-change-transform transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ transform: 'translate3d(-200px, -200px, 0)' }}
    >
      {/* Drafting Crosshair Reticle */}
      <div
        className={`relative -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150 ${
          stampMode ? 'opacity-25' : 'opacity-100'
        }`}
      >
        <span className="block w-5 h-px bg-ink/75 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <span className="block h-5 w-px bg-ink/75 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <span className="block w-1.5 h-1.5 bg-signal absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>

      {/* Live Coordinate Readout OR Crisp Architectural Action Stamp */}
      <div className="absolute left-3.5 top-3.5 whitespace-nowrap select-none">
        <span
          ref={coordsRef}
          className={`font-mono text-[9px] font-medium tracking-[0.14em] text-ink/80 bg-bone border border-ink/20 px-1.5 py-0.5 tabular-nums ${
            stampMode ? 'hidden' : 'inline-block'
          }`}
        >
          X:0000 Y:0000
        </span>
        <span
          className={`font-mono text-[10px] font-medium tracking-[0.18em] bg-ink text-bone border border-ink px-2 py-0.5 shadow-[2px_2px_0_#1B6B4F] ${
            stampMode ? 'inline-flex items-center gap-1' : 'hidden'
          }`}
        >
          <span className="text-emerald-sage">[</span>
          <span ref={stampTextRef}>VIEW</span>
          <span className="text-emerald-sage">]</span>
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. ScrollProgressRule — Razor-Sharp 2px Signal Vermilion Top Rule
 * ========================================================================== */
export interface ScrollProgressRuleProps {
  className?: string;
}

export function ScrollProgressRule({ className = '' }: ScrollProgressRuleProps) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const update = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      bar.style.transform = `scaleX(${progress})`;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden
      className={`fixed top-0 left-0 right-0 z-[80] h-[2px] origin-left bg-signal pointer-events-none will-change-transform ${className}`}
      style={{ transform: 'scaleX(0)' }}
    />
  );
}
