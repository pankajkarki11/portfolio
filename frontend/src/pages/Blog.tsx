import { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import TiltCard from '../components/TiltCard';
import SearchFilter from '../components/SearchFilter';
import ReadingProgress from '../components/ReadingProgress';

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

const defaultBlogs: BlogPost[] = [
  { id: 1, title: 'Getting Started with React and TypeScript', excerpt: 'Learn how to set up a modern React project with TypeScript and best practices for type-safe development.', content: 'React with TypeScript provides an excellent developer experience with strong typing and auto-completion. In this tutorial, we will explore how to set up a modern React project with TypeScript and best practices for building scalable applications.', category: 'Tutorial', image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&h=600&fit=crop', author: 'Pankaj Karki', date: 'Jan 15, 2026', readTime: '5 min read' },
  { id: 2, title: 'Building Modern UIs with TailwindCSS', excerpt: 'Discover how to create beautiful, responsive interfaces using TailwindCSS utility classes.', content: 'TailwindCSS is a utility-first CSS framework that allows you to build custom designs directly in your markup.', category: 'Design', image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=1200&h=600&fit=crop', author: 'Pankaj Karki', date: 'Jan 10, 2026', readTime: '7 min read' },
  { id: 3, title: 'REST API Design Best Practices', excerpt: 'Learn how to design RESTful APIs that are scalable and maintainable.', content: 'A well-designed API is crucial for building scalable applications. In this guide, we will explore best practices for designing RESTful APIs.', category: 'Backend', image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&h=600&fit=crop', author: 'Pankaj Karki', date: 'Jan 5, 2026', readTime: '10 min read' },
  { id: 4, title: 'Mastering Framer Motion', excerpt: 'Create stunning animations in your React apps with Framer Motion.', content: 'Framer Motion is the most powerful animation library for React.', category: 'Animation', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&h=600&fit=crop', author: 'Pankaj Karki', date: 'Dec 28, 2025', readTime: '8 min read' },
  { id: 5, title: 'Introduction to Golang', excerpt: 'Getting started with Golang for building high-performance backend services.', content: 'Golang is a programming language developed by Google.', category: 'Backend', image: 'https://images.unsplash.com/photo-1550439062-609e1531270e?w=1200&h=600&fit=crop', author: 'Pankaj Karki', date: 'Dec 20, 2025', readTime: '12 min read' },
  { id: 6, title: 'State Management in React', excerpt: 'Compare different state management solutions for React.', content: 'There are many options for state management in React.', category: 'Tutorial', image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&h=600&fit=crop', author: 'Pankaj Karki', date: 'Dec 15, 2025', readTime: '6 min read' },
];

const loadFromStorage = <T,>(key: string, defaults: T[]): T[] => {
  try { const stored = localStorage.getItem(key); if (stored) return JSON.parse(stored); } catch {}
  return defaults;
};

const categories = ['All', 'Tutorial', 'Design', 'Backend', 'Animation'];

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

function BlogDetail({ blog }: { blog: BlogPost }) {
  return (
    <motion.article initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen">
      <ReadingProgress />
      <div className="fixed inset-0 z-[-1]">
        <img src={bgImage} alt="" className="w-full h-full object-cover" style={{ filter: 'blur(3px) brightness(0.25)' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c1e] via-[#0c0c1e]/90 to-[#0c0c1e]" />
      </div>
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        <nav className="flex items-center gap-2 text-sm mb-8">
          <Link to="/" className="text-blue-300/60 hover:text-blue-300">Home</Link>
          <span className="text-blue-300/40">/</span>
          <Link to="/blog" className="text-blue-300/60 hover:text-blue-300">Blog</Link>
          <span className="text-blue-300/40">/</span>
          <span className="text-blue-200">{blog.title}</span>
        </nav>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <span className="inline-block px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 text-sm mb-4">{blog.category}</span>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">{blog.title}</h1>
          <div className="flex items-center gap-4 mb-8 text-sm text-blue-200/70">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-violet-500 flex items-center justify-center text-white font-medium">{blog.author?.charAt(0)}</div>
              <span>{blog.author}</span>
            </div>
            <span>•</span>
            <span>{blog.date}</span>
            <span>•</span>
            <span>{blog.readTime}</span>
          </div>
        </motion.div>
        <div className="relative rounded-2xl overflow-hidden mb-12">
          <img src={blog.image} alt={blog.title} className="w-full aspect-[2/1] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent" />
        </div>
        <div className="text-blue-200/70 space-y-6 text-lg leading-relaxed">
          <p className="text-xl text-blue-100/80">{blog.excerpt}</p>
          {blog.content.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
        </div>
        <div className="mt-12 pt-8 border-t border-slate-700">
          <Link to="/blog" className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-200">← Back to Blog</Link>
        </div>
      </div>
    </motion.article>
  );
}

function BlogGrid() {
  const [blogs] = useState<BlogPost[]>(() => loadFromStorage('portfolio_blogs', defaultBlogs));
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = blogs.filter(b => {
    const matchCat = filter === 'All' || b.category === filter;
    const matchSearch = !search || b.title.toLowerCase().includes(search.toLowerCase()) || b.excerpt.toLowerCase().includes(search.toLowerCase());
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
            <span className="text-violet-400/60 text-sm tracking-widest uppercase">Blog</span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mt-2">Latest Posts</h1>
            <p className="text-blue-200/60 mt-4">{filtered.length} post{filtered.length !== 1 ? 's' : ''} found</p>
          </div>
        </AnimatedSection>

        <SearchFilter
          categories={categories}
          activeCategory={filter}
          onCategoryChange={setFilter}
          searchQuery={search}
          onSearchChange={setSearch}
          placeholder="Search posts by title..."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((blog, index) => (
            <AnimatedSection key={blog.id} delay={index * 0.05}>
              <TiltCard href={`/blog/${blog.id}`}>
                <div className="rounded-2xl overflow-hidden bg-slate-800/80" style={{ transformStyle: 'preserve-3d' }}>
                  <div className="aspect-video overflow-hidden">
                    <img src={blog.image} alt={blog.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-5" style={{ transform: 'translateZ(20px)' }}>
                    <div className="flex items-center gap-3 text-xs mb-3">
                      <span className="px-3 py-1 rounded-full bg-violet-500/20 text-violet-300">{blog.category}</span>
                      <span className="text-blue-200/50">{blog.readTime}</span>
                    </div>
                    <h2 className="text-lg font-semibold text-white mb-2">{blog.title}</h2>
                    <p className="text-blue-200/60 text-sm line-clamp-2">{blog.excerpt}</p>
                  </div>
                </div>
              </TiltCard>
            </AnimatedSection>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-blue-300/50">
            <p className="text-2xl mb-2">🔍</p>
            <p>No posts found matching "{search}"</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Blog() {
  const { id } = useParams();
  const blogs = loadFromStorage<BlogPost>('portfolio_blogs', defaultBlogs);
  const blog = id ? blogs.find(b => b.id === parseInt(id)) : null;
  if (id && blog) return <BlogDetail blog={blog} />;
  return <BlogGrid />;
}