import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Loader2,
  LogOut,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from '../components/GoogleSignInButton';
import {
  BracketButton,
  CurtainReveal,
} from '../components/SwissPrimitives';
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
  type BlogPayload,
  type BlogPost,
  type Project,
  type ProjectPayload,
} from '../lib/api';

/* ============================================================================
 * Helpers — Admin Image Upload & Telemetry Types
 * ========================================================================== */
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB backend limit

async function uploadAdminImage(token: string, file: File): Promise<string> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image exceeds 5MB limit');
  }
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/admin/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const text = await res.text();
  let data: Record<string, unknown> | null = null;
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = { error: text };
    }
  }

  if (!res.ok) {
    const errMsg =
      data && typeof data.error === 'string'
        ? data.error
        : `Upload failed (${res.status})`;
    throw new Error(errMsg);
  }

  if (!data || typeof data.url !== 'string' || !data.url) {
    throw new Error('Server did not return an uploaded image URL');
  }

  return data.url;
}

interface AdminStats {
  projects: number;
  blogs: number;
  storage: string;
}

/* ============================================================================
 * Brutalist 0px Form Primitives
 * ========================================================================== */
const inputCls =
  'w-full min-h-[44px] bg-bone border border-ink/35 px-3.5 py-2.5 text-sm text-ink placeholder:text-ash outline-none focus:border-signal focus:ring-1 focus:ring-signal/40 focus:bg-white/70 transition-colors';

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-graphite">
          {label}
          {required && <span className="text-signal ml-1">*</span>}
        </span>
        {hint && (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ash">
            {hint}
          </span>
        )}
      </div>
      {children}
    </label>
  );
}

function BrutalistToggle({
  checked,
  onChange,
  label,
  description,
  onLabel = 'ON',
  offLabel = 'OFF',
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  onLabel?: string;
  offLabel?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full min-h-[52px] border border-ink/35 bg-putty/40 px-4 py-3 flex items-center justify-between gap-4 text-left hover:border-ink transition-colors cursor-pointer"
    >
      <div className="min-w-0">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink font-medium">
          {label}
        </p>
        {description && (
          <p className="text-xs text-graphite mt-0.5">{description}</p>
        )}
      </div>
      <span
        className={`shrink-0 inline-flex items-center justify-center min-w-[74px] min-h-[32px] px-2.5 border font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
          checked
            ? 'bg-ink text-bone border-ink'
            : 'bg-bone text-graphite border-ink/35'
        }`}
      >
        {checked ? (
          <span>
            <span className="text-signal">[</span> {onLabel}{' '}
            <span className="text-signal">]</span>
          </span>
        ) : (
          `[ ${offLabel} ]`
        )}
      </span>
    </button>
  );
}

