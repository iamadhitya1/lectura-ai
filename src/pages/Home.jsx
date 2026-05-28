import { Link } from 'react-router-dom';
import { Mic, BookOpen, Brain, ArrowRight, Zap, Shield, Sparkles } from 'lucide-react';

const FEATURES = [
  {
    icon: Mic,
    title: 'Live Transcription',
    desc: 'Record any lecture and get an instant, AI-formatted transcript with headers, bullet points, and logical structure — no manual effort.',
    to: '/transcribe',
    cta: 'Start Recording',
  },
  {
    icon: BookOpen,
    title: 'Document Analyzer',
    desc: 'Upload any PDF or DOCX — textbooks, research papers, lecture slides — and get a concise summary, key concepts, and a Q&A chat.',
    to: '/analyze',
    cta: 'Analyze a Doc',
  },
  {
    icon: Brain,
    title: 'Study Tools',
    desc: 'Auto-generate flashcards and quizzes from your notes. Study smarter with active recall — not passive re-reading.',
    to: '/study',
    cta: 'Generate Quiz',
  },
];

const STATS = [
  { number: '130', label: 'Words/min professors speak' },
  { number: '20',  label: 'Words/min students can write' },
  { number: '0%',  label: 'Retention when just transcribing' },
];

const PILLARS = [
  { icon: Zap,      title: 'Capture',  desc: 'Real-time speech-to-text using your browser — no downloads, no setup.' },
  { icon: Sparkles, title: 'Process',  desc: 'AI organises, structures, and summarises content intelligently.' },
  { icon: Brain,    title: 'Learn',    desc: 'Auto-generated flashcards and quizzes close the learning loop.' },
];

export default function Home() {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-gold-500/10 border border-gold-500/30 rounded-full px-4 py-1.5 text-sm text-gold-400 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
          Powered by Groq AI — no API key needed, sign in and go
        </div>
        <h1 className="font-serif text-5xl md:text-7xl font-bold text-white leading-tight mb-6">
          Your Academic{' '}
          <span className="gold-text">Second Brain</span>
        </h1>
        <p className="text-stone-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10">
          Lectura.AI transforms how you capture, process, and retain knowledge.
          Real-time transcription. AI summaries. Instant flashcards and quizzes.
          All in your browser — no data ever leaves your device.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/transcribe"
            className="flex items-center gap-2 px-7 py-3.5 bg-gold-500 hover:bg-gold-400 text-stone-950 font-semibold rounded-xl transition-all text-sm shadow-lg shadow-gold-500/20"
          >
            <Mic className="w-4 h-4" /> Start Recording
          </Link>
          <Link
            to="/how-to-use"
            className="flex items-center gap-2 px-7 py-3.5 bg-stone-800/80 hover:bg-stone-700/80 text-stone-200 font-medium rounded-xl transition-all text-sm border border-stone-700/60"
          >
            How it Works <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Problem Stats */}
      <section className="border-y border-stone-800/60 bg-stone-900/20">
        <div className="max-w-4xl mx-auto px-4 py-14 grid grid-cols-3 gap-8 text-center">
          {STATS.map(({ number, label }) => (
            <div key={label}>
              <p className="font-serif text-4xl md:text-5xl font-bold gold-text mb-2">{number}</p>
              <p className="text-stone-400 text-xs md:text-sm leading-snug">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-5xl mx-auto px-4 py-20">
        <p className="text-center text-gold-500 text-xs font-semibold uppercase tracking-widest mb-3">How it works</p>
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-white text-center mb-14">
          Capture → Process → Learn
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLARS.map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="relative glass-card rounded-2xl p-7 text-center hover:border-gold-500/30 transition-all group">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-gold-500 flex items-center justify-center text-stone-950 text-xs font-bold">
                {i + 1}
              </div>
              <div className="w-12 h-12 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-gold-500/20 transition-all">
                <Icon className="w-5 h-5 text-gold-400" />
              </div>
              <h3 className="font-serif text-white font-semibold text-lg mb-2">{title}</h3>
              <p className="text-stone-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <p className="text-center text-gold-500 text-xs font-semibold uppercase tracking-widest mb-3">Everything you need</p>
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-white text-center mb-12">
          One tool. Complete learning pipeline.
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc, to, cta }) => (
            <div key={title} className="glass-card rounded-2xl p-7 flex flex-col hover:border-gold-500/25 transition-all group">
              <div className="w-11 h-11 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Icon className="w-5 h-5 text-gold-400" />
              </div>
              <h3 className="font-serif text-white font-semibold text-xl mb-3">{title}</h3>
              <p className="text-stone-400 text-sm leading-relaxed flex-1 mb-6">{desc}</p>
              <Link
                to={to}
                className="flex items-center gap-2 text-gold-400 hover:text-gold-300 text-sm font-medium transition-colors group/link"
              >
                {cta} <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy Banner */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <div className="glass-card rounded-2xl p-8 flex flex-col md:flex-row items-center gap-6 justify-between">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-gold-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1">Built privacy-first</h3>
              <p className="text-stone-400 text-sm leading-relaxed">
                Documents and audio are parsed entirely in your browser — they never leave your device. Only the extracted text is sent to the AI, and only when you ask. No document storage. No tracking.
              </p>
            </div>
          </div>
          <Link
            to="/transcribe"
            className="shrink-0 flex items-center gap-2 px-6 py-3 bg-gold-500 hover:bg-gold-400 text-stone-950 font-semibold rounded-xl transition-all text-sm"
          >
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
