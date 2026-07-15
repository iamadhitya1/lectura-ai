import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-stone-800/60 bg-[#0a0908] mt-20">
      <div className="max-w-7xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gold-500/20 border border-gold-500/40 flex items-center justify-center">
            <span className="text-gold-400 font-serif font-bold">L</span>
          </div>
          <span className="font-serif text-white font-medium">
            Lectura<span className="text-gold-400">.AI</span>
          </span>
        </div>
        <p className="text-stone-600 text-sm text-center">
          The Intelligent Smart Notebook &amp; Study Companion · Built by{' '}
          <Link to="/about" className="text-gold-500 hover:text-gold-300 transition-colors">M Adhitya</Link>
          {' '}· Rewrite Labs
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-700 justify-center">
          <span>© 2026 Rewrite Labs.</span>
          <Link to="/legal" className="hover:text-stone-500 transition-colors">Privacy</Link>
          <span>·</span>
          <Link to="/legal" className="hover:text-stone-500 transition-colors">Terms</Link>
          <span>·</span>
          <Link to="/legal" className="hover:text-stone-500 transition-colors">Refund Policy</Link>
          <span>·</span>
          <a href="mailto:rewritelabshq@gmail.com?subject=Lectura.AI%20Support" className="hover:text-stone-500 transition-colors">Contact</a>
        </div>
      </div>
    </footer>
  );
}
