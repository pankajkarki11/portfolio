import { Link, useLocation } from 'react-router-dom';

export default function Footer() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <footer
      className={`border-t transition-colors duration-300 ${
        isAdminRoute
          ? 'bg-[#12110e] border-white/12 text-[#a39d90]'
          : 'bg-paper border-rule text-fog'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-6 md:px-10 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <span className="mono text-[11px] uppercase tracking-[.2em]">
          © {new Date().getFullYear()} Pankaj Karki — Kathmandu
        </span>
        <span className="font-serif italic text-sm">
          built slowly, on purpose.
        </span>
        <div className="flex flex-wrap items-center justify-center gap-6 mono text-[11px] uppercase tracking-[.2em]">
          <Link
            to="/projects"
            className={`uslide py-1 ${isAdminRoute ? 'hover:text-white' : 'hover:text-ink'}`}
          >
            Work
          </Link>
          <Link
            to="/blog"
            className={`uslide py-1 ${isAdminRoute ? 'hover:text-white' : 'hover:text-ink'}`}
          >
            Writing
          </Link>
          <a
            href="https://github.com/pankajkarki11"
            target="_blank"
            rel="noreferrer"
            className={`uslide py-1 ${isAdminRoute ? 'hover:text-white' : 'hover:text-ink'}`}
          >
            GitHub
          </a>
          <a
            href="mailto:pankajkarki805@gmail.com"
            className={`uslide py-1 ${isAdminRoute ? 'hover:text-white' : 'hover:text-ink'}`}
          >
            Email
          </a>
        </div>
      </div>
    </footer>
  );
}
