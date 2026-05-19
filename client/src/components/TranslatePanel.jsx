import React, { useState, useCallback } from "react";
import { api } from "../utils/api.js";
import { useAsync } from "../hooks/useAsync.js";
import Spinner from "./Spinner.jsx";
import ErrorBox from "./ErrorBox.jsx";

const LANGUAGES = [
  "Arabic", "Bengali", "Chinese (Simplified)", "Chinese (Traditional)",
  "Dutch", "French", "German", "Greek", "Gujarati", "Hebrew",
  "Hindi", "Indonesian", "Italian", "Japanese", "Korean",
  "Malay", "Marathi", "Persian", "Polish", "Portuguese",
  "Punjabi", "Russian", "Spanish", "Swahili", "Tamil",
  "Telugu", "Thai", "Turkish", "Ukrainian", "Urdu", "Vietnamese",
];

export default function TranslatePanel() {
  const [text, setText] = useState("");
  const [target, setTarget] = useState("Spanish");
  const { data, loading, error, execute, reset } = useAsync(
    useCallback((t, l) => api.translate(t, l), [])
  );

  const handleSubmit = () => {
    if (!text.trim() || text.trim().length < 2) return alert("Please enter text to translate.");
    execute(text, target);
  };

  const copyToClipboard = () => {
    if (data?.translation) navigator.clipboard.writeText(data.translation);
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-icon">🌐</span>
        <div>
          <h2>Translation</h2>
          <p>Translate text into 30+ languages instantly</p>
        </div>
      </div>

      <div className="translate-grid">
        <div className="translate-col">
          <label className="field-label">Source Text</label>
          <textarea
            className="input-area"
            placeholder="Enter text to translate…"
            value={text}
            onChange={(e) => { setText(e.target.value); reset(); }}
            maxLength={5000}
            rows={6}
          />
          <div className="char-count">{text.length}/5000</div>
        </div>

        <div className="translate-col">
          <label className="field-label">Translate To</label>
          <select
            className="select-input"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>

          {data && (
            <div className="translation-output">
              <div className="result-header">
                <span className="result-label">
                  {data.detectedLanguage} → {data.targetLanguage}
                </span>
                <button className="copy-btn" onClick={copyToClipboard}>Copy</button>
              </div>
              <p className="translation-text">{data.translation}</p>
              <div className="meta-row">
                <span>Confidence: {data.confidence}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <ErrorBox message={error} onDismiss={reset} />

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? <Spinner size={18} color="#fff" /> : "Translate →"}
      </button>
    </div>
  );
}
