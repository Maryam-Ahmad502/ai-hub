import React, { useState, useCallback } from "react";
import { api } from "../utils/api.js";
import { useAsync } from "../hooks/useAsync.js";
import Spinner from "./Spinner.jsx";
import ErrorBox from "./ErrorBox.jsx";

const STYLES = [
  { id: "concise", label: "Concise", desc: "2–3 sentences" },
  { id: "bullets", label: "Bullets", desc: "Key points" },
  { id: "eli5", label: "ELI5", desc: "Simple language" },
];

export default function SummarizePanel() {
  const [text, setText] = useState("");
  const [style, setStyle] = useState("concise");
  const { data, loading, error, execute, reset } = useAsync(
    useCallback((t, s) => api.summarize(t, s), [])
  );

  const handleSubmit = () => {
    if (!text.trim() || text.trim().length < 50)
      return alert("Please enter at least 50 characters of text to summarize.");
    execute(text, style);
  };

  const copyToClipboard = () => {
    if (data?.summary) navigator.clipboard.writeText(data.summary);
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-icon">📝</span>
        <div>
          <h2>Text Summarization</h2>
          <p>Distill long content into key insights</p>
        </div>
      </div>

      <div className="style-picker">
        {STYLES.map((s) => (
          <button
            key={s.id}
            className={`style-btn ${style === s.id ? "active" : ""}`}
            onClick={() => setStyle(s.id)}
          >
            <strong>{s.label}</strong>
            <span>{s.desc}</span>
          </button>
        ))}
      </div>

      <textarea
        className="input-area"
        placeholder="Paste an article, report, or any long text (min 50 chars)…"
        value={text}
        onChange={(e) => { setText(e.target.value); reset(); }}
        maxLength={10000}
        rows={7}
      />
      <div className="char-count">{text.length}/10000 · ~{Math.round(text.split(/\s+/).filter(Boolean).length)} words</div>

      <ErrorBox message={error} onDismiss={reset} />

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? <Spinner size={18} color="#fff" /> : "Summarize"}
      </button>

      {data && (
        <div className="result-card">
          <div className="result-header">
            <span className="result-label">Summary</span>
            <button className="copy-btn" onClick={copyToClipboard}>Copy</button>
          </div>
          <p className="summary-text">{data.summary}</p>
          <div className="meta-row">
            <span>Original: ~{data.wordCount} words</span>
            <span>Style: {data.style}</span>
          </div>
        </div>
      )}
    </div>
  );
}
