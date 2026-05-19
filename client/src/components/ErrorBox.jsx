import React from "react";

export default function ErrorBox({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="error-box" role="alert">
      <span className="error-icon">⚠</span>
      <span>{message}</span>
      {onDismiss && (
        <button className="error-dismiss" onClick={onDismiss} aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}
