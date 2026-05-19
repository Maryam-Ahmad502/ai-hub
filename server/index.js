import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "10mb" }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api/", limiter);

// ── Groq Helper ───────────────────────────────────────────────────────────────
async function askGroq(systemPrompt, userMessage, maxTokens = 512) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      max_tokens: maxTokens,
      temperature: 0.3,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Groq API error");
  return data.choices?.[0]?.message?.content || "";
}

// ── Validation ────────────────────────────────────────────────────────────────
function validateText(text, min = 3, max = 5000) {
  if (!text || typeof text !== "string") return "Text is required.";
  const t = text.trim();
  if (t.length < min) return `Text must be at least ${min} characters.`;
  if (t.length > max) return `Text must be under ${max} characters.`;
  return null;
}

// ── Routes ────────────────────────────────────────────────────────────────────

app.get("/api/health", (_, res) => res.json({ status: "ok" }));

// 1. Sentiment Analysis
app.post("/api/sentiment", async (req, res) => {
  const { text } = req.body;
  const err = validateText(text);
  if (err) return res.status(400).json({ error: err });
  try {
    const raw = await askGroq(
      `You are a sentiment analysis engine. Respond ONLY with valid JSON, no markdown, no explanation.
Return exactly: {"sentiment":"Positive" or "Negative" or "Neutral","score":0.0 to 1.0,"confidence":"High" or "Medium" or "Low","emotions":["array of strings"],"summary":"one sentence"}`,
      text
    );
    res.json(JSON.parse(raw.replace(/```json|```/g, "").trim()));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Analysis failed. Please try again." });
  }
});

// 2. Summarization
app.post("/api/summarize", async (req, res) => {
  const { text, style = "concise" } = req.body;
  const err = validateText(text, 50, 10000);
  if (err) return res.status(400).json({ error: err });
  const styleGuide =
    style === "bullets" ? "Use 3-5 bullet points." :
    style === "eli5" ? "Explain like the reader is 10 years old." :
    "Write 2-3 concise sentences.";
  try {
    const summary = await askGroq(
      `You are a world-class text summarizer. ${styleGuide} Be accurate and clear.`,
      `Summarize this:\n\n${text}`,
      400
    );
    res.json({ summary, style, wordCount: text.split(/\s+/).length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Summarization failed. Please try again." });
  }
});

// 3. Toxicity Detection
app.post("/api/toxicity", async (req, res) => {
  const { text } = req.body;
  const err = validateText(text);
  if (err) return res.status(400).json({ error: err });
  try {
    const raw = await askGroq(
      `You are a content moderation AI. Respond ONLY with valid JSON, no markdown.
Return exactly: {"isToxic":true or false,"score":0.0 to 1.0,"categories":["hate_speech","harassment","violence","self_harm","sexual","spam"],"severity":"None" or "Low" or "Medium" or "High","explanation":"one sentence"}`,
      text
    );
    res.json(JSON.parse(raw.replace(/```json|```/g, "").trim()));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Detection failed. Please try again." });
  }
});

// 4. Translation
app.post("/api/translate", async (req, res) => {
  const { text, targetLanguage } = req.body;
  const err = validateText(text);
  if (err) return res.status(400).json({ error: err });
  if (!targetLanguage) return res.status(400).json({ error: "Target language is required." });
  try {
    const raw = await askGroq(
      `You are a professional translator. Respond ONLY with valid JSON, no markdown.
Return exactly: {"translation":"translated text","detectedLanguage":"detected language name","targetLanguage":"target language name","confidence":"High" or "Medium" or "Low"}`,
      `Translate to ${targetLanguage}:\n\n${text}`
    );
    res.json(JSON.parse(raw.replace(/```json|```/g, "").trim()));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Translation failed. Please try again." });
  }
});

// 5. Chatbot
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;
  if (!Array.isArray(messages) || messages.length === 0)
    return res.status(400).json({ error: "Messages array is required." });
  const lastMsg = messages[messages.length - 1]?.content || "";
  const err = validateText(lastMsg, 1, 2000);
  if (err) return res.status(400).json({ error: err });
  try {
    const groqMessages = [
      { role: "system", content: "You are Nova, a brilliant and friendly AI assistant. Be helpful, concise, and occasionally witty." },
      ...messages.slice(-10).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      })),
    ];

    const res2 = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 800,
        temperature: 0.7,
        messages: groqMessages,
      }),
    });

    const data = await res2.json();
    if (!res2.ok) throw new Error(data.error?.message || "Groq error");
    res.json({ reply: data.choices?.[0]?.message?.content || "Sorry, could not respond." });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Chat failed. Please try again." });
  }
});

app.listen(PORT, () => {
  console.log(`✅ GROQ_API_KEY loaded: ${!!process.env.GROQ_API_KEY}`);
  console.log(`🚀 Server running on port ${PORT}`);
});
