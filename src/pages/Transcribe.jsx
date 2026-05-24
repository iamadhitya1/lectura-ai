import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Mic, MicOff, Sparkles, Download, Trash2, Save, AlertCircle,
  Upload, FileAudio, Globe, X,
} from 'lucide-react';
import { useApi } from '../context/ApiContext';
import { formatTranscript, transcribeAudio } from '../utils/llm';
import MarkdownRenderer from '../components/MarkdownRenderer';

// Whisper (upload tab) — ISO 639-1 codes
const LANGUAGES = [
  { code: '',   label: 'Auto-detect' },
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'ar', label: 'Arabic' },
  { code: 'zh', label: 'Chinese' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'ru', label: 'Russian' },
  { code: 'it', label: 'Italian' },
  { code: 'tr', label: 'Turkish' },
];

// Web Speech API (live tab) — BCP-47 language tags
const LIVE_LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
  { code: 'ar-SA', label: 'Arabic' },
  { code: 'zh-CN', label: 'Chinese (Simplified)' },
  { code: 'ja-JP', label: 'Japanese' },
  { code: 'ko-KR', label: 'Korean' },
  { code: 'pt-BR', label: 'Portuguese (Brazil)' },
  { code: 'ru-RU', label: 'Russian' },
  { code: 'it-IT', label: 'Italian' },
  { code: 'tr-TR', label: 'Turkish' },
];

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Transcribe() {
  const { provider, apiKey, model, isConfigured, setShowModal } = useApi();

  // Shared state
  const [activeTab,   setActiveTab]   = useState('live');
  const [rawText,     setRawText]     = useState('');
  const [formatted,   setFormatted]   = useState('');
  const [formatting,  setFormatting]  = useState(false);
  const [error,       setError]       = useState('');
  const [saved,       setSaved]       = useState(false);

  // Live tab state
  const [isRecording, setIsRecording] = useState(false);
  const [interim,     setInterim]     = useState('');
  const [supported,   setSupported]   = useState(true);
  const [liveLang,    setLiveLang]    = useState('en-US');

  // Upload tab state
  const [audioFile,     setAudioFile]     = useState(null);
  const [transcribing,  setTranscribing]  = useState(false);
  const [uploadLang,    setUploadLang]    = useState('');
  const [uploadProgress, setUploadProgress] = useState('');

  const recognitionRef = useRef(null);
  const rawRef         = useRef('');
  const fileInputRef   = useRef();

  // ── Live recording setup ──────────────────────────────────────────────────
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { setSupported(false); return; }

    const recognition = new SpeechRecognition();
    recognition.continuous     = true;
    recognition.interimResults = true;
    recognition.lang           = liveLang;

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript   = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += t + ' ';
        else interimTranscript += t;
      }
      if (finalTranscript) { rawRef.current += finalTranscript; setRawText(rawRef.current); }
      setInterim(interimTranscript);
    };
    recognition.onerror = (e) => { if (e.error !== 'no-speech') setError(`Mic error: ${e.error}`); };
    recognition.onend   = () => { if (isRecording) recognition.start(); };
    recognitionRef.current = recognition;
  }, [isRecording, liveLang]);

  const startRecording = useCallback(() => {
    setError(''); setSaved(false); setFormatted('');
    rawRef.current = rawText;
    recognitionRef.current?.start();
    setIsRecording(true);
  }, [rawText]);

  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop();
    setIsRecording(false);
    setInterim('');
  }, []);

  // ── Whisper upload ────────────────────────────────────────────────────────
  const handleAudioFile = (file) => {
    if (!file) return;
    const allowed = ['audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/webm', 'audio/m4a', 'audio/x-m4a', 'video/mp4'];
    const ext = file.name.split('.').pop().toLowerCase();
    const allowedExt = ['mp3', 'mp4', 'wav', 'webm', 'm4a', 'mpeg', 'mpga'];
    if (!allowedExt.includes(ext)) {
      setError('Unsupported file type. Use MP3, M4A, WAV, WebM, or MP4.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError('File too large. Whisper supports files up to 25 MB.');
      return;
    }
    setError('');
    setAudioFile(file);
    setRawText('');
    setFormatted('');
  };

  const handleWhisperTranscribe = async () => {
    if (!audioFile) return;
    if (provider !== 'groq') {
      setError('Audio transcription requires a Groq API key. Switch to Groq in the API Key settings.');
      return;
    }
    if (!isConfigured) { setShowModal(true); return; }

    setError('');
    setTranscribing(true);
    setUploadProgress('Uploading audio to Groq Whisper…');

    try {
      setUploadProgress('Transcribing… this may take a moment.');
      const result = await transcribeAudio(apiKey, audioFile, uploadLang);
      rawRef.current = result;
      setRawText(result);
      setUploadProgress('');
    } catch (e) {
      setError(e.message || 'Transcription failed. Check your Groq API key.');
      setUploadProgress('');
    } finally {
      setTranscribing(false);
    }
  };

  // ── Shared actions ────────────────────────────────────────────────────────
  const handleFormat = async () => {
    if (!rawText.trim()) return;
    if (!isConfigured) { setShowModal(true); return; }
    setFormatting(true); setError('');
    try {
      const result = await formatTranscript(provider, apiKey, model, rawText);
      setFormatted(result);
    } catch (e) {
      setError(e.message || 'Failed to format. Check your API key.');
    } finally { setFormatting(false); }
  };

  const handleSave = () => {
    const text = formatted || rawText;
    if (!text.trim()) return;
    const notes = JSON.parse(localStorage.getItem('lectura_notes') || '[]');
    notes.unshift({
      id:      Date.now().toString(),
      title:   `${activeTab === 'upload' && audioFile ? audioFile.name.replace(/\.[^.]+$/, '') : 'Lecture'} — ${new Date().toLocaleDateString()}`,
      type:    'transcript',
      content: text,
      date:    new Date().toLocaleString(),
    });
    if (notes.length > 50) notes.pop();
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
    a.download = `lectura-transcript-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setRawText(''); setFormatted(''); setInterim('');
    rawRef.current = ''; setError(''); setSaved(false);
    setAudioFile(null); setUploadProgress('');
  };

  const hasContent = rawText.trim().length > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-white mb-2">Transcription</h1>
        <p className="text-stone-400 text-sm">Record live or upload an audio file — get AI-formatted study notes.</p>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 bg-stone-900/60 border border-stone-800/60 rounded-xl p-1 mb-6 w-fit">
        <button
          onClick={() => { setActiveTab('live'); setError(''); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'live'
              ? 'bg-gold-500/20 text-gold-300 border border-gold-500/30'
              : 'text-stone-500 hover:text-stone-300'
          }`}
        >
          <Mic className="w-4 h-4" /> Live Recording
        </button>
        <button
          onClick={() => { setActiveTab('upload'); setError(''); stopRecording(); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'upload'
              ? 'bg-gold-500/20 text-gold-300 border border-gold-500/30'
              : 'text-stone-500 hover:text-stone-300'
          }`}
        >
          <Upload className="w-4 h-4" /> Upload Audio
          <span className="text-[10px] px-1.5 py-0.5 bg-gold-500/20 text-gold-400 rounded-full border border-gold-500/30 font-semibold">
            NEW
          </span>
        </button>
      </div>

      {/* ── LIVE TAB ─────────────────────────────────────────────────────── */}
      {activeTab === 'live' && (
        <div className="glass-card rounded-2xl p-6 mb-6">
          {!supported ? (
            <div className="flex items-start gap-3 text-amber-300 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p>Live transcription requires <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>. Switch browser or use the Upload tab instead.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Language selector */}
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4 text-stone-500 shrink-0" />
                <label className="text-stone-400 text-sm shrink-0">Language</label>
                <select
                  value={liveLang}
                  onChange={e => setLiveLang(e.target.value)}
                  disabled={isRecording}
                  className="flex-1 max-w-xs bg-stone-900/80 border border-stone-700/60 rounded-xl px-3 py-2 text-stone-200 text-sm focus:outline-none focus:border-gold-500/60 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {LIVE_LANGUAGES.map(l => (
                    <option key={l.code} value={l.code}>{l.label}</option>
                  ))}
                </select>
                {isRecording && <p className="text-stone-600 text-xs">Stop recording to change language</p>}
              </div>

              {/* Record button row */}
              <div className="flex flex-col sm:flex-row items-center gap-4">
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

                <div className="flex items-center gap-2 ml-auto flex-wrap">
                {hasContent && (
                  <>
                    <button onClick={handleFormat} disabled={formatting || isRecording}
                      className="flex items-center gap-2 px-4 py-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-200 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                      {formatting ? <Spinner /> : <Sparkles className="w-4 h-4 text-gold-400" />}
                      {formatting ? 'Formatting…' : 'Format with AI'}
                    </button>
                    <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-200 rounded-xl text-sm font-medium transition-all">
                      <Save className="w-4 h-4 text-gold-400" /> {saved ? 'Saved ✓' : 'Save'}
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
            </div>
          )}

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
      )}

      {/* ── UPLOAD TAB ───────────────────────────────────────────────────── */}
      {activeTab === 'upload' && (
        <div className="glass-card rounded-2xl p-6 mb-6 space-y-5">

          {/* Provider warning */}
          {isConfigured && provider !== 'groq' && (
            <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-amber-300 text-sm">
                Audio transcription uses Groq Whisper and requires a <strong>Groq API key</strong>.
                {' '}<button onClick={() => setShowModal(true)} className="underline hover:text-amber-200">Switch to Groq →</button>
              </p>
            </div>
          )}

          {/* Drop zone */}
          <div
            onDrop={e => { e.preventDefault(); handleAudioFile(e.dataTransfer.files[0]); }}
            onDragOver={e => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-stone-700/60 hover:border-gold-500/50 rounded-xl p-10 text-center cursor-pointer transition-colors group"
          >
            <input
              ref={fileInputRef} type="file"
              accept=".mp3,.mp4,.m4a,.wav,.webm,.mpeg,.mpga"
              className="hidden"
              onChange={e => handleAudioFile(e.target.files[0])}
            />
            {audioFile ? (
              <div className="flex items-center justify-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center">
                  <FileAudio className="w-6 h-6 text-gold-400" />
                </div>
                <div className="text-left">
                  <p className="text-gold-400 font-medium">{audioFile.name}</p>
                  <p className="text-stone-500 text-xs mt-0.5">{formatBytes(audioFile.size)} · Click to change</p>
                </div>
                <button
                  onClick={e => { e.stopPropagation(); setAudioFile(null); setRawText(''); setFormatted(''); }}
                  className="ml-2 text-stone-600 hover:text-stone-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div>
                <FileAudio className="w-10 h-10 text-stone-700 mx-auto mb-3 group-hover:text-gold-600 transition-colors" />
                <p className="text-stone-300 font-medium group-hover:text-white transition-colors">
                  Drop an audio file or click to browse
                </p>
                <p className="text-stone-600 text-xs mt-1">
                  MP3, M4A, WAV, WebM, MP4 · Max 25 MB
                </p>
              </div>
            )}
          </div>

          {/* Language selector */}
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-stone-500 shrink-0" />
            <label className="text-stone-400 text-sm shrink-0">Language</label>
            <select
              value={uploadLang}
              onChange={e => setUploadLang(e.target.value)}
              className="flex-1 max-w-xs bg-stone-900/80 border border-stone-700/60 rounded-xl px-3 py-2 text-stone-200 text-sm focus:outline-none focus:border-gold-500/60 transition-colors"
            >
              {LANGUAGES.map(l => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
            <p className="text-stone-600 text-xs">Auto-detect works well for most files</p>
          </div>

          {/* Transcribe button + actions */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={handleWhisperTranscribe}
              disabled={!audioFile || transcribing}
              className="flex items-center gap-2 px-6 py-3 bg-gold-500 hover:bg-gold-400 disabled:bg-stone-700 disabled:text-stone-500 disabled:cursor-not-allowed text-stone-950 font-semibold rounded-xl transition-all text-sm"
            >
              {transcribing ? <><Spinner /> Transcribing…</> : <><Sparkles className="w-4 h-4" /> Transcribe with Whisper</>}
            </button>

            {uploadProgress && (
              <p className="text-stone-400 text-xs flex items-center gap-2">
                <Spinner /> {uploadProgress}
              </p>
            )}

            {hasContent && !transcribing && (
              <div className="flex items-center gap-2 ml-auto">
                <button onClick={handleFormat} disabled={formatting}
                  className="flex items-center gap-2 px-4 py-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-200 rounded-xl text-sm font-medium transition-all disabled:opacity-40">
                  {formatting ? <Spinner /> : <Sparkles className="w-4 h-4 text-gold-400" />}
                  {formatting ? 'Formatting…' : 'Format with AI'}
                </button>
                <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-200 rounded-xl text-sm font-medium transition-all">
                  <Save className="w-4 h-4 text-gold-400" /> {saved ? 'Saved ✓' : 'Save'}
                </button>
                <button onClick={handleDownload} className="p-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-400 hover:text-white rounded-xl transition-all">
                  <Download className="w-4 h-4" />
                </button>
                <button onClick={handleClear} className="p-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700/60 text-stone-400 hover:text-red-400 rounded-xl transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {!isConfigured && (
            <div className="flex items-center gap-3 bg-gold-500/10 border border-gold-500/30 rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 text-gold-400 shrink-0" />
              <p className="text-gold-300 text-sm">
                Add your Groq API key to use Whisper.{' '}
                <button onClick={() => setShowModal(true)} className="underline hover:text-gold-200">Add key →</button>
              </p>
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-950/50 border border-red-700/50 rounded-xl p-4 mb-4 text-red-300 text-sm flex gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {error}
        </div>
      )}

      {/* Transcript panels — shared between both tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Raw */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-stone-800/60 flex items-center justify-between">
            <span className="text-stone-400 text-xs font-medium uppercase tracking-wider">Raw Transcript</span>
            {rawText && <span className="text-stone-600 text-xs">{rawText.split(' ').filter(Boolean).length} words</span>}
          </div>
          <div className="p-5 min-h-64 max-h-96 overflow-y-auto">
            {rawText ? (
              <p className="text-stone-300 text-sm leading-relaxed whitespace-pre-wrap">
                {rawText}
                {interim && <span className="text-stone-500 italic"> {interim}</span>}
              </p>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                {activeTab === 'live'
                  ? <><Mic className="w-8 h-8 text-stone-700 mb-3" /><p className="text-stone-600 text-sm">Hit record and start speaking.</p></>
                  : <><FileAudio className="w-8 h-8 text-stone-700 mb-3" /><p className="text-stone-600 text-sm">Upload a file and click Transcribe.</p></>
                }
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
              <MarkdownRenderer content={formatted} />
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <Sparkles className="w-8 h-8 text-stone-700 mb-3" />
                <p className="text-stone-600 text-sm">Click "Format with AI" to get<br />clean, structured study notes.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="mt-6 glass-card rounded-2xl p-5">
        <p className="text-gold-400 text-xs font-semibold uppercase tracking-wider mb-3">
          {activeTab === 'live' ? '💡 Live Recording Tips' : '💡 Upload Tips'}
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {activeTab === 'live' ? [
            'Use Chrome or Edge for best speech recognition',
            'Speak clearly at a moderate pace',
            'Works best in a quiet environment',
            'Format with AI after recording ends for clean notes',
            'Save notes to use them in Study Tools',
            'Download notes as .txt for offline access',
          ] : [
            'Works in any browser — no Chrome required',
            'Supports MP3, M4A, WAV, WebM, and MP4',
            'Max file size is 25 MB per file',
            'Set language manually for better accuracy',
            'Powered by Groq Whisper — requires a Groq API key',
            'Format with AI after transcribing for structured notes',
          ].map(tip => (
            <li key={tip} className="flex items-start gap-2 text-stone-400 text-xs">
              <span className="text-gold-500 mt-0.5 shrink-0">›</span> {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
