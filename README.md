# ✦ AI Hub — Multi-Feature AI SPA

A production-grade Single Page Application integrating **5 AI features** via the Claude API, built with React + Express.

## Features

| Tool | Description |
|------|-------------|
| 💬 AI Chatbot | Conversational assistant with full message history |
| 🧠 Sentiment Analysis | Detect emotion, tone, score, and confidence |
| 📝 Text Summarization | Concise, bullet-point, or ELI5 summaries |
| 🛡️ Toxicity Detection | Content moderation with category flags |
| 🌐 Translation | 30+ languages with auto language detection |

## Tech Stack

- **Frontend**: React 18 + Vite, custom CSS (no UI libraries)
- **Backend**: Node.js + Express
- **AI**: Anthropic Claude API (`claude-sonnet-4-20250514`)
- **Security**: `.env` key isolation, rate limiting, CORS
- **Deploy**: Vercel (frontend) + Render (backend)

---

## Local Development

### 1. Clone & Install

```bash
git clone https://github.com/your-username/ai-hub.git
cd ai-hub
npm run install:all
```

### 2. Set up environment variables

```bash
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

Your `.env` file (in project root AND `/server/`):
```
ANTHROPIC_API_KEY=sk-ant-...your-key-here...
PORT=3001
CLIENT_URL=http://localhost:5173
```

### 3. Run both servers

```bash
npm run dev
```

- Frontend: http://localhost:5173  
- Backend API: http://localhost:3001

---

## Deployment

### Backend → Render

1. Go to [render.com](https://render.com) → New Web Service
2. Connect your GitHub repo
3. Set **Root Directory**: `server`
4. **Build Command**: `npm install`
5. **Start Command**: `npm start`
6. Add **Environment Variable**: `ANTHROPIC_API_KEY` = your key
7. Copy the Render URL (e.g. `https://ai-hub-server.onrender.com`)

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Connect your GitHub repo
3. Set **Framework**: Vite
4. Set **Root Directory**: `client`
5. Add **Environment Variable**: `VITE_API_URL` = your Render backend URL
6. Update `vercel.json` → replace `your-backend.onrender.com` with actual Render URL
7. Deploy!

---

## Security Features

- ✅ API key stored only in server `.env`, never sent to client
- ✅ Rate limiting: 50 requests per 15 minutes per IP
- ✅ Input validation on both client and server
- ✅ CORS restricted to known frontend origin
- ✅ Request body size limits
- ✅ Security headers via Vercel config

## Project Structure

```
ai-hub/
├── client/               # React SPA
│   ├── src/
│   │   ├── components/   # Feature panels + shared UI
│   │   ├── hooks/        # useAsync hook
│   │   ├── utils/        # API client
│   │   ├── App.jsx       # SPA router/tabs
│   │   ├── main.jsx      # Entry point
│   │   └── styles.css    # Full design system
│   ├── index.html
│   └── vite.config.js
├── server/               # Express backend
│   └── index.js          # All API routes
├── .env.example
├── vercel.json           # Frontend deploy config
├── render.yaml           # Backend deploy config
└── package.json          # Root scripts
```
