import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, Copy, Search, X } from 'lucide-react';
import {
  BracketButton,
  CurtainReveal,
  GridRule,
} from '../components/SwissPrimitives';
import {
  FALLBACK_BLOGS,
  fetchBlog,
  fetchBlogs,
  type BlogPost,
} from '../lib/api';

/* ============================================================================
 * Helpers — Rich Inline Code & Archival Editorial Block Rendering
 * ========================================================================== */
function renderInlineText(text: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderEssayBlocks(content: string, fallbackExcerpt?: string) {
  const raw = content.trim() || fallbackExcerpt?.trim() || '';
  const blocks = raw
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    if (block.startsWith('### ')) {
      return <h3 key={idx}>{renderInlineText(block.slice(4))}</h3>;
    }
    if (block.startsWith('## ')) {
      return <h2 key={idx}>{renderInlineText(block.slice(3))}</h2>;
    }
    if (block.startsWith('> ')) {
      return (
        <blockquote key={idx}>
          {renderInlineText(block.replace(/^>\s?/gm, ''))}
        </blockquote>
      );
    }
    const lines = block.split('\n');
    return (
      <p key={idx}>
        {lines.map((line, lineIdx) => (
          <span key={lineIdx}>
            {lineIdx > 0 && <br />}
            {renderInlineText(line)}
          </span>
        ))}
      </p>
    );
  });
}

function issueLabel(index: number): string {
  return String(index + 1).padStart(2, '0');
}

/* ============================================================================
 * Swiss Architectural Specimen Plate + Safe Image Fallback (Zero Broken Icons)
 * ========================================================================== */
function SwissSpecimenSvg({
  seedKey,
  issueNo,
  category,
  readTime,
}: {
  seedKey: string;
  issueNo: string;
  category: string;
  readTime: string;
}) {
  const seed = seedKey
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cx = 140 + (seed % 140);
  const cy = 76 + ((seed * 7) % 86);
  const r1 = 44 + (seed % 20);
  const r2 = r1 + 30;
  const r3 = r2 + 34;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#E5EBE4]/90 flex flex-col justify-between">
      <svg
        viewBox="0 0 420 240"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full block"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={`journal-grid-${seed}-${issueNo}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(22,35,28,0.11)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect
          width="420"
          height="240"
          fill={`url(#journal-grid-${seed}-${issueNo})`}
        />

        {/* Registration axes & diagonal construction line */}
        <line
          x1="0"
          y1={cy}
          x2="420"
          y2={cy}
          stroke="rgba(22,35,28,0.26)"
          strokeWidth="0.75"
        />
        <line
          x1={cx}
          y1="0"
          x2={cx}
          y2="240"
          stroke="rgba(22,35,28,0.26)"
          strokeWidth="0.75"
        />
        <line
          x1="0"
          y1="240"
          x2="420"
          y2="0"
          stroke="rgba(22,35,28,0.14)"
          strokeWidth="0.75"
          strokeDasharray="4 4"
        />

        {/* Concentric topographic drafting rings */}
        <circle
          cx={cx}
          cy={cy}
          r={r1}
          fill="none"
          stroke="#16231C"
          strokeWidth="0.9"
          strokeOpacity="0.45"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r2}
          fill="none"
          stroke="#16231C"
          strokeWidth="0.75"
          strokeOpacity="0.24"
          strokeDasharray="4 3"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r3}
          fill="none"
          stroke="#16231C"
          strokeWidth="0.65"
          strokeOpacity="0.16"
        />

        {/* Cartographic Forest Green registration mark */}
        <rect
          x={cx - 4}
          y={cy - 4}
          width="8"
          height="8"
          fill="#1B6B4F"
        />
        <line
          x1={cx - 14}
          y1={cy}
          x2={cx + 14}
          y2={cy}
          stroke="#1B6B4F"
          strokeWidth="0.85"
        />
        <line
          x1={cx}
          y1={cy - 14}
          x2={cx}
          y2={cy + 14}
          stroke="#1B6B4F"
          strokeWidth="0.85"
        />

        {/* Architectural corner crop ticks */}
        <path
          d="M 12 24 L 12 12 L 24 12 M 396 12 L 408 12 L 408 24 M 12 216 L 12 228 L 24 228 M 396 228 L 408 228 L 408 216"
          fill="none"
          stroke="rgba(22,35,28,0.38)"
          strokeWidth="0.9"
        />
      </svg>

      {/* Editorial overlay labels */}
      <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em]">
        <span className="bg-bone/92 border border-ink px-2.5 py-1 text-ink">
          SPECIMEN // {issueNo}
        </span>
        <span className="bg-ink text-bone px-2.5 py-1">
          <span className="text-signal">[</span> {category}{' '}
          <span className="text-signal">]</span>
        </span>
      </div>

      <div className="relative z-10 px-5 sm:px-6 pb-5 sm:pb-6 flex items-end justify-between gap-3">
        <span className="swiss-display text-[clamp(3.25rem,6vw,5.25rem)] leading-none text-ink/90 select-none">
          {issueNo}
        </span>
        <div className="text-right font-mono text-[10px] uppercase tracking-[0.18em] text-graphite bg-bone/88 border border-rule px-2.5 py-1">
          <span>PK // ARCHIVE</span>
          <span className="mx-1.5 text-signal">·</span>
          <span>{readTime}</span>
        </div>
      </div>
    </div>
  );
}

