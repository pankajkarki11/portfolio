import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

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

interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image: string;
  author?: string;
}

const defaultProjects: Project[] = [
  { id: 1, title: 'E-Commerce Platform', description: 'Full-featured online store with cart, checkout, and payment integration.', category: 'Web App', techStack: ['React', 'Node.js', 'PostgreSQL', 'Stripe'], image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop', featured: true },
  { id: 2, title: 'Task Manager App', description: 'Productivity app with drag-and-drop boards and team collaboration.', category: 'Mobile App', techStack: ['React Native', 'Firebase', 'Redux'], image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d6d?w=600&h=400&fit=crop', featured: true },
  { id: 3, title: 'Portfolio Website', description: 'Modern portfolio with animations, blog integration, and admin dashboard.', category: 'Web App', techStack: ['React', 'TailwindCSS', 'Golang'], image: 'https://images.unsplash.com/photo-1467232004584-a241de8b5d5d?w=600&h=400&fit=crop' },
];

const defaultBlogs: BlogPost[] = [
  { id: 1, title: 'Getting Started with React and TypeScript', excerpt: 'Learn how to set up a modern React project with TypeScript.', content: 'React with TypeScript provides excellent developer experience...', category: 'Tutorial', image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&h=400&fit=crop', author: 'Pankaj Karki' },
  { id: 2, title: 'Building Modern UIs with TailwindCSS', excerpt: 'Discover how to create beautiful interfaces using TailwindCSS.', content: 'TailwindCSS is a utility-first CSS framework...', category: 'Design', image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=600&h=400&fit=crop', author: 'Pankaj Karki' },
];

const categories = ['Web App', 'Mobile App', 'Dashboard'];
const blogCategories = ['Tutorial', 'Design', 'Backend', 'Animation'];

const sampleImages = [
  'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1611224923853-80b023f02d6d?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1467232004584-a241de8b5d5d?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1550439062-609e1531270e?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&h=400&fit=crop',
];

const loadFromStorage = <T,>(key: string, defaults: T[]): T[] => {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch {}
  return defaults;
};

const saveToStorage = <T,>(key: string, data: T[]): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
};

const convertToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export default function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('adminToken') !== null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [projects, setProjects] = useState<Project[]>(() => loadFromStorage('portfolio_projects', defaultProjects));
  const [blogs, setBlogs] = useState<BlogPost[]>(() => loadFromStorage('portfolio_blogs', defaultBlogs));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showModal, setShowModal] = useState(false);
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [showImagePicker, setShowImagePicker] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: 'pankajkarki805@gmail.com', password: '123456789' });
  const [projectForm, setProjectForm] = useState({ title: '', description: '', category: 'Web App', techStack: '', image: '', link: '', github: '', featured: false });
  const [blogForm, setBlogForm] = useState({ title: '', excerpt: '', content: '', category: 'Tutorial', image: '' });

  useEffect(() => saveToStorage('portfolio_projects', projects), [projects]);
  useEffect(() => saveToStorage('portfolio_blogs', blogs), [blogs]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'project' | 'blog') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const base64 = await convertToBase64(file);
      if (type === 'project') setProjectForm({ ...projectForm, image: base64 });
      else setBlogForm({ ...blogForm, image: base64 });
    } catch (err) {
      console.error('Image upload error:', err);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    if (loginForm.email === 'pankajkarki805@gmail.com' && loginForm.password === '123456789') {
      localStorage.setItem('adminToken', 'true');
      setIsLoggedIn(true);
      setIsLoading(false);
    } else {
      setError('Invalid credentials');
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProject: Project = {
      ...projectForm,
      id: editingProject?.id || Date.now(),
      techStack: projectForm.techStack.split(',').map(t => t.trim()),
    };
    if (editingProject) {
      setProjects(projects.map(p => p.id === editingProject.id ? newProject : p));
    } else {
      setProjects([newProject, ...projects]);
    }
    setShowModal(false);
    setEditingProject(null);
    setProjectForm({ title: '', description: '', category: 'Web App', techStack: '', image: '', link: '', github: '', featured: false });
  };

  const handleBlogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newBlog: BlogPost = {
      ...blogForm,
      id: editingBlog?.id || Date.now(),
      author: 'Pankaj Karki',
    };
    if (editingBlog) {
      setBlogs(blogs.map(b => b.id === editingBlog.id ? newBlog : b));
    } else {
      setBlogs([newBlog, ...blogs]);
    }
    setShowBlogModal(false);
    setEditingBlog(null);
    setBlogForm({ title: '', excerpt: '', content: '', category: 'Tutorial', image: '' });
  };

  const deleteProject = (id: number) => setProjects(projects.filter(p => p.id !== id));
  const deleteBlog = (id: number) => setBlogs(blogs.filter(b => b.id !== id));

  const editProject = (project: Project) => {
    setEditingProject(project);
    setProjectForm({
      title: project.title,
      description: project.description,
      category: project.category,
      techStack: project.techStack.join(', '),
      image: project.image,
      link: project.link || '',
      github: project.github || '',
      featured: !!project.featured,
    });
    setShowModal(true);
  };

  const editBlog = (blog: BlogPost) => {
    setEditingBlog(blog);
    setBlogForm(blog);
    setShowBlogModal(true);
  };

  const selectImage = (url: string) => {
    if (showImagePicker === 'project') setProjectForm({ ...projectForm, image: url });
    else setBlogForm({ ...blogForm, image: url });
    setShowImagePicker(null);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(180deg, #030712 0%, #0f0c29 100%)' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="text-center mb-8">
            <motion.div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.3) 0%, rgba(139,92,246,0.3) 100%)', border: '1px solid rgba(139,92,246,0.3)' }}>
              <span className="text-2xl">◈</span>
            </motion.div>
            <h1 className="text-2xl font-bold text-white">Admin Login</h1>
            <p className="text-blue-200/60 mt-2">Sign in to manage your portfolio</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4" style={{ background: 'rgba(30,41,59,0.5)', padding: '2rem', borderRadius: '1rem', border: '1px solid rgba(99,102,241,0.2)' }}>
            <div>
              <label className="block text-sm font-medium text-blue-200 mb-2">Email</label>
              <input type="email" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-200 mb-2">Password</label>
              <input type="password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-blue-500 focus:outline-none" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold">
              {isLoading ? 'Signing in...' : 'Sign In'}
            </motion.button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(180deg, #030712 0%, #0f0c29 100%)' }}>
      <nav className="sticky top-0 z-40 px-4 md:px-8 py-4" style={{ background: 'rgba(3,7,18,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(99,102,241,0.15)' }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.3) 0%, rgba(139,92,246,0.3) 100%)', border: '1px solid rgba(139,92,246,0.3)' }}>
              <span className="text-lg">◈</span>
            </motion.div>
            <span className="text-xl font-bold text-white">Admin<span className="text-blue-400">.panel</span></span>
          </div>
          <button onClick={handleLogout} className="text-blue-300 hover:text-blue-200 text-sm font-medium">Logout</button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-4 gap-2 mb-8 p-1 rounded-xl" style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(99,102,241,0.15)' }}>
          {['dashboard', 'projects', 'blogs', 'settings'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`py-3 px-4 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-blue-600 text-white' : 'text-blue-200/70 hover:text-white'}`}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { title: 'Total Projects', count: projects.length, icon: '📁', color: 'from-blue-500 to-cyan-500' },
              { title: 'Total Blogs', count: blogs.length, icon: '📝', color: 'from-violet-500 to-purple-500' },
              { title: 'Featured', count: projects.filter(p => p.featured).length, icon: '⭐', color: 'from-amber-500 to-orange-500' },
              { title: 'Categories', count: categories.length, icon: '🏷️', color: 'from-green-500 to-emerald-500' },
            ].map((stat, i) => (
              <motion.div key={stat.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="p-6 rounded-2xl" style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(99,102,241,0.2)' }}>
                <span className="text-3xl">{stat.icon}</span>
                <h3 className="text-3xl font-bold text-white mt-2">{stat.count}</h3>
                <p className="text-blue-200/60 text-sm">{stat.title}</p>
              </motion.div>
            ))}
          </motion.div>
        )}

        {activeTab === 'projects' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Projects</h2>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => { setEditingProject(null); setProjectForm({ title: '', description: '', category: 'Web App', techStack: '', image: '', link: '', github: '', featured: false }); setShowModal(true); }} className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium">
                + Add Project
              </motion.button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map(project => (
                <div key={project.id} className="rounded-2xl overflow-hidden" style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(99,102,241,0.2)' }}>
                  {project.image && <img src={project.image} alt={project.title} className="w-full h-40 object-cover" />}
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-white">{project.title}</h3>
                      {project.featured && <span className="text-amber-400 text-sm">★</span>}
                    </div>
                    <p className="text-blue-200/60 text-sm mb-3">{project.category}</p>
                    <div className="flex gap-2">
                      <button onClick={() => editProject(project)} className="px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-300 text-sm hover:bg-blue-500/30">Edit</button>
                      <button onClick={() => deleteProject(project.id)} className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-sm hover:bg-red-500/30">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'blogs' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Blog Posts</h2>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => { setEditingBlog(null); setBlogForm({ title: '', excerpt: '', content: '', category: 'Tutorial', image: '' }); setShowBlogModal(true); }} className="px-4 py-2 rounded-xl bg-violet-600 text-white font-medium">
                + Add Post
              </motion.button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {blogs.map(blog => (
                <div key={blog.id} className="rounded-2xl overflow-hidden" style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(139,92,246,0.2)' }}>
                  {blog.image && <img src={blog.image} alt={blog.title} className="w-full h-40 object-cover" />}
                  <div className="p-4">
                    <span className="text-xs text-violet-300">{blog.category}</span>
                    <h3 className="font-semibold text-white mt-1 mb-2">{blog.title}</h3>
                    <div className="flex gap-2">
                      <button onClick={() => editBlog(blog)} className="px-3 py-1.5 rounded-lg bg-violet-500/20 text-violet-300 text-sm hover:bg-violet-500/30">Edit</button>
                      <button onClick={() => deleteBlog(blog.id)} className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-sm hover:bg-red-500/30">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="p-6 rounded-2xl" style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <h3 className="text-lg font-semibold text-white mb-4">Admin Credentials</h3>
              <div className="space-y-3">
                <div><label className="text-sm text-blue-200/70">Email</label><p className="text-white">pankajkarki805@gmail.com</p></div>
                <div><label className="text-sm text-blue-200/70">Password</label><p className="text-white">123456789</p></div>
              </div>
            </div>
            <div className="p-6 rounded-2xl" style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <h3 className="text-lg font-semibold text-white mb-4">Data Storage</h3>
              <p className="text-blue-200/70 text-sm mb-4">Data is stored locally in your browser. Use localStorage for persistence.</p>
              <button onClick={() => { localStorage.clear(); window.location.reload(); }} className="px-4 py-2 rounded-xl bg-red-600 text-white font-medium">Clear All Data</button>
            </div>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="w-full max-w-2xl rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto" style={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(99,102,241,0.3)' }} onClick={e => e.stopPropagation()}>
              <div className="sticky top-0 p-6 border-b border-slate-700" style={{ background: 'rgba(30,41,59,0.95)' }}>
                <h2 className="text-xl font-bold text-white">{editingProject ? 'Edit Project' : 'Add New Project'}</h2>
              </div>
              <form onSubmit={handleProjectSubmit} className="p-6 space-y-4">
                <div><label className="block text-sm font-medium text-blue-200 mb-2">Title *</label><input type="text" value={projectForm.title} onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-blue-500 focus:outline-none" required /></div>
                <div><label className="block text-sm font-medium text-blue-200 mb-2">Description *</label><textarea value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-blue-500 focus:outline-none h-24" required /></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-blue-200 mb-2">Category</label><select value={projectForm.category} onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-blue-500 focus:outline-none">{categories.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                  <div><label className="block text-sm font-medium text-blue-200 mb-2">Tech Stack</label><input type="text" value={projectForm.techStack} onChange={(e) => setProjectForm({ ...projectForm, techStack: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-blue-500 focus:outline-none" placeholder="React, Node.js, PostgreSQL" /></div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-blue-200 mb-2">Featured Image *</label>
                  <div className="flex gap-2 mb-2">
                    <input type="url" value={projectForm.image} onChange={(e) => setProjectForm({ ...projectForm, image: e.target.value })} className="flex-1 px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-blue-500 focus:outline-none" placeholder="Image URL" required />
                    <button type="button" onClick={() => setShowImagePicker('project')} className="px-4 py-2 rounded-xl font-medium bg-blue-900 text-blue-300">Pick</button>
                  </div>
                  <div className="border-2 border-dashed border-slate-600 rounded-xl p-4 text-center">
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'project')} className="hidden" id="project-image-upload" />
                    <label htmlFor="project-image-upload" className="cursor-pointer">
                      {uploadingImage ? <span className="text-blue-400">Uploading...</span> : <><svg className="w-8 h-8 mx-auto mb-2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg><p className="text-slate-400">Click to upload from device</p></>}
                    </label>
                  </div>
                  {projectForm.image && <img src={projectForm.image} alt="Preview" className="w-full h-40 object-cover rounded-xl mt-2" />}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-blue-200 mb-2">Live Project URL</label><input type="url" value={projectForm.link} onChange={(e) => setProjectForm({ ...projectForm, link: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-blue-500 focus:outline-none" /></div>
                  <div><label className="block text-sm font-medium text-blue-200 mb-2">GitHub URL</label><input type="url" value={projectForm.github} onChange={(e) => setProjectForm({ ...projectForm, github: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-blue-500 focus:outline-none" /></div>
                </div>
                <div className="flex items-center gap-3"><input type="checkbox" id="featured" checked={projectForm.featured} onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.checked })} className="w-5 h-5 rounded bg-slate-800 border-slate-600" /><label htmlFor="featured" className="text-white">Mark as Featured</label></div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => { setShowModal(false); setEditingProject(null); }} className="flex-1 py-3 rounded-xl bg-slate-700 text-white font-semibold">Cancel</button>
                  <button type="submit" className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold">Save Project</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBlogModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setShowBlogModal(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="w-full max-w-2xl rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto" style={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(139,92,246,0.3)' }} onClick={e => e.stopPropagation()}>
              <div className="sticky top-0 p-6 border-b border-slate-700" style={{ background: 'rgba(30,41,59,0.95)' }}>
                <h2 className="text-xl font-bold text-white">{editingBlog ? 'Edit Blog Post' : 'Add New Blog Post'}</h2>
              </div>
              <form onSubmit={handleBlogSubmit} className="p-6 space-y-4">
                <div><label className="block text-sm font-medium text-blue-200 mb-2">Title *</label><input type="text" value={blogForm.title} onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-violet-500 focus:outline-none" required /></div>
                <div><label className="block text-sm font-medium text-blue-200 mb-2">Excerpt *</label><textarea value={blogForm.excerpt} onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-violet-500 focus:outline-none h-20" required /></div>
                <div><label className="block text-sm font-medium text-blue-200 mb-2">Content *</label><textarea value={blogForm.content} onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-violet-500 focus:outline-none h-40" required /></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-blue-200 mb-2">Category</label><select value={blogForm.category} onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-violet-500 focus:outline-none">{blogCategories.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Featured Image *</label>
                    <div className="flex gap-2 mb-2">
                      <input type="url" value={blogForm.image} onChange={(e) => setBlogForm({ ...blogForm, image: e.target.value })} className="flex-1 px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-white focus:border-violet-500 focus:outline-none" placeholder="Image URL" required />
                      <button type="button" onClick={() => setShowImagePicker('blog')} className="px-4 py-2 rounded-xl font-medium bg-violet-900 text-violet-300">Pick</button>
                    </div>
                    <div className="border-2 border-dashed border-slate-600 rounded-xl p-4 text-center">
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'blog')} className="hidden" id="blog-image-upload" />
                      <label htmlFor="blog-image-upload" className="cursor-pointer">
                        {uploadingImage ? <span className="text-violet-400">Uploading...</span> : <><svg className="w-8 h-8 mx-auto mb-2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg><p className="text-slate-400">Click to upload from device</p></>}
                      </label>
                    </div>
                  </div>
                </div>
                {blogForm.image && <img src={blogForm.image} alt="Preview" className="w-full h-40 object-cover rounded-xl mt-2" />}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => { setShowBlogModal(false); setEditingBlog(null); }} className="flex-1 py-3 rounded-xl bg-slate-700 text-white font-semibold">Cancel</button>
                  <button type="submit" className="flex-1 py-3 rounded-xl bg-violet-600 text-white font-semibold">Publish</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showImagePicker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setShowImagePicker(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="w-full max-w-3xl rounded-2xl overflow-hidden" style={{ background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(99,102,241,0.3)' }} onClick={e => e.stopPropagation()}>
              <div className="p-4 border-b border-slate-700"><h2 className="text-lg font-bold text-white">Choose an Image</h2></div>
              <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto">
                {sampleImages.map((url, i) => (
                  <button key={i} onClick={() => selectImage(url)} className="relative rounded-lg overflow-hidden hover:ring-2 hover:ring-blue-500">
                    <img src={url} alt={`Option ${i + 1}`} className="w-full h-24 sm:h-32 object-cover" />
                  </button>
                ))}
              </div>
              <div className="p-4 border-t border-slate-700">
                <button onClick={() => setShowImagePicker(null)} className="w-full py-3 rounded-xl bg-slate-700 text-white font-medium">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}