import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Rise, Unmask, Head } from '../components/kit';
import {
  FALLBACK_BLOGS,
  fetchBlog,
  fetchBlogs,
  type BlogPost,
} from '../lib/api';

function ReadingBar() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });
  return (
    <motion.div
      className="fixed top-16 inset-x-0 h-[2px] z-[60] bg-cobalt origin-left"
      style={{ scaleX: x }}
    />
  );
}

function Detail({ post }: { post: BlogPost }) {
  const paragraphs = post.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <motion.article
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen"
    >
      <ReadingBar />
      <div className="pt-12 md:pt-16 pb-20 md:pb-24 max-w-[760px] mx-auto px-5 sm:px-6">
        <nav className="flex flex-wrap items-center gap-2 mono text-[11px] uppercase tracking-[.22em] text-fog mb-8">
          <Link to="/" className="hover:text-cobalt py-1">
            Home
          </Link>
          <span>/</span>
          <Link to="/blog" className="hover:text-cobalt py-1">
            Writing
          </Link>
        </nav>

        <div className="flex flex-wrap items-center gap-3 mono text-[11px] uppercase tracking-[.22em] text-fog mb-5">
          <span className="text-cobalt">{post.category}</span>
          <span>·</span>
          <span>{post.readTime}</span>
          {post.date && (
            <>
              <span>·</span>
              <span>{post.date}</span>
            </>
          )}
          {post.author && (
            <>
              <span>·</span>
              <span>{post.author}</span>
            </>
          )}
        </div>

        <Unmask
          text={post.title}
          className="font-serif font-light text-[clamp(2rem,5.5vw,3.6rem)] leading-[1.08] mb-8"
        />

        {post.image && (
          <div className="imgbox rounded-xl aspect-[16/9] mb-10">
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="prose text-base sm:text-lg">
          {post.excerpt && (
            <p className="text-ink text-lg sm:text-xl leading-relaxed font-serif font-light border-l-2 border-cobalt pl-5">
              {post.excerpt}
            </p>
          )}
          {paragraphs.map((para, idx) => (
            <p key={idx} className="text-fog">
              {para}
            </p>
          ))}
        </div>

        <Link
          to="/blog"
          className="uslide inline-flex items-center min-h-[44px] mt-14 mono text-[11px] uppercase tracking-[.24em] text-fog hover:text-ink transition-colors"
        >
          ← All writing
        </Link>
      </div>
    </motion.article>
  );
}

function List({ posts }: { posts: BlogPost[] }) {
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [posts]);

  const filtered =
    category === 'All' ? posts : posts.filter((p) => p.category === category);

  return (
    <div className="pt-12 md:pt-16 pb-20 md:pb-24 max-w-[1100px] mx-auto px-5 sm:px-6 md:px-10">
      <Head label="Notes & essays" no={String(posts.length).padStart(2, '0')} />
      <Unmask
        text="Thinking,"
        className="font-serif font-light text-[clamp(2.3rem,7.5vw,5.6rem)] leading-[1.03]"
      />
      <Unmask
        text="written down."
        delay={0.12}
        className="font-serif font-light italic text-cobalt text-[clamp(2.3rem,7.5vw,5.6rem)] leading-[1.03] mb-10 md:mb-12"
      />

      <div className="flex flex-wrap gap-2 mb-10">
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

      <div className="rule-t">
        {filtered.map((post, i) => (
          <Rise key={post.id} delay={i * 0.05}>
            <Link
              to={`/blog/${post.id}`}
              className="group rule-b py-7 md:py-9 flex flex-col md:flex-row md:items-baseline gap-2.5 md:gap-10"
            >
              <span className="mono text-[11px] uppercase tracking-[.24em] text-fog md:w-28 shrink-0">
                {post.date}
              </span>
              <div className="flex-1 min-w-0">
                <h2 className="font-serif font-light text-[clamp(1.45rem,3.4vw,2.4rem)] leading-tight group-hover:text-cobalt md:group-hover:translate-x-2 transition-all duration-300">
                  {post.title}
                </h2>
                {post.excerpt && (
                  <p className="text-sm text-fog line-clamp-2 mt-2 max-w-2xl">
                    {post.excerpt}
                  </p>
                )}
              </div>
              <span className="mono text-[11px] text-fog shrink-0">
                <span className="text-cobalt">{post.category}</span> · {post.readTime}
              </span>
            </Link>
          </Rise>
        ))}
      </div>
    </div>
  );
}

export default function Blog() {
  const { id } = useParams();
  const [posts, setPosts] = useState<BlogPost[]>(FALLBACK_BLOGS);
  const [directPost, setDirectPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    let active = true;
    fetchBlogs()
      .then((data) => {
        if (active && data.length > 0) setPosts(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetchBlog(id)
      .then((data) => {
        if (active) setDirectPost(data);
      })
      .catch(() => {
        if (active) setDirectPost(null);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (id) {
    const matched =
      (directPost && (directPost.id === id || directPost.slug === id)
        ? directPost
        : null) ||
      posts.find((p) => p.id === id || p.slug === id) ||
      null;
    if (matched) return <Detail post={matched} />;
  }

  return <List posts={posts} />;
}
