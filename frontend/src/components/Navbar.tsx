import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { EASE_SWISS } from './SwissPrimitives';

const PRIMARY_LINKS = [
  { num: '01', name: 'INDEX', path: '/' },
  { num: '02', name: 'WORK', path: '/projects' },
  { num: '03', name: 'WRITING', path: '/blog' },
] as const;

function isActivePath(current: string, target: string): boolean {
  if (target === '/') return current === '/';
  return current === target || current.startsWith(`${target}/`);
}

function SquareAvatar({
  name,
  picture,
  inverted = false,
}: {
  name: string;
  picture?: string;
  inverted?: boolean;
}) {
  if (picture) {
    return (
      <img
        src={picture}
        alt={name}
        referrerPolicy="no-referrer"
        className={`w-6 h-6 object-cover border shrink-0 ${
          inverted ? 'border-bone/30' : 'border-ink/30'
        }`}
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
      className={`w-6 h-6 grid place-items-center font-mono text-[10px] font-semibold shrink-0 border ${
        inverted
          ? 'bg-bone text-ink border-bone'
          : 'bg-ink text-bone border-ink'
      }`}
    >
      {initials}
    </span>
  );
}

export default function Navbar() {
  const location = useLocation();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const { user, signOut } = useAuth();

  const menuOpen = menuPath === location.pathname;

  const closeAll = () => {
    setMenuPath(null);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuPath(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 h-14 bg-bone border-b border-ink/15">
        <nav
          aria-label="Primary"
          className="container-swiss h-full flex items-stretch justify-between gap-2"
        >
          {/* Left Wordmark */}
          <div className="flex items-center gap-4 min-w-0">
            <Link
              to="/"
              onClick={closeAll}
              data-cursor="INDEX"
              className="inline-flex items-center gap-2 py-2 shrink-0 group"
            >
              <span className="font-display font-bold text-base sm:text-lg tracking-[-0.04em] text-ink">
                PK
              </span>
              <span className="font-mono text-[11px] tracking-[0.14em] text-signal font-medium">
                // 01
              </span>
              <span className="hidden sm:inline-block font-mono text-[10px] uppercase tracking-[0.18em] text-graphite border-l border-rule pl-2.5 group-hover:text-ink transition-colors">
                Pankaj Karki
              </span>
            </Link>

            <span className="hidden xl:inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/70 border-l border-rule pl-4">
              <span className="w-1.5 h-1.5 bg-signal inline-block" aria-hidden />
              <span>27.7172°N 85.3240°E</span>
            </span>
          </div>

          {/* Desktop Masthead Navigation */}
          <div className="hidden md:flex items-stretch">
            <div className="flex items-stretch">
              {PRIMARY_LINKS.map((item) => {
                const active = isActivePath(location.pathname, item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    data-cursor="OPEN"
                    className={`relative px-4 lg:px-5 inline-flex items-center font-mono text-[11px] uppercase tracking-[0.18em] border-l border-rule transition-colors ${
                      active
                        ? 'text-ink font-semibold bg-sage-wash/75'
                        : 'text-graphite hover:text-ink hover:bg-sage-wash/45'
                    }`}
                  >
                    {active ? (
                      <span className="inline-flex items-center gap-1">
                        <span className="text-signal">[</span>
                        <span>{item.name}</span>
                        <span className="text-signal">]</span>
                      </span>
                    ) : (
                      <span>{item.name}</span>
                    )}
                    {active && (
                      <span
                        aria-hidden
                        className="absolute bottom-0 inset-x-0 h-[2px] bg-signal"
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Signed-in User Badge Only */}
            {user && (
              <div className="flex items-center gap-2.5 pl-4 border-l border-rule">
                <SquareAvatar
                  name={user.name || user.email}
                  picture={user.picture}
                />
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink max-w-[110px] truncate">
                  {user.name || user.email}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  aria-label="Sign out"
                  data-cursor="EXIT"
                  className="px-2.5 py-1.5 border border-ink bg-bone text-ink hover:bg-ink hover:text-bone font-mono text-[10px] uppercase tracking-[0.16em] transition-colors cursor-pointer"
                >
                  OUT
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Trigger (44px+ touch target) */}
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() =>
              setMenuPath((prev) =>
                prev === location.pathname ? null : location.pathname
              )
            }
            className="md:hidden min-h-[44px] px-3.5 -mr-4 sm:-mr-6 border-l border-rule inline-flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.18em] text-ink hover:bg-ink hover:text-bone transition-colors cursor-pointer"
          >
            <span className="text-signal mr-1">[</span>
            <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
            <span className="text-signal ml-1">]</span>
          </button>
        </nav>
      </header>

      {/* Full-Screen Carbon Ink Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.aside
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: EASE_SWISS }}
            className="fixed inset-0 z-[55] bg-ink text-bone flex flex-col justify-between md:hidden overflow-y-auto"
          >
            {/* Top Bar */}
            <div className="h-14 px-4 sm:px-6 border-b border-bone/15 flex items-center justify-between shrink-0">
              <Link
                to="/"
                onClick={closeAll}
                className="inline-flex items-center gap-2"
              >
                <span className="font-display font-bold text-base tracking-[-0.04em] text-bone">
                  PK
                </span>
                <span className="font-mono text-[11px] tracking-[0.14em] text-emerald-sage">
                  // 01
                </span>
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMenuPath(null)}
                className="min-h-[44px] px-3.5 -mr-4 sm:-mr-6 border-l border-bone/15 inline-flex items-center font-mono text-[11px] uppercase tracking-[0.18em] text-bone hover:text-emerald-sage cursor-pointer"
              >
                <span className="text-emerald-sage mr-1">[</span>
                <span>CLOSE</span>
                <span className="text-emerald-sage ml-1">]</span>
              </button>
            </div>

            {/* Monumental Typographic Route Index */}
            <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 py-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bone/45 mb-4">
                [ DIRECTORY // NAVIGATION ]
              </p>
              <div className="border-t border-bone/15">
                {PRIMARY_LINKS.map((item, idx) => {
                  const active = isActivePath(location.pathname, item.path);
                  return (
                    <motion.div
                      key={item.path}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: idx * 0.045,
                        duration: 0.28,
                        ease: EASE_SWISS,
                      }}
                      className="border-b border-bone/15"
                    >
                      <Link
                        to={item.path}
                        onClick={closeAll}
                        className="min-h-[68px] py-3 flex items-baseline justify-between gap-4 group"
                      >
                        <span className="flex items-baseline gap-4 min-w-0">
                          <span
                            className={`font-mono text-xs tracking-[0.14em] ${
                              active ? 'text-emerald-sage' : 'text-bone/45'
                            }`}
                          >
                            {item.num}
                          </span>
                          <span
                            className={`font-display font-bold text-4xl tracking-[-0.04em] leading-none transition-colors ${
                              active
                                ? 'text-emerald-sage'
                                : 'text-bone group-hover:text-emerald-sage'
                            }`}
                          >
                            {item.name}
                          </span>
                        </span>
                        <span className="font-mono text-xs text-bone/55 shrink-0">
                          {active ? '[ ACTIVE ]' : '↗'}
                        </span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Colophon & Auth Strip */}
            <div className="px-4 sm:px-6 py-5 border-t border-bone/15 space-y-4 shrink-0">
              {user && (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <SquareAvatar
                      name={user.name || user.email}
                      picture={user.picture}
                      inverted
                    />
                    <div className="min-w-0">
                      <p className="font-mono text-xs uppercase tracking-[0.1em] text-bone truncate">
                        {user.name || 'Signed in'}
                      </p>
                      <p className="font-mono text-[10px] text-bone/55 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      signOut();
                      closeAll();
                    }}
                    className="min-h-[44px] px-4 border border-bone/35 font-mono text-[10px] uppercase tracking-[0.18em] text-bone hover:border-signal hover:text-signal shrink-0 cursor-pointer"
                  >
                    [ SIGN OUT ]
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-bone/50">
                <span>27.7172° N · 85.3240° E</span>
                <a
                  href="mailto:pankajkarki805@gmail.com"
                  className="text-bone hover:text-signal"
                >
                  PANKAJKARKI805@GMAIL.COM
                </a>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
