import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import HoverPlate from '../components/HoverPlate';
import {
  BracketButton,
  CurtainReveal,
  GridRule,
} from '../components/SwissPrimitives';
import {
  FALLBACK_PROJECTS,
  fetchProject,
  fetchProjects,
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

type ViewMode = 'index' | 'plates';

function SpecimenArtwork({
  src,
  title,
  category,
  year,
  indexLabel,
  monochromeHover = false,
}: {
  src: string;
  title: string;
  category: string;
  year?: string;
  indexLabel: string;
  monochromeHover?: boolean;
}) {
  const trimmedSrc = src?.trim() || '';
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = !trimmedSrc || failedSrc === trimmedSrc;

  if (failed) {
    const seed = title.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const cx = 190 + (seed % 90);
    const cy = 92 + ((seed * 5) % 44);
    const r1 = 36 + (seed % 16);
    const r2 = r1 + 26;
    const r3 = r2 + 28;

    return (
      <div className="relative h-full w-full bg-[#E5EBE4] text-ink flex flex-col justify-between p-5 sm:p-6 overflow-hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 400 250"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <pattern
              id={`project-specimen-grid-${indexLabel}-${seed}`}
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#16231C"
                strokeOpacity="0.1"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect
            width="400"
            height="250"
            fill={`url(#project-specimen-grid-${indexLabel}-${seed})`}
          />
          <line
            x1="0"
            y1={cy}
            x2="400"
            y2={cy}
            stroke="#16231C"
            strokeOpacity="0.16"
            strokeWidth="0.8"
          />
          <line
            x1={cx}
            y1="0"
            x2={cx}
            y2="250"
            stroke="#16231C"
            strokeOpacity="0.16"
            strokeWidth="0.8"
          />
          <circle
            cx={cx}
            cy={cy}
            r={r3}
            fill="none"
            stroke="#16231C"
            strokeOpacity="0.18"
            strokeWidth="0.9"
            strokeDasharray="4 4"
          />
          <circle
            cx={cx}
            cy={cy}
            r={r2}
            fill="none"
            stroke="#1B6B4F"
            strokeOpacity="0.38"
            strokeWidth="1.1"
          />
          <circle
            cx={cx}
            cy={cy}
            r={r1}
            fill="none"
            stroke="#16231C"
            strokeOpacity="0.24"
            strokeWidth="0.9"
          />
          <rect
            x={cx - 4}
            y={cy - 4}
            width="8"
            height="8"
            fill="#1B6B4F"
          />
          {/* Corner crop ticks */}
          <path
            d="M 12 22 L 12 12 L 22 12 M 378 12 L 388 12 L 388 22 M 12 228 L 12 238 L 22 238 M 378 238 L 388 238 L 388 228"
            fill="none"
            stroke="#16231C"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
        </svg>

        <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-ink/80">
          <span className="bg-bone/[0.88] border border-rule px-2 py-0.5">
            SPECIMEN // {indexLabel}
          </span>
          <span className="bg-bone/[0.88] border border-rule px-2 py-0.5 tabular-nums">
            {year || '2026'}
          </span>
        </div>

        <div className="relative z-10 bg-bone/[0.90] border border-rule p-3 sm:p-4 max-w-[85%]">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal block mb-1">
            {category}
          </span>
          <p className="swiss-display text-xl sm:text-2xl uppercase text-ink truncate">
            {title}
          </p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={trimmedSrc}
      alt={title}
      loading="lazy"
      onError={() => setFailedSrc(trimmedSrc)}
      className={`h-full w-full object-cover ${
        monochromeHover
          ? 'grayscale contrast-[1.06] transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:grayscale-0 group-hover:contrast-100 group-hover:scale-[1.03]'
          : ''
      }`}
    />
  );
}

/* ============ CASE STUDY MONOGRAPH (/projects/:id) ============ */
function ProjectMonograph({
  project,
  allProjects,
}: {
  project: Project;
  allProjects: Project[];
}) {
  const currentIndex = useMemo(
    () => Math.max(allProjects.findIndex((item) => item.id === project.id), 0),
    [allProjects, project.id]
  );

  const nextBuilds = useMemo(() => {
    const others = allProjects.filter((item) => item.id !== project.id);
    if (others.length <= 2) return others;
    const nextIdx = currentIndex % others.length;
    return [others[nextIdx], others[(nextIdx + 1) % others.length]];
  }, [allProjects, project.id, currentIndex]);

  const paragraphs = useMemo(() => {
    const raw = project.description.trim();
    if (!raw) return [];
    return raw.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  }, [project.description]);

  const indexLabel = String(currentIndex + 1).padStart(2, '0');

  return (
    <article className="bg-transparent text-ink min-h-screen">
      {/* Transparent Monograph Header over Global Topographic Shader */}
      <header className="relative overflow-hidden rule-b bg-transparent">
        <div className="relative z-10 container-swiss pt-8 sm:pt-12 pb-10 sm:pb-14">
          {/* Top Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-rule mb-8 sm:mb-10">
            <BracketButton
              to="/projects"
              variant="outline"
              size="sm"
              cursorLabel="INDEX"
            >
              ← WORK INDEX
            </BracketButton>

            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 swiss-meta text-ink/80 bg-bone/[0.88] border border-rule px-3 py-1"
            >
              <Link to="/" className="hover:text-signal transition-colors py-0.5">
                HOME
              </Link>
              <span className="text-ink/45">/</span>
              <Link
                to="/projects"
                className="hover:text-signal transition-colors py-0.5"
              >
                WORK
              </Link>
              <span className="text-ink/45">/</span>
              <span className="text-ink font-medium truncate max-w-[150px] sm:max-w-[280px]">
                {project.title}
              </span>
            </nav>
          </div>

          {/* Specimen Stamp */}
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="swiss-meta text-signal bg-bone/[0.88] border border-rule inline-block px-2.5 py-0.5">
              [ MONOGRAPH NO. {indexLabel} // {project.category} ]
            </span>
            {project.featured && (
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] bg-ink text-bone px-2.5 py-0.5">
                FEATURED
              </span>
            )}
          </div>

          {/* Monumental Title */}
          <CurtainReveal
            as="h1"
            immediate
            className="swiss-display text-[clamp(2.5rem,7.8vw,6.8rem)] uppercase text-ink"
          >
            {project.title}
          </CurtainReveal>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="container-swiss py-10 sm:py-14 pb-24">
        {/* 1px 4-Column Specification Table (zero double borders) */}
        <div className="border border-rule bg-bone/[0.92] mb-10 sm:mb-12">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            <div className="p-4 sm:p-5 border-b border-rule lg:border-b-0 min-w-0">
              <span className="swiss-meta text-ink/75 block">01 / YEAR</span>
              <div className="mt-2 font-mono text-sm sm:text-base text-ink tabular-nums">
                {project.year || '2026'}
              </div>
            </div>

            <div className="p-4 sm:p-5 border-l border-b border-rule lg:border-b-0 min-w-0">
              <span className="swiss-meta text-ink/75 block">02 / CATEGORY</span>
              <div className="mt-2 font-mono text-sm sm:text-base uppercase text-ink truncate">
                {project.category}
              </div>
            </div>

            <div className="p-4 sm:p-5 lg:border-l border-rule min-w-0">
              <span className="swiss-meta text-ink/75 block">03 / STACK</span>
              <div className="mt-2 font-mono text-xs sm:text-sm text-ink">
                {project.techStack.length > 0
                  ? project.techStack.slice(0, 3).join(' · ')
                  : 'FULL-STACK'}
              </div>
            </div>

            <div className="p-4 sm:p-5 border-l border-rule min-w-0">
              <span className="swiss-meta text-ink/75 block">04 / LINKS</span>
              <div className="mt-2 font-mono text-xs sm:text-sm uppercase text-ink flex flex-wrap gap-3">
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    className="swiss-link text-signal"
                  >
                    LIVE ↗
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="swiss-link text-ink"
                  >
                    REPO ↗
                  </a>
                )}
                {!project.link && !project.github && (
                  <span className="text-graphite">ARCHIVAL CASE</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Editorial Project Plate */}
        <figure className="mb-12 sm:mb-16">
          <div className="plate-frame border-ink aspect-[16/9] w-full">
            <SpecimenArtwork
              src={project.image}
              title={project.title}
              category={project.category}
              year={project.year}
              indexLabel={indexLabel}
            />
          </div>
          <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 swiss-meta text-ink/80 bg-bone/[0.88] border border-rule px-3 py-1.5">
            <span>
              [ FIG. {indexLabel} — {project.title.toUpperCase()} PRIMARY PLATE ]
            </span>
            <span>ASPECT 16:9 // {project.year || '2026'}</span>
          </figcaption>
        </figure>

        {/* Two-Column Monograph Narrative + Action Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 border border-rule bg-bone/[0.92] p-6 sm:p-10">
          <div className="lg:col-span-8 lg:pr-12 min-w-0">
            <span className="swiss-meta text-signal block mb-4">
              OVERVIEW // TECHNICAL BRIEF
            </span>
            <div className="prose-swiss max-w-2xl">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 border-t border-rule pt-8 lg:border-t-0 lg:pt-0 lg:pl-10 lg:border-l space-y-8">
            {project.techStack.length > 0 && (
              <div>
                <h2 className="swiss-meta text-ink/75 mb-4">
                  TECHNOLOGY INDEX ({String(project.techStack.length).padStart(2, '0')})
                </h2>
                <ul className="border-t border-rule">
                  {project.techStack.map((tech, idx) => (
                    <li
                      key={tech}
                      className="border-b border-rule py-2.5 flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em]"
                    >
                      <span className="text-signal">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-ink">{tech}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(project.link || project.github) && (
              <div className="space-y-3">
                <h2 className="swiss-meta text-ink/75 mb-3">EXTERNAL ACCESS</h2>
                {project.link && (
                  <BracketButton
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    variant="ink"
                    size="md"
                    className="w-full"
                    cursorLabel="LIVE"
                  >
                    LIVE DEMO ↗
                  </BracketButton>
                )}
                {project.github && (
                  <BracketButton
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    variant="outline"
                    size="md"
                    className="w-full"
                    cursorLabel="CODE"
                  >
                    SOURCE CODE ↗
                  </BracketButton>
                )}
              </div>
            )}

            <div className="border border-rule bg-putty/65 p-5">
              <span className="swiss-meta text-signal block mb-2">
                INQUIRIES
              </span>
              <p className="text-sm text-graphite leading-relaxed mb-4">
                Need similar architecture or frontend engineering for your team?
              </p>
              <BracketButton
                href="mailto:pankajkarki805@gmail.com"
                variant="outline"
                size="sm"
                cursorLabel="MAIL"
              >
                INITIATE BRIEF ↗
              </BracketButton>
            </div>
          </aside>
        </div>

        {/* NEXT BUILD Navigation */}
        {nextBuilds.length > 0 && (
          <section className="mt-20 pt-10">
            <GridRule tone="ink" className="mb-6" />
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <span className="swiss-meta text-signal bg-bone/[0.88] border border-rule px-2.5 py-0.5">
                NEXT BUILD →
              </span>
              <Link
                to="/projects"
                className="swiss-link swiss-meta text-ink/80 bg-bone/[0.88] border border-rule px-2.5 py-0.5 hover:text-ink"
              >
                RETURN TO COMPLETE INDEX
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 border border-rule bg-bone/[0.90]">
              {nextBuilds.map((nextItem, idx) => (
                <Link
                  key={nextItem.id}
                  to={`/projects/${nextItem.id}`}
                  data-cursor="OPEN"
                  className={`group swiss-row p-6 sm:p-8 flex flex-col justify-between gap-6 ${
                    idx > 0 ? 'border-t border-rule md:border-t-0 md:border-l' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-graphite group-hover:text-bone/75">
                    <span>
                      {nextItem.category} // {nextItem.year || '2026'}
                    </span>
                    <span className="text-signal">→</span>
                  </div>
                  <h3 className="swiss-display text-2xl sm:text-3xl lg:text-4xl uppercase">
                    {nextItem.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}

/* ============ PROJECTS ARCHIVE (/projects) ============ */
function ProjectsArchive({
  projects,
  loading,
}: {
  projects: Project[];
  loading: boolean;
}) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('index');
  const [hovered, setHovered] = useState<HoverPlateItem | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      const cat = p.category || 'Web App';
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return [
      { name: 'All', count: projects.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCategory = category === 'All' || p.category === category;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.year.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, category, query]);

  return (
    <div className="min-h-screen bg-transparent text-ink">
      {viewMode === 'index' && <HoverPlate activeItem={hovered} />}

      {/* Stark Swiss Archive Masthead over Global Topographic Shader */}
      <section className="relative overflow-hidden border-b border-rule bg-transparent">
        <div className="relative z-10 container-swiss pt-10 sm:pt-14 pb-12 sm:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <span className="swiss-meta text-signal bg-bone/[0.88] border border-rule inline-block px-2.5 py-0.5">
              [ WORK ARCHIVE // COMPLETE INDEX ]
            </span>
            <span className="swiss-meta text-ink/80 bg-bone/[0.88] border border-rule px-2.5 py-0.5">
              {String(projects.length).padStart(2, '0')} RECORDED SPECIMENS
            </span>
          </div>

          <h1 className="flex flex-wrap items-baseline gap-x-4 sm:gap-x-6 gap-y-1">
            <CurtainReveal
              as="span"
              immediate
              className="swiss-display text-[clamp(2.8rem,8.6vw,8.2rem)] uppercase text-ink"
            >
              WORK
            </CurtainReveal>
            <CurtainReveal
              as="span"
              immediate
              delay={0.1}
              className="swiss-serif italic text-[clamp(3.1rem,9.2vw,8.8rem)] text-ink"
            >
              Index.
            </CurtainReveal>
          </h1>

          <p className="mt-5 max-w-xl text-sm sm:text-base text-ink/85 bg-bone/[0.82] border-l-2 border-signal pl-4 pr-3 py-2 leading-relaxed">
            Every production application, distributed service, and creative-code
            build on record — filterable by discipline, searchable by stack, and
            inspectable as an index or visual plate ledger.
          </p>
        </div>
      </section>

      {/* Solid Opaque Sticky Control Bar — Zero Ghosting Behind Scrolled Rows */}
      <section className="sticky top-14 z-20 border-b border-ink/15 bg-bone">
        <div className="container-swiss">
          <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-0">
            {/* Category Tabs (0px sharp tabs with signal accent indicator) */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-stretch py-2 lg:py-0 gap-1 sm:gap-0"
            >
              {categories.map((cat) => {
                const active = category === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat.name)}
                    className={`relative min-h-[44px] px-3.5 sm:px-4 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors cursor-pointer flex items-center gap-2 ${
                      active
                        ? 'bg-ink text-bone'
                        : 'text-ink/75 hover:text-ink hover:bg-putty/70'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span
                      className={`text-[10px] ${
                        active ? 'text-signal' : 'text-ink/55'
                      }`}
                    >
                      {String(cat.count).padStart(2, '0')}
                    </span>
                    {active && (
                      <span
                        aria-hidden
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-signal"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Search + View Switcher */}
            <div className="flex flex-col sm:flex-row items-stretch border-t border-rule lg:border-t-0 lg:border-l">
              {/* Raw Hairline Search Input */}
              <div className="relative flex-1 sm:w-64 flex items-center bg-bone">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="SEARCH INDEX..."
                  aria-label="Search projects"
                  className="w-full min-h-[44px] bg-transparent px-4 pr-9 font-mono text-xs uppercase tracking-[0.14em] text-ink placeholder:text-ink/50 focus:outline-none focus:bg-putty/40"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 h-8 w-8 grid place-items-center font-mono text-sm text-graphite hover:text-signal cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* [ INDEX ] / [ PLATES ] Switcher */}
              <div
                role="group"
                aria-label="View layout"
                className="flex items-stretch border-t border-rule sm:border-t-0 sm:border-l bg-bone"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'index'}
                  onClick={() => setViewMode('index')}
                  className={`flex-1 sm:flex-none min-h-[44px] px-4 font-mono text-[11px] uppercase tracking-[0.16em] cursor-pointer transition-colors ${
                    viewMode === 'index'
                      ? 'bg-ink text-bone'
                      : 'text-ink/75 hover:text-ink hover:bg-putty/60'
                  }`}
                >
                  <span className={viewMode === 'index' ? 'text-signal' : 'text-ink/50'}>
                    [
                  </span>{' '}
                  INDEX{' '}
                  <span className={viewMode === 'index' ? 'text-signal' : 'text-ink/50'}>
                    ]
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'plates'}
                  onClick={() => {
                    setHovered(null);
                    setViewMode('plates');
                  }}
                  className={`flex-1 sm:flex-none min-h-[44px] px-4 border-l border-rule font-mono text-[11px] uppercase tracking-[0.16em] cursor-pointer transition-colors ${
                    viewMode === 'plates'
                      ? 'bg-ink text-bone'
                      : 'text-ink/75 hover:text-ink hover:bg-putty/60'
                  }`}
                >
                  <span className={viewMode === 'plates' ? 'text-signal' : 'text-ink/50'}>
                    [
                  </span>{' '}
                  PLATES{' '}
                  <span className={viewMode === 'plates' ? 'text-signal' : 'text-ink/50'}>
                    ]
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Results Body */}
      <section className="container-swiss py-10 sm:py-12 pb-24">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 swiss-meta text-ink/80">
          <span className="bg-bone/[0.88] border border-rule px-2.5 py-1">
            DISPLAYING {String(filtered.length).padStart(2, '0')} OF{' '}
            {String(projects.length).padStart(2, '0')} RECORDS
          </span>
          {(category !== 'All' || query.trim() !== '') && (
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setQuery('');
              }}
              className="bg-bone/[0.90] border border-signal px-2.5 py-1 text-signal hover:bg-signal hover:text-bone transition-colors cursor-pointer"
            >
              [ RESET FILTERS ]
            </button>
          )}
        </div>

        {loading && projects.length === 0 ? (
          <div className="border border-rule bg-bone/[0.90]">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="border-b border-rule last:border-b-0 px-4 py-8 flex items-center justify-between gap-4"
              >
                <div className="h-7 w-1/2 bg-putty animate-pulse" />
                <div className="h-4 w-24 bg-putty animate-pulse" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-rule bg-bone/[0.92] p-10 sm:p-16 text-center">
            <span className="swiss-meta text-signal block mb-3">
              00 // ZERO MATCHES
            </span>
            <h2 className="swiss-display text-2xl sm:text-3xl uppercase text-ink">
              No records match your query
            </h2>
            <p className="mt-2 text-sm text-graphite max-w-md mx-auto">
              Clear the active filter or search term to inspect the full archive.
            </p>
            <div className="mt-6">
              <BracketButton
                type="button"
                variant="ink"
                size="md"
                onClick={() => {
                  setCategory('All');
                  setQuery('');
                }}
              >
                SHOW ALL RECORDS
              </BracketButton>
            </div>
          </div>
        ) : viewMode === 'index' ? (
          /* INDEX VIEW — Full Swiss Hairline Table + HoverPlate */
          <div
            className="border border-rule bg-bone/[0.90]"
            onMouseLeave={() => setHovered(null)}
          >
            <div className="hidden lg:grid lg:grid-cols-[64px_minmax(0,1.5fr)_170px_minmax(0,1fr)_84px_48px] items-center gap-4 py-3 px-4 border-b border-rule bg-bone swiss-meta text-ink/80">
              <span>NO.</span>
              <span>PROJECT</span>
              <span>DISCIPLINE</span>
              <span>STACK</span>
              <span>YEAR</span>
              <span className="text-right">REF</span>
            </div>

            {filtered.map((project, idx) => {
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
                    <div className="flex items-center justify-between lg:block">
                      <span className="font-mono text-xs tracking-[0.16em] text-graphite group-hover:text-signal transition-colors">
                        {indexLabel}
                      </span>
                      <span className="lg:hidden font-mono text-[10px] uppercase tracking-[0.16em] text-graphite group-hover:text-bone/75">
                        {project.category} · {project.year || '2026'}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h2 className="font-display font-bold tracking-[-0.035em] leading-[1.02] text-2xl sm:text-3xl lg:text-[2.4rem] transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] lg:group-hover:translate-x-2">
                        {project.title}
                      </h2>
                      <p className="mt-2 text-xs sm:text-sm text-graphite group-hover:text-bone/75 line-clamp-2 lg:hidden">
                        {project.description}
                      </p>
                    </div>

                    <span className="hidden lg:block font-mono text-[11px] uppercase tracking-[0.16em] text-graphite group-hover:text-bone/80 truncate">
                      {project.category}
                    </span>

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

                    <span className="hidden lg:block font-mono text-xs tabular-nums text-graphite group-hover:text-bone/80">
                      {project.year || '2026'}
                    </span>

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
        ) : (
          /* PLATES VIEW — 2-Column Strict 1px Architectural Grid (0px radius, equal height) */
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-rule">
            {filtered.map((project, idx) => {
              const indexLabel = String(idx + 1).padStart(2, '0');
              return (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  data-cursor="OPEN"
                  className="group h-full border-r border-b border-rule bg-bone/[0.92] flex flex-col justify-between transition-colors duration-200 hover:bg-bone focus:outline-none focus-visible:bg-bone"
                >
                  <div>
                    {/* Specimen Header */}
                    <div className="px-4 sm:px-5 py-3 border-b border-rule bg-putty/70 flex items-center justify-between gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em]">
                      <span className="text-ink">
                        <span className="text-signal">[</span> SPECIMEN{' '}
                        {indexLabel} // {project.year || '2026'}{' '}
                        <span className="text-signal">]</span>
                      </span>
                      <span className="text-ink/75 truncate">
                        {project.category}
                      </span>
                    </div>

                    {/* Monochrome-to-Editorial Visual Plate */}
                    <div className="aspect-[16/10] w-full overflow-hidden bg-putty border-b border-rule">
                      <SpecimenArtwork
                        src={project.image}
                        title={project.title}
                        category={project.category}
                        year={project.year}
                        indexLabel={indexLabel}
                        monochromeHover
                      />
                    </div>

                    {/* Text Body */}
                    <div className="p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="swiss-display text-2xl sm:text-3xl uppercase text-ink group-hover:text-signal transition-colors">
                          {project.title}
                        </h2>
                        <span
                          aria-hidden
                          className="font-mono text-lg text-ink group-hover:text-signal transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
                        >
                          ↗
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-graphite leading-relaxed line-clamp-2">
                        {project.description}
                      </p>
                    </div>
                  </div>

                  {/* Stack Footer */}
                  <div className="px-5 sm:px-6 py-4 border-t border-rule flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5 min-w-0">
                      {project.techStack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink border border-rule px-2 py-0.5 bg-bone"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-graphite group-hover:text-ink shrink-0">
                      MONOGRAPH →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

/* ============ ROUTE CONTROLLER ============ */
export default function Projects() {
  const { id } = useParams();
  const [projects, setProjects] = useState<Project[]>(FALLBACK_PROJECTS);
  const [directProject, setDirectProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((data) => {
        if (active && data.length > 0) setProjects(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetchProject(id)
      .then((data) => {
        if (active) setDirectProject(data);
      })
      .catch(() => {
        if (active) setDirectProject(null);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (id) {
    const matched =
      (directProject && directProject.id === id ? directProject : null) ||
      projects.find((item) => item.id === id) ||
      null;

    if (matched) {
      return <ProjectMonograph project={matched} allProjects={projects} />;
    }
  }

  return <ProjectsArchive projects={projects} loading={loading} />;
}
