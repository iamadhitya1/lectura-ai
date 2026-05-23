import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, Sparkles, Download, Trash2, Save, AlertCircle } from 'lucide-react';
import { useApi } from '../context/ApiContext';
import { formatTranscript } from '../utils/llm';

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

export default function Transcribe() {
  const { provider, apiKey, model, isConfigured, setShowModal } = useApi();

  const [isRecording, setIsRecording]   = useState(false);
  const [rawText,     setRawText]       = useState('');
  const [formatted,   setFormatted]     = useState('');
  const [interim,     setInterim]       = useState('');
  const [formatting,  setFormatting]    = useState(false);
  const [error,       setError]         = useState('');
  const [saved,       setSaved]         = useState(false);
  const [supported,   setSupported]     = useState(true);

  const recognitionRef = useRef(null);
  const rawRef         = useRef('');

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { setSupported(false); return; }

    const recognition = new SpeechRecognition();
    recognition.continuous      = true;
    recognition.interimResults  = true;
    recognition.lang            = 'en-US';

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript   = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        rawRef.current += finalTranscript;
        setRawText(rawRef.current);
      }
      setInterim(interimTranscript);
    };

    recognition.onerror = (e) => {
      if (e.error !== 'no-speech') setError(`Microphone error: ${e.error}`);
    };

    recognition.onend = () => {
      if (isRecording) recognition.start();
    };

    recognitionRef.current = recognition;
  }, [isRecording]);

  const startRecording = useCallback(() => {
    setError('');
    setSaved(false);
    setFormatted('');
    rawRef.current = rawText;
    recognitionRef.current?.start();
    setIsRecording(true);
  }, [rawText]);

  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop();
    setIsRecording(false);
    setInterim('');
  }, []);

  const handleFormat = async () => {
    if (!rawRef.current.trim() && !rawText.trim()) return;
    if (!isConfigured) { setShowModal(true); return; }
    setFormatting(true);
    setError('');
    try {
      const result = await formatTranscript(provider, apiKey, model, rawText || rawRef.current);
      setFormatted(result);
    } catch (e) {
      setError(e.message || 'Failed to format. Check your API key.');
    } finally {
      setFormatting(false);
    }
  };

  const handleSave = () => {
    const text = formatted || rawText;
    if (!text.trim()) return;
    const notes = JSON.parse(localStorage.getItem('lectura_notes') || '[]');
    notes.unshift({
      id:      Date.now().toString(),
      title:   `Lecture — ${new Date().toLocaleDateString()}`,
      type:    'transcript',
      content: text,
      date:    new Date().toLocaleString(),
    });
    if (notes.length > 20) notes.pop();
    localStorage.setItem('lectura_notes', JSON.stringify(notes));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleDownload = () => {
    const text = formatted || rawText;
    if (!text.trim()) return;
    const blob = new Blob([text], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `lectura-notes-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setRawText(''); setFormatted(''); setInterim('');
    rawRef.current = ''; setError(''); setSaved(false);
  };

  const hasContent = rawText.trim().length > 0;

  if (!supported) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
        <h2 className="font-serif text-2xl text-white font-semibold mb-3">Browser Not Supported</h2>
        <p className="text-stone-400 leading-relaxed">
          Live transcription requires the Web Speech API, which is available in <strong className="text-white">Google Chrome</strong> or <strong className="text-white">Microsoft Edge</strong>. Please open Lectura.AI in one of these browsers.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-white mb-2">Live Transcription</h1>
        <p className="text-stone-400 text-sm">Press record, speak, and watch your lecture become structured notes.</p>
      </div>

      {/* Controls */}
      <div className="glass-card rounded-2xl p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Record Button */}
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`flex items-center gap-3 px-6 py-3.5 rounded-xl font-semibold text-sm transition-all ${
              isRecording
                ? 'bg-red-600 hover:bg-red-500 text-white record-pulse'
                : 'bg-gold-500 hover:bg-gold-400 text-stone-950'
            }`}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isRecording ? 'Stop Recording' : 'Start Recording'}
          </button>

          {isRecording && (
            <div className="flex items-center gap-2 text-red-400 text-sm">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Recording…
            </div>
          )}

          <div className="flex items-center gap-2 ml-auto">
            {hasContent && (
              <>
                <button
                  onClick={handleFormat}
                  disabled={formatting || isRecording}
                  className="flex items-center gap-2 px-4 py-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-200 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {formatting ? <Spinner /> : <Sparkles className="w-4 h-4 text-gold-400" />}
                  {formatting ? 'Formatting…' : 'Format with AI'}
                </button>
                <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-200 rounded-xl text-sm font-medium transition-all">
                  <Save className="w-4 h-4 text-gold-400" />
                  {saved ? 'Saved ✓' : 'Save'}
                </button>
                <button onClick={handleDownload} className="p-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-400 hover:text-white rounded-xl transition-all">
                  <Download className="w-4 h-4" />
                </button>
                <button onClick={handleClear} className="p-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-400 hover:text-red-400 rounded-xl transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {!isConfigured && hasContent && (
          <div className="mt-4 flex items-center gap-3 bg-gold-500/10 border border-gold-500/30 rounded-xl px-4 py-3">
            <AlertCircle className="w-4 h-4 text-gold-400 shrink-0" />
            <p className="text-gold-300 text-sm">
              Add your API key to format with AI.{' '}
              <button onClick={() => setShowModal(true)} className="underline hover:text-gold-200">Add key →</button>
            </p>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-950/50 border border-red-700/50 rounded-xl p-4 mb-4 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Transcript Area */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Raw */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-stone-800/60 flex items-center justify-between">
            <span className="text-stone-400 text-xs font-medium uppercase tracking-wider">Raw Transcript</span>
            {rawText && <span className="text-stone-600 text-xs">{rawText.split(' ').length} words</span>}
          </div>
          <div className="p-5 min-h-64 max-h-96 overflow-y-auto">
            {rawText ? (
              <p className="text-stone-300 text-sm leading-relaxed whitespace-pre-wrap">
                {rawText}
                {interim && <span className="text-stone-500 italic"> {interim}</span>}
              </p>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <Mic className="w-8 h-8 text-stone-700 mb-3" />
                <p className="text-stone-600 text-sm">Hit record and start speaking.<br />Your words appear here in real-time.</p>
              </div>
            )}
          </div>
        </div>

        {/* Formatted */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-stone-800/60 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            <span className="text-stone-400 text-xs font-medium uppercase tracking-wider">AI-Formatted Notes</span>
          </div>
          <div className="p-5 min-h-64 max-h-96 overflow-y-auto">
            {formatting ? (
              <div className="flex items-center justify-center h-48 gap-3 text-stone-500">
                <Spinner /> <span className="text-sm">Formatting your notes…</span>
              </div>
            ) : formatted ? (
              <div className="text-stone-300 text-sm leading-relaxed whitespace-pre-wrap prose-sm">
                {formatted.split('\n').map((line, i) => {
                  if (line.startsWith('## ')) return <h3 key={i} className="text-white font-semibold font-serif text-base mt-4 mb-2">{line.replace('## ', '')}</h3>;
                  if (line.startsWith('# '))  return <h2 key={i} className="text-gold-300 font-bold font-serif text-lg mt-2 mb-3">{line.replace('# ', '')}</h2>;
                  if (line.startsWith('- ') || line.startsWith('• ')) return <li key={i} className="text-stone-300 ml-4 list-disc mb-1">{line.replace(/^[-•] /, '')}</li>;
                  if (line.startsWith('**') && line.endsWith('**')) return <p key={i} className="text-white font-semibold my-1">{line.replace(/\*\*/g, '')}</p>;
                  return line ? <p key={i} className="mb-1">{line}</p> : <br key={i} />;
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <Sparkles className="w-8 h-8 text-stone-700 mb-3" />
                <p className="text-stone-600 text-sm">After recording, click "Format with AI"<br />to get clean, structured study notes.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="mt-6 glass-card rounded-2xl p-5">
        <p className="text-gold-400 text-xs font-semibold uppercase tracking-wider mb-3">💡 Tips for best results</p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            'Use Chrome or Edge for best speech recognition accuracy',
            'Speak clearly and at a moderate pace',
            'Works best in a quiet environment',
            'Format with AI after recording ends for clean notes',
            'Save notes to use them in Study Tools for quizzes',
            'Download notes as .txt for offline access',
          ].map(tip => (
            <li key={tip} className="flex items-start gap-2 text-stone-400 text-xs">
              <span className="text-gold-500 mt-0.5">›</span> {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
