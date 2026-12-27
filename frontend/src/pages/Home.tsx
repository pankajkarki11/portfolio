import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import HoverPlate from '../components/HoverPlate';
import JourneyPath from '../components/JourneyPath';
import {
  BracketButton,
  CurtainReveal,
  GridRule,
  VelocitySkewStrip,
} from '../components/SwissPrimitives';
import {
  API_BASE,
  FALLBACK_BLOGS,
  FALLBACK_PROJECTS,
  fetchBlogs,
  fetchProjects,
  type BlogPost,
  type Project,
} from '../lib/api';

interface HoverPlateItem {
  index: string;
  title: string;
  category: string;
  year?: string;
  image?: string;
  techStack?: string[];
}

interface HealthState {
  status: 'checking' | 'live' | 'offline';
  storage: string;
  latencyMs: number | null;
}

const VELOCITY_TOKENS = [
  'GO',
  'REACT',
  'GLSL',
  'GSAP',
  'CLOUD RUN',
  'FIRESTORE',
  'TYPESCRIPT',
  'DISTRIBUTED SYSTEMS',
  'POSTGRESQL',
  'DOCKER',
];

const DISCIPLINES = [
  {
    num: '01',
    code: 'GO / CLOUD RUN',
    title: 'Systems & Cloud',
    summary:
      'Low-latency HTTP services, stateless container deployments, and schema-clean Firestore & SQL data pipelines built to run unattended.',
    specs: ['Go / Gin', 'Cloud Run', 'Native Firestore', 'PostgreSQL', 'Redis', 'Docker'],
  },
  {
    num: '02',
    code: 'REACT / TYPESCRIPT',
    title: 'Interface & Motion',
    summary:
      'Strict grid architecture, editorial typography, and scroll-coupled GSAP + Lenis kinematics with zero unnecessary chrome.',
    specs: ['React 19', 'TypeScript', 'GSAP / ScrollTrigger', 'Lenis', 'Tailwind v4', 'A11y'],
  },
  {
    num: '03',
    code: 'GLSL / WEBGL',
    title: 'Shaders & Graphics',
    summary:
      'Raw fragment shaders, procedural contour fields, and high-DPI canvas systems tuned for crisp 60fps desktop and mobile playback.',
    specs: ['Three.js', 'GLSL ES', 'Canvas 2D', 'Noise Fields', 'DPR Scaling', 'Reduced Motion'],
  },
];

function formatKathmanduTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kathmandu',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return 'UTC+05:45';
  }
}

