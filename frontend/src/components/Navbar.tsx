import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const LINKS = [
  { name: 'Index', path: '/' },
  { name: 'Work', path: '/projects' },
  { name: 'Writing', path: '/blog' },
];

function isActivePath(current: string, target: string) {
  if (target === '/') return current === '/';
  return current === target || current.startsWith(`${target}/`);
}

function UserAvatar({
  name,
  picture,
  dark,
}: {
  name: string;
  picture?: string;
  dark: boolean;
}) {
  if (picture) {
    return (
      <img
        src={picture}
        alt={name}
        referrerPolicy="no-referrer"
        className="w-7 h-7 rounded-full object-cover border border-current/20 shrink-0"
      />
    );
  }
  const initials = (name || 'U')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      className={`w-7 h-7 rounded-full grid place-items-center mono text-[10px] font-medium shrink-0 ${
        dark ? 'bg-white/15 text-[#ece9df]' : 'bg-ink text-paper'
      }`}
    >
      {initials}
    </span>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user, signOut } = useAuth();
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const closeMenu = () => setOpen(false);

  const navBg = isAdminRoute
    ? 'bg-[#12110e]/90 border-white/12 text-[#ece9df]'
    : 'bg-paper/85 border-rule text-ink';
  const mutedCls = isAdminRoute ? 'text-[#a39d90]' : 'text-fog';
  const activeCls = isAdminRoute ? 'text-[#7c8fff]' : 'text-cobalt';
  const hoverCls = isAdminRoute ? 'hover:text-white' : 'hover:text-ink';

  return (
    <>
      <nav
        className={`fixed top-0 inset-x-0 z-50 backdrop-blur-md border-b transition-colors duration-300 ${navBg}`}
      >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-6 md:px-10 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={closeMenu}
            className="font-serif italic text-xl tracking-tight shrink-0"
          >
            Pankaj Karki
          </Link>

          <div className="hidden md:flex items-center gap-7 mono text-[11px] uppercase tracking-[.22em]">
            {LINKS.map((l) => {
              const active = isActivePath(location.pathname, l.path);
              return (
                <Link
                  key={l.path}
                  to={l.path}
                  className={`py-2 transition-colors ${
                    active ? activeCls : `${mutedCls} ${hoverCls}`
                  }`}
                >
                  {l.name}
                </Link>
              );
            })}

            <span className={isAdminRoute ? 'text-white/15' : 'text-rule'}>|</span>

            <Link
              to="/admin"
              className={`py-2 transition-colors ${
                isAdminRoute ? activeCls : `${mutedCls} ${hoverCls}`
              }`}
            >
              {user ? 'Studio' : 'Admin'}
            </Link>

            {user && (
              <div
                className={`flex items-center gap-2.5 pl-3 pr-2 py-1 rounded-full border ${
                  isAdminRoute
                    ? 'border-white/15 bg-white/[0.04]'
                    : 'border-rule bg-black/[0.03]'
                }`}
              >
                <UserAvatar
                  name={user.name || user.email}
                  picture={user.picture}
                  dark={isAdminRoute}
                />
                <span className="normal-case tracking-normal font-sans text-xs max-w-[130px] truncate">
                  {user.name || user.email}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  className={`mono text-[10px] uppercase tracking-[.16em] px-2.5 py-1 rounded-full transition-colors ${
                    isAdminRoute
                      ? 'text-[#a39d90] hover:text-red-300 hover:bg-white/10'
                      : 'text-fog hover:text-red-700 hover:bg-black/5'
                  }`}
                >
                  Out
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="md:hidden min-h-[44px] min-w-[44px] px-3 -mr-2 flex items-center justify-center mono text-xs uppercase tracking-[.2em]"
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMenu}
              className="fixed inset-0 top-16 z-40 bg-black/40 backdrop-blur-[2px] md:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className={`fixed inset-x-0 top-16 z-50 border-b shadow-xl md:hidden ${
                isAdminRoute
                  ? 'bg-[#161512] border-white/12 text-[#ece9df]'
                  : 'bg-paper border-rule text-ink'
              }`}
            >
              <div className="divide-y divide-current/10">
                {[...LINKS, { name: user ? 'Studio' : 'Admin', path: '/admin' }].map(
                  (l) => {
                    const active = isActivePath(location.pathname, l.path);
                    return (
                      <Link
                        key={l.path}
                        to={l.path}
                        onClick={closeMenu}
                        className={`flex items-center justify-between px-6 min-h-[52px] mono text-xs uppercase tracking-[.24em] ${
                          active ? activeCls : ''
                        }`}
                      >
                        <span>{l.name}</span>
                        {active && <span aria-hidden>●</span>}
                      </Link>
                    );
                  }
                )}

                {user && (
                  <div className="px-6 py-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar
                        name={user.name || user.email}
                        picture={user.picture}
                        dark={isAdminRoute}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {user.name || 'Signed in'}
                        </p>
                        <p className={`text-xs truncate ${mutedCls}`}>
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        closeMenu();
                      }}
                      className="min-h-[40px] px-4 rounded-full border border-current/20 mono text-[10px] uppercase tracking-[.2em] shrink-0"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
