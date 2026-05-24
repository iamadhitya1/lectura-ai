import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Brain, CreditCard, ClipboardList, ChevronLeft, ChevronRight, RotateCcw, Check, X, AlertCircle, Folder, Calendar } from 'lucide-react';
import { useApi } from '../context/ApiContext';
import { generateFlashcards, generateQuiz } from '../utils/llm';
import { sm2, loadDeck, saveDeck, hashCards, todayMidnight } from '../utils/srs';

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

// ── Spaced Repetition Flashcard Component (SM-2) ──────────────────────────────
const RATINGS = [
  { label: 'again', q: 0, display: 'Again', sub: 'Forgot',      cls: 'bg-red-500/20 border-red-500/40 text-red-300 hover:bg-red-500/30' },
  { label: 'hard',  q: 3, display: 'Hard',  sub: 'Difficult',   cls: 'bg-orange-500/20 border-orange-500/40 text-orange-300 hover:bg-orange-500/30' },
  { label: 'good',  q: 4, display: 'Good',  sub: 'Got it',      cls: 'bg-stone-700 border-stone-600 text-stone-200 hover:bg-stone-600' },
  { label: 'easy',  q: 5, display: 'Easy',  sub: 'Too easy',    cls: 'bg-green-500/20 border-green-500/40 text-green-300 hover:bg-green-500/30' },
];

