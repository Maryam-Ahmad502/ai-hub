import React, { useState, useRef, useEffect, useCallback } from "react";
import { api } from "../utils/api.js";
import { useAsync } from "../hooks/useAsync.js";
import Spinner from "./Spinner.jsx";
import ErrorBox from "./ErrorBox.jsx";

export default function ChatPanel() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm Nova, your AI assistant. Ask me anything!" },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);
  const { loading, error, execute, reset } = useAsync(useCallback((msgs) => api.chat(msgs), []));

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    if (trimmed.length > 2000) return alert("Message too long (max 2000 chars).");

    const userMsg = { role: "user", content: trimmed };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    reset();

    const apiMessages = newMessages.filter((m) => m.role !== "assistant" || newMessages.indexOf(m) > 0);
    const data = await execute(apiMessages);
    if (data?.reply) {
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([{ role: "assistant", content: "Hi! I'm Nova, your AI assistant. Ask me anything!" }]);
    reset();
  };

  return (
    <div className="panel chat-panel">
      <div className="panel-header">
        <span className="panel-icon">💬</span>
        <div>
          <h2>AI Chatbot — Nova</h2>
          <p>Powered by Claude · Your intelligent assistant</p>
        </div>
        <button className="clear-btn" onClick={clearChat}>Clear</button>
      </div>

      <div className="chat-window">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="message-avatar">
              {msg.role === "assistant" ? "✦" : "You"}
            </div>
            <div className="message-bubble">{msg.content}</div>
          </div>
        ))}
        {loading && (
          <div className="message assistant">
            <div className="message-avatar">✦</div>
            <div className="message-bubble typing">
              <span /><span /><span />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <ErrorBox message={error} onDismiss={reset} />

      <div className="chat-input-row">
        <textarea
          className="chat-input"
          placeholder="Ask Nova anything… (Enter to send, Shift+Enter for newline)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={2000}
          rows={2}
          disabled={loading}
        />
        <button className="send-btn" onClick={sendMessage} disabled={loading || !input.trim()}>
          {loading ? <Spinner size={18} color="#fff" /> : "↑"}
        </button>
      </div>
    </div>
  );
}
