import React, { useState } from "react";
import SentimentPanel from "./components/SentimentPanel.jsx";
import SummarizePanel from "./components/SummarizePanel.jsx";
import ToxicityPanel from "./components/ToxicityPanel.jsx";
import TranslatePanel from "./components/TranslatePanel.jsx";
import ChatPanel from "./components/ChatPanel.jsx";

const TABS = [
  { id: "chat",      icon: "💬", label: "Chat",       short: "Chat" },
  { id: "sentiment", icon: "🧠", label: "Sentiment",  short: "Sentiment" },
  { id: "summarize", icon: "📝", label: "Summarize",  short: "Summarize" },
  { id: "toxicity",  icon: "🛡️", label: "Toxicity",   short: "Toxicity" },
  { id: "translate", icon: "🌐", label: "Translate",  short: "Translate" },
];

export default function App() {
  const [active, setActive] = useState("chat");

  return (
    <div className="app">
      {/* Background decoration */}
      <div className="bg-grid" />
      <div className="bg-glow" />

      {/* Header */}
      <header className="header">
        <div className="logo">
          <span className="logo-mark">✦</span>
          <span className="logo-text">AI Hub</span>
        </div>
        <p className="logo-sub">Powered by Claude · Five AI Tools in One</p>
      </header>

      {/* Tab Nav */}
      <nav className="tab-nav" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={active === t.id}
            className={`tab-btn ${active === t.id ? "active" : ""}`}
            onClick={() => setActive(t.id)}
          >
            <span className="tab-icon">{t.icon}</span>
            <span className="tab-label">{t.label}</span>
          </button>
        ))}
      </nav>

      {/* Main content — SPA: only one panel mounted at a time */}
      <main className="main" role="tabpanel">
        {active === "chat"      && <ChatPanel />}
        {active === "sentiment" && <SentimentPanel />}
        {active === "summarize" && <SummarizePanel />}
        {active === "toxicity"  && <ToxicityPanel />}
        {active === "translate" && <TranslatePanel />}
      </main>

      {/* Footer */}
      <footer className="footer">
        <span>AI Hub · Built with React + Express + Claude API</span>
      </footer>
    </div>
  );
}
