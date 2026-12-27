import { useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Blog from './pages/Blog';
import Admin from './pages/Admin';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ShaderCanvas from './components/ShaderCanvas';
import {
  CrosshairCursor,
  EASE_SWISS,
  ScrollProgressRule,
} from './components/SwissPrimitives';

gsap.registerPlugin(ScrollTrigger);

interface SwissWindow extends Window {
  __swissScrollVelocity?: number;
}

function AppShell() {
  const location = useLocation();
  const lenisRef = useRef<Lenis | null>(null);

  // Sync Lenis smooth scroll with GSAP ticker + ScrollTrigger
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const sw = window as SwissWindow;
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (instance: Lenis) => {
      sw.__swissScrollVelocity = instance.velocity;
      ScrollTrigger.update();
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
      if (Math.abs(lenis.velocity) < 0.01) {
        sw.__swissScrollVelocity = 0;
      }
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      sw.__swissScrollVelocity = 0;
    };
  }, []);

  // Reset scroll cleanly & refresh ScrollTriggers on route transitions
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 320);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col bg-transparent text-ink selection:bg-signal selection:text-bone">
        {/* Continuous Global Full-Viewport Swisstopo Liquid-Ink Shader */}
        <ShaderCanvas variant="global" className="fixed inset-0 z-0" />

        {/* Subtle Fixed Archival Paper Grain */}
        <div aria-hidden className="paper-grain" />

        <ScrollProgressRule />
        <CrosshairCursor />
        <Navbar />

        <main className="relative z-10 flex-1 pt-14">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EASE_SWISS }}
            >
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/projects/:id" element={<Projects />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:id" element={<Blog />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/amin" element={<Admin />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>

        <div className="relative z-10">
          <Footer />
        </div>
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
