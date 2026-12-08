# 📚 Lectura.AI

**Your academic second brain — live lecture transcription, AI document analysis, and instant flashcards & quizzes.**

Built by [M. Adhitya](https://iamadhitya.vercel.app) — AI Specialist & builder at Rewrite Labs personal studio.

🔗 **Live:** [lectura-rwl.vercel.app](https://lectura-rwl.vercel.app/)

---

## 🧠 What It Does

Professors speak at 130 words per minute. Students write at 20. Lectura.AI closes that gap.

Record any lecture and get an AI-structured transcript instantly. Upload textbooks and research papers for concise summaries and Q&A. Auto-generate flashcards and quizzes from your notes. All in your browser — no downloads, no setup.

---

## ✨ Features

### 🎙️ Live Lecture Transcription
Record audio directly in your browser and get an AI-formatted transcript with headers, bullet points, and logical structure. No manual effort.

### 📄 Document Analyzer
Upload any PDF or DOCX — textbooks, research papers, lecture slides — and get a concise summary, key concepts, and a Q&A chat.

### 🧠 Study Tools
Auto-generate flashcards and quizzes from your notes. Study smarter with active recall — not passive re-reading.

### 📓 Notes Library
All your transcripts and analyses saved in one place for easy review.

---

## 💳 Free vs Pro

| Feature | Free | Pro |
|---|---|---|
| AI transcript formatting | Limited | Unlimited |
| Document analyses | Limited | Unlimited |
| Audio upload + Whisper transcription | ❌ | ✅ |
| Flashcard & quiz generation | Limited | Unlimited |
| Document Q&A | Limited | Unlimited |
| Download notes as Markdown | ❌ | ✅ |

**Pro pricing:**
- ₹199 / month
- ₹1,499 / year (save 37%)

Payments handled securely by Razorpay. Cancel anytime.

---

## 🔐 Authentication

Sign in with Google or email via Clerk. Your session persists across visits. Protected routes require sign-in.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| Authentication | Clerk |
| Payments | Razorpay (subscriptions) |
| AI / LLM | Groq API (LLaMA 3.3 70B) — server-side |
| Speech-to-Text | Web Speech API (live) + Whisper (upload, Pro) |
| PDF Parsing | PDF.js (browser-side) |
| DOCX Parsing | Mammoth.js (browser-side) |
| Hosting | Vercel |

---

## 📁 Project Structure

```
lectura-ai/
├── api/
│   ├── analyze.js                  # Server-side Groq LLM calls
│   ├── create-subscription.js      # Razorpay subscription creation
│   ├── verify-payment.js           # HMAC-SHA256 payment verification
│   └── verify-subscription.js      # Active subscription check
├── scripts/
│   └── build-vercel.mjs            # Custom deploy script
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   └── PricingModal.jsx        # Razorpay checkout + plan toggle
│   ├── hooks/
│   │   └── usePro.js               # Pro status + subscription verification
│   ├── pages/
│   │   ├── Home.jsx                # Landing page
│   │   ├── Transcribe.jsx          # Live lecture transcription
│   │   ├── Analyze.jsx             # Document upload + analysis
│   │   ├── StudyTools.jsx          # Flashcards & quizzes
│   │   ├── NotesLibrary.jsx        # Saved notes
│   │   ├── HowToUse.jsx
│   │   └── About.jsx
│   └── main.jsx                    # ClerkProvider wraps the app
├── vercel.json
└── package.json
```

---

## 🚀 Local Development

### Prerequisites
- Node.js ≥ 18
- A Clerk publishable key
- A Groq API key
- Razorpay Key ID + Secret

### Setup

```bash
git clone https://github.com/iamadhitya1/lectura-ai.git
cd lectura-ai
npm install
```

Create a `.env.local` file:
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_live_xxxxx
VITE_RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=your_secret
GROQ_API_KEY=gsk_xxxxx
```

```bash
npm run dev
```

---

## 👨‍💻 Author

**[M. Adhitya](https://iamadhitya.vercel.app)** — builder at [Rewrite Labs](https://rewritelabs.vercel.app) personal studio, final-year B.Tech Computer Engineering student. Builds AI products and open source libraries.

🌐 [iamadhitya.vercel.app](https://iamadhitya.vercel.app) · [LinkedIn](https://www.linkedin.com/in/iamadhitya/) · [GitHub](https://github.com/iamadhitya1)

### Other products by Rewrite Labs
- [Unclause](https://unclause-rwl.vercel.app/) — Legal document analyzer
- [FocusVision](https://focusvision-rwl.vercel.app/) — Focus & productivity tracker
- [DataPulse](https://datapulse-rwl.vercel.app/) — Data analysis tool
- [Rewrite OS](https://rewriteos-rwl.vercel.app/) — AI writing assistant
- [Tonefix](https://tonefix-rwl.vercel.app/) — Tone & style editor

---

## Set up on a new laptop

Install [Git](https://git-scm.com) and [Node.js 22](https://nodejs.org). Then:

```powershell
git clone https://github.com/iamadhitya1/lectura-ai.git lectura-ai
```

```powershell
cd lectura-ai
```

```powershell
npm ci
```

### Keys

Create `.env.local` in the project folder. Never commit it. Add the same values in the Vercel
project under Settings, Environment Variables.

| Name | Where to get it |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk dashboard, API keys |
| `VITE_RAZORPAY_KEY_ID` | Razorpay dashboard, API keys (public key id) |
| `GROQ_API_KEY` | console.groq.com, API keys |
| `RAZORPAY_KEY_ID` | Razorpay dashboard, API keys |
| `RAZORPAY_KEY_SECRET` | Razorpay dashboard, API keys (server only) |

### Run, test and deploy

```powershell
npm run dev
```

```powershell
npm test
```

`npm run dev` serves the frontend only. The functions in `api/` run on Vercel (or with `npx vercel dev`).

Deploy. Link the project once. The build script then writes a separate deploy folder:

```powershell
npx vercel link --project lectura
```

```powershell
npm run build:vercel
```

```powershell
cd ../lectura-ai-deploy
```

```powershell
npx vercel --prod
```

## Licence

All rights reserved. See [LICENSE](LICENSE).
