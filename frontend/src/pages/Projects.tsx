import { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import TiltCard from '../components/TiltCard';
import SearchFilter from '../components/SearchFilter';

interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  techStack: string[];
  image: string;
  link?: string;
  github?: string;
  featured?: boolean;
}

const defaultProjects: Project[] = [
  { id: 1, title: 'E-Commerce Platform', description: 'Full-featured online store with cart, checkout, and payment integration.', category: 'Web App', techStack: ['React', 'Node.js', 'PostgreSQL', 'Stripe'], image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=600&fit=crop', featured: true },
  { id: 2, title: 'Task Manager App', description: 'Productivity app with drag-and-drop boards and team collaboration.', category: 'Mobile App', techStack: ['React Native', 'Firebase', 'Redux'], image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d6d?w=1200&h=600&fit=crop', featured: true },
  { id: 3, title: 'Portfolio Website', description: 'Modern portfolio with animations and admin dashboard.', category: 'Web App', techStack: ['React', 'TailwindCSS', 'Golang'], image: 'https://images.unsplash.com/photo-1467232004584-a241de8b5d5d?w=1200&h=600&fit=crop' },
  { id: 4, title: 'Weather Dashboard', description: 'Real-time weather tracking with forecasts and interactive maps.', category: 'Dashboard', techStack: ['React', 'OpenWeather API', 'Chart.js'], image: 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=1200&h=600&fit=crop' },
  { id: 5, title: 'Social Media App', description: 'Full social platform with posts, likes, comments, and real-time messaging.', category: 'Mobile App', techStack: ['React Native', 'Socket.io', 'MongoDB'], image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=1200&h=600&fit=crop', featured: true },
  { id: 6, title: 'Analytics Dashboard', description: 'Business intelligence tool with customizable reports and D3.js visualizations.', category: 'Dashboard', techStack: ['React', 'D3.js', 'Python'], image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=600&fit=crop' },
];

const loadFromStorage = <T,>(key: string, defaults: T[]): T[] => {
  try { const stored = localStorage.getItem(key); if (stored) return JSON.parse(stored); } catch {}
  return defaults;
};

const categories = ['All', 'Web App', 'Mobile App', 'Dashboard'];

const bgImage = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&h=1080&fit=crop';

function AnimatedSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay }}>
      {children}
    </motion.div>
  );
}

function ProjectDetail({ project }: { project: Project }) {
  return (
    <motion.article initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen">
      <div className="fixed inset-0 z-[-1]">
        <img src={bgImage} alt="" className="w-full h-full object-cover" style={{ filter: 'blur(3px) brightness(0.25)' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c1e] via-[#0c0c1e]/90 to-[#0c0c1e]" />
      </div>
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        <nav className="flex items-center gap-2 text-sm mb-8">
          <Link to="/" className="text-blue-300/60 hover:text-blue-300">Home</Link>
          <span className="text-blue-300/40">/</span>
          <Link to="/projects" className="text-blue-300/60 hover:text-blue-300">Projects</Link>
          <span className="text-blue-300/40">/</span>
          <span className="text-blue-200">{project.title}</span>
        </nav>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <span className="inline-block px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-sm mb-4">{project.category}</span>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">{project.title}</h1>
          {project.featured && <span className="inline-block px-3 py-1 rounded-full bg-amber-500/90 text-slate-900 text-sm font-medium mb-6">★ Featured</span>}
        </motion.div>
        <div className="relative rounded-2xl overflow-hidden mb-12">
          <img src={project.image} alt={project.title} className="w-full aspect-[2/1] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent" />
        </div>
        <div className="mb-8">
          <p className="text-blue-200/70 leading-relaxed text-lg">{project.description}</p>
        </div>
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Tech Stack</h2>
          <div className="flex flex-wrap gap-3">
            {project.techStack.map(tech => (
              <span key={tech} className="px-4 py-2 rounded-full bg-blue-500/20 text-blue-300 text-sm">{tech}</span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          {project.link && <a href={project.link} className="inline-flex px-6 py-3 rounded-xl bg-blue-600 text-white font-medium">View Live</a>}
          {project.github && <a href={project.github} className="inline-flex px-6 py-3 rounded-xl bg-slate-700 text-white font-medium">GitHub</a>}
        </div>
        <div className="mt-12 pt-8 border-t border-slate-700">
          <Link to="/projects" className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-200">← All Projects</Link>
        </div>
      </div>
    </motion.article>
  );
}

function ProjectGrid() {
  const [projects] = useState<Project[]>(() => loadFromStorage('portfolio_projects', defaultProjects));
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = projects.filter(p => {
    const matchCat = filter === 'All' || p.category === filter;
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase()) || p.techStack.some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen py-24 relative">
      <div className="fixed inset-0 z-[-1]">
        <img src={bgImage} alt="" className="w-full h-full object-cover" style={{ filter: 'blur(3px) brightness(0.25)' }} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0c0c1e] via-[#0c0c1e]/95 to-[#0c0c1e]" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4">
        <AnimatedSection>
          <div className="text-center mb-12">
            <span className="text-blue-400/60 text-sm tracking-widest uppercase">Projects</span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mt-2">My Work</h1>
            <p className="text-blue-200/60 mt-4">{filtered.length} project{filtered.length !== 1 ? 's' : ''} found</p>
          </div>
        </AnimatedSection>

        <SearchFilter
          categories={categories}
          activeCategory={filter}
          onCategoryChange={setFilter}
          searchQuery={search}
          onSearchChange={setSearch}
          placeholder="Search projects by name, description or tech..."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project, index) => (
            <AnimatedSection key={project.id} delay={index * 0.05}>
              <TiltCard href={`/projects/${project.id}`}>
                <div className="rounded-2xl overflow-hidden bg-slate-800/80" style={{ transformStyle: 'preserve-3d' }}>
                  <div className="aspect-[4/3] overflow-hidden relative">
                    <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
                    {project.featured && <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-amber-500/90 text-slate-900 text-xs font-medium">★</span>}
                  </div>
                  <div className="p-6" style={{ transform: 'translateZ(20px)' }}>
                    <span className="text-xs font-medium text-blue-400 uppercase">{project.category}</span>
                    <h2 className="text-xl font-semibold text-white mt-1 mb-2">{project.title}</h2>
                    <p className="text-blue-200/60 text-sm line-clamp-2 mb-3">{project.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 3).map(tech => (
                        <span key={tech} className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 text-xs">{tech}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </TiltCard>
            </AnimatedSection>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-blue-300/50">
            <p className="text-2xl mb-2">🔍</p>
            <p>No projects found matching "{search}"</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Projects() {
  const { id } = useParams();
  const projects = loadFromStorage<Project>('portfolio_projects', defaultProjects);
  const project = id ? projects.find(p => p.id === parseInt(id)) : null;
  if (id && project) return <ProjectDetail project={project} />;
  return <ProjectGrid />;
}