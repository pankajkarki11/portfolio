import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

/* ---------- Reveal primitives ---------- */
export function Rise({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Unmask({
  text,
  className = '',
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(' ');
  return (
    <span className={`block ${className}`}>
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]"
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: '110%' }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, delay: delay + i * 0.045, ease: EASE }}
          >
            {w}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* ---------- Section header ---------- */
export function Head({ label, no }: { label: string; no: string }) {
  return (
    <Rise>
      <div className="rule-b pb-3 mb-8 md:mb-12 flex justify-between items-baseline gap-4">
        <span className="mono text-[11px] uppercase tracking-[.24em] text-fog">
          {label}
        </span>
        <span className="mono text-[11px] text-fog shrink-0">({no})</span>
      </div>
    </Rise>
  );
}

/* ---------- Image with subtle parallax + clip reveal ---------- */
export function ParaImage({
  src,
  alt,
  ratio = 'aspect-[16/10]',
  className = '',
}: {
  src: string;
  alt: string;
  ratio?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);

  return (
    <div ref={ref} className={`imgbox rounded-xl ${ratio} ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover scale-[1.12]"
        style={{ y }}
        initial={{ opacity: 0.2, scale: 1.16 }}
        animate={inView ? { opacity: 1, scale: 1.12 } : {}}
        transition={{ duration: 0.9, ease: EASE }}
      />
    </div>
  );
}

/* ---------- Counter ---------- */
export function Tally({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min((t - t0) / 1200, 1);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);

  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}

/* ---------- Desktop cursor dot ---------- */
export function Dot() {
  const elRef = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return;
    }

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let raf = 0;

    const move = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const target = e.target as HTMLElement | null;
      setHovering(Boolean(target?.closest('a, button, [data-cursor-grow]')));
    };

    const loop = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      if (elRef.current) {
        elRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('mousemove', move);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <motion.div
      ref={elRef}
      aria-hidden
      className="fixed top-0 left-0 z-[9999] rounded-full bg-cobalt pointer-events-none hidden lg:block mix-blend-multiply"
      animate={{ width: hovering ? 40 : 10, height: hovering ? 40 : 10 }}
      transition={{ type: 'spring', stiffness: 350, damping: 26 }}
      style={{ opacity: 0.75, transform: 'translate3d(-100px, -100px, 0)' }}
    />
  );
}
