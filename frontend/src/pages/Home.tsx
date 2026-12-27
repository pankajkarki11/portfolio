import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Rise, Unmask, Head, ParaImage, Tally, Dot } from '../components/kit';
import {
  FALLBACK_BLOGS,
  FALLBACK_PROJECTS,
  fetchBlogs,
  fetchProjects,
  type BlogPost,
  type Project,
} from '../lib/api';

const STACK = [
  'React',
  'TypeScript',
  'Go',
  'Node.js',
  'Firestore',
  'PostgreSQL',
  'Redis',
  'Docker',
  'Cloud Run',
  'Tailwind',
];

/* ============ HERO ============ */
function Hero() {
  return (
    <header className="min-h-[calc(100vh-4rem)] flex flex-col justify-between pt-10 md:pt-16">
      <div className="max-w-[1400px] mx-auto w-full px-5 sm:px-6 md:px-10 flex-1 flex flex-col justify-center">
        <div className="flex items-center gap-3 mb-7 md:mb-10">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cobalt opacity-50" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cobalt" />
          </span>
          <p className="mono text-[11px] uppercase tracking-[.26em] text-fog">
            Open to work · Kathmandu, NP
          </p>
        </div>

        <h1 className="font-serif font-light leading-[1.03] text-[clamp(2.5rem,9vw,8.2rem)] tracking-[-0.015em]">
          <Unmask text="Designing with" />
          <span className="flex items-baseline gap-4 md:gap-10">
            <Unmask text="logic," delay={0.12} />
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.65, duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="hidden sm:block h-[2px] flex-1 origin-left bg-cobalt rounded-full mb-[0.18em]"
            />
          </span>
          <Unmask text="building" delay={0.22} />
          <Unmask
            text="with intent."
            delay={0.32}
            className="italic text-cobalt"
          />
        </h1>

        <div className="mt-10 md:mt-14 grid sm:grid-cols-[auto_1fr] gap-6 md:gap-12 items-start max-w-4xl">
          <Rise delay={0.4}>
            <div className="w-12 h-12 rounded-full border border-rule grid place-items-center mono text-xs bg-surface">
              PK
            </div>
          </Rise>
          <Rise delay={0.48} className="space-y-6">
            <p className="text-fog leading-relaxed text-base sm:text-lg max-w-lg">
              I'm <span className="text-ink font-medium">Pankaj Karki</span> — a
              full-stack developer who treats products like publications: clear
              hierarchy, honest copy, and engineering that holds up in
              production.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/projects"
                className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-ink text-paper mono text-[11px] uppercase tracking-[.22em] hover:bg-cobalt transition-colors"
              >
                Selected work →
              </Link>
              <a
                href="mailto:pankajkarki805@gmail.com"
                className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full border border-rule text-ink mono text-[11px] uppercase tracking-[.22em] hover:border-cobalt hover:text-cobalt transition-colors"
              >
                Say hello
              </a>
            </div>
          </Rise>
        </div>
      </div>

      {/* Ticker strip */}
      <div className="rule-t overflow-hidden mt-14 md:mt-20">
        <div
          className="flex whitespace-nowrap py-4 md:py-5 animate-ticker"
          style={{ width: 'max-content' }}
        >
          {[...STACK, ...STACK].map((s, i) => (
            <span
              key={`${s}-${i}`}
              className="mono text-[11px] uppercase tracking-[.32em] text-fog mx-6 md:mx-10 flex items-center gap-6 md:gap-10"
            >
              {s}
              <span className="text-cobalt">·</span>
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}

/* ============ MANIFESTO / STATS ============ */
function Manifesto({ projectCount }: { projectCount: number }) {
  return (
    <section className="max-w-[1400px] mx-auto px-5 sm:px-6 md:px-10 py-20 md:py-28">
      <Head label="Principles" no="01" />
      <div className="grid md:grid-cols-[1.4fr_1fr] gap-12 md:gap-16">
        <Rise>
          <p className="font-serif text-[clamp(1.5rem,3.2vw,2.6rem)] leading-[1.3] font-light">
            Software should read like a well-edited page —{' '}
            <span className="italic text-cobalt">nothing extra</span>, every
            element earning its place. I build full-stack products with that
            discipline: React frontends, Go and Node services, and cloud data
            models that stay sane.
          </p>
        </Rise>
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-6 sm:gap-8 md:gap-10 content-end md:border-l md:border-rule md:pl-14">
          {[
            { n: Math.max(projectCount, 10), s: '+', l: 'Projects shipped' },
            { n: 4, s: '', l: 'Languages in rotation' },
            { n: 24, s: '/7', l: 'Uptime, in production' },
          ].map((st, i) => (
            <Rise
              key={st.l}
              delay={i * 0.08}
              className="border-t border-rule pt-4 sm:border-t-0 sm:pt-0"
            >
              <div className="font-serif text-4xl sm:text-5xl md:text-6xl font-light">
                <Tally to={st.n} suffix={st.s} />
              </div>
              <div className="mono text-[10px] uppercase tracking-[.22em] text-fog mt-1.5">
                {st.l}
              </div>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============ PROJECT INDEX ============ */
function SelectedWork({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const featured = projects.filter((p) => p.featured);
  const visible = (featured.length > 0 ? featured : projects).slice(0, 5);

  return (
    <section
      id="index"
      className="max-w-[1400px] mx-auto px-5 sm:px-6 md:px-10 py-20 md:py-28"
    >
      <Head label="Selected work" no="02" />
      <div className="rule-t">
        {visible.map((p, i) => {
          const isOpen = open === p.id;
          return (
            <div
              key={p.id}
              className={`rule-b transition-colors duration-300 ${
                isOpen ? 'bg-black/[0.025]' : ''
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : p.id)}
                className="w-full text-left py-6 md:py-9 flex items-center gap-3 sm:gap-5 md:gap-10 group px-1 sm:px-2"
              >
                <span
                  className={`mono text-xs w-7 shrink-0 transition-colors ${
                    isOpen ? 'text-cobalt' : 'text-fog'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className={`font-serif font-light text-[clamp(1.45rem,4.5vw,3.6rem)] leading-tight flex-1 min-w-0 transition-all duration-300 ${
                    isOpen
                      ? 'text-cobalt italic'
                      : 'group-hover:text-cobalt md:group-hover:translate-x-2'
                  }`}
                >
                  {p.title}
                </span>
                <span className="mono text-[11px] uppercase tracking-[.2em] text-fog hidden md:block w-32 shrink-0">
                  {p.category}
                </span>
                <span className="mono text-[11px] text-fog hidden sm:block w-12 shrink-0">
                  {p.year}
                </span>
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className={`text-2xl sm:text-3xl font-light leading-none w-8 h-8 grid place-items-center shrink-0 transition-colors ${
                    isOpen
                      ? 'text-cobalt'
                      : 'text-fog group-hover:text-cobalt'
                  }`}
                >
                  +
                </motion.span>
              </button>

              <motion.div
                initial={false}
                animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="grid md:grid-cols-[1.2fr_1fr] gap-6 md:gap-12 pb-8 md:pb-12 pt-1 px-1 sm:px-2 md:pl-16">
                  <ParaImage src={p.image} alt={p.title} ratio="aspect-[16/9]" />
                  <div className="flex flex-col justify-center md:pr-6">
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="mono text-[10px] uppercase tracking-[.2em] text-cobalt border border-cobalt/35 rounded-full px-2.5 py-0.5">
                        {p.category}
                      </span>
                      <span className="mono text-[10px] text-fog border border-rule rounded-full px-2.5 py-0.5">
                        {p.year}
                      </span>
                    </div>
                    <p className="text-fog leading-relaxed text-sm sm:text-base">
                      {p.description}
                    </p>
                    <Link
                      to={`/projects/${p.id}`}
                      className="group/uslide inline-flex items-center gap-3 mono text-[11px] uppercase tracking-[.24em] mt-6 min-h-[44px] w-fit text-cobalt"
                    >
                      <span className="border-b border-cobalt/40 group-hover/uslide:border-cobalt pb-1 transition-colors">
                        Open case study
                      </span>
                      <span className="transition-transform duration-300 group-hover/uslide:translate-x-1">
                        →
                      </span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex justify-end">
        <Link
          to="/projects"
          className="uslide mono text-[11px] uppercase tracking-[.24em] text-fog hover:text-cobalt py-2"
        >
          View all projects ({projects.length}) →
        </Link>
      </div>
    </section>
  );
}

/* ============ ABOUT ============ */
function About() {
  return (
    <section className="rule-t bg-black/[0.015]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-6 md:px-10 py-20 md:py-28 grid md:grid-cols-[1fr_1.3fr] gap-10 md:gap-14">
        <div>
          <Head label="About" no="03" />
          <ParaImage
            src="https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&h=1400&fit=crop"
            alt="Workspace"
            ratio="aspect-[4/5]"
            className="mt-2"
          />
          <p className="mono text-[10px] uppercase tracking-[.24em] text-fog mt-4">
            The desk where it happens · Kathmandu
          </p>
        </div>
        <div className="flex flex-col justify-center">
          <Unmask
            text="Engineer by trade,"
            className="font-serif font-light text-[clamp(1.9rem,4.5vw,3.5rem)] leading-[1.12]"
          />
          <Unmask
            text="editor at heart."
            delay={0.12}
            className="font-serif font-light italic text-cobalt text-[clamp(1.9rem,4.5vw,3.5rem)] leading-[1.12]"
          />
          <Rise delay={0.2}>
            <p className="text-fog leading-relaxed mt-8 max-w-lg text-sm sm:text-base">
              Based in Kathmandu, I've spent the last years shipping real
              products — a Slack bot running in production around the clock,
              storefronts, dashboards, and cloud-native web apps. My rule of
              thumb: if it can be simpler, it should be.
            </p>
            <p className="text-fog leading-relaxed mt-4 max-w-lg text-sm sm:text-base">
              Off the clock: football, too much chai, and arguing about
              typography.
            </p>
          </Rise>
          <Rise delay={0.3} className="mt-10">
            <div className="rule-t pt-7">
              <p className="mono text-[10px] uppercase tracking-[.25em] text-fog mb-4">
                Daily rotation
              </p>
              <div className="flex flex-wrap gap-2.5">
                {STACK.map((s) => (
                  <span
                    key={s}
                    className="mono text-[11px] uppercase tracking-[.16em] text-fog hover:text-ink border border-rule rounded-full px-3 py-1.5 transition-colors flex items-center gap-2 bg-surface/60"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cobalt" />
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </Rise>
        </div>
      </div>
    </section>
  );
}

/* ============ NOTES ============ */
function Notes({ blogs }: { blogs: BlogPost[] }) {
  const visible = blogs.slice(0, 3);
  return (
    <section className="rule-t">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-6 md:px-10 py-20 md:py-28">
        <Head label="Writing" no="04" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((n, i) => (
            <Rise key={n.id} delay={i * 0.08}>
              <Link
                to={`/blog/${n.id}`}
                className="group flex flex-col justify-between rounded-xl border border-rule bg-surface/50 p-6 sm:p-7 h-full hover:border-cobalt hover:-translate-y-1 transition-all duration-300"
              >
                <div>
                  <div className="flex justify-between gap-2 mono text-[10px] uppercase tracking-[.22em] text-fog mb-10">
                    <span className="text-cobalt">{n.category}</span>
                    <span>{n.readTime}</span>
                  </div>
                  <h3 className="font-serif font-light text-2xl leading-snug group-hover:text-cobalt transition-colors">
                    {n.title}
                  </h3>
                  {n.excerpt && (
                    <p className="text-sm text-fog line-clamp-2 mt-3 leading-relaxed">
                      {n.excerpt}
                    </p>
                  )}
                </div>
                <p className="mono text-[10px] uppercase tracking-[.2em] text-fog mt-8">
                  {n.date}
                </p>
              </Link>
            </Rise>
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <Link
            to="/blog"
            className="uslide mono text-[11px] uppercase tracking-[.24em] text-fog hover:text-cobalt py-2"
          >
            All writing ({blogs.length}) →
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ============ CONTACT ============ */
function Colophon() {
  return (
    <section className="rule-t bg-black/[0.015]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-6 md:px-10 py-24 md:py-32 text-center">
        <Rise>
          <p className="mono text-[11px] uppercase tracking-[.28em] text-fog mb-8">
            (05) — Say hello
          </p>
        </Rise>
        <Unmask
          text="Let's put something"
          className="font-serif font-light text-[clamp(2rem,6.5vw,5.2rem)] leading-[1.06]"
        />
        <Unmask
          text="good on the internet."
          delay={0.12}
          className="font-serif font-light italic text-cobalt text-[clamp(2rem,6.5vw,5.2rem)] leading-[1.06]"
        />
        <Rise delay={0.25} className="mt-10 md:mt-12">
          <a
            href="mailto:pankajkarki805@gmail.com"
            data-cursor-grow
            className="inline-flex items-center justify-center min-h-[48px] max-w-full border border-ink rounded-full px-7 sm:px-10 py-3.5 mono text-[11px] sm:text-xs uppercase tracking-[.2em] hover:bg-cobalt hover:border-cobalt hover:text-paper transition-colors duration-300 break-all"
          >
            pankajkarki805@gmail.com
          </a>
        </Rise>
        <Rise delay={0.35}>
          <div className="flex flex-wrap justify-center gap-8 mt-12 mono text-xs uppercase tracking-[.2em] text-fog">
            <a
              href="https://github.com/pankajkarki11"
              target="_blank"
              rel="noreferrer"
              className="uslide hover:text-ink py-1"
            >
              GitHub
            </a>
            <a
              href="mailto:pankajkarki805@gmail.com"
              className="uslide hover:text-ink py-1"
            >
              Email
            </a>
            <Link to="/projects" className="uslide hover:text-ink py-1">
              Work
            </Link>
            <Link to="/blog" className="uslide hover:text-ink py-1">
              Writing
            </Link>
          </div>
        </Rise>
      </div>
    </section>
  );
}

export default function Home() {
  const [projects, setProjects] = useState<Project[]>(FALLBACK_PROJECTS);
  const [blogs, setBlogs] = useState<BlogPost[]>(FALLBACK_BLOGS);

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
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Dot />
      <Hero />
      <Manifesto projectCount={projects.length} />
      <SelectedWork projects={projects} />
      <About />
      <Notes blogs={blogs} />
      <Colophon />
    </>
  );
}
