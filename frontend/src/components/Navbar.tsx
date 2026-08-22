import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';

const navLinks = [
  { name: 'Home', path: '/', icon: '★' },
  { name: 'Projects', path: '/projects', icon: '◆' },
  { name: 'Blog', path: '/blog', icon: '◇' },
  { name: 'Admin', path: '/admin', icon: '◈' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('theme');
      if (stored) return stored === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  return (
    <motion.nav 
      className="fixed top-0 left-0 right-0 z-50 px-4 md:px-8 py-4"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div 
        className="max-w-7xl mx-auto flex items-center justify-between rounded-2xl px-6 py-3"
        style={{ 
          background: isScrolled 
            ? (isDark ? 'rgba(3,7,18,0.9)' : 'rgba(255,255,255,0.9)')
            : (isDark ? 'rgba(3,7,18,0.4)' : 'rgba(255,255,255,0.4)'),
          backdropFilter: 'blur(20px)',
          border: isDark ? '1px solid rgba(139,92,246,0.15)' : '1px solid rgba(139,92,246,0.1)',
          boxShadow: isScrolled ? '0 4px 30px rgba(0,0,0,0.3)' : 'none'
        }}
      >
        <Link to="/" className="flex items-center gap-3">
          <motion.div 
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(139,92,246,0.3) 0%, rgba(6,182,212,0.3) 100%)',
              border: '1px solid rgba(139,92,246,0.3)'
            }}
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-lg">★</span>
          </motion.div>
          <span className={`text-xl font-bold hidden sm:block ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Pankaj<span className="text-blue-500">.dev</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link key={link.name} to={link.path}>
              <motion.span
                className={`relative px-4 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  location.pathname === link.path
                    ? (isDark ? 'text-blue-300' : 'text-blue-600')
                    : (isDark ? 'text-blue-100/70 hover:text-blue-200' : 'text-slate-600 hover:text-slate-900')
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  background: location.pathname === link.path 
                    ? (isDark ? 'rgba(139,92,246,0.15)' : 'rgba(99,102,241,0.1)')
                    : 'transparent',
                  border: location.pathname === link.path 
                    ? '1px solid rgba(139,92,246,0.3)' 
                    : '1px solid transparent'
                }}
              >
                <span className="text-xs">{link.icon}</span>
                {link.name}
              </motion.span>
            </Link>
          ))}

          <motion.button
            onClick={() => setIsDark(!isDark)}
            className={`ml-2 p-2.5 rounded-xl transition-colors ${isDark ? 'text-amber-300 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
          >
            {isDark ? '☀️' : '🌙'}
          </motion.button>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <motion.button
            onClick={() => setIsDark(!isDark)}
            className={`p-2 rounded-lg ${isDark ? 'text-amber-300' : 'text-slate-600'}`}
            whileTap={{ scale: 0.9 }}
          >
            {isDark ? '☀️' : '🌙'}
          </motion.button>
          <button
            className={`p-2 ${isDark ? 'text-blue-100' : 'text-slate-700'}`}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <motion.svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" animate={{ rotate: isMobileMenuOpen ? 90 : 0 }}>
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </motion.svg>
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden mt-3 rounded-2xl overflow-hidden"
            style={{
              background: isDark ? 'rgba(3,7,18,0.95)' : 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(20px)',
              border: `1px solid ${isDark ? 'rgba(139,92,246,0.15)' : 'rgba(139,92,246,0.1)'}`
            }}
          >
            {navLinks.map((link, index) => (
              <Link key={link.name} to={link.path}>
                <motion.div
                  className={`px-6 py-4 flex items-center gap-2 ${
                    isDark ? 'text-blue-100/80 border-blue-100/10' : 'text-slate-700 border-slate-200'
                  } border-b ${location.pathname === link.path ? (isDark ? 'bg-blue-500/10 text-blue-300' : 'bg-blue-50 text-blue-600') : ''}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <span>{link.icon}</span>
                  {link.name}
                </motion.div>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}