function ImageUploadField({
  token,
  value,
  onChange,
  onToast,
  label = 'COVER PLATE',
}: {
  token: string;
  value: string;
  onChange: (url: string) => void;
  onToast: (kind: 'success' | 'error', msg: string) => void;
  label?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAdminImage(token, file);
      onChange(url);
      onToast('success', 'IMAGE UPLOADED TO SERVER');
    } catch (err) {
      onToast(
        'error',
        err instanceof Error ? err.message : 'Image upload failed'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-graphite">
          {label}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ash">
          URL OR UPLOAD (MAX 5MB)
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          className={inputCls}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or /uploads/..."
        />
        <input
          ref={fileRef}
          type="file"
          accept=".jpg,.jpeg,.png,.gif,.webp,.svg,image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 border border-ink bg-ink text-bone hover:bg-signal hover:border-signal font-mono text-[11px] uppercase tracking-[0.16em] shrink-0 transition-colors disabled:opacity-50 cursor-pointer"
        >
          {uploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              UPLOADING
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5" />
              UPLOAD
            </>
          )}
        </button>
      </div>

      {value && (
        <div className="relative border border-ink bg-putty h-32 overflow-hidden">
          <img
            src={value}
            alt="Uploaded preview"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Remove image"
            className="absolute top-2 right-2 min-h-[36px] min-w-[36px] bg-ink text-bone hover:bg-signal flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * Sharp 0px Editorial Modal / Drawer
 * ========================================================================== */
function EditorialModal({
  title,
  kicker,
  onClose,
  children,
}: {
  title: string;
  kicker: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[90] bg-ink/75 flex items-end sm:items-center justify-center p-0 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto bg-bone border border-ink shadow-[8px_8px_0_#111110] text-ink"
      >
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-ink text-bone border-b border-ink">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-signal">
              {kicker}
            </p>
            <h2 className="swiss-display text-xl sm:text-2xl uppercase truncate mt-0.5">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] px-3.5 border border-bone/30 hover:border-signal hover:bg-signal text-bone font-mono text-[11px] uppercase tracking-[0.16em] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            CLOSE
          </button>
        </div>

        <div className="p-5 sm:p-7">{children}</div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Project Create / Edit Modal
 * ========================================================================== */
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

const PROJECT_CATEGORIES = [
  'Web App',
  'Mobile App',
  'Dashboard',
  'Automation',
  'Tooling',
  'AI / ML',
  'Systems',
];

function ProjectModal({
  token,
  initial,
  busy,
  onSave,
  onClose,
  onToast,
}: {
  token: string;
  initial?: Project;
  busy: boolean;
  onSave: (payload: ProjectPayload, id?: string) => void;
  onClose: () => void;
  onToast: (kind: 'success' | 'error', msg: string) => void;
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

  const parsedTech = useMemo(
    () => normalizeTechStack(f.techStackText),
    [f.techStackText]
  );

  const set =
    (k: keyof ProjectFormState) =>
    (
      e: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) =>
      setF((prev) => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = (e: FormEvent) => {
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

  const categoryOptions = PROJECT_CATEGORIES.includes(f.category)
    ? PROJECT_CATEGORIES
    : [f.category, ...PROJECT_CATEGORIES];

  return (
    <EditorialModal
      title={initial ? 'Edit Project' : 'New Project'}
      kicker="01 // PORTFOLIO REGISTRY"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="PROJECT TITLE" required>
          <input
            required
            className={inputCls}
            value={f.title}
            onChange={set('title')}
            placeholder="Project name"
          />
        </Field>

        <Field label="DESCRIPTION" required>
          <textarea
            required
            rows={3}
            className={inputCls}
            value={f.description}
            onChange={set('description')}
            placeholder="What it builds, concisely and honestly"
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="CATEGORY" required>
            <select
              className={inputCls}
              value={f.category}
              onChange={set('category')}
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>

          <Field label="YEAR">
            <input
              className={inputCls}
              value={f.year}
              onChange={set('year')}
              placeholder="2026"
            />
          </Field>
        </div>

        <Field
          label="TECH STACK (COMMA SEPARATED)"
          hint={`${parsedTech.length} TAGS`}
        >
          <input
            className={inputCls}
            value={f.techStackText}
            onChange={set('techStackText')}
            placeholder="Go, React, TypeScript, Firestore, Cloud Run"
          />
          {parsedTech.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {parsedTech.map((tag) => (
                <span
                  key={tag}
                  className="inline-block border border-ink/30 bg-putty px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </Field>

        <ImageUploadField
          token={token}
          value={f.image}
          onChange={(url) => setF((prev) => ({ ...prev, image: url }))}
          onToast={onToast}
          label="PROJECT PLATE IMAGE"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="LIVE DEMO URL">
            <input
              className={inputCls}
              value={f.link}
              onChange={set('link')}
              placeholder="https://..."
            />
          </Field>
          <Field label="GITHUB REPOSITORY">
            <input
              className={inputCls}
              value={f.github}
              onChange={set('github')}
              placeholder="https://github.com/..."
            />
          </Field>
        </div>

        <BrutalistToggle
          checked={f.featured}
          onChange={(next) => setF((prev) => ({ ...prev, featured: next }))}
          label="Feature on Home Index"
          description="Display in the primary Selected Works ledger"
          onLabel="FEATURED"
          offLabel="STANDARD"
        />

        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-rule">
          <BracketButton
            variant="outline"
            size="md"
            disabled={busy}
            onClick={onClose}
          >
            CANCEL
          </BracketButton>
          <BracketButton type="submit" variant="ink" size="md" disabled={busy}>
            {busy ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                SAVING
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                {initial ? 'UPDATE PROJECT' : 'CREATE PROJECT'}
              </>
            )}
          </BracketButton>
        </div>
      </form>
    </EditorialModal>
  );
}

/* ============================================================================
 * Blog Post Create / Edit Modal
 * ========================================================================== */
interface PostFormState {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image: string;
  readTime: string;
  date: string;
  published: boolean;
}

const BLOG_CATEGORIES = [
  'Guide',
  'Design',
  'Backend',
  'Architecture',
  'Engineering',
  'Notes',
];

function PostModal({
  token,
  initial,
  busy,
  onSave,
  onClose,
  onToast,
}: {
  token: string;
  initial?: BlogPost;
  busy: boolean;
  onSave: (payload: BlogPayload, id?: string) => void;
  onClose: () => void;
  onToast: (kind: 'success' | 'error', msg: string) => void;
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
    published: initial ? initial.published !== false : true,
  });

  const wordStats = useMemo(() => {
    const words = f.content.trim() ? f.content.trim().split(/\s+/).length : 0;
    const mins = Math.max(1, Math.ceil(words / 200));
    return { words, mins };
  }, [f.content]);

  const set =
    (k: keyof PostFormState) =>
    (
      e: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) =>
      setF((prev) => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(
      {
        title: f.title.trim(),
        excerpt: f.excerpt.trim(),
        content: f.content.trim(),
        category: f.category,
        image: f.image.trim(),
        readTime: f.readTime.trim() || `${wordStats.mins} min`,
        date: f.date.trim(),
        published: f.published,
      },
      initial?.id
    );
  };

  const categoryOptions = BLOG_CATEGORIES.includes(f.category)
    ? BLOG_CATEGORIES
    : [f.category, ...BLOG_CATEGORIES];

  return (
    <EditorialModal
      title={initial ? 'Edit Issue' : 'New Issue'}
      kicker="02 // JOURNAL PUBLISHER"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="HEADLINE" required>
          <input
            required
            className={inputCls}
            value={f.title}
            onChange={set('title')}
            placeholder="Monograph title"
          />
        </Field>

        <Field label="EXCERPT" required>
          <textarea
            required
            rows={2}
            className={inputCls}
            value={f.excerpt}
            onChange={set('excerpt')}
            placeholder="One-sentence abstract for the journal index"
          />
        </Field>

        <Field
          label="CONTENT"
          required
          hint={`${wordStats.words} WORDS · ~${wordStats.mins} MIN`}
        >
          <textarea
            required
            rows={8}
            className={`${inputCls} font-mono text-[13px] leading-relaxed`}
            value={f.content}
            onChange={set('content')}
            placeholder="Write the full essay. Separate paragraphs with blank lines. Supports ## headings, > pull-quotes, and `inline code`."
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="CATEGORY">
            <select
              className={inputCls}
              value={f.category}
              onChange={set('category')}
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>

          <Field label="READ TIME">
            <input
              className={inputCls}
              value={f.readTime}
              onChange={set('readTime')}
              placeholder={`${wordStats.mins} min`}
            />
          </Field>

          <Field label="DATE">
            <input
              className={inputCls}
              value={f.date}
              onChange={set('date')}
              placeholder="Jan 2026"
            />
          </Field>
        </div>

        <ImageUploadField
          token={token}
          value={f.image}
          onChange={(url) => setF((prev) => ({ ...prev, image: url }))}
          onToast={onToast}
          label="COVER PLATE (OPTIONAL)"
        />

        <BrutalistToggle
          checked={f.published}
          onChange={(next) => setF((prev) => ({ ...prev, published: next }))}
          label="Publish Status"
          description="Make this essay publicly readable in the Journal"
          onLabel="LIVE"
          offLabel="DRAFT"
        />

        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-rule">
          <BracketButton
            variant="outline"
            size="md"
            disabled={busy}
            onClick={onClose}
          >
            CANCEL
          </BracketButton>
          <BracketButton type="submit" variant="ink" size="md" disabled={busy}>
            {busy ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                SAVING
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                {initial ? 'UPDATE ISSUE' : 'PUBLISH ISSUE'}
              </>
            )}
          </BracketButton>
        </div>
      </form>
    </EditorialModal>
  );
}

/* ============================================================================
 * Hairline Ledger Row (44px+ Mobile Touch Targets + Inline Confirmation)
 * ========================================================================== */
function LedgerRow({
  index,
  title,
  subtitle,
  image,
  tags,
  previewHref,
  serifTitle = false,
  onEdit,
  onDelete,
  deleting,
}: {
  index: number;
  title: string;
  subtitle?: string;
  image?: string;
  tags: { label: string; accent?: boolean }[];
  previewHref?: string;
  serifTitle?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  deleting?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="border-b border-rule bg-bone/[0.92] py-4 sm:py-5 px-3 sm:px-5 hover:bg-putty/90 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
        <span className="font-mono text-xs tracking-[0.18em] text-ash pt-1 sm:pt-0 w-7 shrink-0">
          {String(index + 1).padStart(2, '0')}
        </span>

        {image && (
          <div className="hidden sm:block w-16 h-12 border border-ink/30 bg-putty overflow-hidden shrink-0">
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover grayscale contrast-110"
            />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            {tags.map((t, i) => (
              <span
                key={`${t.label}-${i}`}
                className={`inline-block border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] ${
                  t.accent
                    ? 'border-signal text-signal'
                    : 'border-rule text-graphite'
                }`}
              >
                {t.label}
              </span>
            ))}
          </div>

          <h3
            className={`${
              serifTitle
                ? 'swiss-serif text-2xl sm:text-[1.7rem]'
                : 'font-display font-bold tracking-tight text-lg sm:text-xl'
            } text-ink truncate`}
          >
            {title}
          </h3>

          {subtitle && (
            <p className="text-xs sm:text-sm text-graphite line-clamp-1 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Action Controls — strictly >= 44px touch targets */}
      <div className="flex flex-wrap items-center gap-2 shrink-0 pl-0 sm:pl-10 lg:pl-0">
        {previewHref && (
          <Link
            to={previewHref}
            aria-label={`View ${title}`}
            className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3.5 border border-rule bg-bone hover:border-ink hover:bg-ink hover:text-bone font-mono text-[11px] uppercase tracking-[0.14em] text-graphite transition-colors"
          >
            VIEW
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        )}

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center justify-center min-h-[44px] px-4 border border-ink bg-bone hover:bg-ink hover:text-bone font-mono text-[11px] uppercase tracking-[0.15em] text-ink transition-colors cursor-pointer"
        >
          [ EDIT ]
        </button>

        {confirming ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              disabled={deleting}
              onClick={() => {
                setConfirming(false);
                onDelete();
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 border border-signal bg-signal text-bone hover:bg-ink hover:border-ink font-mono text-[11px] uppercase tracking-[0.15em] transition-colors cursor-pointer disabled:opacity-50"
            >
              {deleting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                'CONFIRM'
              )}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="inline-flex items-center justify-center min-h-[44px] px-3 border border-rule bg-bone text-graphite hover:border-ink hover:text-ink font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer"
            >
              NO
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex items-center justify-center min-h-[44px] px-4 border border-rule bg-bone hover:border-signal hover:text-signal font-mono text-[11px] uppercase tracking-[0.15em] text-graphite transition-colors cursor-pointer"
          >
            [ DELETE ]
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * Unauthenticated Sign-In Gate
 * ========================================================================== */
function SignInScreen() {
  const { error, clearError } = useAuth();

  return (
    <div className="relative min-h-[calc(100svh-3.5rem)] overflow-x-clip bg-transparent flex items-center justify-center px-4 py-12">
      <div className="relative z-10 w-full max-w-md border border-ink bg-bone/[0.95] shadow-[6px_6px_0_#111110]">
        <div className="bg-ink text-bone px-5 py-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block w-1.5 h-1.5 bg-signal" />
            EDITORIAL DESK // GATE
          </span>
          <span className="text-bone/70">OAUTH 2.0</span>
        </div>

        <div className="p-6 sm:p-8">
          <p className="swiss-meta text-signal mb-2">ADMINISTRATION</p>
          <h1 className="swiss-serif text-4xl sm:text-5xl text-ink mb-3">
            Sign in with Google
          </h1>
          <p className="text-sm text-graphite leading-relaxed mb-7">
            Authenticate with your authorized Google account to manage portfolio
            entries, journal monographs, and Cloud Firestore storage.
          </p>

          <div className="py-1">
            <GoogleSignInButton theme="outline" />
          </div>

          {error && (
            <div className="mt-5 border border-signal bg-putty px-4 py-3 text-xs text-ink flex items-start justify-between gap-3">
              <div className="flex items-start gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 text-signal shrink-0 mt-0.5" />
                <span className="break-words">{error}</span>
              </div>
              <button
                type="button"
                onClick={clearError}
                aria-label="Dismiss error"
                className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center text-ink hover:text-signal shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="mt-8 pt-5 border-t border-rule flex items-center justify-between gap-3">
            <Link
              to="/"
              className="swiss-link inline-flex items-center gap-1.5 min-h-[44px] font-mono text-[11px] uppercase tracking-[0.18em] text-graphite hover:text-ink"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              BACK TO SITE
            </Link>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash">
              JWT SESSION
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Non-Admin Access Notice (Signed in without admin privileges)
 * ========================================================================== */
function NonAdminScreen() {
  const { user, signOut } = useAuth();

  return (
    <div className="relative min-h-[calc(100svh-3.5rem)] overflow-x-clip bg-transparent flex items-center justify-center px-4 py-12">
      <div className="relative z-10 w-full max-w-md border border-ink bg-bone/[0.95] shadow-[6px_6px_0_#111110]">
        <div className="bg-ink text-bone px-5 py-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
          <span>ACCESS RESTRICTED</span>
          <span className="text-signal">READ-ONLY</span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3.5 p-3.5 border border-rule bg-putty/55">
            {user?.picture ? (
              <img
                src={user.picture}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-11 h-11 border border-ink shrink-0"
              />
            ) : (
              <div className="w-11 h-11 bg-ink text-bone flex items-center justify-center font-mono text-sm shrink-0">
                {(user?.name || 'U').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="font-medium text-ink truncate">{user?.name}</p>
              <p className="font-mono text-xs text-graphite truncate">
                {user?.email}
              </p>
            </div>
          </div>

          <p className="text-sm text-graphite leading-relaxed">
            Your Google account is signed in, but it does not have write
            permissions for this editorial desk. Add your email to{' '}
            <code className="font-mono text-xs px-1.5 py-0.5 bg-putty border border-rule text-ink">
              ADMIN_EMAILS
            </code>{' '}
            on the backend to grant access.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <BracketButton variant="outline" size="md" onClick={signOut}>
              <LogOut className="w-3.5 h-3.5" />
              SIGN OUT
            </BracketButton>
            <BracketButton to="/" variant="ink" size="md">
              BACK TO SITE
            </BracketButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Editorial Desk / Brutalist CMS Console Dashboard
 * ========================================================================== */
type Tab = 'projects' | 'writing';

interface ToastState {
  kind: 'success' | 'error';
  message: string;
}

function Dashboard({ token }: { token: string }) {
  const { user, signOut } = useAuth();
  const [tab, setTab] = useState<Tab>('projects');
  const [query, setQuery] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    projects: 0,
    blogs: 0,
    storage: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [apiError, setApiError] = useState('');
  const [editingP, setEditingP] = useState<Project | null | undefined>(
    undefined
  );
  const [editingB, setEditingB] = useState<BlogPost | null | undefined>(
    undefined
  );
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (kind: 'success' | 'error', message: string) => {
    setToast({ kind, message });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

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
      .then(([projList, blogList, statsData]) => {
        if (!active) return;
        setProjects(projList);
        setPosts(blogList);
        setStats({
          projects:
            statsData && typeof statsData.projects === 'number'
              ? statsData.projects
              : projList.length,
          blogs:
            statsData && typeof statsData.blogs === 'number'
              ? statsData.blogs
              : blogList.length,
          storage:
            statsData && typeof statsData.storage === 'string'
              ? statsData.storage
              : 'memory',
        });
      })
      .catch((e) => {
        if (active) {
          const msg =
            e instanceof Error ? e.message : 'Failed to load studio data';
          setApiError(msg);
          showToast('error', msg);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const featuredCount = useMemo(
    () => projects.filter((p) => p.featured).length,
    [projects]
  );
  const publishedCount = useMemo(
    () => posts.filter((b) => b.published !== false).length,
    [posts]
  );

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.year.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
    );
  }, [projects, query]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q)
    );
  }, [posts, query]);

  const handleSaveProject = async (payload: ProjectPayload, id?: string) => {
    setSaving(true);
    setApiError('');
    try {
      if (id) {
        const updated = await updateProject(token, id, payload);
        setProjects((prev) => prev.map((x) => (x.id === id ? updated : x)));
        showToast('success', 'PROJECT UPDATED');
      } else {
        const created = await createProject(token, payload);
        setProjects((prev) => [created, ...prev]);
        setStats((prev) => ({ ...prev, projects: prev.projects + 1 }));
        showToast('success', 'PROJECT CREATED');
      }
      setEditingP(undefined);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to save project';
      setApiError(msg);
      showToast('error', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (p: Project) => {
    setDeletingId(p.id);
    setApiError('');
    try {
      await deleteProject(token, p.id);
      setProjects((prev) => prev.filter((x) => x.id !== p.id));
      setStats((prev) => ({
        ...prev,
        projects: Math.max(0, prev.projects - 1),
      }));
      showToast('success', `DELETED "${p.title}"`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to delete project';
      setApiError(msg);
      showToast('error', msg);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSavePost = async (payload: BlogPayload, id?: string) => {
    setSaving(true);
    setApiError('');
    try {
      if (id) {
        const updated = await updateBlog(token, id, payload);
        setPosts((prev) => prev.map((x) => (x.id === id ? updated : x)));
        showToast('success', 'ISSUE UPDATED');
      } else {
        const created = await createBlog(token, payload);
        setPosts((prev) => [created, ...prev]);
        setStats((prev) => ({ ...prev, blogs: prev.blogs + 1 }));
        showToast('success', 'ISSUE PUBLISHED');
      }
      setEditingB(undefined);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to save issue';
      setApiError(msg);
      showToast('error', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePost = async (b: BlogPost) => {
    setDeletingId(b.id);
    setApiError('');
    try {
      await deleteBlog(token, b.id);
      setPosts((prev) => prev.filter((x) => x.id !== b.id));
      setStats((prev) => ({ ...prev, blogs: Math.max(0, prev.blogs - 1) }));
      showToast('success', `DELETED "${b.title}"`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to delete issue';
      setApiError(msg);
      showToast('error', msg);
    } finally {
      setDeletingId(null);
    }
  };

  const isFirestore = stats.storage.toLowerCase() === 'firestore';

  return (
    <div className="min-h-screen bg-transparent text-ink overflow-x-clip">
      {/* Masthead + 3-Column Structural Telemetry Bar */}
      <section className="relative overflow-hidden border-b border-ink bg-transparent">
        <div className="relative z-10 container-swiss pt-6 sm:pt-8 pb-8 sm:pb-10">
          {/* Top Ledger Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 border border-rule bg-bone/85 swiss-meta">
            <span className="text-ink font-medium">
              <span className="text-signal">[</span> EDITORIAL DESK // CMS
              CONSOLE <span className="text-signal">]</span>
            </span>
            <span className="text-ink/80">
              OPERATOR: {user?.email || 'ADMIN'}
            </span>
          </div>

          {/* Title & Operator Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 py-7 sm:py-9">
            <div>
              <CurtainReveal
                as="h1"
                immediate
                className="swiss-display text-[clamp(2.5rem,6.5vw,5.25rem)] uppercase text-ink"
              >
                STUDIO{' '}
                <span className="swiss-serif italic font-normal lowercase">
                  desk
                </span>
              </CurtainReveal>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 border border-ink bg-bone/[0.95] px-3 py-2 min-w-0 max-w-full">
                {user?.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 border border-ink shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 bg-ink text-bone flex items-center justify-center font-mono text-xs shrink-0">
                    {(user?.name || 'A').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 pr-1">
                  <p className="text-xs font-medium text-ink truncate">
                    {user?.name || 'Admin'}
                  </p>
                  <p className="font-mono text-[10px] text-graphite truncate">
                    {user?.email}
                  </p>
                </div>
              </div>

              <BracketButton variant="outline" size="md" onClick={signOut}>
                <LogOut className="w-3.5 h-3.5" />
                SIGN OUT
              </BracketButton>
            </div>
          </div>

          {/* Stark 1px 3-Column Telemetry Bar from /api/admin/stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 border border-ink bg-bone/[0.95] shadow-[6px_6px_0_#111110]">
            <div className="p-5 sm:p-6 border-b sm:border-b-0 sm:border-r border-ink">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash mb-2">
                01 // PROJECTS
              </p>
              <div className="flex items-baseline justify-between gap-3">
                <span className="swiss-display text-4xl sm:text-5xl text-ink">
                  {String(stats.projects).padStart(2, '0')}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-graphite">
                  {featuredCount} FEATURED
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6 border-b sm:border-b-0 sm:border-r border-ink">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash mb-2">
                02 // JOURNAL ISSUES
              </p>
              <div className="flex items-baseline justify-between gap-3">
                <span className="swiss-display text-4xl sm:text-5xl text-ink">
                  {String(stats.blogs).padStart(2, '0')}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-graphite">
                  {publishedCount} PUBLISHED
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash mb-2">
                03 // STORAGE ENGINE
              </p>
              <div className="flex items-baseline justify-between gap-3">
                <span className="swiss-display text-2xl sm:text-3xl uppercase text-ink flex items-center gap-2">
                  <span
                    className={`inline-block w-2.5 h-2.5 ${
                      isFirestore ? 'bg-ink' : 'bg-signal'
                    }`}
                  />
                  {stats.storage || (loading ? 'SYNCING' : 'MEMORY')}
                </span>
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                    isFirestore ? 'text-graphite' : 'text-signal'
                  }`}
                >
                  {isFirestore ? 'CLOUD PERSISTENT' : 'LOCAL VOLATILE'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main CMS Workspace */}
      <section className="container-swiss py-8 sm:py-10 pb-24">
        {/* Inline API Error Notice */}
        {apiError && (
          <div className="mb-6 border border-signal bg-putty px-4 py-3.5 text-sm text-ink flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <AlertCircle className="w-4 h-4 text-signal shrink-0" />
              <span className="break-words">{apiError}</span>
            </div>
            <button
              type="button"
              onClick={() => setApiError('')}
              aria-label="Dismiss error"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-ink hover:text-signal cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Sharp 0px Tab Bar + Search + Create CTA */}
        <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-4 border-y border-ink bg-bone mb-6">
          <div
            role="tablist"
            aria-label="Editorial desk sections"
            className="flex flex-wrap items-stretch"
          >
            {(
              [
                {
                  id: 'projects',
                  num: '01',
                  label: 'PROJECTS',
                  count: projects.length,
                },
                {
                  id: 'writing',
                  num: '02',
                  label: 'JOURNAL',
                  count: posts.length,
                },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setTab(item.id);
                    setQuery('');
                  }}
                  className={`relative min-h-[48px] px-4 sm:px-6 border-r border-rule font-mono text-[11px] uppercase tracking-[0.16em] transition-colors cursor-pointer inline-flex items-center gap-2 ${
                    active
                      ? 'bg-ink text-bone font-medium'
                      : 'bg-transparent text-graphite hover:bg-putty/80 hover:text-ink'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-signal"
                    />
                  )}
                  <span className={active ? 'text-signal' : 'text-ash'}>
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                  <span
                    className={`px-1.5 py-0.5 text-[10px] border ${
                      active
                        ? 'border-bone/25 text-bone'
                        : 'border-rule text-graphite'
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 py-2 lg:py-0">
            <div className="relative flex items-center sm:w-64 lg:border-l border-rule">
              <Search className="pointer-events-none absolute left-3.5 w-4 h-4 text-ash" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  tab === 'projects'
                    ? 'FILTER PROJECTS...'
                    : 'FILTER JOURNAL...'
                }
                aria-label="Filter items"
                className="w-full min-h-[44px] bg-transparent pl-10 pr-9 font-mono text-xs uppercase tracking-[0.14em] text-ink placeholder:text-ash outline-none focus:bg-putty/50 transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear filter"
                  className="absolute right-0 min-h-[44px] min-w-[40px] inline-flex items-center justify-center text-graphite hover:text-signal cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {tab === 'projects' ? (
              <BracketButton
                variant="signal"
                size="md"
                onClick={() => setEditingP(null)}
              >
                <Plus className="w-3.5 h-3.5" />
                NEW PROJECT
              </BracketButton>
            ) : (
              <BracketButton
                variant="signal"
                size="md"
                onClick={() => setEditingB(null)}
              >
                <Plus className="w-3.5 h-3.5" />
                NEW ISSUE
              </BracketButton>
            )}
          </div>
        </div>

        {/* Hairline Content Ledger */}
        {loading ? (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 bg-putty/70 border border-rule animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="border-t border-rule">
            {tab === 'projects' &&
              filteredProjects.map((p, idx) => (
                <LedgerRow
                  key={p.id}
                  index={idx}
                  title={p.title}
                  subtitle={
                    p.techStack.length > 0
                      ? p.techStack.join(' · ')
                      : p.description
                  }
                  image={p.image}
                  previewHref={`/projects/${p.id}`}
                  deleting={deletingId === p.id}
                  tags={[
                    { label: p.category },
                    { label: p.year || '2026' },
                    ...(p.featured
                      ? [{ label: 'FEATURED', accent: true }]
                      : []),
                  ]}
                  onEdit={() => setEditingP(p)}
                  onDelete={() => handleDeleteProject(p)}
                />
              ))}

            {tab === 'writing' &&
              filteredPosts.map((b, idx) => (
                <LedgerRow
                  key={b.id}
                  index={idx}
                  title={b.title}
                  subtitle={b.excerpt}
                  image={b.image}
                  serifTitle
                  previewHref={`/blog/${b.id}`}
                  deleting={deletingId === b.id}
                  tags={[
                    { label: b.category },
                    {
                      label: b.published !== false ? 'PUBLISHED' : 'DRAFT',
                      accent: b.published === false,
                    },
                    { label: `${b.date || '2026'} · ${b.readTime}` },
                  ]}
                  onEdit={() => setEditingB(b)}
                  onDelete={() => handleDeletePost(b)}
                />
              ))}

            {((tab === 'projects' && filteredProjects.length === 0) ||
              (tab === 'writing' && filteredPosts.length === 0)) && (
              <div className="border-b border-rule bg-bone/[0.92] py-14 text-center space-y-4">
                <p className="swiss-serif text-3xl text-ink">
                  {query
                    ? 'No matching ledger entries.'
                    : tab === 'projects'
                      ? 'No projects registered yet.'
                      : 'No journal issues yet.'}
                </p>
                <p className="text-sm text-graphite">
                  {query
                    ? 'Adjust your filter query to view other records.'
                    : tab === 'projects'
                      ? 'Add your first build to populate the portfolio index.'
                      : 'Publish your first monograph to populate the journal.'}
                </p>
                <div className="pt-2">
                  {query ? (
                    <BracketButton
                      variant="outline"
                      size="md"
                      onClick={() => setQuery('')}
                    >
                      CLEAR FILTER
                    </BracketButton>
                  ) : (
                    <BracketButton
                      variant="ink"
                      size="md"
                      onClick={() =>
                        tab === 'projects'
                          ? setEditingP(null)
                          : setEditingB(null)
                      }
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {tab === 'projects' ? 'ADD PROJECT' : 'ADD ISSUE'}
                    </BracketButton>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Sharp 0px Modals */}
      {editingP !== undefined && (
        <ProjectModal
          token={token}
          initial={editingP ?? undefined}
          busy={saving}
          onSave={handleSaveProject}
          onClose={() => setEditingP(undefined)}
          onToast={showToast}
        />
      )}
      {editingB !== undefined && (
        <PostModal
          token={token}
          initial={editingB ?? undefined}
          busy={saving}
          onSave={handleSavePost}
          onClose={() => setEditingB(undefined)}
          onToast={showToast}
        />
      )}

      {/* Crisp Ink / Signal Status Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] max-w-[calc(100vw-2rem)] flex items-center gap-3 px-5 py-3 border font-mono text-[11px] uppercase tracking-[0.16em] ${
            toast.kind === 'error'
              ? 'bg-signal text-bone border-ink'
              : 'bg-ink text-bone border-ink'
          }`}
        >
          <span
            className={`inline-block w-2 h-2 shrink-0 ${
              toast.kind === 'error' ? 'bg-bone' : 'bg-signal'
            }`}
          />
          <span className="truncate">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 text-bone/75 hover:text-bone cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * Page Export — Auth Gate -> Non-Admin Notice -> Editorial Desk Dashboard
 * ========================================================================== */
export default function Admin() {
  const { user, token } = useAuth();

  if (!token || !user) return <SignInScreen />;
  if (!user.isAdmin) return <NonAdminScreen />;
  return <Dashboard key={token} token={token} />;
}
