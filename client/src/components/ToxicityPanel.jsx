import React, { useState, useCallback } from "react";
import { api } from "../utils/api.js";
import { useAsync } from "../hooks/useAsync.js";
import Spinner from "./Spinner.jsx";
import ErrorBox from "./ErrorBox.jsx";

const SEV_COLOR = { None: "#22c55e", Low: "#84cc16", Medium: "#f59e0b", High: "#ef4444" };
const SEV_ICON = { None: "✅", Low: "⚠️", Medium: "🚨", High: "🔴" };

export default function ToxicityPanel() {
  const [text, setText] = useState("");
  const { data, loading, error, execute, reset } = useAsync(useCallback((t) => api.toxicity(t), []));

  const handleSubmit = () => {
    if (!text.trim() || text.trim().length < 3) return alert("Please enter at least 3 characters.");
    execute(text);
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-icon">🛡️</span>
        <div>
          <h2>Toxicity Detection</h2>
          <p>Identify harmful or inappropriate content</p>
        </div>
      </div>

      <textarea
        className="input-area"
        placeholder="Enter text to check for toxicity, hate speech, or harmful content…"
        value={text}
        onChange={(e) => { setText(e.target.value); reset(); }}
        maxLength={5000}
        rows={5}
      />
      <div className="char-count">{text.length}/5000</div>

      <ErrorBox message={error} onDismiss={reset} />

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? <Spinner size={18} color="#fff" /> : "Analyze Content"}
      </button>

      {data && (
        <div className="result-card">
          <div className="toxicity-hero">
            <span className="toxicity-icon">{SEV_ICON[data.severity]}</span>
            <div>
              <div className="toxicity-label" style={{ color: SEV_COLOR[data.severity] }}>
                {data.isToxic ? "Toxic Content Detected" : "Content Looks Clean"}
              </div>
              <div className="toxicity-severity">Severity: {data.severity}</div>
            </div>
            <div className="toxicity-score" style={{ color: SEV_COLOR[data.severity] }}>
              {Math.round(data.score * 100)}%
            </div>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${data.score * 100}%`, background: SEV_COLOR[data.severity] }}
            />
          </div>

          {data.categories?.length > 0 && (
            <div className="tag-row">
              <span className="tag-label">Flags:</span>
              {data.categories.map((c) => (
                <span key={c} className="tag tag-danger">{c.replace(/_/g, " ")}</span>
              ))}
            </div>
          )}

          <p className="result-summary">{data.explanation}</p>
        </div>
      )}
    </div>
  );
}