function SRSFlashcardView({ cards, deckId }) {
  const buildQueue = () => {
    const saved = loadDeck(deckId);
    const today = todayMidnight();
    const due = cards.filter(c => {
      const d = saved[c.front];
      return !d || d.nextReview <= today;
    });
    return due.length > 0 ? [...due].sort(() => Math.random() - 0.5) : [];
  };

  const [queue,   setQueue]   = useState(buildQueue);
  const [pos,     setPos]     = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done,    setDone]    = useState(false);
  const [stats,   setStats]   = useState({ reviewed: 0, again: 0, hard: 0, good: 0, easy: 0 });
  const [nextDue, setNextDue] = useState(null);

  // Preview interval label for each rating button
  const preview = (q) => {
    const card = queue[pos];
    if (!card) return '';
    const saved   = loadDeck(deckId);
    const current = saved[card.front] || {};
    const { interval } = sm2(current, q);
    return interval === 1 ? 'Tomorrow' : `${interval} days`;
  };

  const rate = (q, label) => {
    const card    = queue[pos];
    const saved   = loadDeck(deckId);
    const current = saved[card.front] || {};
    saved[card.front] = sm2(current, q);
    saveDeck(deckId, saved);

    setStats(s => ({ ...s, reviewed: s.reviewed + 1, [label]: s[label] + 1 }));

    if (pos + 1 >= queue.length) {
      const allSaved = loadDeck(deckId);
      const future   = cards.map(c => allSaved[c.front]?.nextReview).filter(v => v && v > Date.now());
      setNextDue(future.length > 0 ? new Date(Math.min(...future)) : null);
      setDone(true);
    } else {
      setPos(p => p + 1);
      setFlipped(false);
    }
  };

  const restart = () => {
    setQueue(buildQueue());
    setPos(0); setFlipped(false); setDone(false);
    setStats({ reviewed: 0, again: 0, hard: 0, good: 0, easy: 0 });
  };

  const practiceAll = () => {
    setQueue([...cards].sort(() => Math.random() - 0.5));
    setPos(0); setFlipped(false); setDone(false);
    setStats({ reviewed: 0, again: 0, hard: 0, good: 0, easy: 0 });
  };

  // ── All caught up ────────────────────────────────────────────────────────────
  if (queue.length === 0) {
    const saved  = loadDeck(deckId);
    const future = cards.map(c => saved[c.front]?.nextReview).filter(v => v && v > Date.now());
    const next   = future.length > 0 ? new Date(Math.min(...future)) : null;
    return (
      <div className="text-center py-8 animate-slide-up">
        <div className="w-16 h-16 rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-green-400" />
        </div>
        <h3 className="font-serif text-white text-xl font-bold mb-2">All caught up!</h3>
        <p className="text-stone-400 text-sm mb-2">No cards are due for review today.</p>
        {next && (
          <p className="flex items-center justify-center gap-1.5 text-gold-400 text-sm mb-6">
            <Calendar className="w-3.5 h-3.5" />
            Next review: {next.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
        )}
        <button onClick={practiceAll}
          className="px-5 py-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-300 rounded-xl text-sm transition-all">
          Practice all {cards.length} cards anyway
        </button>
      </div>
    );
  }

  // ── Session complete ──────────────────────────────────────────────────────────
  if (done) {
    return (
      <div className="text-center animate-slide-up">
        <div className="w-20 h-20 rounded-full bg-gold-500/20 border-2 border-gold-500/40 flex items-center justify-center mx-auto mb-5">
          <span className="font-serif font-bold text-2xl text-gold-400">{stats.reviewed}</span>
        </div>
        <h3 className="font-serif text-white text-2xl font-bold mb-1">Session complete!</h3>
        <p className="text-stone-400 text-sm mb-4">
          You reviewed {stats.reviewed} card{stats.reviewed !== 1 ? 's' : ''}
        </p>
        <div className="flex justify-center gap-4 mb-6 text-sm flex-wrap">
          {stats.again > 0 && <span className="text-red-400">✗ {stats.again} again</span>}
          {stats.hard  > 0 && <span className="text-orange-400">~ {stats.hard} hard</span>}
          {stats.good  > 0 && <span className="text-stone-300">✓ {stats.good} good</span>}
          {stats.easy  > 0 && <span className="text-green-400">★ {stats.easy} easy</span>}
        </div>
        {nextDue && (
          <p className="flex items-center justify-center gap-1.5 text-stone-500 text-xs mb-6">
            <Calendar className="w-3.5 h-3.5" />
            Next review: {nextDue.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
        )}
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <button onClick={restart}
            className="flex items-center gap-2 px-6 py-3 bg-gold-500 hover:bg-gold-400 text-stone-950 rounded-xl font-semibold text-sm transition-all">
            <RotateCcw className="w-4 h-4" /> Study Due Cards
          </button>
          <button onClick={practiceAll}
            className="flex items-center gap-2 px-5 py-3 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-300 rounded-xl text-sm transition-all">
            Practice All
          </button>
        </div>
      </div>
    );
  }

  // ── Active session ────────────────────────────────────────────────────────────
  const card = queue[pos];

  return (
    <div className="animate-slide-up">
      {/* Progress bar */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-stone-500 text-sm">{pos + 1} / {queue.length} due today</p>
        <p className="text-stone-600 text-xs">{stats.reviewed} reviewed</p>
      </div>
      <div className="h-1.5 bg-stone-800 rounded-full mb-5">
        <div className="h-full bg-gold-500 rounded-full transition-all" style={{ width: `${(pos / queue.length) * 100}%` }} />
      </div>

      {/* Card */}
      <div className="flip-card h-52 cursor-pointer mb-5" onClick={() => !flipped && setFlipped(true)}>
        <div className={`flip-card-inner rounded-2xl ${flipped ? 'flipped' : ''}`} style={{ height: '100%' }}>
          <div className="flip-card-front glass-card rounded-2xl flex flex-col items-center justify-center p-8 text-center border border-gold-500/20">
            <p className="text-stone-500 text-xs uppercase tracking-widest mb-3">Term / Question</p>
            <p className="text-white font-serif text-xl font-semibold">{card.front}</p>
            <p className="text-stone-600 text-xs mt-4">Click to reveal answer</p>
          </div>
          <div className="flip-card-back bg-gold-500/10 border border-gold-500/30 rounded-2xl flex flex-col items-center justify-center p-8 text-center">
            <p className="text-gold-400 text-xs uppercase tracking-widest mb-3">Answer</p>
            <p className="text-stone-200 text-base leading-relaxed">{card.back}</p>
          </div>
        </div>
      </div>

      {/* Rating buttons — shown only after flip */}
      {flipped ? (
        <div>
          <p className="text-stone-500 text-xs text-center mb-3">How well did you know this?</p>
          <div className="grid grid-cols-4 gap-2">
            {RATINGS.map(({ label, q, display, sub, cls }) => (
              <button key={label} onClick={() => rate(q, label)}
                className={`flex flex-col items-center gap-1 py-3 px-2 rounded-xl border text-sm font-semibold transition-all ${cls}`}>
                <span>{display}</span>
                <span className="text-xs font-normal opacity-70">{preview(q)}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-center text-stone-600 text-sm">
          Tap the card to reveal the answer, then rate how well you knew it
        </p>
      )}
    </div>
  );
}

// ── Sparkline ─────────────────────────────────────────────────────────────────
function Sparkline({ data }) {
  if (!data || data.length < 2) return null;
  const W = 120, H = 30;
  const pts = data.map((v, i) => {
    const x = ((i / (data.length - 1)) * (W - 4) + 2).toFixed(1);
    const y = (H - 2 - ((v / 100) * (H - 4))).toFixed(1);
    return `${x},${y}`;
  }).join(' ');
  const last = data[data.length - 1];
  const lx   = (W - 2).toFixed(1);
  const ly   = (H - 2 - ((last / 100) * (H - 4))).toFixed(1);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <polyline points={pts} fill="none" stroke="#d4a853" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
      <circle cx={lx} cy={ly} r="2.5" fill="#d4a853" />
    </svg>
  );
}

// ── Quiz Component ─────────────────────────────────────────────────────────────
function QuizView({ questions, onFinish }) {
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
    if (current + 1 >= questions.length) {
      onFinish?.(score, questions.length);
      setFinished(true);
      return;
    }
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
  const location = useLocation();

  const [mode,        setMode]        = useState('input'); // input | flashcards | quiz
  const [view,        setView]        = useState('study'); // study | history
  const [inputText,   setInputText]   = useState('');
  const [generating,  setGenerating]  = useState(false);
  const [flashcards,  setFlashcards]  = useState([]);
  const [deckId,      setDeckId]      = useState('');
  const [quiz,        setQuiz]        = useState([]);
  const [quizTopic,   setQuizTopic]   = useState('');
  const [error,       setError]       = useState('');
  const [prefillNote, setPrefillNote] = useState('');

  // Auto-fill when navigated from Analyze via "Study This"
  useEffect(() => {
    if (location.state?.content) {
      setInputText(location.state.content);
      setPrefillNote(location.state.title || '');
      // Clear state so refreshing doesn't re-trigger
      window.history.replaceState({}, '');
    }
  }, []);

  const savedNotes = JSON.parse(localStorage.getItem('lectura_notes') || '[]');

  async function generate(type) {
    if (!isConfigured) { setShowModal(true); return; }
    if (!inputText.trim()) { setError('Please enter or paste some text first.'); return; }
    setError(''); setGenerating(true);
    try {
      if (type === 'flashcards') {
        const cards = await generateFlashcards(provider, apiKey, model, inputText);
        setFlashcards(cards);
        setDeckId(hashCards(cards));
        setMode('flashcards');
      } else {
        const questions = await generateQuiz(provider, apiKey, model, inputText);
        setQuiz(questions);
        setQuizTopic(inputText.trim().slice(0, 60));
        setMode('quiz');
      }
    } catch (e) {
      setError(e.message || 'Failed to generate. Check your API key.');
    } finally { setGenerating(false); }
  }

  function handleQuizFinish(score, total) {
    const history = JSON.parse(localStorage.getItem('lectura_quiz_history') || '[]');
    history.unshift({
      id:    Date.now().toString(),
      date:  new Date().toLocaleString(),
      score,
      total,
      pct:   Math.round((score / total) * 100),
      topic: quizTopic || 'Untitled quiz',
    });
    if (history.length > 100) history.pop();
    localStorage.setItem('lectura_quiz_history', JSON.stringify(history));
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-serif text-3xl font-bold text-white mb-1">Study Tools</h1>
          <p className="text-stone-400 text-sm">Generate flashcards or a quiz from any notes, instantly.</p>
        </div>
        {/* Study / History tabs */}
        <div className="flex gap-1 bg-stone-900/60 border border-stone-800/60 rounded-xl p-1 shrink-0">
          <button onClick={() => { setView('study'); setMode('input'); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              view === 'study' ? 'bg-gold-500/20 text-gold-300 border border-gold-500/30' : 'text-stone-500 hover:text-stone-300'
            }`}>
            <Brain className="w-3.5 h-3.5" /> Study
          </button>
          <button onClick={() => setView('history')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              view === 'history' ? 'bg-gold-500/20 text-gold-300 border border-gold-500/30' : 'text-stone-500 hover:text-stone-300'
            }`}>
            <ClipboardList className="w-3.5 h-3.5" /> Quiz History
          </button>
        </div>
      </div>

      {/* ── HISTORY VIEW ──────────────────────────────────────────────────── */}
      {view === 'history' && (() => {
        const history = JSON.parse(localStorage.getItem('lectura_quiz_history') || '[]');
        if (history.length === 0) {
          return (
            <div className="text-center py-16 animate-fade-in">
              <ClipboardList className="w-10 h-10 text-stone-700 mx-auto mb-4" />
              <p className="text-stone-400 font-medium mb-1">No quiz history yet</p>
              <p className="text-stone-600 text-sm">Complete a quiz and your scores will appear here.</p>
            </div>
          );
        }
        const pcts = history.map(h => h.pct).reverse(); // oldest first for sparkline
        const best = Math.max(...history.map(h => h.pct));
        const avg  = Math.round(history.reduce((s, h) => s + h.pct, 0) / history.length);
        return (
          <div className="animate-fade-in">
            {/* Summary stats */}
            <div className="glass-card rounded-2xl p-5 mb-4">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex gap-6">
                  <div>
                    <p className="text-stone-500 text-xs uppercase tracking-wider mb-0.5">Best</p>
                    <p className={`text-2xl font-bold font-serif ${best >= 80 ? 'text-green-400' : best >= 60 ? 'text-gold-400' : 'text-red-400'}`}>{best}%</p>
                  </div>
                  <div>
                    <p className="text-stone-500 text-xs uppercase tracking-wider mb-0.5">Average</p>
                    <p className={`text-2xl font-bold font-serif ${avg >= 80 ? 'text-green-400' : avg >= 60 ? 'text-gold-400' : 'text-red-400'}`}>{avg}%</p>
                  </div>
                  <div>
                    <p className="text-stone-500 text-xs uppercase tracking-wider mb-0.5">Attempts</p>
                    <p className="text-2xl font-bold font-serif text-stone-200">{history.length}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <p className="text-stone-600 text-xs">Score trend</p>
                  <Sparkline data={pcts.slice(-20)} />
                </div>
              </div>
            </div>

            {/* Attempt list */}
            <div className="space-y-2 mb-4">
              {history.map((h, i) => (
                <div key={h.id} className="glass-card rounded-xl px-4 py-3 flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold font-serif text-sm shrink-0 ${
                    h.pct >= 80 ? 'bg-green-500/20 text-green-400' :
                    h.pct >= 60 ? 'bg-gold-500/20 text-gold-400' :
                                  'bg-red-500/20 text-red-400'
                  }`}>{h.pct}%</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-stone-200 text-sm font-medium truncate">{h.topic}</p>
                    <p className="text-stone-600 text-xs mt-0.5">{h.date} · {h.score}/{h.total} correct</p>
                  </div>
                  <div className="w-20 shrink-0">
                    <div className="h-1.5 bg-stone-800 rounded-full">
                      <div className={`h-full rounded-full transition-all ${
                        h.pct >= 80 ? 'bg-green-500' : h.pct >= 60 ? 'bg-gold-500' : 'bg-red-500'
                      }`} style={{ width: `${h.pct}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => { localStorage.removeItem('lectura_quiz_history'); setView('study'); }}
              className="text-xs text-stone-600 hover:text-red-400 transition-colors">
              Clear history
            </button>
          </div>
        );
      })()}

      {view === 'study' && mode === 'input' && (
        <>
          {/* Pre-fill banner from Analyze */}
          {prefillNote && (
            <div className="flex items-center gap-3 bg-gold-500/10 border border-gold-500/30 rounded-xl px-4 py-3 mb-4">
              <Brain className="w-4 h-4 text-gold-400 shrink-0" />
              <p className="text-gold-300 text-sm flex-1">
                Ready to study: <span className="font-semibold">{prefillNote}</span>
              </p>
              <button onClick={() => { setInputText(''); setPrefillNote(''); }} className="text-stone-500 hover:text-stone-300 text-xs transition-colors">
                Clear
              </button>
            </div>
          )}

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

      {/* Flashcards (Spaced Repetition) */}
      {view === 'study' && mode === 'flashcards' && flashcards.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-serif text-xl text-white font-semibold flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-gold-400" /> Flashcards
            </h2>
            <button onClick={() => setMode('input')} className="text-stone-500 hover:text-stone-300 text-sm transition-colors">← Back</button>
          </div>
          <p className="text-stone-600 text-xs mb-5">Spaced repetition — cards you struggle with come back sooner.</p>
          <SRSFlashcardView cards={flashcards} deckId={deckId} />
        </div>
      )}

      {/* Quiz */}
      {view === 'study' && mode === 'quiz' && quiz.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-xl text-white font-semibold flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-gold-400" /> Quiz
            </h2>
            <button onClick={() => setMode('input')} className="text-stone-500 hover:text-stone-300 text-sm transition-colors">← Back</button>
          </div>
          <div className="glass-card rounded-2xl p-6">
            <QuizView questions={quiz} onFinish={handleQuizFinish} />
          </div>
        </div>
      )}
    </div>
  );
}
