import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    };
    window.addEventListener('scroll', update);
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 z-50"
      style={{ background: 'rgba(255,255,255,0.1)' }}
    >
      <motion.div
        className="h-full bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500"
        style={{ width: `${progress}%` }}
      />
    </motion.div>
  );
}