/* ============ 1. MONUMENTAL SWISS MASTHEAD HERO ============ */
function Hero({
  health,
  clock,
}: {
  health: HealthState;
  clock: string;
}) {
  const telemetryLabel =
    health.status === 'live'
      ? `SYS: ONLINE · ${health.latencyMs ?? 1}MS`
      : health.status === 'checking'
        ? 'SYS: PROBING'
        : 'SYS: CACHE';

  return (
    <header className="relative min-h-[calc(100svh-3.5rem)] w-full overflow-hidden bg-transparent text-ink flex flex-col justify-between">
      {/* Top Hairline Ledger */}
      <div className="relative z-10 border-b border-rule bg-bone/[0.92]">
        <div className="container-swiss">
          <div className="grid grid-cols-2 lg:grid-cols-4 swiss-meta text-ink/80">
            <div className="py-2.5 pr-3 flex items-center gap-2 min-w-0">
              <span className="text-signal">[</span>
              <span className="truncate text-ink font-medium">ARCHIVE // 2026</span>
              <span className="text-signal">]</span>
            </div>

            <div className="py-2.5 px-3 border-l border-rule hidden lg:flex items-center truncate">
              27.7172° N, 85.3240° E — KATHMANDU
            </div>

            <div className="py-2.5 px-3 border-l border-rule hidden lg:flex items-center justify-between gap-2">
              <span className="text-ink/65">NPT</span>
              <span className="text-ink tabular-nums">{clock}</span>
            </div>

            <div className="py-2.5 pl-3 border-l border-rule flex items-center justify-end gap-2 min-w-0">
              <span
                aria-hidden
                className={`inline-block h-2 w-2 shrink-0 ${
                  health.status === 'live'
                    ? 'bg-signal'
                    : health.status === 'checking'
                      ? 'bg-ink'
                      : 'bg-graphite'
                }`}
              />
              <span className="truncate text-ink">{telemetryLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Monumental Typography Stage */}
      <div className="relative z-10 container-swiss flex-1 flex flex-col justify-center py-8 sm:py-14 lg:py-16">
        <div className="mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-2.5">
          <p className="swiss-meta text-ink/85 bg-bone/[0.88] border border-rule inline-block px-2.5 py-1">
            DOSSIER NO. 01 — FULL-STACK ENGINEER &amp; CREATIVE DEVELOPER
          </p>
          <p className="swiss-meta text-ink/80 bg-bone/[0.88] border border-rule px-2 py-1 lg:hidden tabular-nums">
            KTM · {clock}
          </p>
        </div>

        <h1 className="text-ink">
          <CurtainReveal
            as="span"
            immediate
            delay={0.02}
            className="swiss-display block text-[clamp(3.05rem,9.4vw,10.2rem)] uppercase"
          >
            PANKAJ KARKI
          </CurtainReveal>

          <span className="mt-1 sm:mt-2 flex flex-wrap items-baseline gap-x-3 sm:gap-x-6 gap-y-1">
            <CurtainReveal
              as="span"
              immediate
              delay={0.12}
              className="swiss-display text-[clamp(2.6rem,8.4vw,9.2rem)] uppercase"
            >
              FULL-STACK
            </CurtainReveal>
            <CurtainReveal
              as="span"
              immediate
              delay={0.2}
              className="swiss-serif italic text-[clamp(3rem,9.2vw,10rem)] font-normal text-ink"
            >
              Systems
            </CurtainReveal>
            <CurtainReveal
              as="span"
              immediate
              delay={0.26}
              className="swiss-display text-[clamp(2.4rem,7vw,7.6rem)] text-signal"
            >
              &amp;
            </CurtainReveal>
            <CurtainReveal
              as="span"
              immediate
              delay={0.32}
              className="swiss-serif italic text-[clamp(3rem,9.2vw,10rem)] font-normal text-ink"
            >
              Craft.
            </CurtainReveal>
          </span>
        </h1>
      </div>

      {/* Bottom 3-Column Structural Rule Bar */}
      <div className="relative z-10 border-t border-rule bg-bone/[0.90]">
        <div className="container-swiss">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Bio */}
            <div className="lg:col-span-5 py-4 sm:py-6 lg:py-7 lg:pr-8 flex flex-col justify-between gap-2.5">
              <span className="swiss-meta text-ink/75">00 // STATEMENT</span>
              <p className="text-sm sm:text-base leading-relaxed text-ink max-w-md">
                Engineering production Go services, cloud-native Firestore
                backends, and stark interactive web interfaces with zero
                ornamental noise.
              </p>
            </div>

            {/* Numbered Discipline Index */}
            <div className="lg:col-span-4 py-4 sm:py-6 lg:py-7 lg:px-8 border-t border-rule lg:border-t-0 lg:border-l flex flex-col justify-between gap-2">
              <span className="swiss-meta text-ink/75">INDEX // DISCIPLINES</span>
              <ul className="space-y-1.5 font-mono text-xs tracking-[0.12em] uppercase text-ink">
                <li className="flex items-center justify-between gap-4">
                  <span className="text-signal font-medium">01</span>
                  <span className="flex-1">GO / CLOUD RUN</span>
                  <span className="text-ink/65">API</span>
                </li>
                <li className="flex items-center justify-between gap-4">
                  <span className="text-signal font-medium">02</span>
                  <span className="flex-1">REACT / WEBGL</span>
                  <span className="text-ink/65">UI</span>
                </li>
                <li className="flex items-center justify-between gap-4">
                  <span className="text-signal font-medium">03</span>
                  <span className="flex-1">FIRESTORE</span>
                  <span className="text-ink/65">DATA</span>
                </li>
              </ul>
            </div>

            {/* Action Cell */}
            <div className="lg:col-span-3 py-4 sm:py-6 lg:py-7 lg:pl-8 border-t border-rule lg:border-t-0 lg:border-l flex flex-col justify-between items-start lg:items-end gap-3">
              <span className="swiss-meta text-ink/75">NAVIGATE</span>
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <BracketButton
                  href="#journey"
                  variant="ink"
                  size="lg"
                  cursorLabel="ROUTE"
                  className="w-full sm:w-auto"
                >
                  EXPLORE JOURNEY ↓
                </BracketButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ============ 2. SCROLL-VELOCITY KINETIC BAND ============ */
function VelocityBand() {
  const items = VELOCITY_TOKENS.map((token) => (
    <div
      key={token}
      className="flex items-center gap-6 sm:gap-10 pr-6 sm:pr-10"
    >
      <span className="font-display font-bold uppercase tracking-[-0.03em] text-xl sm:text-2xl lg:text-3xl text-bone whitespace-nowrap">
        {token}
      </span>
      <span aria-hidden className="font-mono text-sm text-signal">
        ■
      </span>
    </div>
  ));

  return (
    <section
      aria-label="Core engineering disciplines"
      className="w-full bg-ink text-bone rule-t rule-b border-ink py-4 sm:py-5 overflow-hidden"
    >
      <VelocitySkewStrip items={items} baseVelocity={64} maxSkew={8} />
    </section>
  );
}

/* ============ 3. 02 / SELECTED WORKS — SWISS INDEX TABLE ============ */
function SelectedWorksIndex({ projects }: { projects: Project[] }) {
  const [hovered, setHovered] = useState<HoverPlateItem | null>(null);

  const visible = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    return (featured.length > 0 ? featured : projects).slice(0, 6);
  }, [projects]);

  return (
    <section
      id="selected-works"
      className="relative bg-transparent text-ink py-20 sm:py-28 rule-t"
    >
      <HoverPlate activeItem={hovered} />

      <div className="container-swiss">
        {/* Section Header */}
        <div className="mb-10 sm:mb-12">
          <GridRule tone="ink" className="mb-5" />
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <span className="swiss-meta text-signal bg-bone/[0.88] border border-rule inline-block px-2.5 py-0.5">
                02 // SELECTED WORKS — INDEX
              </span>
              <CurtainReveal
                as="h2"
                className="mt-2.5 swiss-display text-[clamp(2.2rem,5.8vw,4.8rem)] uppercase text-ink"
              >
                Built Systems
              </CurtainReveal>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <span className="swiss-meta text-ink/80 bg-bone/[0.88] border border-rule px-2.5 py-1">
                [ {String(visible.length).padStart(2, '0')} SELECTED /{' '}
                {String(projects.length).padStart(2, '0')} ARCHIVED ]
              </span>
              <BracketButton
                to="/projects"
                variant="outline"
                size="md"
                cursorLabel="ARCHIVE"
              >
                ALL PROJECTS ↗
              </BracketButton>
            </div>
          </div>
        </div>

        {/* Strict 1px Hairline Index Table */}
        <div
          className="border border-rule bg-bone/[0.90]"
          onMouseLeave={() => setHovered(null)}
        >
          {/* Desktop Column Labels */}
          <div className="hidden lg:grid lg:grid-cols-[64px_minmax(0,1.5fr)_170px_minmax(0,1fr)_84px_48px] items-center gap-4 py-3 px-4 border-b border-rule bg-bone swiss-meta text-ink/80">
            <span>NO.</span>
            <span>PROJECT</span>
            <span>DISCIPLINE</span>
            <span>STACK</span>
            <span>YEAR</span>
            <span className="text-right">REF</span>
          </div>

          {visible.map((project, idx) => {
            const indexLabel = String(idx + 1).padStart(2, '0');
            return (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                data-cursor="VIEW"
                onMouseEnter={() =>
                  setHovered({
                    index: indexLabel,
                    title: project.title,
                    category: project.category,
                    year: project.year,
                    image: project.image,
                    techStack: project.techStack,
                  })
                }
                onFocus={() =>
                  setHovered({
                    index: indexLabel,
                    title: project.title,
                    category: project.category,
                    year: project.year,
                    image: project.image,
                    techStack: project.techStack,
                  })
                }
                onBlur={() => setHovered(null)}
                className="group swiss-row border-b border-rule last:border-b-0 block px-3 sm:px-4 py-6 sm:py-7 lg:py-8 focus:outline-none focus-visible:bg-ink focus-visible:text-bone"
              >
                <div className="grid grid-cols-1 lg:grid-cols-[64px_minmax(0,1.5fr)_170px_minmax(0,1fr)_84px_48px] items-baseline lg:items-center gap-3 lg:gap-4">
                  {/* Index + Mobile Metadata Row */}
                  <div className="flex items-center justify-between lg:block">
                    <span className="font-mono text-xs tracking-[0.16em] text-graphite group-hover:text-signal transition-colors">
                      {indexLabel}
                    </span>
                    <span className="lg:hidden font-mono text-[10px] uppercase tracking-[0.16em] text-graphite group-hover:text-bone/75">
                      {project.category} · {project.year || '2026'}
                    </span>
                  </div>

                  {/* Massive Title */}
                  <div className="min-w-0">
                    <h3 className="font-display font-bold tracking-[-0.035em] leading-[1.02] text-2xl sm:text-3xl lg:text-[2.5rem] transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] lg:group-hover:translate-x-2">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-graphite group-hover:text-bone/75 line-clamp-2 lg:hidden">
                      {project.description}
                    </p>
                  </div>

                  {/* Category */}
                  <span className="hidden lg:block font-mono text-[11px] uppercase tracking-[0.16em] text-graphite group-hover:text-bone/80 truncate">
                    {project.category}
                  </span>

                  {/* Top Stack */}
                  <div className="flex flex-wrap lg:flex-nowrap items-center gap-x-2 gap-y-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-graphite group-hover:text-bone/75 min-w-0">
                    {project.techStack.slice(0, 3).map((tech, tIdx) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-2 truncate"
                      >
                        {tIdx > 0 && (
                          <span
                            aria-hidden
                            className="text-ash group-hover:text-signal"
                          >
                            /
                          </span>
                        )}
                        <span className="truncate">{tech}</span>
                      </span>
                    ))}
                  </div>

                  {/* Year */}
                  <span className="hidden lg:block font-mono text-xs tabular-nums text-graphite group-hover:text-bone/80">
                    {project.year || '2026'}
                  </span>

                  {/* Arrow */}
                  <span
                    aria-hidden
                    className="hidden lg:flex justify-end font-mono text-lg text-ink group-hover:text-signal transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                  >
                    ↗
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============ 4. 03 / CAPABILITIES & TELEMETRY LEDGER ============ */
function CapabilitiesLedger({
  projectCount,
  blogCount,
  health,
  clock,
}: {
  projectCount: number;
  blogCount: number;
  health: HealthState;
  clock: string;
}) {
  const storageMode =
    health.status === 'live'
      ? health.storage.toUpperCase()
      : health.status === 'checking'
        ? 'PROBING'
        : 'EDGE CACHE';

  return (
    <section className="bg-transparent text-ink py-20 sm:py-28 rule-t">
      <div className="container-swiss">
        <div className="mb-10 sm:mb-12">
          <GridRule tone="ink" className="mb-5" />
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="swiss-meta text-signal bg-bone/[0.88] border border-rule inline-block px-2.5 py-0.5">
                03 // CAPABILITIES &amp; TELEMETRY
              </span>
              <CurtainReveal
                as="h2"
                className="mt-2.5 swiss-display text-[clamp(2rem,5.4vw,4.4rem)] uppercase text-ink"
              >
                Specification Ledger
              </CurtainReveal>
            </div>
            <p className="swiss-meta text-ink/80 bg-bone/[0.88] border border-rule px-2.5 py-1 max-w-xs">
              LIVE SYSTEM DIAGNOSTICS &amp; CORE DISCIPLINES
            </p>
          </div>
        </div>

        {/* Strict 1px Architectural Hairline Grid (0px radius, 0 gap, zero double borders) */}
        <div className="border border-rule bg-bone/[0.92]">
          {/* Top 4-Cell Live Telemetry Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4">
            <div className="p-4 sm:p-7 border-b border-rule min-w-0 flex flex-col justify-between">
              <span className="swiss-meta text-ink/75 block">01 / SHIPPED BUILDS</span>
              <div className="mt-3 font-display font-bold text-3xl sm:text-5xl tracking-[-0.04em] text-ink tabular-nums">
                {String(Math.max(projectCount, 4)).padStart(2, '0')}
              </div>
              <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-graphite truncate">
                LIVE FROM /API/PROJECTS
              </span>
            </div>

            <div className="p-4 sm:p-7 border-l border-b border-rule min-w-0 flex flex-col justify-between">
              <span className="swiss-meta text-ink/75 block">02 / JOURNAL ISSUES</span>
              <div className="mt-3 font-display font-bold text-3xl sm:text-5xl tracking-[-0.04em] text-ink tabular-nums">
                {String(Math.max(blogCount, 3)).padStart(2, '0')}
              </div>
              <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-graphite truncate">
                LIVE FROM /API/BLOGS
              </span>
            </div>

            <div className="p-4 sm:p-7 border-b border-rule lg:border-l min-w-0 flex flex-col justify-between">
              <span className="swiss-meta text-ink/75 block">03 / STORAGE ENGINE</span>
              <div className="mt-3 font-display font-bold text-lg sm:text-3xl tracking-[-0.03em] text-ink flex items-center gap-2 min-w-0">
                <span
                  aria-hidden
                  className={`inline-block h-2.5 w-2.5 shrink-0 ${
                    health.status === 'live' ? 'bg-signal' : 'bg-graphite'
                  }`}
                />
                <span className="truncate">{storageMode}</span>
              </div>
              <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-graphite truncate">
                {health.latencyMs !== null
                  ? `/API/HEALTH · ${health.latencyMs}MS RTT`
                  : 'OFFLINE FALLBACK READY'}
              </span>
            </div>

            <div className="p-4 sm:p-7 border-l border-b border-rule min-w-0 flex flex-col justify-between">
              <span className="swiss-meta text-ink/75 block">04 / ORIGIN CLOCK</span>
              <div className="mt-3 font-mono font-medium text-lg sm:text-3xl tracking-[-0.02em] text-ink tabular-nums truncate">
                {clock}
              </div>
              <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-graphite truncate">
                KATHMANDU · UTC+05:45
              </span>
            </div>
          </div>

          {/* 3-Column Disciplines Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-3">
            {DISCIPLINES.map((item, idx) => (
              <div
                key={item.num}
                className={`p-6 sm:p-8 flex flex-col justify-between gap-7 ${
                  idx > 0 ? 'border-t border-rule lg:border-t-0 lg:border-l' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-rule">
                    <span className="font-mono text-xs text-signal font-medium">
                      {item.num}
                    </span>
                    <span className="swiss-meta text-ink/80">{item.code}</span>
                  </div>

                  <h3 className="mt-5 font-display font-bold text-2xl sm:text-3xl tracking-[-0.03em] text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-graphite">
                    {item.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-rule">
                  <span className="swiss-meta text-ink/75 block mb-2.5">
                    ROTATION
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.specs.map((spec) => (
                      <span
                        key={spec}
                        className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink border border-rule bg-putty/65 px-2.5 py-1"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Architectural Principle Footer Row */}
          <div className="border-t border-rule bg-ink text-bone px-6 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="swiss-meta text-signal">
              PRINCIPLE // REDUCTION
            </span>
            <p className="font-serif italic text-xl sm:text-2xl text-bone">
              “Remove everything decorative until only structure and intent remain.”
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============ 5. 04 / JOURNAL LEDGER ============ */
function JournalLedger({ blogs }: { blogs: BlogPost[] }) {
  const visible = blogs.slice(0, 4);

  return (
    <section className="bg-transparent text-ink py-20 sm:py-28 rule-t">
      <div className="container-swiss">
        <div className="mb-10 sm:mb-12">
          <GridRule tone="ink" className="mb-5" />
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <span className="swiss-meta text-signal bg-bone/[0.88] border border-rule inline-block px-2.5 py-0.5">
                04 // JOURNAL LEDGER
              </span>
              <CurtainReveal
                as="h2"
                className="mt-2.5 swiss-display text-[clamp(2.2rem,5.8vw,4.8rem)] uppercase text-ink"
              >
                Field Notes
              </CurtainReveal>
            </div>

            <BracketButton
              to="/blog"
              variant="outline"
              size="md"
              cursorLabel="JOURNAL"
            >
              ALL ISSUES ({blogs.length}) ↗
            </BracketButton>
          </div>
        </div>

        <div className="border border-rule bg-bone/[0.90]">
          {visible.map((post, idx) => (
            <Link
              key={post.id}
              to={`/blog/${post.id}`}
              data-cursor="READ"
              className="group swiss-row border-b border-rule last:border-b-0 block px-3 sm:px-4 py-6 sm:py-8 focus:outline-none focus-visible:bg-ink focus-visible:text-bone"
            >
              <div className="grid grid-cols-1 lg:grid-cols-[92px_minmax(0,1fr)_140px_110px_44px] items-baseline lg:items-center gap-3 lg:gap-4">
                <div className="flex items-center justify-between lg:block">
                  <span className="font-mono text-xs tracking-[0.16em] text-graphite group-hover:text-signal transition-colors">
                    ISS.{String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="lg:hidden font-mono text-[10px] uppercase tracking-[0.14em] text-graphite group-hover:text-bone/75">
                    {post.date} · {post.readTime}
                  </span>
                </div>

                <div className="min-w-0">
                  <h3 className="swiss-serif text-2xl sm:text-3xl lg:text-4xl text-ink group-hover:text-bone transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] lg:group-hover:translate-x-2">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="mt-2 text-sm text-graphite group-hover:text-bone/75 line-clamp-2 max-w-2xl">
                      {post.excerpt}
                    </p>
                  )}
                </div>

                <span className="hidden lg:block font-mono text-[11px] uppercase tracking-[0.16em] text-graphite group-hover:text-bone/80">
                  {post.category}
                </span>

                <div className="hidden lg:flex flex-col items-end font-mono text-[11px] uppercase tracking-[0.14em] text-graphite group-hover:text-bone/80">
                  <span>{post.date}</span>
                  <span className="text-[10px] text-ash group-hover:text-bone/60">
                    {post.readTime}
                  </span>
                </div>

                <span
                  aria-hidden
                  className="hidden lg:flex justify-end font-mono text-lg text-ink group-hover:text-signal transition-transform duration-300 group-hover:translate-x-1.5"
                >
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============ 6. 05 / COLOPHON CONTACT ============ */
function ColophonContact() {
  const [copied, setCopied] = useState(false);
  const email = 'pankajkarki805@gmail.com';

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const input = document.createElement('textarea');
        input.value = email;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-transparent text-ink py-20 sm:py-28 rule-t"
    >
      <div className="container-swiss">
        <GridRule tone="ink" className="mb-6" />

        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 sm:mb-10">
          <span className="swiss-meta text-signal bg-bone/[0.88] border border-rule inline-block px-2.5 py-0.5">
            05 // COLOPHON &amp; CORRESPONDENCE
          </span>
          <span className="swiss-meta text-ink/80 bg-bone/[0.88] border border-rule px-2.5 py-0.5">
            DIRECT LINE — KATHMANDU, NP
          </span>
        </div>

        <div className="border border-rule bg-bone/[0.92]">
          <div className="p-6 sm:p-10 lg:p-14">
            <CurtainReveal
              as="h2"
              className="swiss-display text-[clamp(2.5rem,8vw,7.4rem)] uppercase text-ink"
            >
              GET IN TOUCH
            </CurtainReveal>
            <p className="mt-3 sm:mt-4 swiss-serif italic text-[clamp(1.9rem,4.6vw,3.9rem)] text-ink">
              Let&apos;s build something rigorous
              <span className="text-signal">.</span>
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 border-t border-rule">
            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-4">
              <span className="swiss-meta text-ink/75">ELECTRONIC MAIL</span>
              <a
                href={`mailto:${email}`}
                data-cursor="MAIL"
                className="font-mono text-base sm:text-xl lg:text-2xl text-ink hover:text-signal transition-colors break-all"
              >
                {email}
              </a>
            </div>

            <div className="lg:col-span-6 p-6 sm:p-8 border-t border-rule lg:border-t-0 lg:border-l flex flex-wrap items-center gap-3">
              <BracketButton
                type="button"
                variant={copied ? 'signal' : 'ink'}
                size="lg"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                cursorLabel={copied ? 'COPIED' : 'COPY'}
              >
                {copied ? 'COPIED ✓' : 'COPY EMAIL'}
              </BracketButton>

              <BracketButton
                href={`mailto:${email}`}
                variant="outline"
                size="lg"
                cursorLabel="MAIL"
              >
                DIRECT MAIL ↗
              </BracketButton>

              <BracketButton
                href="https://github.com/pankajkarki11"
                target="_blank"
                rel="noreferrer"
                variant="outline"
                size="lg"
                cursorLabel="GITHUB"
              >
                GITHUB ↗
              </BracketButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============ MAIN HOME PAGE ============ */
export default function Home() {
  const [projects, setProjects] = useState<Project[]>(FALLBACK_PROJECTS);
  const [blogs, setBlogs] = useState<BlogPost[]>(FALLBACK_BLOGS);
  const [clock, setClock] = useState<string>(() =>
    formatKathmanduTime(new Date())
  );
  const [health, setHealth] = useState<HealthState>({
    status: 'checking',
    storage: 'firestore',
    latencyMs: null,
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(formatKathmanduTime(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    fetchProjects()
      .then((data) => {
        if (active && data.length > 0) setProjects(data);
      })
      .catch(() => {});

    fetchBlogs()
      .then((data) => {
        if (active && data.length > 0) setBlogs(data);
      })
      .catch(() => {});

    const started = performance.now();
    fetch(`${API_BASE}/health`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Health check unavailable');
        const payload = (await res.json()) as {
          status?: string;
          storage?: string;
        };
        if (!active) return;
        setHealth({
          status: payload.status === 'ok' ? 'live' : 'offline',
          storage: payload.storage || 'firestore',
          latencyMs: Math.max(1, Math.round(performance.now() - started)),
        });
      })
      .catch(() => {
        if (!active) return;
        setHealth({
          status: 'offline',
          storage: 'fallback',
          latencyMs: null,
        });
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-transparent text-ink">
      <Hero health={health} clock={clock} />
      <VelocityBand />
      <JourneyPath id="journey" />
      <SelectedWorksIndex projects={projects} />
      <CapabilitiesLedger
        projectCount={projects.length}
        blogCount={blogs.length}
        health={health}
        clock={clock}
      />
      <JournalLedger blogs={blogs} />
      <ColophonContact />
    </div>
  );
}
