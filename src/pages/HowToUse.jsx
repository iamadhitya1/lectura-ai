import { Link } from 'react-router-dom';
import { Mic, BookOpen, Brain, Key, ArrowRight, CheckCircle } from 'lucide-react';

const SECTIONS = [
  {
    icon: Key,
    step: '0',
    title: 'Get a Free API Key (One-Time Setup)',
    color: 'text-stone-400',
    bg: 'bg-stone-500/10 border-stone-500/30',
    items: [
      { label: 'Option A — Groq (Recommended)', detail: 'Go to console.groq.com/keys → Sign in → Create API key → Copy it (starts with gsk_). Completely free, no credit card.' },
      { label: 'Option B — Google Gemini', detail: 'Go to aistudio.google.com/app/apikey → Sign in with Google → Create API key (starts with AIza). Free tier, no credit card.' },
      { label: 'In the app', detail: 'Click "Add API Key" in the top-right navbar → Select your provider → Paste your key → Save. Done. Your key lives in memory only.' },
    ],
  },
  {
    icon: Mic,
    step: '1',
    title: 'Live Transcription',
    color: 'text-red-400',
    bg: 'bg-red-500/10 border-red-500/30',
    items: [
      { label: 'Use Chrome or Edge', detail: 'Live transcription uses your browser\'s built-in speech recognition. It works best in Google Chrome or Microsoft Edge.' },
      { label: 'Press Record and start speaking', detail: 'Your words appear in the Raw Transcript panel in real-time with zero delay. No installation needed.' },
      { label: 'Press Stop when done', detail: 'Your full transcript is now visible. You can edit it directly in the panel if needed.' },
      { label: 'Click "Format with AI"', detail: 'The AI restructures your raw transcript into clean study notes with headings, bullet points, and a key takeaways section.' },
      { label: 'Save or Download', detail: 'Hit Save to store the note locally for use in Study Tools, or Download to get a .txt file on your device.' },
    ],
  },
  {
    icon: BookOpen,
    step: '2',
    title: 'Document Analyzer',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/30',
    items: [
      { label: 'Upload your file', detail: 'Drag and drop (or click to browse) any PDF or DOCX — textbooks, research papers, lecture slides, essays.' },
      { label: 'The file is parsed in your browser', detail: 'Text is extracted using PDF.js or Mammoth.js — nothing is uploaded to any server. Only the extracted text goes to the AI.' },
      { label: 'Click Analyse Document', detail: 'The AI generates a plain-English summary and extracts 8–12 key concepts with definitions simultaneously.' },
      { label: 'Switch tabs to explore', detail: 'Summary tab — concise overview. Key Concepts tab — important terms and definitions. Ask a Question tab — chat with your document.' },
      { label: 'Save for Study Tools', detail: 'Click Save to store the summary so you can use it to generate flashcards or a quiz in the Study Tools page.' },
    ],
  },
  {
    icon: Brain,
    step: '3',
    title: 'Study Tools',
    color: 'text-gold-400',
    bg: 'bg-gold-500/10 border-gold-500/30',
    items: [
      { label: 'Load your notes', detail: 'Paste text directly, or click a saved note from the Saved Notes panel (anything you saved from Transcribe or Analyze appears here).' },
      { label: 'Generate Flashcards', detail: 'The AI creates 10 flashcards — term on the front, definition on the back. Click a card to flip it. Use Previous/Next to navigate.' },
      { label: 'Generate a Quiz', detail: 'The AI creates 8 questions mixing multiple choice and true/false. Each question has an explanation shown after you answer.' },
      { label: 'Check your score', detail: 'After the quiz, see your percentage score and a verdict. Hit Try Again to repeat the same quiz as many times as you need.' },
      { label: 'Active recall beats passive reading', detail: 'Testing yourself is the most evidence-backed study technique. Use it before every exam.' },
    ],
  },
];

