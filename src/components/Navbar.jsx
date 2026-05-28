import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mic, BookOpen, Brain, Library, HelpCircle, User, Menu, X, Zap } from 'lucide-react';
import { SignedIn, SignedOut, UserButton, SignInButton } from '@clerk/clerk-react';
import { usePro } from '../hooks/usePro';
import PricingModal from './PricingModal';

const NAV_LINKS = [
  { to: '/transcribe',  label: 'Transcribe',  icon: Mic },
  { to: '/analyze',     label: 'Analyze',     icon: BookOpen },
  { to: '/study',       label: 'Study Tools', icon: Brain },
  { to: '/notes',       label: 'My Notes',    icon: Library },
  { to: '/how-to-use',  label: 'How to Use',  icon: HelpCircle },
  { to: '/about',       label: 'About',       icon: User },
];

export default function Navbar() {
  const { pathname }                  = useLocation();
  const { isPro, loading, activatePro } = usePro();
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [showPricing, setShowPricing] = useState(false);

  return (
    <>
    <nav className="sticky top-0 z-40 border-b border-stone-800/60 bg-[#0f0e0c]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gold-500/20 border border-gold-500/40 flex items-center justify-center">
            <span className="text-gold-400 font-serif font-bold text-lg">L</span>
          </div>
          <span className="font-serif font-semibold text-white text-lg tracking-wide">
            Lectura<span className="text-gold-400">.AI</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                pathname === to
                  ? 'bg-gold-500/15 text-gold-300 border border-gold-500/30'
                  : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </Link>
          ))}
        </div>

        {/* Auth + Upgrade */}
        <div className="flex items-center gap-3">
          <SignedIn>
            {!isPro && !loading && (
              <button
                onClick={() => setShowPricing(true)}
                className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-gold-500 hover:bg-gold-400 text-stone-950 transition-all"
              >
                <Zap className="w-3.5 h-3.5" /> Upgrade to Pro
              </button>
            )}
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <button className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-stone-600 bg-stone-800/60 text-stone-300 hover:text-white hover:border-stone-500 transition-all">
                Sign In
              </button>
            </SignInButton>
          </SignedOut>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(v => !v)}
            className="md:hidden p-2 text-stone-400 hover:text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-800/60 bg-[#0f0e0c] px-4 py-4 space-y-1">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                pathname === to
                  ? 'bg-gold-500/15 text-gold-300'
                  : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
          <SignedIn>
            {!isPro && !loading && (
              <button
                onClick={() => { setShowPricing(true); setMobileOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-stone-950 bg-gold-500 hover:bg-gold-400 transition-all"
              >
                <Zap className="w-4 h-4" /> Upgrade to Pro
              </button>
            )}
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <button
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-stone-400 hover:text-white hover:bg-stone-800/60 transition-all"
              >
                Sign In
              </button>
            </SignInButton>
          </SignedOut>
        </div>
      )}
    </nav>

    {showPricing && (
      <PricingModal
        onClose={() => setShowPricing(false)}
        onUpgrade={(subId) => { activatePro(subId); setShowPricing(false); }}
      />
    )}
    </>
  );
}
