import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';

interface SliderItem {
  id: number;
  title: string;
  category: string;
  type: 'project' | 'blog';
  image: string;
  link?: string;
}

const defaultItems: SliderItem[] = [
  { id: 1, title: 'E-Commerce Platform', category: 'Web App', type: 'project', image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=800&fit=crop', link: '/projects/1' },
  { id: 2, title: 'Getting Started with React', category: 'Tutorial', type: 'blog', image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&h=800&fit=crop', link: '/blog/1' },
  { id: 3, title: 'Task Manager App', category: 'Mobile App', type: 'project', image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d6d?w=600&h=800&fit=crop', link: '/projects/2' },
  { id: 4, title: 'Building Modern UIs', category: 'Design', type: 'blog', image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=600&h=800&fit=crop', link: '/blog/2' },
  { id: 5, title: 'Social Media App', category: 'Mobile App', type: 'project', image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&h=800&fit=crop', link: '/projects/3' },
  { id: 6, title: 'REST API Best Practices', category: 'Backend', type: 'blog', image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=800&fit=crop', link: '/blog/3' },
];

const loadFromStorage = <T,>(key: string, defaults: T[]): T[] => {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.slice(0, 4).map((item: any) => ({
        ...item,
        type: item.excerpt ? 'blog' : 'project',
        category: item.category || 'Project'
      }));
    }
  } catch {}
  return defaults;
};

export default function HeroSlider() {
  const [items, setItems] = useState<SliderItem[]>([]);
  const [current, setCurrent] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const currentX = useRef(0);

  useEffect(() => {
    const projects = loadFromStorage<any>('portfolio_projects', []);
    const blogs = loadFromStorage<any>('portfolio_blogs', []);
    const combined = [...projects.slice(0, 3), ...blogs.slice(0, 3)];
    setItems(combined.length > 0 ? combined : defaultItems);
  }, []);

  useEffect(() => {
    if (!autoPlay || items.length <= 1) return;
    const timer = setInterval(() => setCurrent(c => (c + 1) % items.length), 3000);
    return () => clearInterval(timer);
  }, [autoPlay, items.length]);

  useEffect(() => {
    if (containerRef.current) {
      const offset = isDragging ? dragX : -(current * 320);
      containerRef.current.style.transform = `translateX(${offset}px)`;
      if (!isDragging) containerRef.current.style.transition = 'transform 0.5s ease-out';
      else containerRef.current.style.transition = 'none';
    }
  }, [current, isDragging, dragX]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') setCurrent(c => (c - 1 + items.length) % items.length);
    if (e.key === 'ArrowRight') setCurrent(c => (c + 1) % items.length);
  }, [items.length]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setAutoPlay(false);
    startX.current = e.clientX;
    currentX.current = -(current * 320);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const diff = e.clientX - startX.current;
    setDragX(currentX.current + diff);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    setAutoPlay(true);
    const threshold = 80;
    const diff = -dragX - (current * 320);
    if (diff > threshold) setCurrent(c => Math.min(c + 1, items.length - 1));
    else if (diff < -threshold) setCurrent(c => Math.max(c - 1, 0));
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY > 0) setCurrent(c => (c + 1) % items.length);
    else setCurrent(c => (c - 1 + items.length) % items.length);
  };

  const prev = () => setCurrent(c => (c - 1 + items.length) % items.length);
  const next = () => setCurrent(c => (c + 1) % items.length);

  if (items.length === 0) return null;

  return (
    <section className="py-12 overflow-hidden" onKeyDown={handleKeyDown} onWheel={handleWheel} tabIndex={0}>
      <div className="text-center mb-8">
        <span className="text-blue-400/50 text-sm tracking-[0.3em] uppercase">Featured</span>
        <h2 className="text-2xl font-bold text-white mt-1">My Recent Work</h2>
      </div>

      <div className="flex items-center justify-center gap-3 select-none">
        <button onClick={prev} className="w-10 h-10 rounded-full bg-slate-800 text-white flex items-center justify-center hover:bg-slate-700 z-10 transition-all active:scale-90" aria-label="Previous">
          ←
        </button>

        <div className="overflow-hidden w-[640px] h-[420px] cursor-grab active:cursor-grabbing" onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
          <div ref={containerRef} className="flex gap-5">
            {[...items, ...items].map((item, i) => (
              <Link key={`${item.id}-${i}`} to={item.link || (item.type === 'project' ? '/projects' : '/blog')} className="flex-shrink-0 w-[300px] group">
                <div className="rounded-xl overflow-hidden bg-slate-800 transition-transform duration-300 group-hover:scale-[1.02]">
                  <img src={item.image} alt={item.title} className="w-full h-[300px] object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="p-4">
                    <span className={`px-2 py-1 rounded text-xs ${item.type === 'project' ? 'bg-blue-600' : 'bg-violet-600'} text-white`}>
                      {item.type}
                    </span>
                    <p className="text-blue-200/70 text-xs mt-2">{item.category}</p>
                    <p className="text-white font-semibold mt-1">{item.title}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <button onClick={next} className="w-10 h-10 rounded-full bg-slate-800 text-white flex items-center justify-center hover:bg-slate-700 z-10 transition-all active:scale-90" aria-label="Next">
          →
        </button>
      </div>

      <div className="flex justify-center gap-2 mt-6">
        <span className="text-blue-300/30 text-xs mr-2">⌨ Arrow keys</span>
        {items.map((_, i) => (
          <button key={i} onClick={() => { setCurrent(i); setAutoPlay(false); }} className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-blue-500 w-6' : 'bg-slate-600'}`} />
        ))}
      </div>
    </section>
  );
}