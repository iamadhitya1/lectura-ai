// Proxies audio to Groq Whisper server-side so the API key is never exposed.
// Reads the raw multipart body and forwards it with the original Content-Type header
// so the multipart boundary is preserved exactly as the browser sent it.

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  try {
    // Read raw body as a buffer (preserves multipart binary data)
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    const body = Buffer.concat(chunks);

    const groqRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': req.headers['content-type'], // preserves multipart boundary
      },
      body,
    });

    if (!groqRes.ok) {
      const err = await groqRes.json().catch(() => ({}));
      return res.status(groqRes.status).json({ error: err?.error?.message || 'Transcription failed' });
    }

    const text = await groqRes.text();
    res.send(text);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
