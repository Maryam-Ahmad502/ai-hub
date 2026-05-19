const BASE_URL = import.meta.env.VITE_API_URL || "";

async function request(endpoint, body) {
  const res = await fetch(`${BASE_URL}/api/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

export const api = {
  sentiment: (text) => request("sentiment", { text }),
  summarize: (text, style) => request("summarize", { text, style }),
  toxicity: (text) => request("toxicity", { text }),
  translate: (text, targetLanguage) => request("translate", { text, targetLanguage }),
  chat: (messages) => request("chat", { messages }),
  health: () => fetch(`${BASE_URL}/api/health`).then((r) => r.json()),
};
