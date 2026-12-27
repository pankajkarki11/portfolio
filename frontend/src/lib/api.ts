export const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  year: string;
  techStack: string[];
  image: string;
  link?: string;
  github?: string;
  featured?: boolean;
  createdAt?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image?: string;
  author?: string;
  slug?: string;
  readTime: string;
  date: string;
  published?: boolean;
  createdAt?: string;
}

export interface AuthUser {
  email: string;
  name: string;
  picture?: string;
  isAdmin: boolean;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface AppConfig {
  googleClientId: string;
}

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: '1',
    title: 'Slack Motivator',
    description:
      'A production Slack bot that DMs motivation on schedule. Built with Socket Mode, Docker, and Redis — running 24/7 with zero babysitting.',
    category: 'Automation',
    year: '2026',
    techStack: ['TypeScript', 'Bolt', 'Redis', 'Docker'],
    image:
      'https://images.unsplash.com/photo-1611224923853-80b023f02d6d?w=1600&h=1000&fit=crop',
    github: 'https://github.com/pankajkarki11',
    featured: true,
  },
  {
    id: '2',
    title: 'Storefront',
    description:
      'Full-stack e-commerce platform with cart, checkout, and Stripe payments wired to a fast relational catalogue.',
    category: 'Web App',
    year: '2026',
    techStack: ['React', 'Node.js', 'PostgreSQL', 'Stripe'],
    image:
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1600&h=1000&fit=crop',
    featured: true,
  },
  {
    id: '3',
    title: 'This Dossier',
    description:
      'The site you are reading — editorial typography, fluid motion, a Go API, and Google Cloud Firestore behind it.',
    category: 'Web App',
    year: '2026',
    techStack: ['React', 'TypeScript', 'Go', 'Firestore', 'Cloud Run'],
    image:
      'https://images.unsplash.com/photo-1467232004584-a241de8b5d5d?w=1600&h=1000&fit=crop',
    featured: true,
  },
  {
    id: '4',
    title: 'Skyline',
    description:
      'Live weather intelligence — multi-day forecasts, interactive radar maps, and historical trend charts.',
    category: 'Dashboard',
    year: '2025',
    techStack: ['React', 'TypeScript', 'OpenWeather API', 'Chart.js'],
    image:
      'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=1600&h=1000&fit=crop',
    featured: true,
  },
];

export const FALLBACK_BLOGS: BlogPost[] = [
  {
    id: '1',
    title: 'React + TypeScript, properly',
    excerpt:
      'Set up a React project with TypeScript the way it deserves — strict, honest types from day one.',
    content:
      'React with TypeScript provides an excellent developer experience when configured with strict compiler flags.\n\nStart by enabling strict mode, avoiding `any`, and typing your API boundaries explicitly so runtime surprises are caught at compile time.\n\nKeep components small, separate data-fetching hooks from presentation, and let discriminated unions model loading, error, and ready states cleanly.',
    category: 'Guide',
    author: 'Pankaj Karki',
    date: 'Jan 2026',
    readTime: '5 min',
    published: true,
  },
  {
    id: '2',
    title: 'Utility-first CSS without the mess',
    excerpt:
      'Tailwind is a superpower — if you keep the discipline. Notes on keeping class lists sane.',
    content:
      'Utility-first CSS lets you iterate on layout and typography directly in markup without jumping between files.\n\nThe secret to keeping it maintainable is defining a tight design-token palette (surface, ink, muted text, hairline rules, and one accent) and extracting repeated primitives early.',
    category: 'Design',
    author: 'Pankaj Karki',
    date: 'Jan 2026',
    readTime: '7 min',
    published: true,
  },
  {
    id: '3',
    title: 'APIs that age well',
    excerpt:
      'Versioning, error shapes, pagination — decisions your future self will thank you for.',
    content:
      'A well-designed API outlives its first client. Consistent JSON field casing, predictable HTTP status codes, and clear error envelopes make debugging effortless.\n\nKeep handlers thin, validate payloads at the edge, and design your storage layer so migrations and cloud deployments stay boring.',
    category: 'Backend',
    author: 'Pankaj Karki',
    date: 'Dec 2025',
    readTime: '10 min',
    published: true,
  },
];

