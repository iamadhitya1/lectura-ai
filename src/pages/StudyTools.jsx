import { useState } from 'react';
import { Brain, CreditCard, ClipboardList, ChevronLeft, ChevronRight, RotateCcw, Check, X, AlertCircle, Folder } from 'lucide-react';
import { useApi } from '../context/ApiContext';
import { generateFlashcards, generateQuiz } from '../utils/llm';

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

// ── Flashcard Component ────────────────────────────────────────────────────────
function FlashcardView({ cards }) {
  const [idx, setIdx]       = useState(0);
  const [flipped, setFlipped] = useState(false);

  const go = (dir) => { setIdx(i => (i + dir + cards.length) % cards.length); setFlipped(false); };

  return (
    <div className="animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <p className="text-stone-500 text-sm">{idx + 1} / {cards.length}</p>
        <button onClick={() => { setIdx(0); setFlipped(false); }} className="flex items-center gap-1.5 text-stone-500 hover:text-stone-300 text-xs transition-colors">
          <RotateCcw className="w-3.5 h-3.5" /> Restart
        </button>
      </div>

      {/* Card */}
      <div className="flip-card h-52 cursor-pointer mb-6" onClick={() => setFlipped(v => !v)}>
        <div className={`flip-card-inner rounded-2xl ${flipped ? 'flipped' : ''}`} style={{ height: '100%' }}>
          {/* Front */}
          <div className="flip-card-front glass-card rounded-2xl flex flex-col items-center justify-center p-8 text-center border border-gold-500/20">
            <p className="text-stone-500 text-xs uppercase tracking-widest mb-3">Term / Question</p>
            <p className="text-white font-serif text-xl font-semibold">{cards[idx]?.front}</p>
            <p className="text-stone-600 text-xs mt-4">Click to reveal answer</p>
          </div>
          {/* Back */}
          <div className="flip-card-back bg-gold-500/10 border border-gold-500/30 rounded-2xl flex flex-col items-center justify-center p-8 text-center">
            <p className="text-gold-400 text-xs uppercase tracking-widest mb-3">Answer</p>
            <p className="text-stone-200 text-base leading-relaxed">{cards[idx]?.back}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <button onClick={() => go(-1)} className="flex items-center gap-2 px-4 py-2.5 glass-card rounded-xl text-stone-300 hover:text-white hover:border-stone-600 transition-all text-sm">
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>
        <button onClick={() => go(1)} className="flex items-center gap-2 px-4 py-2.5 bg-gold-500 hover:bg-gold-400 text-stone-950 rounded-xl font-medium transition-all text-sm">
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ── Quiz Component ─────────────────────────────────────────────────────────────
function QuizView({ questions }) {
  const [current,   setCurrent]   = useState(0);
  const [selected,  setSelected]  = useState(null);
  const [answered,  setAnswered]  = useState(false);
  const [score,     setScore]     = useState(0);
  const [finished,  setFinished]  = useState(false);
  const [answers,   setAnswers]   = useState([]);

  const q = questions[current];

  function handleAnswer(choice) {
    if (answered) return;
    setSelected(choice);
    setAnswered(true);
    const correct = q.type === 'truefalse'
      ? String(choice) === String(q.answer)
      : choice === q.answer;
    if (correct) setScore(s => s + 1);
    setAnswers(prev => [...prev, { correct }]);
  }

  function next() {
    if (current + 1 >= questions.length) { setFinished(true); return; }
    setCurrent(c => c + 1); setSelected(null); setAnswered(false);
  }

  function restart() {
    setCurrent(0); setSelected(null); setAnswered(false);
    setScore(0); setFinished(false); setAnswers([]);
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="text-center animate-slide-up">
        <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl font-bold font-serif ${
          pct >= 80 ? 'bg-green-500/20 text-green-400 border-2 border-green-500/40' :
          pct >= 60 ? 'bg-gold-500/20 text-gold-400 border-2 border-gold-500/40' :
                      'bg-red-500/20 text-red-400 border-2 border-red-500/40'
        }`}>{pct}%</div>
        <h3 className="font-serif text-white text-2xl font-bold mb-2">
          {pct >= 80 ? 'Excellent!' : pct >= 60 ? 'Good effort!' : 'Keep studying!'}
        </h3>
        <p className="text-stone-400 text-sm mb-6">You scored {score} out of {questions.length}</p>
        <button onClick={restart} className="flex items-center gap-2 px-6 py-3 bg-gold-500 hover:bg-gold-400 text-stone-950 rounded-xl font-semibold mx-auto text-sm transition-all">
          <RotateCcw className="w-4 h-4" /> Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="animate-slide-up">
      {/* Progress */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-stone-500 text-sm">Question {current + 1} of {questions.length}</p>
        <p className="text-gold-400 text-sm font-medium">Score: {score}</p>
      </div>
      <div className="h-1.5 bg-stone-800 rounded-full mb-6">
        <div className="h-full bg-gold-500 rounded-full transition-all" style={{ width: `${((current) / questions.length) * 100}%` }} />
      </div>

      <p className="text-white font-medium text-base mb-5 leading-relaxed">{q.question}</p>

      {/* MCQ */}
      {q.type === 'mcq' && (
        <div className="space-y-2 mb-6">
          {q.options.map((opt, i) => {
            const label   = String.fromCharCode(65 + i);
            const isRight = answered && label === q.answer;
            const isWrong = answered && selected === label && label !== q.answer;
            return (
              <button key={i} onClick={() => handleAnswer(label)} disabled={answered}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm border transition-all ${
                  isRight ? 'bg-green-500/20 border-green-500/50 text-green-300' :
                  isWrong ? 'bg-red-500/20 border-red-500/50 text-red-300' :
                  selected === label ? 'bg-gold-500/15 border-gold-500/40 text-gold-300' :
                  'glass-card text-stone-300 hover:border-stone-600 disabled:cursor-default'
                }`}>
                <span className="font-semibold mr-2">{label}.</span> {opt}
                {isRight && <Check className="inline w-4 h-4 ml-2" />}
                {isWrong && <X className="inline w-4 h-4 ml-2" />}
              </button>
            );
          })}
        </div>
      )}

      {/* True/False */}
      {q.type === 'truefalse' && (
        <div className="flex gap-3 mb-6">
          {[true, false].map(val => {
            const label   = String(val);
            const isRight = answered && String(q.answer) === label;
            const isWrong = answered && String(selected) === label && String(q.answer) !== label;
            return (
              <button key={label} onClick={() => handleAnswer(val)} disabled={answered}
                className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-all ${
                  isRight ? 'bg-green-500/20 border-green-500/50 text-green-300' :
                  isWrong ? 'bg-red-500/20 border-red-500/50 text-red-300' :
                  'glass-card text-stone-300 hover:border-stone-600'
                }`}>
                {val ? 'True' : 'False'}
              </button>
            );
          })}
        </div>
      )}

      {/* Explanation */}
      {answered && q.explanation && (
        <div className="bg-stone-900/60 border border-stone-700/40 rounded-xl px-4 py-3 mb-4">
          <p className="text-xs text-gold-400 font-semibold mb-1">Explanation</p>
          <p className="text-stone-300 text-sm leading-relaxed">{q.explanation}</p>
        </div>
      )}

      {answered && (
        <button onClick={next} className="w-full py-3 bg-gold-500 hover:bg-gold-400 text-stone-950 font-semibold rounded-xl transition-all text-sm">
          {current + 1 >= questions.length ? 'See Results' : 'Next Question →'}
        </button>
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function StudyTools() {
  const { provider, apiKey, model, isConfigured, setShowModal } = useApi();

  const [mode,        setMode]        = useState('input'); // input | flashcards | quiz
  const [inputText,   setInputText]   = useState('');
  const [generating,  setGenerating]  = useState(false);
  const [flashcards,  setFlashcards]  = useState([]);
  const [quiz,        setQuiz]        = useState([]);
  const [error,       setError]       = useState('');

  const savedNotes = JSON.parse(localStorage.getItem('lectura_notes') || '[]');

  async function generate(type) {
    if (!isConfigured) { setShowModal(true); return; }
    if (!inputText.trim()) { setError('Please enter or paste some text first.'); return; }
    setError(''); setGenerating(true);
    try {
      if (type === 'flashcards') {
        const cards = await generateFlashcards(provider, apiKey, model, inputText);
        setFlashcards(cards);
        setMode('flashcards');
      } else {
        const questions = await generateQuiz(provider, apiKey, model, inputText);
        setQuiz(questions);
        setMode('quiz');
      }
    } catch (e) {
      setError(e.message || 'Failed to generate. Check your API key.');
    } finally { setGenerating(false); }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-white mb-2">Study Tools</h1>
        <p className="text-stone-400 text-sm">Paste your notes or load a saved note, then generate flashcards or a quiz instantly.</p>
      </div>

      {mode === 'input' && (
        <>
          {/* Load saved note */}
          {savedNotes.length > 0 && (
            <div className="glass-card rounded-2xl p-5 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <Folder className="w-4 h-4 text-gold-400" />
                <p className="text-stone-300 text-sm font-medium">Load a Saved Note</p>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {savedNotes.map(note => (
                  <button key={note.id} onClick={() => setInputText(note.content)}
                    className="w-full text-left px-3 py-2.5 bg-stone-900/60 hover:bg-stone-800/80 border border-stone-800/60 hover:border-stone-700 rounded-xl transition-all">
                    <p className="text-stone-200 text-sm font-medium truncate">{note.title}</p>
                    <p className="text-stone-600 text-xs">{note.date} · {note.type}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Text Input */}
          <div className="glass-card rounded-2xl overflow-hidden mb-4">
            <div className="px-5 py-3.5 border-b border-stone-800/60">
              <p className="text-stone-400 text-xs font-medium uppercase tracking-wider">Your Notes / Study Material</p>
            </div>
            <textarea
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Paste your lecture notes, transcript, or document text here…"
              className="w-full bg-transparent px-5 py-4 text-stone-300 text-sm leading-relaxed placeholder-stone-700 focus:outline-none resize-none min-h-56"
            />
          </div>

          {error && (
            <div className="bg-red-950/50 border border-red-700/50 rounded-xl p-4 mb-4 text-red-300 text-sm flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {error}
            </div>
          )}

          {!isConfigured && (
            <div className="flex items-center gap-3 bg-gold-500/10 border border-gold-500/30 rounded-xl px-4 py-3 mb-4">
              <AlertCircle className="w-4 h-4 text-gold-400 shrink-0" />
              <p className="text-gold-300 text-sm">
                Add your API key to generate study tools.{' '}
                <button onClick={() => setShowModal(true)} className="underline hover:text-gold-200">Add key →</button>
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => generate('flashcards')} disabled={generating || !inputText.trim()}
              className="flex items-center justify-center gap-2 py-3.5 bg-gold-500 hover:bg-gold-400 disabled:bg-stone-700 disabled:text-stone-500 disabled:cursor-not-allowed text-stone-950 font-semibold rounded-xl transition-all text-sm">
              {generating ? <Spinner /> : <CreditCard className="w-4 h-4" />}
              Generate Flashcards
            </button>
            <button onClick={() => generate('quiz')} disabled={generating || !inputText.trim()}
              className="flex items-center justify-center gap-2 py-3.5 bg-stone-800 hover:bg-stone-700 disabled:bg-stone-800 disabled:text-stone-600 disabled:cursor-not-allowed border border-stone-700/60 text-stone-200 font-semibold rounded-xl transition-all text-sm">
              {generating ? <Spinner /> : <ClipboardList className="w-4 h-4" />}
              Generate Quiz
            </button>
          </div>
        </>
      )}

      {/* Flashcards */}
      {mode === 'flashcards' && flashcards.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-xl text-white font-semibold flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-gold-400" /> Flashcards
            </h2>
            <button onClick={() => setMode('input')} className="text-stone-500 hover:text-stone-300 text-sm transition-colors">← Back</button>
          </div>
          <FlashcardView cards={flashcards} />
        </div>
      )}

      {/* Quiz */}
      {mode === 'quiz' && quiz.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-xl text-white font-semibold flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-gold-400" /> Quiz
            </h2>
            <button onClick={() => setMode('input')} className="text-stone-500 hover:text-stone-300 text-sm transition-colors">← Back</button>
          </div>
          <div className="glass-card rounded-2xl p-6">
            <QuizView questions={quiz} />
          </div>
        </div>
      )}
    </div>
  );
}
