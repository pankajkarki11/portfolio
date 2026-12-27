import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from '../components/GoogleSignInButton';
import {
  API_BASE,
  createBlog,
  createProject,
  deleteBlog,
  deleteProject,
  fetchBlogs,
  fetchProjects,
  normalizeTechStack,
  updateBlog,
  updateProject,
  type BlogPost,
  type Project,
} from '../lib/api';

/* ================= Field & Button primitives ================= */
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mono text-[10px] uppercase tracking-[.24em] text-[#a39d90]">
        {label}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

const inputCls =
  'w-full bg-white/[0.03] border border-white/15 rounded-lg px-3.5 py-2.5 outline-none focus:border-[#7c8fff] transition-colors placeholder:text-white/30 text-sm text-[#ece9df]';

function Btn({
  children,
  onClick,
  kind = 'solid',
  type = 'button',
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  kind?: 'solid' | 'ghost' | 'danger';
  type?: 'button' | 'submit';
  disabled?: boolean;
}) {
  const cls =
    kind === 'solid'
      ? 'bg-[#ece9df] text-[#12110e] hover:bg-[#7c8fff] hover:text-white border border-transparent'
      : kind === 'danger'
        ? 'border border-red-400/40 text-red-300 hover:bg-red-500/15'
        : 'border border-white/20 text-[#ece9df] hover:border-[#7c8fff] hover:text-[#7c8fff]';
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[44px] mono text-[11px] uppercase tracking-[.2em] rounded-full px-5 py-2.5 transition-colors disabled:opacity-50 ${cls}`}
    >
      {children}
    </button>
  );
}

/* ================= Modal ================= */
function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        exit={{ y: 40 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-t-2xl md:rounded-2xl border border-white/15 bg-[#191814] text-[#ece9df]"
      >
        <div className="border-b border-white/12 px-6 py-4 flex items-center justify-between sticky top-0 z-10 bg-[#191814]">
          <h2 className="font-serif font-light text-2xl italic">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-3 mono text-xs text-[#a39d90] hover:text-white transition-colors"
          >
            ✕ Close
          </button>
        </div>
        <div className="p-6">{children}</div>
      </motion.div>
    </motion.div>
  );
}

/* ================= Project Form ================= */
interface ProjectFormState {
  title: string;
  description: string;
  category: string;
  year: string;
  techStackText: string;
  image: string;
  link: string;
  github: string;
  featured: boolean;
}

function ProjectForm({
  initial,
  busy,
  onSave,
  onClose,
}: {
  initial?: Project;
  busy: boolean;
  onSave: (p: Omit<Project, 'id' | 'createdAt'>, id?: string) => void;
  onClose: () => void;
}) {
  const [f, setF] = useState<ProjectFormState>({
    title: initial?.title || '',
    description: initial?.description || '',
    category: initial?.category || 'Web App',
    year: initial?.year || String(new Date().getFullYear()),
    techStackText: initial ? initial.techStack.join(', ') : '',
    image: initial?.image || '',
    link: initial?.link || '',
    github: initial?.github || '',
    featured: Boolean(initial?.featured),
  });

  const set =
    (k: keyof ProjectFormState) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) =>
      setF((prev) => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        title: f.title.trim(),
        description: f.description.trim(),
        category: f.category,
        year: f.year.trim() || String(new Date().getFullYear()),
        techStack: normalizeTechStack(f.techStackText),
        image: f.image.trim(),
        link: f.link.trim(),
        github: f.github.trim(),
        featured: f.featured,
      },
      initial?.id
    );
  };

  return (
    <Modal title={initial ? 'Edit project' : 'New project'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Title">
          <input
            required
            className={inputCls}
            value={f.title}
            onChange={set('title')}
            placeholder="Project name"
          />
        </Field>
        <Field label="Description">
          <textarea
            required
            rows={3}
            className={inputCls}
            value={f.description}
            onChange={set('description')}
            placeholder="What it does, one honest sentence at a time"
          />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Category">
            <select
              className={inputCls}
              value={f.category}
              onChange={set('category')}
            >
              {['Web App', 'Mobile App', 'Dashboard', 'Automation', 'Tooling'].map(
                (c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                )
              )}
            </select>
          </Field>
          <Field label="Year">
            <input
              className={inputCls}
              value={f.year}
              onChange={set('year')}
              placeholder="2026"
            />
          </Field>
        </div>
        <Field label="Tech stack (comma separated)">
          <input
            className={inputCls}
            value={f.techStackText}
            onChange={set('techStackText')}
            placeholder="React, TypeScript, Go, Firestore"
          />
        </Field>
        <Field label="Image URL">
          <input
            className={inputCls}
            value={f.image}
            onChange={set('image')}
            placeholder="https://images.unsplash.com/…"
          />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Live link">
            <input
              className={inputCls}
              value={f.link}
              onChange={set('link')}
              placeholder="https://…"
            />
          </Field>
          <Field label="GitHub">
            <input
              className={inputCls}
              value={f.github}
              onChange={set('github')}
              placeholder="https://github.com/…"
            />
          </Field>
        </div>
        <label className="flex items-center gap-3 cursor-pointer min-h-[40px]">
          <input
            type="checkbox"
            checked={f.featured}
            onChange={(e) =>
              setF((prev) => ({ ...prev, featured: e.target.checked }))
            }
            className="w-4 h-4 accent-[#5b74ff]"
          />
          <span className="mono text-[11px] uppercase tracking-[.2em] text-[#a39d90]">
            Feature on home page
          </span>
        </label>
        <div className="flex flex-wrap gap-3 pt-2">
          <Btn type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save project'}
          </Btn>
          <Btn kind="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Btn>
        </div>
      </form>
    </Modal>
  );
}

/* ================= Post Form ================= */
interface PostFormState {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image: string;
  readTime: string;
  date: string;
}

function PostForm({
  initial,
  busy,
  onSave,
  onClose,
}: {
  initial?: BlogPost;
  busy: boolean;
  onSave: (
    p: Omit<BlogPost, 'id' | 'createdAt' | 'slug'>,
    id?: string
  ) => void;
  onClose: () => void;
}) {
  const [f, setF] = useState<PostFormState>({
    title: initial?.title || '',
    excerpt: initial?.excerpt || '',
    content: initial?.content || '',
    category: initial?.category || 'Guide',
    image: initial?.image || '',
    readTime: initial?.readTime || '5 min',
    date:
      initial?.date ||
      new Date().toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      }),
  });

  const set =
    (k: keyof PostFormState) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) =>
      setF((prev) => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        title: f.title.trim(),
        excerpt: f.excerpt.trim(),
        content: f.content.trim(),
        category: f.category,
        image: f.image.trim(),
        readTime: f.readTime.trim() || '5 min',
        date: f.date.trim(),
        published: true,
      },
      initial?.id
    );
  };

  return (
    <Modal title={initial ? 'Edit post' : 'New post'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Title">
          <input
            required
            className={inputCls}
            value={f.title}
            onChange={set('title')}
            placeholder="Post title"
          />
        </Field>
        <Field label="Excerpt">
          <textarea
            required
            rows={2}
            className={inputCls}
            value={f.excerpt}
            onChange={set('excerpt')}
            placeholder="One-line summary"
          />
        </Field>
        <Field label="Content">
          <textarea
            required
            rows={6}
            className={inputCls}
            value={f.content}
            onChange={set('content')}
            placeholder="Write the full post. Separate paragraphs with blank lines."
          />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Category">
            <select
              className={inputCls}
              value={f.category}
              onChange={set('category')}
            >
              {['Guide', 'Design', 'Backend', 'Notes'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Read time">
            <input
              className={inputCls}
              value={f.readTime}
              onChange={set('readTime')}
              placeholder="5 min"
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Date">
            <input
              className={inputCls}
              value={f.date}
              onChange={set('date')}
              placeholder="Jan 2026"
            />
          </Field>
          <Field label="Image URL (optional)">
            <input
              className={inputCls}
              value={f.image}
              onChange={set('image')}
              placeholder="https://…"
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Btn type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save post'}
          </Btn>
          <Btn kind="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Btn>
        </div>
      </form>
    </Modal>
  );
}

/* ================= Row ================= */
function Row({
  title,
  meta,
  onEdit,
  onDelete,
}: {
  title: string;
  meta: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="group border-b border-white/12 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5"
    >
      <div className="flex-1 min-w-0">
        <p className="font-serif font-light text-xl text-[#ece9df] truncate group-hover:text-[#7c8fff] transition-colors">
          {title}
        </p>
        <p className="mono text-[10px] uppercase tracking-[.2em] text-[#a39d90] mt-0.5">
          {meta}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onEdit}
          className="min-h-[40px] px-4 rounded-full border border-white/15 mono text-[10px] uppercase tracking-[.2em] text-[#ece9df] hover:border-[#7c8fff] hover:text-[#7c8fff] transition-colors"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="min-h-[40px] px-4 rounded-full border border-white/15 mono text-[10px] uppercase tracking-[.2em] text-[#a39d90] hover:border-red-400 hover:text-red-300 transition-colors"
        >
          Delete
        </button>
      </div>
    </motion.div>
  );
}

/* ================= Sign-In Gate ================= */
function SignInScreen() {
  const { error, clearError } = useAuth();

  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center px-5 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md rounded-2xl border border-white/12 bg-white/[0.03] p-7 sm:p-9"
      >
        <p className="mono text-[10px] uppercase tracking-[.28em] text-[#a39d90] mb-3">
          Studio access
        </p>
        <h1 className="font-serif font-light italic text-4xl text-[#ece9df] mb-3">
          Sign in with Google
        </h1>
        <p className="text-sm text-[#a39d90] leading-relaxed mb-8">
          Authenticate with your Google account to manage projects and writing
          stored in Cloud Firestore.
        </p>

        <GoogleSignInButton theme="filled_black" />

        {error && (
          <div className="mt-5 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-200 flex items-start justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={clearError}
              className="mono uppercase text-[10px] text-red-300 shrink-0"
            >
              ✕
            </button>
          </div>
        )}

        <Link
          to="/"
          className="uslide mono text-[10px] uppercase tracking-[.24em] text-[#a39d90] hover:text-white inline-block mt-8"
        >
          ← Back to site
        </Link>
      </motion.div>
    </div>
  );
}

/* ================= Non-Admin Notice ================= */
function NonAdminScreen() {
  const { user, signOut } = useAuth();
  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/12 bg-white/[0.03] p-7 sm:p-9 space-y-6">
        <p className="mono text-[10px] uppercase tracking-[.28em] text-amber-300">
          Signed in · Read-only account
        </p>
        <div className="flex items-center gap-3.5">
          {user?.picture && (
            <img
              src={user.picture}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full border border-white/15"
            />
          )}
          <div className="min-w-0">
            <p className="font-medium text-[#ece9df] truncate">{user?.name}</p>
            <p className="text-xs text-[#a39d90] truncate">{user?.email}</p>
          </div>
        </div>
        <p className="text-sm text-[#a39d90] leading-relaxed">
          Your Google account is signed in, but it does not have admin write
          permissions for this portfolio. Ask the site owner to add your email
          to <code className="mono text-xs text-[#ece9df]">ADMIN_EMAILS</code>.
        </p>
        <div className="flex flex-wrap gap-3">
          <Btn kind="ghost" onClick={signOut}>
            Sign out
          </Btn>
          <Link
            to="/"
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[#ece9df] text-[#12110e] mono text-[11px] uppercase tracking-[.2em]"
          >
            Back to site
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ================= Dashboard ================= */
type Tab = 'projects' | 'writing';

function Dashboard({ token }: { token: string }) {
  const { user, signOut } = useAuth();
  const [tab, setTab] = useState<Tab>('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [storage, setStorage] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState('');
  const [editingP, setEditingP] = useState<Project | null | undefined>(undefined);
  const [editingB, setEditingB] = useState<BlogPost | null | undefined>(undefined);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [toast, setToast] = useState('');

  const flash = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2500);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchProjects(),
      fetchBlogs(),
      fetch(`${API_BASE}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([projList, blogList, stats]) => {
        if (!active) return;
        setProjects(projList);
        setPosts(blogList);
        if (stats && typeof stats.storage === 'string') {
          setStorage(stats.storage);
        }
      })
      .catch((e) => {
        if (active) {
          setApiError(e instanceof Error ? e.message : 'Failed to load data');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleSaveProject = async (
    payload: Omit<Project, 'id' | 'createdAt'>,
    id?: string
  ) => {
    setSaving(true);
    setApiError('');
    try {
      if (id) {
        const updated = await updateProject(token, id, payload);
        setProjects((prev) => prev.map((x) => (x.id === id ? updated : x)));
        flash('Project updated');
      } else {
        const created = await createProject(token, payload);
        setProjects((prev) => [created, ...prev]);
        flash('Project created');
      }
      setEditingP(undefined);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (p: Project) => {
    setApiError('');
    try {
      await deleteProject(token, p.id);
      setProjects((prev) => prev.filter((x) => x.id !== p.id));
      flash('Project deleted');
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Failed to delete project');
    }
  };

  const handleSavePost = async (
    payload: Omit<BlogPost, 'id' | 'createdAt' | 'slug'>,
    id?: string
  ) => {
    setSaving(true);
    setApiError('');
    try {
      if (id) {
        const updated = await updateBlog(token, id, payload);
        setPosts((prev) => prev.map((x) => (x.id === id ? updated : x)));
        flash('Post updated');
      } else {
        const created = await createBlog(token, payload);
        setPosts((prev) => [created, ...prev]);
        flash('Post created');
      }
      setEditingB(undefined);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePost = async (b: BlogPost) => {
    setApiError('');
    try {
      await deleteBlog(token, b.id);
      setPosts((prev) => prev.filter((x) => x.id !== b.id));
      flash('Post deleted');
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Failed to delete post');
    }
  };

  return (
    <div className="pt-10 md:pt-14 pb-20 md:pb-24 max-w-[960px] mx-auto px-5 sm:px-6 min-h-[calc(100vh-8rem)]">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/12 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="font-serif font-light italic text-3xl sm:text-4xl text-[#ece9df]">
              Studio desk
            </h1>
            {storage && (
              <span className="mono text-[10px] uppercase tracking-[.2em] px-2.5 py-1 rounded-full border border-[#7c8fff]/40 text-[#7c8fff]">
                {storage}
              </span>
            )}
          </div>
          <p className="mono text-[11px] uppercase tracking-[.22em] text-[#a39d90]">
            Signed in as {user?.email}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user?.picture && (
            <img
              src={user.picture}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full border border-white/15"
            />
          )}
          <Btn kind="ghost" onClick={signOut}>
            Sign out
          </Btn>
        </div>
      </div>

      {apiError && (
        <div className="mb-6 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200 flex items-center justify-between gap-3">
          <span>{apiError}</span>
          <button
            type="button"
            onClick={() => setApiError('')}
            className="mono text-xs text-red-300"
          >
            ✕
          </button>
        </div>
      )}

      {/* Tabs + Add action */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex gap-6 mono text-[11px] uppercase tracking-[.24em]">
          {(['projects', 'writing'] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`min-h-[44px] pb-1 border-b-2 transition-colors ${
                tab === t
                  ? 'border-[#7c8fff] text-white'
                  : 'border-transparent text-[#a39d90] hover:text-white'
              }`}
            >
              {t === 'projects'
                ? `Projects (${projects.length})`
                : `Writing (${posts.length})`}
            </button>
          ))}
        </div>

        {tab === 'projects' ? (
          <Btn onClick={() => setEditingP(null)}>+ New project</Btn>
        ) : (
          <Btn onClick={() => setEditingB(null)}>+ New post</Btn>
        )}
      </div>

      {/* Lists */}
      {loading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-16 rounded-xl bg-white/[0.04] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          {tab === 'projects' &&
            projects.map((p) => (
              <Row
                key={p.id}
                title={p.title}
                meta={`${p.category} · ${p.year}${p.featured ? ' · featured' : ''}`}
                onEdit={() => setEditingP(p)}
                onDelete={() => handleDeleteProject(p)}
              />
            ))}
          {tab === 'writing' &&
            posts.map((b) => (
              <Row
                key={b.id}
                title={b.title}
                meta={`${b.category} · ${b.date || 'Draft'}`}
                onEdit={() => setEditingB(b)}
                onDelete={() => handleDeletePost(b)}
              />
            ))}
        </AnimatePresence>
      )}

      {!loading &&
        (tab === 'projects' ? projects.length === 0 : posts.length === 0) && (
          <p className="font-serif italic text-[#a39d90] text-lg py-16 text-center">
            Nothing here yet — add the first one.
          </p>
        )}

      {/* Modals */}
      <AnimatePresence>
        {editingP !== undefined && (
          <ProjectForm
            key="pf"
            initial={editingP ?? undefined}
            busy={saving}
            onSave={handleSaveProject}
            onClose={() => setEditingP(undefined)}
          />
        )}
        {editingB !== undefined && (
          <PostForm
            key="bf"
            initial={editingB ?? undefined}
            busy={saving}
            onSave={handleSavePost}
            onClose={() => setEditingB(undefined)}
          />
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#ece9df] text-[#12110e] mono text-[11px] uppercase tracking-[.22em] px-6 py-3 rounded-full shadow-xl z-[90]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Admin() {
  const { user, token } = useAuth();

  if (!token || !user) return <SignInScreen />;
  if (!user.isAdmin) return <NonAdminScreen />;
  return <Dashboard key={token} token={token} />;
}
