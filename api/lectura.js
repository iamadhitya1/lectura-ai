const MODEL = 'llama-3.3-70b-versatile';

const PROMPTS = {
  format: (text) =>
    `You are an expert academic note-taker. Transform this raw lecture transcription into clean, well-structured study notes with:
- A clear title based on the content
- Organised sections with headings (use ## for headings)
- Bullet points for key ideas
- Bold important terms
- A short "Key Takeaways" section at the end

Raw transcription:
${text}`,

  summary: (text) =>
    `You are an expert academic summariser. Read this document and produce a clear, concise summary in plain English (3–5 paragraphs) covering: the main topic, core arguments or concepts, key findings or conclusions, and any important terms or definitions.

Document:
${text}`,

  concepts: (text) =>
    `Extract the 8–12 most important concepts, terms, or ideas from this text. Respond with ONLY a JSON array, no markdown or explanation:
[{"term": "concept name", "definition": "clear, plain English explanation in 1–2 sentences"}]

Text:
${text}`,

  flashcards: (text) =>
    `You are a study tool generator. Create 10 high-quality flashcards from the following content.
Respond with ONLY a JSON array, no markdown:
[{"front": "question or term", "back": "answer or definition"}]

Each flashcard should test a distinct, important concept. Make the fronts clear questions or terms, and the backs concise but complete answers.

Content:
${text}`,

  quiz: (text) =>
    `You are a quiz generator. Create 8 quiz questions from the following content. Mix question types.
Respond with ONLY a JSON array, no markdown:
[
  {"type":"mcq","question":"question text","options":["A","B","C","D"],"answer":"A","explanation":"why this is correct"},
  {"type":"truefalse","question":"statement","answer":true,"explanation":"brief explanation"}
]

Content:
${text}`,

  question: (text, q) =>
    `You are a helpful study assistant. Answer the following question based only on the provided document content. Be clear, concise, and specific.

Document:
${text}

Question: ${q}`,
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { action, text, question } = req.body;
  if (!text || !PROMPTS[action]) return res.status(400).json({ error: 'Invalid request' });

  const prompt = action === 'question'
    ? PROMPTS.question(text, question)
    : PROMPTS[action](text);

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
      }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error?.message || 'Groq API error');
    res.json({ text: data.choices?.[0]?.message?.content ?? '' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
