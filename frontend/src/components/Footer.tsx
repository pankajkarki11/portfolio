import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const symbols = ['🪷', '🦚', '𝄇', '◈'];

export default function Footer() {
  return (
    <footer className="py-12" style={{ background: 'linear-gradient(180deg, #030712 0%, #0f0c29 100%)', borderTop: '1px solid rgba(139,92,246,0.15)' }}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <motion.div 
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, rgba(139,92,246,0.3) 0%, rgba(6,182,212,0.3) 100%)',
                  border: '1px solid rgba(139,92,246,0.3)'
                }}
                whileHover={{ rotate: 180 }}
              >
                <span className="text-lg">🪷</span>
              </motion.div>
              <span className="text-xl font-bold text-white">Pankaj<span className="text-blue-400">.dev</span></span>
            </div>
            <p className="text-blue-200/60 max-w-md mb-4">
              Full-stack developer crafting modern applications with grace and precision. 𝄇
            </p>
            <div className="flex gap-3">
              {symbols.map((symbol, i) => (
                <motion.span
                  key={i}
                  className="text-xl"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 2, delay: i * 0.5 }}
                >
                  {symbol}
                </motion.span>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-white mb-4 flex items-center gap-2">
              <span>🪷</span> Navigation
            </h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-blue-200/70 hover:text-blue-300 transition-colors">Home</Link></li>
              <li><Link to="/projects" className="text-blue-200/70 hover:text-blue-300 transition-colors">Projects</Link></li>
              <li><Link to="/blog" className="text-blue-200/70 hover:text-blue-300 transition-colors">Blog</Link></li>
              <li><Link to="/admin" className="text-blue-200/70 hover:text-blue-300 transition-colors">Admin</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-white mb-4 flex items-center gap-2">
              <span>🦚</span> Connect
            </h4>
            <ul className="space-y-2">
              <li><a href="mailto:pankajkarki805@gmail.com" className="text-blue-200/70 hover:text-blue-300 transition-colors">Email</a></li>
              <li><a href="#" className="text-blue-200/70 hover:text-blue-300 transition-colors">GitHub</a></li>
              <li><a href="#" className="text-blue-200/70 hover:text-blue-300 transition-colors">LinkedIn</a></li>
              <li><a href="#" className="text-blue-200/70 hover:text-blue-300 transition-colors">Twitter</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-blue-200/50 text-sm">© 2026 Pankaj Karki. All rights reserved.</p>
          <div className="flex items-center gap-2 text-blue-400/50 text-sm">
            <span>Crafted with</span>
            <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>🪷</motion.span>
            <span>and</span>
            <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}>🦚</motion.span>
          </div>
        </div>
      </div>
    </footer>
  );
}