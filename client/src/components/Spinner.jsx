import React from "react";

export default function Spinner({ size = 24, color = "var(--accent)" }) {
  return (
    <span
      className="spinner"
      style={{ width: size, height: size, borderColor: `${color}33`, borderTopColor: color }}
      aria-label="Loading…"
      role="status"
    />
  );
}
