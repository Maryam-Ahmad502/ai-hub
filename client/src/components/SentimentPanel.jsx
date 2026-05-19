import React, { useState, useCallback } from "react";
import { api } from "../utils/api.js";
import { useAsync } from "../hooks/useAsync.js";
import Spinner from "./Spinner.jsx";
import ErrorBox from "./ErrorBox.jsx";

const EMOJI = { Positive: "😊", Negative: "😞", Neutral: "😐" };
const COLOR = { Positive: "#22c55e", Negative: "#ef4444", Neutral: "#f59e0b" };

export default function SentimentPanel() {
  const [text, setText] = useState("");
  const { data, loading, error, execute, reset } = useAsync(useCallback((t) => api.sentiment(t), []));

  const validate = () => {
    if (!text.trim()) return "Please enter some text.";
    if (text.trim().length < 3) return "Text is too short.";
    if (text.length > 5000) return "Text exceeds 5000 characters.";
    return null;
  };

  const handleSubmit = () => {
    const err = validate();
    if (err) return alert(err);
    execute(text);
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-icon">🧠</span>
        <div>
          <h2>Sentiment Analysis</h2>
          <p>Detect emotion and tone in any text</p>
        </div>
      </div>

      <textarea
        className="input-area"
        placeholder="Paste any text — a review, tweet, comment, email…"
        value={text}
        onChange={(e) => { setText(e.target.value); reset(); }}
        maxLength={5000}
        rows={5}
      />
      <div className="char-count">{text.length}/5000</div>

      <ErrorBox message={error} onDismiss={reset} />

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? <Spinner size={18} color="#fff" /> : "Analyze Sentiment"}
      </button>

      {data && (
        <div className="result-card" style={{ "--accent-c": COLOR[data.sentiment] }}>
          <div className="sentiment-hero">
            <span className="sentiment-emoji">{EMOJI[data.sentiment]}</span>
            <div>
              <div className="sentiment-label" style={{ color: COLOR[data.sentiment] }}>
                {data.sentiment}
              </div>
              <div className="sentiment-confidence">Confidence: {data.confidence}</div>
            </div>
            <div className="sentiment-score">{Math.round(data.score * 100)}%</div>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${data.score * 100}%`, background: COLOR[data.sentiment] }}
            />
          </div>

          {data.emotions?.length > 0 && (
            <div className="tag-row">
              {data.emotions.map((e) => (
                <span key={e} className="tag">{e}</span>
              ))}
            </div>
          )}

          <p className="result-summary">{data.summary}</p>
        </div>
      )}
    </div>
  );
}
