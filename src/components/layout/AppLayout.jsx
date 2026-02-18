import React from "react";
import { NavLink } from "react-router-dom";

const linkStyle = ({ isActive }) => ({
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid var(--line)",
  background: isActive ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.06)",
  color: "var(--text)",
});

export default function AppLayout({ children }) {
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: 18, display: "grid", gap: 16 }}>
      <header className="k-grid" style={{ padding: 14, display: "flex", alignItems: "center", gap: 12 }}>
        <div className="k-badge k-neon">
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "var(--red)" }} />
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "var(--blue)" }} />
          <span style={{ color: "var(--muted)" }}>KartZ</span>
        </div>

        <nav style={{ display: "flex", gap: 10, marginLeft: "auto" }}>
          <NavLink to="/" style={linkStyle}>Home</NavLink>
          <NavLink to="/tournaments" style={linkStyle}>Torneos</NavLink>
        </nav>
      </header>

      <main style={{ display: "grid", gap: 16 }}>{children}</main>
    </div>
  );
}
