import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Sparkles, MessageCircle, Lightbulb, Save, Download, AlertCircle, Brain } from 'lucide-react';
import { useApi } from '../context/ApiContext';
import { extractTextFromPDF, extractTextFromDOCX, truncateText } from '../utils/parseDoc';
import { getSummary, getKeyConcepts, askQuestion } from '../utils/llm';
import MarkdownRenderer from '../components/MarkdownRenderer';

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

export default function Analyze() {
  const { provider, apiKey, model, isConfigured, setShowModal } = useApi();
  const navigate = useNavigate();

  const [docText,   setDocText]   = useState('');
  const [fileName,  setFileName]  = useState('');
  const [parsing,   setParsing]   = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [summary,   setSummary]   = useState('');
  const [concepts,  setConcepts]  = useState([]);
  const [activeTab, setActiveTab] = useState('summary');
  const [qaMessages,setQaMessages]= useState([]);
  const [qaInput,   setQaInput]   = useState('');
  const [qaLoading, setQaLoading] = useState(false);
  const [error,     setError]     = useState('');
  const [saved,     setSaved]     = useState(false);
  const fileRef = useRef();

  async function handleFile(file) {
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(ext)) { setError('Only PDF and DOCX files are supported.'); return; }
    setError(''); setParsing(true); setDocText(''); setSummary(''); setConcepts([]); setQaMessages([]); setFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const text   = ext === 'pdf' ? await extractTextFromPDF(buffer) : await extractTextFromDOCX(buffer);
      if (!text.trim()) throw new Error('Could not extract text from this file.');
      setDocText(truncateText(text));
    } catch (e) {
      setError(e.message || 'Failed to parse the document.'); setFileName('');
    } finally { setParsing(false); }
  }

  async function analyze() {
    if (!isConfigured) { setShowModal(true); return; }
    if (!docText) { setError('Please upload a document first.'); return; }
    setError(''); setAnalyzing(true); setSummary(''); setConcepts([]); setQaMessages([]);
    try {
      const [sum, kc] = await Promise.all([
        getSummary(provider, apiKey, model, docText),
        getKeyConcepts(provider, apiKey, model, docText),
      ]);
      setSummary(sum); setConcepts(kc); setActiveTab('summary');
    } catch (e) {
      setError(e.message || 'API error. Check your key and try again.');
    } finally { setAnalyzing(false); }
  }

  async function sendQuestion(e) {
    e.preventDefault();
    const q = qaInput.trim();
    if (!q || qaLoading) return;
    setQaInput('');
    setQaMessages(prev => [...prev, { role: 'user', content: q }]);
    setQaLoading(true);
    try {
      const answer = await askQuestion(provider, apiKey, model, docText, q);
      setQaMessages(prev => [...prev, { role: 'assistant', content: answer }]);
    } catch (e) {
      setQaMessages(prev => [...prev, { role: 'assistant', content: `Error: ${e.message}` }]);
    } finally { setQaLoading(false); }
  }

  const handleSave = () => {
    if (!summary && !docText) return;
    const notes = JSON.parse(localStorage.getItem('lectura_notes') || '[]');
    notes.unshift({
      id:      Date.now().toString(),
      title:   fileName || `Document — ${new Date().toLocaleDateString()}`,
      type:    'document',
      content: summary || docText,
      date:    new Date().toLocaleString(),
    });
    if (notes.length > 50) notes.pop();
    localStorage.setItem('lectura_notes', JSON.stringify(notes));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleStudyThis = () => {
    const content = summary || docText;
    if (!content) return;
    // Save to notes first so it shows in the library too
    const notes = JSON.parse(localStorage.getItem('lectura_notes') || '[]');
    const title = fileName || `Document — ${new Date().toLocaleDateString()}`;
    if (!notes.find(n => n.title === title)) {
      notes.unshift({ id: Date.now().toString(), title, type: 'document', content, date: new Date().toLocaleString() });
      if (notes.length > 50) notes.pop();
      localStorage.setItem('lectura_notes', JSON.stringify(notes));
    }
    // Navigate to Study Tools with content pre-filled via router state
    navigate('/study', { state: { content, title } });
  };

  const handleDownload = () => {
    const base  = fileName ? fileName.replace(/\.[^.]+$/, '') : 'document';
    const stamp = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
    let content = '';
    let filename = '';

    if (activeTab === 'summary' && summary) {
      content  = summary;
      filename = `${base}-summary-${stamp}.md`;
    } else if (activeTab === 'concepts' && concepts.length > 0) {
      content  = `# Key Concepts — ${base}\n\n`
               + concepts.map(c => `## ${c.term}\n${c.definition}`).join('\n\n');
      filename = `${base}-concepts-${stamp}.md`;
    } else if (activeTab === 'qa' && qaMessages.length > 0) {
      content  = `# Q&A — ${base}\n\n`
               + qaMessages
                   .map(m => m.role === 'user'
                     ? `**You:** ${m.content}`
                     : `**Lectura.AI:** ${m.content}`)
                   .join('\n\n---\n\n');
      filename = `${base}-qa-${stamp}.md`;
    } else {
      return;
    }

    const blob = new Blob([content], { type: 'text/markdown' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasResults = summary || concepts.length > 0;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-white mb-2">Document Analyzer</h1>
        <p className="text-stone-400 text-sm">Upload any PDF or DOCX — get a summary, key concepts, and Q&A chat.</p>
      </div>

      {/* Step 1: API Key */}
      <div className="glass-card rounded-2xl p-5 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-6 h-6 rounded-full bg-gold-500 text-stone-950 text-xs font-bold flex items-center justify-center">1</span>
            <p className="text-stone-300 text-sm font-medium">AI Provider &amp; API Key</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all ${
              isConfigured
                ? 'border-gold-500/40 bg-gold-500/10 text-gold-400'
                : 'border-stone-600 bg-stone-800 text-stone-300 hover:text-white'
            }`}
          >
            {isConfigured ? '✓ Key configured' : 'Add API Key'}
          </button>
        </div>
      </div>

      {/* Step 2: Upload */}
      <div className="glass-card rounded-2xl p-5 mb-4">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-6 h-6 rounded-full bg-gold-500 text-stone-950 text-xs font-bold flex items-center justify-center">2</span>
          <p className="text-stone-300 text-sm font-medium">Upload Document</p>
        </div>
        <div
          onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
          onDragOver={e => e.preventDefault()}
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-stone-700/60 hover:border-gold-500/50 rounded-xl p-10 text-center cursor-pointer transition-colors group"
        >
          <input ref={fileRef} type="file" accept=".pdf,.docx" className="hidden" onChange={e => handleFile(e.target.files[0])} />
          {parsing ? (
            <div className="flex items-center justify-center gap-2 text-stone-400"><Spinner /> Parsing document…</div>
          ) : fileName ? (
            <div>
              <p className="text-gold-400 font-medium">✓ {fileName}</p>
              <p className="text-stone-600 text-xs mt-1">Click to change file</p>
            </div>
          ) : (
            <div>
              <BookOpen className="w-8 h-8 text-stone-700 mx-auto mb-3 group-hover:text-gold-600 transition-colors" />
              <p className="text-stone-300 font-medium group-hover:text-white transition-colors">Drop a file or click to browse</p>
              <p className="text-stone-600 text-xs mt-1">PDF or DOCX · Processed entirely in your browser</p>
            </div>
          )}
        </div>
      </div>

      {/* Step 3: Analyze */}
      <div className="glass-card rounded-2xl p-5 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-6 h-6 rounded-full bg-gold-500 text-stone-950 text-xs font-bold flex items-center justify-center">3</span>
          <p className="text-stone-300 text-sm font-medium">Analyse</p>
        </div>
        <button
          onClick={analyze}
          disabled={analyzing || parsing || !docText}
          className="w-full py-3 bg-gold-500 hover:bg-gold-400 disabled:bg-stone-700 disabled:text-stone-500 disabled:cursor-not-allowed text-stone-950 font-semibold rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
        >
          {analyzing ? <><Spinner /> Analysing…</> : <><Sparkles className="w-4 h-4" /> Analyse Document</>}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-950/50 border border-red-700/50 rounded-xl p-4 mb-4 text-red-300 text-sm flex gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {error}
        </div>
      )}

      {/* Results */}
      {hasResults && (
        <div className="glass-card rounded-2xl overflow-hidden animate-slide-up">
          {/* Tabs */}
          <div className="flex border-b border-stone-800/60">
            {[
              { id: 'summary',  label: 'Summary',      icon: Sparkles },
              { id: 'concepts', label: `Key Concepts${concepts.length ? ` (${concepts.length})` : ''}`, icon: Lightbulb },
              { id: 'qa',       label: 'Ask a Question', icon: MessageCircle },
            ].map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 px-4 py-3.5 text-xs font-medium transition-colors ${
                  activeTab === id ? 'text-gold-400 border-b-2 border-gold-500' : 'text-stone-500 hover:text-stone-300'
                }`}>
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
            <div className="ml-auto flex items-center px-3 gap-3">
              <button onClick={handleSave} className="text-xs text-stone-500 hover:text-gold-400 flex items-center gap-1 transition-colors">
                <Save className="w-3.5 h-3.5" /> {saved ? 'Saved ✓' : 'Save'}
              </button>
              <button
                onClick={handleDownload}
                title="Download as Markdown"
                className="text-xs text-stone-500 hover:text-gold-400 flex items-center gap-1 transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> .md
              </button>
              <button
                onClick={handleStudyThis}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gold-500 hover:bg-gold-400 text-stone-950 font-semibold rounded-lg text-xs transition-all"
              >
                <Brain className="w-3.5 h-3.5" /> Study This
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Summary */}
            {activeTab === 'summary' && (
              <MarkdownRenderer content={summary} />
            )}

            {/* Key Concepts */}
            {activeTab === 'concepts' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {concepts.length === 0
                  ? <p className="text-stone-500 text-sm col-span-2">No key concepts extracted.</p>
                  : concepts.map((c, i) => (
                    <div key={i} className="bg-stone-900/60 border border-stone-800/60 rounded-xl p-4">
                      <p className="text-gold-300 font-semibold text-sm mb-1">{c.term}</p>
                      <p className="text-stone-400 text-xs leading-relaxed">{c.definition}</p>
                    </div>
                  ))
                }
              </div>
            )}

            {/* Q&A */}
            {activeTab === 'qa' && (
              <div>
                {qaMessages.length === 0 && (
                  <p className="text-stone-500 text-sm mb-4">Ask anything — e.g. "What is the main argument?" or "What are the key dates?"</p>
                )}
                <div className="space-y-3 mb-4 max-h-72 overflow-y-auto">
                  {qaMessages.map((msg, i) => (
                    <div key={i} className={`rounded-xl px-4 py-3 text-sm ${
                      msg.role === 'user'
                        ? 'bg-gold-500/10 border border-gold-500/20 text-stone-200 ml-8'
                        : 'bg-stone-800/80 border border-stone-700/40 text-stone-300 mr-8'
                    }`}>
                      <p className="text-xs font-semibold mb-1 opacity-50">{msg.role === 'user' ? 'You' : 'Lectura.AI'}</p>
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    </div>
                  ))}
                  {qaLoading && (
                    <div className="bg-stone-800/80 border border-stone-700/40 rounded-xl px-4 py-3 text-stone-400 text-sm flex items-center gap-2 mr-8">
                      <Spinner /> Thinking…
                    </div>
                  )}
                </div>
                <form onSubmit={sendQuestion} className="flex gap-2">
                  <input
                    type="text" value={qaInput} onChange={e => setQaInput(e.target.value)}
                    placeholder="Ask a question about this document…"
                    className="flex-1 bg-stone-900/80 border border-stone-700/60 rounded-xl px-4 py-2.5 text-stone-100 text-sm placeholder-stone-600 focus:outline-none focus:border-gold-500/60 transition-colors"
                  />
                  <button type="submit" disabled={!qaInput.trim() || qaLoading}
                    className="px-4 py-2.5 bg-gold-500 hover:bg-gold-400 disabled:bg-stone-700 disabled:text-stone-500 disabled:cursor-not-allowed text-stone-950 font-semibold rounded-xl transition-all text-sm">
                    Ask
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