function EditorialPlate({
  src,
  alt,
  issueNo,
  category,
  readTime,
  interactive = false,
  showCaptionBadge = false,
}: {
  src?: string;
  alt: string;
  issueNo: string;
  category: string;
  readTime: string;
  interactive?: boolean;
  showCaptionBadge?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmedSrc = src?.trim() || '';
  const showImage = Boolean(trimmedSrc && failedSrc !== trimmedSrc);

  if (!showImage) {
    return (
      <div className="absolute inset-0">
        <SwissSpecimenSvg
          seedKey={`${alt}-${category}`}
          issueNo={issueNo}
          category={category}
          readTime={readTime}
        />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-putty">
      <img
        src={trimmedSrc}
        alt={alt}
        onError={() => setFailedSrc(trimmedSrc)}
        className={`absolute inset-0 h-full w-full object-cover ${
          interactive
            ? 'grayscale contrast-110 transition-all duration-500 group-hover:grayscale-0 group-hover:scale-[1.03]'
            : ''
        }`}
      />
      {showCaptionBadge && (
        <div className="relative z-10 p-4 flex items-center justify-between">
          <span className="bg-bone/95 border border-ink px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink">
            FIG. {issueNo} // PLATE
          </span>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * Reading Progress Rule + Live % READ Stamp (Editorial Reading Room)
 * ========================================================================== */
function ReadingProgressHud() {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const ratio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      setPercent(Math.round(ratio * 100));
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
    <>
      <div
        aria-hidden
        className="fixed top-14 left-0 right-0 z-[55] h-[2px] bg-rule pointer-events-none"
      >
        <div
          className="h-full bg-signal origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${percent / 100})` }}
        />
      </div>

      <div
        aria-live="off"
        className={`fixed bottom-5 right-5 z-[55] hidden sm:flex items-center gap-2 bg-ink text-bone border border-ink px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-opacity duration-200 ${
          percent > 2 ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <span className="inline-block w-1.5 h-1.5 bg-signal" />
        <span>READ</span>
        <span className="text-signal">{String(percent).padStart(3, '0')}%</span>
      </div>
    </>
  );
}

/* ============================================================================
 * Editorial Reading Room (/blog/:id or /blog/:slug)
 * ========================================================================== */
function EssayReader({
  post,
  allPosts,
}: {
  post: BlogPost;
  allPosts: BlogPost[];
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [post.id]);

  const issueIndex = useMemo(() => {
    const found = allPosts.findIndex(
      (p) => p.id === post.id || (post.slug && p.slug === post.slug)
    );
    return found >= 0 ? found : 0;
  }, [allPosts, post.id, post.slug]);

  const nextIssues = useMemo(() => {
    const others = allPosts.filter(
      (p) => p.id !== post.id && (p.slug ? p.slug !== post.slug : true)
    );
    const sameCat = others.filter(
      (p) => p.category.toLowerCase() === post.category.toLowerCase()
    );
    const rest = others.filter(
      (p) => p.category.toLowerCase() !== post.category.toLowerCase()
    );
    return [...sameCat, ...rest].slice(0, 3);
  }, [allPosts, post.id, post.slug, post.category]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <article className="min-h-screen bg-transparent text-ink overflow-x-clip">
      <ReadingProgressHud />

      {/* Editorial Monograph Masthead */}
      <header className="relative overflow-hidden border-b border-ink bg-transparent">
        <div className="relative z-10 container-swiss py-8 sm:py-12">
          {/* Top Breadcrumb & Share Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-3 sm:px-4 py-1.5 mb-2 border border-rule bg-bone/85">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 swiss-meta text-ink/85"
            >
              <Link
                to="/"
                className="inline-flex items-center min-h-[44px] hover:text-ink transition-colors"
              >
                HOME
              </Link>
              <span className="text-ash">/</span>
              <Link
                to="/blog"
                className="inline-flex items-center min-h-[44px] hover:text-ink transition-colors"
              >
                JOURNAL
              </Link>
              <span className="text-ash">/</span>
              <span className="text-signal truncate max-w-[160px] sm:max-w-none">
                {post.category}
              </span>
            </nav>

            <button
              type="button"
              onClick={handleCopyLink}
              data-cursor="COPY"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 border border-ink bg-bone/85 hover:bg-ink hover:text-bone font-mono text-[11px] uppercase tracking-[0.16em] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-signal" />
                  <span>[ COPIED ]</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>[ COPY LINK ]</span>
                </>
              )}
            </button>
          </div>

          {/* Issue Stamp + Monumental Instrument Serif Title */}
          <div className="pt-8 sm:pt-12 pb-8 max-w-4xl">
            <p className="inline-block bg-bone/85 border border-rule px-2.5 py-1 swiss-meta text-signal mb-4">
              ISSUE NO. {issueLabel(issueIndex)} // {post.category}
            </p>
            <CurtainReveal
              as="h1"
              immediate
              className="swiss-serif text-[clamp(2rem,6vw,4.75rem)] text-ink leading-[0.98]"
            >
              {post.title}
            </CurtainReveal>

            {post.excerpt && (
              <p className="mt-6 text-base sm:text-xl text-ink/85 leading-relaxed max-w-2xl bg-bone/85 border-l-2 border-signal py-2.5 pl-4 pr-4">
                {post.excerpt}
              </p>
            )}
          </div>

          {/* 4-Column Structural Metadata Ledger */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-rule bg-bone/[0.94]">
            <div className="border-r border-b border-rule p-3.5 sm:p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash mb-1">
                ISSUE
              </p>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink">
                NO. {issueLabel(issueIndex)}
              </p>
            </div>
            <div className="border-r border-b border-rule p-3.5 sm:p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash mb-1">
                CATEGORY
              </p>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
                {post.category}
              </p>
            </div>
            <div className="border-r border-b border-rule p-3.5 sm:p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash mb-1">
                DATE / DURATION
              </p>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink">
                {post.date || '2026'} · {post.readTime}
              </p>
            </div>
            <div className="border-r border-b border-rule p-3.5 sm:p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash mb-1">
                AUTHOR
              </p>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink truncate">
                {post.author || 'Pankaj Karki'}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Single-Column Archival Reading Body */}
      <div className="container-swiss py-10 sm:py-16">
        <div className="max-w-[780px] mx-auto border border-ink/20 bg-bone/[0.94] p-5 sm:p-10 md:p-12">
          {post.image && (
            <figure className="mb-10 sm:mb-12">
              <div className="plate-frame aspect-[16/9] border-ink">
                <EditorialPlate
                  src={post.image}
                  alt={post.title}
                  issueNo={issueLabel(issueIndex)}
                  category={post.category}
                  readTime={post.readTime}
                />
              </div>
              <figcaption className="mt-2.5 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ash">
                <span>FIG. {issueLabel(issueIndex)} // ARCHIVAL PLATE</span>
                <span className="truncate">{post.title}</span>
              </figcaption>
            </figure>
          )}

          <div className="prose-swiss text-[1rem] sm:text-[1.125rem]">
            {renderEssayBlocks(post.content, post.excerpt)}
          </div>

          <GridRule tone="ink" className="mt-14 mb-8" />

          {/* End-of-Essay Colophon */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash mb-1">
                COLOPHON // END OF ISSUE {issueLabel(issueIndex)}
              </p>
              <p className="text-sm text-graphite">
                Written by{' '}
                <span className="text-ink font-medium">
                  {post.author || 'Pankaj Karki'}
                </span>{' '}
                · {post.date || '2026'}
              </p>
            </div>

            <BracketButton
              to="/blog"
              variant="outline"
              size="md"
              cursorLabel="INDEX"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              ALL ISSUES
            </BracketButton>
          </div>
        </div>
      </div>

      {/* NEXT ISSUE Ledger */}
      {nextIssues.length > 0 && (
        <section className="border-t border-ink bg-bone/[0.88] py-14 sm:py-20">
          <div className="container-swiss">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-ink">
              <div>
                <p className="swiss-meta text-signal mb-2">
                  CONTINUE READING // ARCHIVE
                </p>
                <h2 className="swiss-display text-3xl sm:text-5xl text-ink uppercase">
                  NEXT <span className="swiss-serif italic font-normal lowercase">issues</span>
                </h2>
              </div>
              <Link
                to="/blog"
                className="swiss-link inline-flex items-center gap-1.5 min-h-[44px] swiss-meta text-ink"
              >
                VIEW FULL INDEX
                <ArrowUpRight className="w-3.5 h-3.5 text-signal" />
              </Link>
            </div>

            <div>
              {nextIssues.map((item, idx) => (
                <Link
                  key={item.id}
                  to={`/blog/${item.id}`}
                  data-cursor="READ"
                  className="swiss-row group block border-b border-rule px-3 sm:px-5 py-6 sm:py-7"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 items-baseline gap-3 md:gap-4">
                    <span className="md:col-span-1 font-mono text-xs tracking-[0.18em] text-ash group-hover:text-signal transition-colors">
                      {issueLabel(idx)}
                    </span>
                    <div className="md:col-span-7 min-w-0">
                      <h3 className="swiss-serif text-2xl sm:text-3xl leading-[1.08] break-words">
                        {item.title}
                      </h3>
                      {item.excerpt && (
                        <p className="mt-2 text-sm text-graphite group-hover:text-bone/75 line-clamp-2">
                          {item.excerpt}
                        </p>
                      )}
                    </div>
                    <span className="md:col-span-2 font-mono text-[11px] uppercase tracking-[0.16em] text-graphite group-hover:text-bone/80">
                      {item.category}
                    </span>
                    <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ash group-hover:text-bone">
                      <span>{item.readTime}</span>
                      <ArrowUpRight className="w-4 h-4 text-signal transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}

/* ============================================================================
 * Missing / Loading Essay States
 * ========================================================================== */
function ReaderSkeleton() {
  return (
    <div className="min-h-screen bg-transparent py-14">
      <div className="container-swiss max-w-[780px] space-y-6 animate-pulse">
        <div className="h-4 w-44 bg-bone/80 border border-rule" />
        <div className="h-14 w-full bg-bone/80 border border-rule" />
        <div className="h-14 w-3/4 bg-bone/80 border border-rule" />
        <div className="h-64 w-full bg-bone/80 border border-rule mt-8" />
        <div className="space-y-3 pt-4">
          <div className="h-4 w-full bg-bone/80" />
          <div className="h-4 w-11/12 bg-bone/80" />
          <div className="h-4 w-4/5 bg-bone/80" />
        </div>
      </div>
    </div>
  );
}

function EssayNotFound() {
  return (
    <div className="min-h-[calc(100svh-3.5rem)] bg-transparent flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full border border-ink bg-bone/[0.95] shadow-[6px_6px_0_#111110]">
        <div className="bg-ink text-bone px-5 py-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
          <span>ARCHIVE ERROR</span>
          <span className="text-signal">404</span>
        </div>
        <div className="p-7 sm:p-8 space-y-4">
          <h1 className="swiss-serif text-4xl text-ink">Issue not found.</h1>
          <p className="text-sm text-graphite leading-relaxed">
            The requested monograph may have been removed, renamed, or moved to
            draft status.
          </p>
          <div className="pt-3">
            <BracketButton to="/blog" variant="ink" size="md">
              <ArrowLeft className="w-3.5 h-3.5" />
              RETURN TO JOURNAL
            </BracketButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Archival Journal Index View (/blog)
 * ========================================================================== */
function BlogIndex({ posts }: { posts: BlogPost[] }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(posts.map((p) => p.category).filter(Boolean))
    );
    return ['All', ...unique];
  }, [posts]);

  const activeCategory = categories.includes(category) ? category : 'All';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const catOk = activeCategory === 'All' || post.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q)
      );
    });
  }, [posts, activeCategory, query]);

  const leadPost = filtered[0] ?? null;
  const archivePosts = filtered.slice(1);

  return (
    <div className="min-h-screen bg-transparent text-ink overflow-x-clip">
      {/* Archival Journal Masthead over Global Topographic Shader */}
      <section className="relative overflow-hidden border-b border-ink bg-transparent">
        <div className="relative z-10 container-swiss pt-6 sm:pt-8 pb-10 sm:pb-14">
          {/* Newspaper Metadata Ledger */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 border border-rule bg-bone/80 swiss-meta text-ink/85">
            <span className="text-ink font-medium">
              <span className="text-signal">[</span> JOURNAL // FIELD NOTES{' '}
              <span className="text-signal">]</span>
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <span>EDITION 2026</span>
              <span className="text-ink font-medium">
                {String(posts.length).padStart(2, '0')} ISSUES PUBLISHED
              </span>
            </div>
          </div>

          {/* Monumental Editorial Masthead Title */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pt-8 sm:pt-12 items-end">
            <div className="lg:col-span-8">
              <CurtainReveal
                as="h1"
                immediate
                className="swiss-display text-[clamp(2.8rem,8.8vw,7.5rem)] uppercase text-ink"
              >
                JOURNAL
              </CurtainReveal>
              <CurtainReveal
                as="p"
                immediate
                delay={0.08}
                className="swiss-serif italic text-[clamp(1.85rem,5.2vw,4.4rem)] text-ink -mt-1 sm:-mt-3"
              >
                Field notes on systems &amp; craft.
              </CurtainReveal>
            </div>

            <div className="lg:col-span-4 border border-rule bg-bone/80 p-4 sm:p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal mb-2">
                EDITORIAL STATEMENT
              </p>
              <p className="text-sm text-ink/85 leading-relaxed">
                Technical monographs on TypeScript architecture, Go services,
                Cloud Firestore data modeling, and building interfaces with
                structural discipline.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sharp 0px Category Filter Tabs + Raw Monospace Search Bar */}
      <section className="border-b border-ink bg-bone sticky top-14 z-30">
        <div className="container-swiss">
          <div className="flex flex-col lg:flex-row lg:items-stretch justify-between">
            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Filter journal by category"
              className="flex flex-wrap items-stretch border-b lg:border-b-0 border-rule"
            >
              {categories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat)}
                    className={`relative min-h-[46px] px-4 sm:px-5 border-r border-rule font-mono text-[11px] uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                      active
                        ? 'bg-ink text-bone font-medium'
                        : 'bg-transparent text-graphite hover:bg-putty hover:text-ink'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-signal"
                      />
                    )}
                    {active ? (
                      <span>
                        <span className="text-signal">[</span> {cat}{' '}
                        <span className="text-signal">]</span>
                      </span>
                    ) : (
                      cat
                    )}
                  </button>
                );
              })}
            </div>

            {/* Raw Monospace Search Input */}
            <div className="relative flex items-center lg:w-80 lg:border-l border-rule">
              <Search className="pointer-events-none absolute left-3.5 w-4 h-4 text-ash" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="SEARCH ARCHIVE..."
                aria-label="Search journal essays"
                className="w-full min-h-[46px] bg-transparent pl-10 pr-10 font-mono text-xs uppercase tracking-[0.14em] text-ink placeholder:text-ash outline-none focus:bg-putty/50 transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-0 min-h-[46px] min-w-[44px] inline-flex items-center justify-center text-graphite hover:text-signal cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Editorial Content */}
      <section className="container-swiss py-10 sm:py-14 pb-20 sm:pb-28">
        {filtered.length === 0 ? (
          <div className="border border-ink bg-bone/[0.95] shadow-[6px_6px_0_#111110] max-w-xl mx-auto">
            <div className="bg-ink text-bone px-5 py-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
              <span>ARCHIVE QUERY</span>
              <span className="text-signal">00 MATCHES</span>
            </div>
            <div className="p-8 sm:p-10 text-center space-y-4">
              <h2 className="swiss-serif text-3xl text-ink">
                No matching monographs.
              </h2>
              <p className="text-sm text-graphite">
                Nothing matched{' '}
                {query ? (
                  <span className="font-mono text-ink">“{query}”</span>
                ) : (
                  'the active filter'
                )}{' '}
                under{' '}
                <span className="font-mono uppercase text-signal">
                  {activeCategory}
                </span>
                .
              </p>
              <div className="pt-2">
                <BracketButton
                  variant="ink"
                  size="md"
                  onClick={() => {
                    setCategory('All');
                    setQuery('');
                  }}
                >
                  RESET INDEX
                </BracketButton>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-14 sm:space-y-20">
            {/* Lead Essay Block — 1px Hairline-Framed 2-Column Editorial Feature */}
            {leadPost && (
              <div className="border border-ink bg-bone/[0.92] shadow-[6px_6px_0_#111110]">
                <div className="bg-ink text-bone px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em]">
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-block w-1.5 h-1.5 bg-signal" />
                    LEAD FEATURE // ISSUE NO. 01
                  </span>
                  <span className="text-bone/75">
                    {leadPost.category} · {leadPost.date} · {leadPost.readTime}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Editorial Copy Column */}
                  <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3 mb-5 font-mono text-[11px] uppercase tracking-[0.16em]">
                        <span className="border border-signal px-2.5 py-0.5 text-signal">
                          {leadPost.category}
                        </span>
                        <span className="text-graphite">{leadPost.date}</span>
                        <span className="text-ash">/</span>
                        <span className="text-graphite">
                          {leadPost.readTime}
                        </span>
                      </div>

                      <Link
                        to={`/blog/${leadPost.id}`}
                        data-cursor="READ"
                        className="group block"
                      >
                        <h2 className="swiss-serif text-[clamp(2.1rem,4.8vw,3.9rem)] leading-[0.98] text-ink group-hover:text-signal transition-colors">
                          {leadPost.title}
                        </h2>
                      </Link>

                      {leadPost.excerpt && (
                        <p className="mt-5 text-base sm:text-lg text-graphite leading-relaxed max-w-xl">
                          {leadPost.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="mt-8 pt-6 border-t border-rule flex flex-wrap items-center justify-between gap-4">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ash">
                        BY {leadPost.author || 'PANKAJ KARKI'}
                      </span>

                      <BracketButton
                        to={`/blog/${leadPost.id}`}
                        variant="ink"
                        size="md"
                        cursorLabel="READ"
                      >
                        READ ESSAY
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </BracketButton>
                    </div>
                  </div>

                  {/* Specimen / Image Plate Column */}
                  <Link
                    to={`/blog/${leadPost.id}`}
                    data-cursor="READ"
                    className="group lg:col-span-5 relative block min-h-[260px] sm:min-h-[320px] border-t lg:border-t-0 lg:border-l border-ink bg-putty overflow-hidden"
                  >
                    <EditorialPlate
                      src={leadPost.image}
                      alt={leadPost.title}
                      issueNo="01"
                      category={leadPost.category}
                      readTime={leadPost.readTime}
                      interactive
                      showCaptionBadge
                    />
                  </Link>
                </div>
              </div>
            )}

            {/* Issue Index Ledger */}
            {archivePosts.length > 0 && (
              <div>
                <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-ink">
                  <div>
                    <p className="swiss-meta text-signal mb-1">
                      02 // ISSUE INDEX LEDGER
                    </p>
                    <h2 className="swiss-display text-2xl sm:text-4xl uppercase text-ink">
                      ARCHIVED ISSUES
                    </h2>
                  </div>
                  <span className="swiss-meta text-graphite">
                    {String(archivePosts.length).padStart(2, '0')} ENTRIES
                  </span>
                </div>

                {/* Desktop Ledger Column Headers */}
                <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 border-b border-rule font-mono text-[10px] uppercase tracking-[0.2em] text-graphite bg-bone/[0.92]">
                  <span className="col-span-1">NO.</span>
                  <span className="col-span-6">TITLE &amp; ABSTRACT</span>
                  <span className="col-span-2">CATEGORY</span>
                  <span className="col-span-2">DATE / TIME</span>
                  <span className="col-span-1 text-right">OPEN</span>
                </div>

                <div className="bg-bone/[0.88]">
                  {archivePosts.map((post, idx) => (
                    <Link
                      key={post.id}
                      to={`/blog/${post.id}`}
                      data-cursor="READ"
                      className="swiss-row group block border-b border-rule px-3 sm:px-5 py-6 sm:py-7"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 items-baseline gap-3 md:gap-4">
                        <span className="md:col-span-1 font-mono text-xs tracking-[0.18em] text-ash group-hover:text-signal transition-colors">
                          {issueLabel(idx + 1)}
                        </span>

                        <div className="md:col-span-6 min-w-0">
                          <h3 className="swiss-serif text-2xl sm:text-[2rem] leading-[1.06] break-words">
                            {post.title}
                          </h3>
                          {post.excerpt && (
                            <p className="mt-2 text-sm text-graphite group-hover:text-bone/75 line-clamp-2">
                              {post.excerpt}
                            </p>
                          )}
                        </div>

                        <div className="md:col-span-2">
                          <span className="inline-block border border-rule group-hover:border-bone/30 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-graphite group-hover:text-bone">
                            {post.category}
                          </span>
                        </div>

                        <div className="md:col-span-2 font-mono text-[11px] uppercase tracking-[0.14em] text-graphite group-hover:text-bone/80">
                          {post.date} · {post.readTime}
                        </div>

                        <div className="md:col-span-1 flex items-center md:justify-end">
                          <span className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.16em] text-ink group-hover:text-signal transition-colors">
                            <span className="md:hidden">READ</span>
                            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

/* ============================================================================
 * Page Export — Routes /blog and /blog/:id (ID or slug)
 * ========================================================================== */
export default function Blog() {
  const { id } = useParams();
  const [posts, setPosts] = useState<BlogPost[]>(FALLBACK_BLOGS);
  const [directLookup, setDirectLookup] = useState<{
    id: string;
    post: BlogPost | null;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetchBlogs()
      .then((data) => {
        if (active && data.length > 0) setPosts(data);
      })
      .catch(() => {
        // Retain fallback blogs when offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetchBlog(id)
      .then((data) => {
        if (active) setDirectLookup({ id, post: data });
      })
      .catch(() => {
        if (active) setDirectLookup({ id, post: null });
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (id) {
    const directPost =
      directLookup && directLookup.id === id ? directLookup.post : null;
    const loadingDirect = !directLookup || directLookup.id !== id;

    const matched =
      (directPost && (directPost.id === id || directPost.slug === id)
        ? directPost
        : null) ||
      posts.find((p) => p.id === id || p.slug === id) ||
      null;

    if (matched) return <EssayReader post={matched} allPosts={posts} />;
    if (loadingDirect) return <ReaderSkeleton />;
    return <EssayNotFound />;
  }

  return <BlogIndex posts={posts} />;
}
