import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Library, Search, Trash2, Brain, Download, Mic, BookOpen,
  FileText, X, ChevronDown, ChevronUp, Inbox
} from 'lucide-react';

function NoteCard({ note, onDelete, onStudy, onDownload }) {
  const [expanded, setExpanded] = useState(false);

  const preview = note.content.slice(0, 180).replace(/[#*>_]/g, '').trim();
  const isLong  = note.content.length > 180;

  const TypeIcon = note.type === 'transcript' ? Mic : BookOpen;
  const typeColor = note.type === 'transcript'
    ? 'text-red-400 bg-red-500/10 border-red-500/20'
    : 'text-blue-400 bg-blue-500/10 border-blue-500/20';

  return (
    <div className="glass-card rounded-2xl overflow-hidden hover:border-stone-700/80 transition-all group">
      {/* Card header */}
      <div className="px-5 py-4 border-b border-stone-800/60 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${typeColor}`}>
            <TypeIcon className="w-3.5 h-3.5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-medium text-sm leading-snug truncate">{note.title}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${typeColor}`}>
                {note.type === 'transcript' ? 'Transcript' : 'Document'}
              </span>
              <span className="text-stone-600 text-[11px]">{note.date}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onStudy(note)}
            title="Send to Study Tools"
            className="p-1.5 text-stone-500 hover:text-gold-400 hover:bg-gold-500/10 rounded-lg transition-all"
          >
            <Brain className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDownload(note)}
            title="Download as .txt"
            className="p-1.5 text-stone-500 hover:text-stone-300 hover:bg-stone-800 rounded-lg transition-all"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(note.id)}
            title="Delete note"
            className="p-1.5 text-stone-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Preview / Content */}
      <div className="px-5 py-4">
        <p className="text-stone-400 text-xs leading-relaxed">
          {expanded ? note.content.replace(/[#*>]/g, '').trim() : preview}
          {!expanded && isLong && '…'}
        </p>
        {isLong && (
          <button
            onClick={() => setExpanded(v => !v)}
            className="flex items-center gap-1 text-stone-600 hover:text-stone-400 text-[11px] mt-2 transition-colors"
          >
            {expanded
              ? <><ChevronUp className="w-3 h-3" /> Show less</>
              : <><ChevronDown className="w-3 h-3" /> Show more</>}
          </button>
        )}
      </div>

      {/* Footer CTA */}
      <div className="px-5 pb-4">
        <button
          onClick={() => onStudy(note)}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-gold-500/10 hover:bg-gold-500/20 border border-gold-500/20 hover:border-gold-500/40 text-gold-400 font-medium rounded-xl text-xs transition-all"
        >
          <Brain className="w-3.5 h-3.5" /> Study This Note
        </button>
      </div>
    </div>
  );
}

export default function NotesLibrary() {
  const navigate  = useNavigate();
  const [notes,   setNotes]   = useState(() => JSON.parse(localStorage.getItem('lectura_notes') || '[]'));
  const [search,  setSearch]  = useState('');
  const [filter,  setFilter]  = useState('all'); // all | transcript | document
  const [deleted, setDeleted] = useState(null);  // undo support

  // Sync to localStorage whenever notes change
  useEffect(() => {
    localStorage.setItem('lectura_notes', JSON.stringify(notes));
  }, [notes]);

  const handleDelete = (id) => {
    const note = notes.find(n => n.id === id);
    setDeleted(note);
    setNotes(prev => prev.filter(n => n.id !== id));
    // Auto-clear undo after 5s
    setTimeout(() => setDeleted(d => d?.id === id ? null : d), 5000);
  };

  const handleUndo = () => {
    if (!deleted) return;
    setNotes(prev => {
      const updated = [deleted, ...prev];
      updated.sort((a, b) => Number(b.id) - Number(a.id));
      return updated;
    });
    setDeleted(null);
  };

  const handleStudy = (note) => {
    navigate('/study', { state: { content: note.content, title: note.title } });
  };

  const handleDownload = (note) => {
    const blob = new Blob([note.content], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `${note.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearAll = () => {
    setNotes([]);
    localStorage.removeItem('lectura_notes');
  };

  const filtered = notes.filter(n => {
    const matchSearch = n.title.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || n.type === filter;
    return matchSearch && matchFilter;
  });

  const transcriptCount = notes.filter(n => n.type === 'transcript').length;
  const documentCount   = notes.filter(n => n.type === 'document').length;

  const filters = [
    { id: 'all',        label: `All (${notes.length})` },
    { id: 'transcript', label: `Transcripts (${transcriptCount})` },
    { id: 'document',   label: `Documents (${documentCount})` },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Library className="w-7 h-7 text-gold-400" /> Notes Library
          </h1>
          <p className="text-stone-400 text-sm">
            All your saved transcripts and document summaries in one place.
          </p>
        </div>
        {notes.length > 0 && (
          <button
            onClick={handleClearAll}
            className="shrink-0 flex items-center gap-1.5 px-3 py-2 text-xs text-stone-500 hover:text-red-400 hover:bg-red-500/10 border border-stone-800 hover:border-red-500/30 rounded-xl transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All
          </button>
        )}
      </div>

      {notes.length === 0 ? (
        /* Empty state */
        <div className="glass-card rounded-2xl p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-stone-800/60 border border-stone-700/40 flex items-center justify-center mx-auto mb-5">
            <Inbox className="w-8 h-8 text-stone-600" />
          </div>
          <h2 className="font-serif text-white text-xl font-semibold mb-3">No notes yet</h2>
          <p className="text-stone-500 text-sm max-w-sm mx-auto leading-relaxed mb-8">
            Save a transcript from <strong className="text-stone-400">Transcribe</strong> or
            a summary from <strong className="text-stone-400">Analyze</strong> — they'll appear here.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => navigate('/transcribe')}
              className="flex items-center gap-2 px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-stone-950 font-semibold rounded-xl text-sm transition-all"
            >
              <Mic className="w-4 h-4" /> Start Recording
            </button>
            <button
              onClick={() => navigate('/analyze')}
              className="flex items-center gap-2 px-5 py-2.5 glass-card hover:border-stone-600 text-stone-300 rounded-xl text-sm transition-all"
            >
              <BookOpen className="w-4 h-4" /> Analyze a Doc
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Search + filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search notes…"
                className="w-full bg-stone-900/80 border border-stone-700/60 rounded-xl pl-10 pr-10 py-2.5 text-stone-100 text-sm placeholder-stone-600 focus:outline-none focus:border-gold-500/60 transition-colors"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="flex gap-1 bg-stone-900/60 border border-stone-800/60 rounded-xl p-1">
              {filters.map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                    filter === f.id
                      ? 'bg-gold-500/20 text-gold-300 border border-gold-500/30'
                      : 'text-stone-500 hover:text-stone-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Results count */}
          {search && (
            <p className="text-stone-500 text-xs mb-4">
              {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{search}"
            </p>
          )}

          {/* Notes grid */}
          {filtered.length === 0 ? (
            <div className="glass-card rounded-2xl p-12 text-center">
              <FileText className="w-8 h-8 text-stone-700 mx-auto mb-3" />
              <p className="text-stone-500 text-sm">No notes match your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map(note => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onDelete={handleDelete}
                  onStudy={handleStudy}
                  onDownload={handleDownload}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Undo toast */}
      {deleted && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-stone-800 border border-stone-700 rounded-2xl px-5 py-3 shadow-xl z-50 animate-slide-up">
          <p className="text-stone-300 text-sm">Note deleted.</p>
          <button
            onClick={handleUndo}
            className="text-gold-400 hover:text-gold-300 text-sm font-semibold transition-colors"
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}
