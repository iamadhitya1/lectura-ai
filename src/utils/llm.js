// All AI calls go through the server — no API key needed in the browser.

async function callServer(action, text, question = '') {
  const res = await fetch('/api/lectura', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, text, question }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || `Server error ${res.status}`);
  }
  const data = await res.json();
  return data.text;
}

// ── Format raw lecture transcript into structured notes ───────────────────────
export function formatTranscript(rawText) {
  return callServer('format', rawText);
}

// ── Summarise a document ──────────────────────────────────────────────────────
export function getSummary(docText) {
  return callServer('summary', docText);
}

// ── Extract key concepts ──────────────────────────────────────────────────────
export async function getKeyConcepts(docText) {
  const raw = await callServer('concepts', docText);
  try {
    const match = raw.match(/\[[\s\S]*\]/);
    return match ? JSON.parse(match[0]) : [];
  } catch { return []; }
}

// ── Generate flashcards ───────────────────────────────────────────────────────
export async function generateFlashcards(text) {
  const raw = await callServer('flashcards', text);
  try {
    const match = raw.match(/\[[\s\S]*\]/);
    return match ? JSON.parse(match[0]) : [];
  } catch { return []; }
}

// ── Generate quiz ─────────────────────────────────────────────────────────────
export async function generateQuiz(text) {
  const raw = await callServer('quiz', text);
  try {
    const match = raw.match(/\[[\s\S]*\]/);
    return match ? JSON.parse(match[0]) : [];
  } catch { return []; }
}

// ── Whisper audio transcription (proxied through server) ──────────────────────
export async function transcribeAudio(file, language = '') {
  const formData = new FormData();
  formData.append('file', file, file.name);
  formData.append('model', 'whisper-large-v3-turbo');
  formData.append('response_format', 'text');
  if (language) formData.append('language', language);

  const res = await fetch('/api/transcribe', {
    method: 'POST',
    body: formData, // browser sets Content-Type + boundary automatically
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || `Transcription error ${res.status}`);
  }

  return await res.text();
}

// ── Q&A with document ─────────────────────────────────────────────────────────
export function askQuestion(docText, question) {
  return callServer('question', docText, question);
}
