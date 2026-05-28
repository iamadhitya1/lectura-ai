import { Link } from 'react-router-dom';
import { ExternalLink, ArrowRight } from 'lucide-react';

const PRODUCTS = [
  { name: 'FocusVision',  desc: 'AI-powered distraction detection for deep work', url: 'https://focusvision-rwl.vercel.app/' },
  { name: 'DataPulse',    desc: 'Real-time data analytics for teams',             url: 'https://datapulse-rwl.vercel.app/' },
  { name: 'Rewrite OS',   desc: 'A life improvement operating system',            url: 'https://rewriteos-rwl.vercel.app/' },
  { name: 'Unclause',     desc: 'Legal document analyzer in plain English',       url: 'https://unclause-rwl.vercel.app/' },
];

const SKILLS = ['RAG Systems', 'Autonomous AI Agents', 'Python', 'Java', 'C++', 'TensorFlow.js', 'Tech Scriptwriting', 'Product Design'];

export default function About() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-10">
        <h1 className="font-serif text-3xl font-bold text-white mb-2">About</h1>
        <p className="text-stone-400 text-sm">The people and ideas behind Lectura.AI</p>
      </div>

      {/* M. Adhitya Card */}
      <div className="glass-card rounded-2xl p-8 mb-6">
        <div className="flex items-start gap-5 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gold-500/20 border border-gold-500/40 flex items-center justify-center text-2xl shrink-0">
            🧠
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-white mb-1">M. Adhitya</h2>
            <p className="text-gold-400 text-sm font-medium">AI Specialist · Tech Scriptwriter · Founder, Rewrite Labs</p>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <p className="text-stone-300 leading-relaxed text-sm">
            M. Adhitya is an AI Specialist and Tech Scriptwriter, and the founder of Rewrite Labs — an AI-focused product studio that builds practical, intelligent tools for everyday problems.
          </p>
          <p className="text-stone-300 leading-relaxed text-sm">
            He specialises in RAG (Retrieval-Augmented Generation) systems and autonomous AI agents, with hands-on experience in Python, Java, and C++. His work sits at the intersection of computer vision, deep tech, and applied AI.
          </p>
          <p className="text-stone-300 leading-relaxed text-sm">
            He is also the author of <em className="text-white italic">The Rewrite</em> — a life-improvement manual written for a general audience. Through Rewrite Labs, Adhitya builds AI-powered products that are practical, accessible, and built for real-world impact.
          </p>
          <p className="text-stone-300 leading-relaxed text-sm">
            Lectura.AI was born from a frustration he and millions of students share: the gap between how fast information moves and how much of it we actually retain. Lectura exists to close that gap.
          </p>
        </div>

        {/* Skills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {SKILLS.map(skill => (
            <span key={skill} className="bg-stone-800/80 border border-stone-700/60 text-stone-400 text-xs rounded-full px-3 py-1">
              {skill}
            </span>
          ))}
        </div>

        <a
          href="https://rewritelabs.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold-500/15 border border-gold-500/40 text-gold-300 hover:bg-gold-500/25 rounded-xl text-sm font-medium transition-all"
        >
          Visit Rewrite Labs <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Rewrite Labs Card */}
      <div className="glass-card rounded-2xl p-8 mb-6">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gold-500/20 border border-gold-500/40 flex items-center justify-center text-xl">
            🔬
          </div>
          <h2 className="font-serif text-xl font-bold text-white">Rewrite Labs</h2>
        </div>
        <p className="text-stone-300 leading-relaxed text-sm mb-6">
          Rewrite Labs is an AI-focused product studio building practical, intelligent tools for everyday problems. Founded with a belief that technology should simplify life — not complicate it — Rewrite Labs ships products at the intersection of AI, productivity, and accessibility.
        </p>
        <p className="text-stone-500 text-xs font-semibold uppercase tracking-wider mb-3">Other products</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PRODUCTS.map(({ name, desc, url }) => (
            <a
              key={name}
              href={url}
              target={url !== '#' ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="flex items-center justify-between bg-stone-900/60 hover:bg-stone-800/80 border border-stone-800/60 hover:border-gold-500/30 rounded-xl px-4 py-3 transition-all group"
            >
              <div>
                <p className="text-stone-200 text-sm font-medium">{name}</p>
                <p className="text-stone-600 text-xs">{desc}</p>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-stone-600 group-hover:text-gold-400 transition-colors shrink-0" />
            </a>
          ))}
        </div>
      </div>

      {/* Lectura Story */}
      <div className="glass-card rounded-2xl p-8 mb-8">
        <h2 className="font-serif text-xl font-bold text-white mb-4">Why Lectura.AI Exists</h2>
        <div className="space-y-3 text-stone-300 text-sm leading-relaxed">
          <p>Professors speak at 130 words per minute. Students write at 20. The moment you try to capture every word, your brain switches from <em>learning mode</em> to <em>transcription mode</em> — and retention drops to near zero.</p>
          <p>Standard voice recorders leave you with hours of audio to replay. Generic AI tools like ChatGPT require you to manually copy and paste. Neither solves the real problem.</p>
          <p>Lectura.AI is the only solution that seamlessly integrates audio capture, intelligent AI processing, and study tool generation in one unified workflow — from lecture hall to exam preparation, all in one place.</p>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center">
        <Link to="/transcribe"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gold-500 hover:bg-gold-400 text-stone-950 font-semibold rounded-xl transition-all text-sm">
          Try Lectura.AI <ArrowRight className="w-4 h-4" />
        </Link>
        <p className="text-stone-600 text-xs mt-3">Free to try · No API key needed · Sign in and go</p>
      </div>
    </div>
  );
}
