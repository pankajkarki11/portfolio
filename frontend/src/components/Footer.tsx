import { Link } from 'react-router-dom';
import { BracketButton, GridRule } from './SwissPrimitives';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-bone/[0.94] text-ink border-t border-ink">
      <div className="container-swiss">
        {/* Monumental Colophon Wordmark Band */}
        <div className="py-10 sm:py-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="swiss-meta text-ink/75 mb-3">
              [ COLOPHON // ARCHIVE EDITION {new Date().getFullYear()} ]
            </p>
            <h2 className="swiss-display text-3xl sm:text-6xl lg:text-7xl text-ink break-words">
              PANKAJ KARKI{' '}
              <span className="font-serif italic font-normal text-graphite">
                — Systems &amp; Craft
              </span>
            </h2>
          </div>

          <div className="shrink-0 self-start md:self-auto">
            <BracketButton
              variant="outline"
              size="md"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              cursorLabel="TOP"
            >
              BACK TO TOP ↑
            </BracketButton>
          </div>
        </div>

        <GridRule tone="rule" />

        {/* 3-Column Architectural Ledger */}
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Col 1: Coordinates & Colophon */}
          <div className="md:col-span-5 py-7 md:pr-8 border-b md:border-b-0 border-rule space-y-3">
            <p className="swiss-meta text-signal">
              27.7172° N, 85.3240° E — KATHMANDU, NEPAL
            </p>
            <p className="text-sm text-ink/80 leading-relaxed max-w-md">
              Full-stack engineering focused on durable Go backends, crisp React
              interfaces, and tactile real-time WebGL shaders.
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/70 pt-1">
              TYPESET IN SPACE GROTESK, INSTRUMENT SERIF &amp; JETBRAINS MONO.
            </p>
          </div>

          {/* Col 2: Directory */}
          <div className="md:col-span-3 py-7 md:px-8 border-b md:border-b-0 md:border-l border-rule space-y-3">
            <p className="swiss-meta text-ink/75">[ DIRECTORY ]</p>
            <ul className="space-y-2 font-mono text-xs uppercase tracking-[0.16em]">
              {[
                { num: '01', label: 'INDEX', to: '/' },
                { num: '02', label: 'WORK', to: '/projects' },
                { num: '03', label: 'WRITING', to: '/blog' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    data-cursor="OPEN"
                    className="inline-flex items-center gap-3 text-ink hover:text-signal transition-colors py-1"
                  >
                    <span className="text-ink/60">{item.num}</span>
                    <span className="swiss-link">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Direct Channels & Stack */}
          <div className="md:col-span-4 py-7 md:pl-8 md:border-l border-rule flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="swiss-meta text-ink/75">[ CHANNELS ]</p>
              <div className="flex flex-col gap-2 font-mono text-xs uppercase tracking-[0.14em]">
                <a
                  href="https://github.com/pankajkarki11"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="EXT"
                  className="inline-flex items-center justify-between gap-2 text-ink hover:text-signal transition-colors py-1"
                >
                  <span className="swiss-link">GITHUB.COM/PANKAJKARKI11</span>
                  <span>↗</span>
                </a>
                <a
                  href="mailto:pankajkarki805@gmail.com"
                  data-cursor="MAIL"
                  className="inline-flex items-center justify-between gap-2 text-ink hover:text-signal transition-colors py-1 min-w-0"
                >
                  <span className="swiss-link truncate">
                    PANKAJKARKI805@GMAIL.COM
                  </span>
                  <span className="shrink-0">↗</span>
                </a>
              </div>
            </div>

            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/70">
              GO · REACT · GLSL · GSAP · CLOUD RUN · FIRESTORE
            </p>
          </div>
        </div>

        {/* Bottom Copyright Hairline */}
        <div className="py-5 border-t border-rule flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/75">
          <span>© {new Date().getFullYear()} PANKAJ KARKI — ALL RIGHTS RESERVED</span>
          <span>SWISS EDITORIAL SYSTEM // REV. 2026</span>
        </div>
      </div>
    </footer>
  );
}
