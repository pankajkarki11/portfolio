import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Rise, Unmask, Head, ParaImage } from '../components/kit';
import {
  FALLBACK_PROJECTS,
  fetchProject,
  fetchProjects,
  type Project,
} from '../lib/api';

function Detail({ project, allProjects }: { project: Project; allProjects: Project[] }) {
  const others = allProjects.filter((x) => x.id !== project.id).slice(0, 2);

  return (
    <motion.article
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pt-12 md:pt-16 pb-20 md:pb-24 max-w-[1100px] mx-auto px-5 sm:px-6 md:px-10"
    >
      <nav className="flex flex-wrap items-center gap-2 mono text-[11px] uppercase tracking-[.22em] text-fog mb-8">
        <Link to="/" className="hover:text-cobalt py-1">
          Home
        </Link>
        <span>/</span>
        <Link to="/projects" className="hover:text-cobalt py-1">
          Work
        </Link>
        <span>/</span>
        <span className="text-ink truncate max-w-[200px] sm:max-w-none">
          {project.title}
        </span>
      </nav>

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <span className="mono text-[11px] uppercase tracking-[.22em] text-cobalt border border-cobalt/40 rounded-full px-3 py-1">
          {project.category}
        </span>
        <span className="mono text-[11px] text-fog">{project.year || '2026'}</span>
      </div>

      <Unmask
        text={project.title}
        className="font-serif font-light text-[clamp(2.2rem,7.5vw,5.4rem)] leading-[1.03] mb-10"
      />

      <ParaImage src={project.image} alt={project.title} ratio="aspect-[16/9]" />

      <div className="grid md:grid-cols-[1fr_280px] gap-10 md:gap-12 mt-10 md:mt-14">
        <div className="space-y-4">
          <p className="text-base sm:text-lg leading-relaxed text-fog">
            {project.description}
          </p>
        </div>

        <aside className="space-y-8">
          {project.techStack.length > 0 && (
            <div>
              <h3 className="mono text-[11px] uppercase tracking-[.24em] text-fog mb-3">
                Stack
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((t) => (
                  <span
                    key={t}
                    className="mono text-xs border border-rule bg-surface/60 rounded-full px-3 py-1"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(project.link || project.github) && (
            <div className="flex flex-col gap-3">
              {project.link && (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center min-h-[44px] border border-ink bg-ink text-paper rounded-full py-2.5 px-5 mono text-[11px] uppercase tracking-[.22em] hover:bg-cobalt hover:border-cobalt transition-colors"
                >
                  Live site ↗
                </a>
              )}
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center min-h-[44px] border border-rule rounded-full py-2.5 px-5 mono text-[11px] uppercase tracking-[.22em] text-fog hover:text-ink hover:border-ink transition-colors"
                >
                  Source code ↗
                </a>
              )}
            </div>
          )}
        </aside>
      </div>

      {others.length > 0 && (
        <div className="rule-t mt-16 md:mt-20 pt-10 grid sm:grid-cols-2 gap-6">
          {others.map((o) => (
            <Link
              key={o.id}
              to={`/projects/${o.id}`}
              className="group p-5 rounded-xl border border-rule bg-surface/40 hover:border-cobalt transition-colors"
            >
              <span className="mono text-[10px] uppercase tracking-[.24em] text-fog">
                Next · {o.category}
              </span>
              <h4 className="font-serif font-light text-2xl sm:text-3xl mt-1 group-hover:text-cobalt transition-colors">
                {o.title}
              </h4>
            </Link>
          ))}
        </div>
      )}
    </motion.article>
  );
}

function Grid({
  projects,
  loading,
}: {
  projects: Project[];
  loading: boolean;
}) {
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [projects]);

  const filtered =
    category === 'All'
      ? projects
      : projects.filter((p) => p.category === category);

  return (
    <div className="pt-12 md:pt-16 pb-20 md:pb-24 max-w-[1400px] mx-auto px-5 sm:px-6 md:px-10">
      <Head label="Work archive" no={String(projects.length).padStart(2, '0')} />
      <Unmask
        text="Every build,"
        className="font-serif font-light text-[clamp(2.3rem,7.5vw,5.6rem)] leading-[1.03]"
      />
      <Unmask
        text="on the record."
        delay={0.12}
        className="font-serif font-light italic text-cobalt text-[clamp(2.3rem,7.5vw,5.6rem)] leading-[1.03] mb-10 md:mb-12"
      />

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 mb-10 md:mb-12">
        {categories.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] px-4 rounded-full mono text-[11px] uppercase tracking-[.2em] border transition-colors ${
                active
                  ? 'bg-ink text-paper border-ink'
                  : 'border-rule text-fog hover:border-cobalt hover:text-cobalt bg-surface/40'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {loading && projects.length === 0 ? (
        <div className="grid md:grid-cols-2 gap-8">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="aspect-[16/10] rounded-xl bg-black/5 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-12">
          {filtered.map((p, i) => (
            <Rise key={p.id} delay={(i % 2) * 0.06}>
              <Link to={`/projects/${p.id}`} className="group block">
                <ParaImage src={p.image} alt={p.title} ratio="aspect-[16/10]" />
                <div className="flex items-baseline justify-between gap-4 mt-4">
                  <div className="min-w-0">
                    <span className="mono text-[10px] uppercase tracking-[.24em] text-cobalt">
                      {p.category} · {p.year}
                    </span>
                    <h2 className="font-serif font-light text-2xl sm:text-3xl leading-tight mt-0.5 group-hover:text-cobalt transition-colors">
                      {p.title}
                    </h2>
                  </div>
                  <span className="mono text-[11px] text-fog shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <p className="text-sm text-fog line-clamp-2 mt-2 leading-relaxed">
                  {p.description}
                </p>
                {p.techStack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {p.techStack.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="mono text-[10px] text-fog border border-rule rounded-full px-2.5 py-0.5"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            </Rise>
          ))}
        </div>
      )}
    </div>
  );
}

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
      projects.find((x) => x.id === id) ||
      null;
    if (matched) return <Detail project={matched} allProjects={projects} />;
  }

  return <Grid projects={projects} loading={loading} />;
}