const TIPS = [
  'Record lectures in Chrome for the most accurate transcription',
  'Format with AI right after recording — do not wait',
  'Save notes from Transcribe and Analyze to use them in Study Tools',
  'Use the Document Q&A for specific exam questions ("What are the penalties in clause 4?")',
  'Run the quiz multiple times — repetition is how you retain',
  'Use Gemini 2.0 Flash for the fastest responses; LLaMA 3.3 70B for the most thorough ones',
];

export default function HowToUse() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-10">
        <h1 className="font-serif text-3xl font-bold text-white mb-2">How to Use Lectura.AI</h1>
        <p className="text-stone-400 text-sm leading-relaxed">
          From raw lecture audio to exam-ready flashcards in under five minutes. Here's everything you need to know.
        </p>
      </div>

      <div className="space-y-6 mb-10">
        {SECTIONS.map(({ icon: Icon, step, title, color, bg, items }) => (
          <div key={step} className="glass-card rounded-2xl overflow-hidden">
            <div className={`px-6 py-4 border-b border-stone-800/60 flex items-center gap-3`}>
              <div className={`w-8 h-8 rounded-lg ${bg} border flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <div>
                {step !== '0' && <p className="text-stone-600 text-xs">Step {step}</p>}
                <h2 className="text-white font-semibold font-serif">{title}</h2>
              </div>
            </div>
            <div className="p-6 space-y-4">
              {items.map((item, i) => (
                <div key={i} className="flex gap-3">
                  <CheckCircle className={`w-4 h-4 ${color} shrink-0 mt-0.5`} />
                  <div>
                    <p className="text-stone-200 text-sm font-medium mb-0.5">{item.label}</p>
                    <p className="text-stone-500 text-xs leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Pro Tips */}
      <div className="glass-card rounded-2xl p-6 mb-8">
        <h2 className="font-serif text-white font-semibold mb-4 flex items-center gap-2">
          💡 Pro Tips to Get the Most Out of Lectura.AI
        </h2>
        <ul className="space-y-2">
          {TIPS.map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-stone-400 text-sm leading-relaxed">
              <span className="text-gold-500 shrink-0 mt-0.5">›</span> {tip}
            </li>
          ))}
        </ul>
      </div>

      {/* Privacy */}
      <div className="bg-gold-500/5 border border-gold-500/20 rounded-2xl p-6 mb-8">
        <h2 className="text-white font-semibold mb-3 flex items-center gap-2">🔒 Your Privacy is Protected</h2>
        <ul className="space-y-2">
          {[
            'Audio is captured and transcribed entirely by your browser — it never leaves your device',
            'Documents (PDF/DOCX) are parsed in-browser using PDF.js and Mammoth.js',
            'Only the extracted plain text is sent to your chosen AI provider (Groq or Gemini) — and only when you click Analyse or Format',
            'Your API key is stored in JavaScript memory only. It is gone the moment you close or refresh the tab',
            'Lectura.AI has no backend server, no database, and no analytics',
          ].map((line, i) => (
            <li key={i} className="flex gap-2 text-stone-400 text-sm leading-relaxed">
              <span className="text-gold-400 mt-0.5">✓</span> {line}
            </li>
          ))}
        </ul>
      </div>

      {/* CTA */}
      <div className="text-center">
        <p className="text-stone-500 text-sm mb-4">Ready to get started?</p>
        <div className="flex items-center justify-center gap-3">
          <Link to="/transcribe" className="flex items-center gap-2 px-6 py-3 bg-gold-500 hover:bg-gold-400 text-stone-950 font-semibold rounded-xl transition-all text-sm">
            <Mic className="w-4 h-4" /> Start Recording
          </Link>
          <Link to="/analyze" className="flex items-center gap-2 px-6 py-3 glass-card border-stone-700/60 hover:border-stone-600 text-stone-300 font-medium rounded-xl transition-all text-sm">
            <BookOpen className="w-4 h-4" /> Analyse a Doc <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
