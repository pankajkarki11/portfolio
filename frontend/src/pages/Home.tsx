import { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import HeroSlider from '../components/HeroSlider';

interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  techStack: string[];
  image: string;
  featured?: boolean;
}

interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image: string;
  author?: string;
  date?: string;
  readTime?: string;
}

const defaultProjects: Project[] = [
  { id: 1, title: 'E-Commerce Platform', description: 'Full-featured online store with cart, checkout, and payment integration.', category: 'Web App', techStack: ['React', 'Node.js', 'PostgreSQL', 'Stripe'], image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=500&fit=crop', featured: true },
  { id: 2, title: 'Task Manager App', description: 'Productivity app with drag-and-drop boards and team collaboration.', category: 'Mobile App', techStack: ['React Native', 'Firebase', 'Redux'], image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d6d?w=800&h=500&fit=crop', featured: true },
  { id: 3, title: 'Portfolio Website', description: 'Modern portfolio with animations, blog integration, and admin dashboard.', category: 'Web App', techStack: ['React', 'TailwindCSS', 'Golang'], image: 'https://images.unsplash.com/photo-1467232004584-a241de8b5d5d?w=800&h=500&fit=crop' },
];

const defaultBlogs: BlogPost[] = [
  { id: 1, title: 'Getting Started with React and TypeScript', excerpt: 'Learn how to set up a modern React project with TypeScript.', content: 'React with TypeScript provides excellent developer experience...', category: 'Tutorial', image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop', author: 'Pankaj Karki', date: 'Jan 15, 2026', readTime: '5 min read' },
  { id: 2, title: 'Building Modern UIs with TailwindCSS', excerpt: 'Discover how to create beautiful interfaces using TailwindCSS.', content: 'TailwindCSS is a utility-first CSS framework...', category: 'Design', image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800&h=400&fit=crop', author: 'Pankaj Karki', date: 'Jan 10, 2026', readTime: '7 min read' },
  { id: 3, title: 'REST API Design Best Practices', excerpt: 'Learn how to design RESTful APIs that are scalable.', content: 'A well-designed API is crucial...', category: 'Backend', image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=400&fit=crop', author: 'Pankaj Karki', date: 'Jan 5, 2026', readTime: '10 min read' },
];

const loadFromStorage = <T,>(key: string, defaults: T[]): T[] => {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch {}
  return defaults;
};

const skills = [
  { name: 'React', level: 95, color: '#60a5fa' },
  { name: 'TypeScript', level: 90, color: '#818cf8' },
  { name: 'Node.js', level: 88, color: '#34d399' },
  { name: 'Golang', level: 85, color: '#fbbf24' },
  { name: 'PostgreSQL', level: 82, color: '#c084fc' },
  { name: 'TailwindCSS', level: 95, color: '#22d3ee' },
];

function AnimatedSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 50 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay, ease: 'easeOut' }}>
      {children}
    </motion.div>
  );
}

export default function Home() {
  const [projects] = useState<Project[]>(() => loadFromStorage('portfolio_projects', defaultProjects));
  const [blogs] = useState<BlogPost[]>(() => loadFromStorage('portfolio_blogs', defaultBlogs));
  const featuredProjects = projects.filter(p => p.featured);

  return (
    <div className="overflow-hidden" style={{ background: 'linear-gradient(180deg, #0c0c1e 0%, #0f172a 50%, #1e1b4b 100%)' }}>
      <section className="min-h-screen relative flex items-center justify-center">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            className="absolute w-[800px] h-[800px] rounded-full blur-[150px] opacity-30"
            animate={{ 
              x: [0, 100, 0],
              y: [0, 50, 0],
              scale: [1, 1.2, 1]
            }}
            transition={{ duration: 15, repeat: Infinity }}
            style={{ background: '#3b82f6', top: '-20%', left: '-10%' }}
          />
          <motion.div 
            className="absolute w-[600px] h-[600px] rounded-full blur-[120px] opacity-25"
            animate={{ 
              x: [0, -80, 0],
              y: [0, 60, 0]
            }}
            transition={{ duration: 12, repeat: Infinity }}
            style={{ background: '#8b5cf6', top: '40%', right: '-10%' }}
          />
          <motion.div 
            className="absolute w-[500px] h-[500px] rounded-full blur-[100px] opacity-20"
            animate={{ 
              scale: [1, 1.3, 1],
              opacity: [0.2, 0.35, 0.2]
            }}
            transition={{ duration: 10, repeat: Infinity }}
            style={{ background: '#06b6d4', bottom: '-10%', left: '20%' }}
          />
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto pt-20">
          <AnimatedSection delay={0.1}>
            <motion.div 
              initial={{ scale: 0 }} 
              animate={{ scale: 1 }} 
              transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.3 }} 
              className="inline-flex items-center gap-3 px-5 py-3 rounded-full mb-6"
              style={{ 
                background: 'linear-gradient(135deg, rgba(139,92,246,0.2) 0%, rgba(6,182,212,0.2) 100%)',
                border: '1px solid rgba(139,92,246,0.3)'
              }}
            >
              <span className="text-xl">🪷</span>
              <span className="text-blue-200 text-sm font-medium">Available for work</span>
              <span className="text-xl">🦚</span>
            </motion.div>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-4 leading-tight">
              <span className="bg-gradient-to-r from-blue-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                Building
              </span>
              <br />
              <span className="text-white">Digital</span>
              <br />
              <span className="bg-gradient-to-r from-violet-300 via-blue-300 to-cyan-300 bg-clip-text text-transparent">
                Experiences
              </span>
            </h1>
          </AnimatedSection>

          <AnimatedSection delay={0.3}>
            <p className="text-blue-100/60 text-lg md:text-xl max-w-2xl mx-auto mb-8">
              Full-stack developer crafting modern applications with clean code and delightful user experiences. 𝄇
            </p>
          </AnimatedSection>

          <AnimatedSection delay={0.4}>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.a 
                href="/projects" 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold"
                style={{ boxShadow: '0 8px 32px rgba(99,102,241,0.4)' }}
              >
                🪷 View Projects
              </motion.a>
              <motion.a 
                href="/blog" 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }}
                className="inline-flex px-8 py-4 rounded-full font-semibold text-blue-200"
                style={{ 
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(139,92,246,0.3)'
                }}
              >
                𝄇 Read Blog
              </motion.a>
            </div>
          </AnimatedSection>
        </div>

        <motion.div 
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <span className="text-blue-300/40 text-xs tracking-widest">SCROLL 🪷</span>
        </motion.div>
      </section>

      <HeroSlider />

      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4">
          <AnimatedSection>
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-3 mb-2">
                <span className="text-2xl">🦚</span>
                <span className="text-blue-400/60 text-sm tracking-widest uppercase">Tools I Use</span>
                <span className="text-2xl">🪷</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white">Skills & Technologies</h2>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {skills.map((skill, index) => (
              <AnimatedSection key={skill.name} delay={index * 0.08}>
                <div className="group p-5 rounded-xl" style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(99,102,241,0.15)' }}>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-blue-100">{skill.name}</span>
                    <span className="text-blue-400/70">{skill.level}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
                    <motion.div 
                      className="h-full rounded-full"
                      style={{ background: skill.color }}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.level}%` }}
                      transition={{ duration: 1, delay: index * 0.1 }}
                    />
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24" style={{ background: 'linear-gradient(180deg, #0c0c1e 0%, #1e1b4b 50%, #0c0c1e 100%)' }}>
        <div className="max-w-6xl mx-auto px-4">
          <AnimatedSection>
            <div className="flex justify-between items-end mb-12">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span>⭐</span>
                  <span className="text-blue-400/60 text-sm tracking-widest uppercase">Featured</span>
                  <span>🪷</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-white">Projects</h2>
              </div>
              <a href="/projects" className="hidden md:inline-flex items-center gap-2 text-blue-400 font-medium hover:gap-3 transition-all">
                View all →
              </a>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProjects.slice(0, 3).map((project, index) => (
              <AnimatedSection key={project.id} delay={index * 0.1}>
                <motion.a 
                  href={`/projects/${project.id}`}
                  whileHover={{ y: -10 }}
                  className="group block rounded-2xl overflow-hidden"
                  style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(99,102,241,0.2)' }}
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <motion.img 
                      src={project.image} 
                      alt={project.title} 
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.1 }} 
                      transition={{ duration: 0.5 }} 
                    />
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-medium text-blue-400 uppercase tracking-wider">{project.category}</span>
                    <h3 className="text-lg font-semibold text-white mt-1 mb-2 group-hover:text-blue-300 transition-colors">{project.title}</h3>
                    <p className="text-blue-200/60 text-sm line-clamp-2 mb-4">{project.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {project.techStack.slice(0, 3).map((tech) => (
                        <span key={tech} className="px-2 py-1 rounded-md bg-blue-500/10 text-blue-300 text-xs border border-blue-500/20">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.a>
              </AnimatedSection>
            ))}
          </div>

          <div className="mt-8 text-center md:hidden">
            <a href="/projects" className="inline-flex items-center gap-2 text-blue-400 font-medium">View all projects →</a>
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4">
          <AnimatedSection>
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-3 mb-2">
                <span className="text-2xl">𝄇</span>
                <span className="text-violet-400/60 text-sm tracking-widest uppercase">Wisdom</span>
                <span className="text-2xl">🪷</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white">Blog Posts</h2>
            </div>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogs.slice(0, 3).map((blog, index) => (
              <AnimatedSection key={blog.id} delay={index * 0.1}>
                <motion.a 
                  href={`/blog/${blog.id}`}
                  whileHover={{ y: -5 }}
                  className="group block rounded-2xl overflow-hidden"
                  style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(139,92,246,0.2)' }}
                >
                  <div className="aspect-video overflow-hidden">
                    <img 
                      src={blog.image} 
                      alt={blog.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-3 text-xs mb-3">
                      <span className="px-2 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">{blog.category}</span>
                      <span className="text-blue-200/50">{blog.readTime || '5 min read'}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-violet-300 transition-colors">{blog.title}</h3>
                    <p className="text-blue-200/60 text-sm line-clamp-2">{blog.excerpt}</p>
                  </div>
                </motion.a>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24" style={{ background: 'linear-gradient(180deg, #0c0c1e 0%, #1e1b4b 100%)' }}>
        <div className="max-w-3xl mx-auto px-4 text-center">
          <AnimatedSection>
            <motion.div 
              className="flex items-center justify-center gap-4 mb-6"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 3 }}
            >
              <span className="text-4xl">🪷</span>
            </motion.div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Let's Work Together</h2>
            <p className="text-blue-100/60 text-lg mb-8">Have a project in mind? Let's discuss how I can help bring your ideas to life.</p>
            <motion.a 
              href="mailto:pankajkarki805@gmail.com" 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold"
            >
              🦚 Get In Touch
            </motion.a>
          </AnimatedSection>
        </div>
      </section>
    </div>
  );
}