export function normalizeTechStack(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    return raw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export function normalizeProject(raw: Record<string, unknown>): Project {
  return {
    id: String(raw.id ?? raw.ID ?? ''),
    title: String(raw.title ?? ''),
    description: String(raw.description ?? ''),
    category: String(raw.category ?? 'Web App'),
    year: String(raw.year ?? '2026'),
    techStack: normalizeTechStack(raw.techStack),
    image:
      String(raw.image ?? '') ||
      'https://images.unsplash.com/photo-1467232004584-a241de8b5d5d?w=1600&h=1000&fit=crop',
    link: raw.link ? String(raw.link) : '',
    github: raw.github ? String(raw.github) : '',
    featured: Boolean(raw.featured),
    createdAt: raw.createdAt ? String(raw.createdAt) : undefined,
  };
}

export function normalizeBlog(raw: Record<string, unknown>): BlogPost {
  const content = String(raw.content ?? '');
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const computedRead = `${Math.max(1, Math.ceil(words / 200))} min`;
  return {
    id: String(raw.id ?? raw.ID ?? ''),
    title: String(raw.title ?? ''),
    excerpt: String(raw.excerpt ?? ''),
    content,
    category: String(raw.category ?? 'Notes'),
    image: raw.image ? String(raw.image) : '',
    author: raw.author ? String(raw.author) : 'Pankaj Karki',
    slug: raw.slug ? String(raw.slug) : undefined,
    readTime: String(raw.readTime || computedRead),
    date: String(raw.date || '2026'),
    published: raw.published !== false,
    createdAt: raw.createdAt ? String(raw.createdAt) : undefined,
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, init);
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }
  if (!res.ok) {
    const errMsg =
      data && typeof data === 'object' && 'error' in data
        ? String((data as { error: unknown }).error)
        : `Request failed (${res.status})`;
    throw new Error(errMsg);
  }
  return data as T;
}

export async function fetchConfig(): Promise<AppConfig> {
  try {
    const data = await request<Partial<AppConfig>>('/config');
    return {
      googleClientId:
        data.googleClientId || import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
    };
  } catch {
    return {
      googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
    };
  }
}

export async function fetchProjects(): Promise<Project[]> {
  const data = await request<Record<string, unknown>[]>('/projects');
  return Array.isArray(data) ? data.map(normalizeProject) : [];
}

export async function fetchProject(id: string): Promise<Project> {
  const data = await request<Record<string, unknown>>(
    `/projects/${encodeURIComponent(id)}`
  );
  return normalizeProject(data);
}

export async function fetchBlogs(): Promise<BlogPost[]> {
  const data = await request<Record<string, unknown>[]>('/blogs');
  return Array.isArray(data) ? data.map(normalizeBlog) : [];
}

export async function fetchBlog(id: string): Promise<BlogPost> {
  const data = await request<Record<string, unknown>>(
    `/blogs/${encodeURIComponent(id)}`
  );
  return normalizeBlog(data);
}

export async function loginWithGoogle(idToken: string): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
}

export async function fetchMe(token: string): Promise<AuthUser> {
  const data = await request<{ user: AuthUser }>('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.user;
}

export type ProjectPayload = Omit<Project, 'id' | 'createdAt'>;
export type BlogPayload = Omit<BlogPost, 'id' | 'createdAt' | 'slug' | 'date'> & {
  date?: string;
};

export async function createProject(
  token: string,
  payload: ProjectPayload
): Promise<Project> {
  const data = await request<Record<string, unknown>>('/admin/projects', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return normalizeProject(data);
}

export async function updateProject(
  token: string,
  id: string,
  payload: ProjectPayload
): Promise<Project> {
  const data = await request<Record<string, unknown>>(
    `/admin/projects/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    }
  );
  return normalizeProject(data);
}

export async function deleteProject(token: string, id: string): Promise<void> {
  await request(`/admin/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function createBlog(
  token: string,
  payload: BlogPayload
): Promise<BlogPost> {
  const data = await request<Record<string, unknown>>('/admin/blogs', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return normalizeBlog(data);
}

export async function updateBlog(
  token: string,
  id: string,
  payload: BlogPayload
): Promise<BlogPost> {
  const data = await request<Record<string, unknown>>(
    `/admin/blogs/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    }
  );
  return normalizeBlog(data);
}

export async function deleteBlog(token: string, id: string): Promise<void> {
  await request(`/admin/blogs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}
