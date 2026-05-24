// ── Gemini ────────────────────────────────────────────────────────────────────
async function callGemini(apiKey, model, prompt) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3 },
      }),
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gemini API error ${res.status}`);
  }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

// ── Groq (OpenAI-compatible) ──────────────────────────────────────────────────
async function callGroq(apiKey, model, prompt) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Groq API error ${res.status}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

// ── Shared caller ─────────────────────────────────────────────────────────────
function call(provider, apiKey, model, prompt) {
  return provider === 'groq'
    ? callGroq(apiKey, model, prompt)
    : callGemini(apiKey, model, prompt);
}

// ── Format raw lecture transcript into structured notes ───────────────────────
export function formatTranscript(provider, apiKey, model, rawText) {
  return call(provider, apiKey, model,
    `You are an expert academic note-taker. The following is a raw, unformatted speech transcription of a lecture.
Transform it into clean, well-structured study notes with:
- A clear title based on the content
- Organised sections with headings (use ## for headings)
- Bullet points for key ideas
- Bold important terms
- A short "Key Takeaways" section at the end

Raw transcription:
${rawText}`
  );
}

// ── Summarise a document ──────────────────────────────────────────────────────
export function getSummary(provider, apiKey, model, docText) {
  return call(provider, apiKey, model,
    `You are an expert academic summariser. Read this document and produce a clear, concise summary in plain English (3–5 paragraphs) covering: the main topic, core arguments or concepts, key findings or conclusions, and any important terms or definitions.

Document:
${docText}`
  );
}

// ── Extract key concepts ──────────────────────────────────────────────────────
export async function getKeyConcepts(provider, apiKey, model, docText) {
  const raw = await call(provider, apiKey, model,
    `Extract the 8–12 most important concepts, terms, or ideas from this text. Respond with ONLY a JSON array, no markdown or explanation:
[{"term": "concept name", "definition": "clear, plain English explanation in 1–2 sentences"}]

Text:
${docText}`
  );
  try {
    const match = raw.match(/\[[\s\S]*\]/);
    return match ? JSON.parse(match[0]) : [];
  } catch { return []; }
}

// ── Generate flashcards ───────────────────────────────────────────────────────
export async function generateFlashcards(provider, apiKey, model, text) {
  const raw = await call(provider, apiKey, model,
    `You are a study tool generator. Create 10 high-quality flashcards from the following content.
Respond with ONLY a JSON array, no markdown:
[{"front": "question or term", "back": "answer or definition"}]

Each flashcard should test a distinct, important concept. Make the fronts clear questions or terms, and the backs concise but complete answers.

Content:
${text}`
  );
  try {
    const match = raw.match(/\[[\s\S]*\]/);
    return match ? JSON.parse(match[0]) : [];
  } catch { return []; }
}

// ── Generate quiz ─────────────────────────────────────────────────────────────
export async function generateQuiz(provider, apiKey, model, text) {
  const raw = await call(provider, apiKey, model,
    `You are a quiz generator. Create 8 quiz questions from the following content. Mix question types.
Respond with ONLY a JSON array, no markdown:
[
  {
    "type": "mcq",
    "question": "question text",
    "options": ["A", "B", "C", "D"],
    "answer": "A",
    "explanation": "why this is correct"
  },
  {
    "type": "truefalse",
    "question": "statement",
    "answer": true,
    "explanation": "brief explanation"
  }
]

Content:
${text}`
  );
  try {
    const match = raw.match(/\[[\s\S]*\]/);
    return match ? JSON.parse(match[0]) : [];
  } catch { return []; }
}

// ── Whisper audio transcription (Groq only) ───────────────────────────────────
export async function transcribeAudio(apiKey, file, language = '') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('model', 'whisper-large-v3-turbo');
  formData.append('response_format', 'text');
  if (language) formData.append('language', language);

  const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Whisper API error ${res.status}`);
  }

  return await res.text();
}

// ── Q&A with document ─────────────────────────────────────────────────────────
export function askQuestion(provider, apiKey, model, docText, question) {
  return call(provider, apiKey, model,
    `You are a helpful study assistant. Answer the following question based only on the provided document content. Be clear, concise, and specific.

Document:
${docText}

Question: ${question}`
  );
}
