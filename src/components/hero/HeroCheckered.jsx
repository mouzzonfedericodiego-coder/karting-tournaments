import React from "react";
export default function HeroCheckered() {
  return (
    <section className="k-grid" style={{ padding: 24, minHeight: 280 }}>
      <div className="k-track-blur" />

      <div style={{ position: "relative", display: "grid", gap: 14, maxWidth: 900 }}>
        <div className="k-badge k-neon">
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "var(--red)" }} />
          <span style={{ width: 10, height: 10, borderRadius: 999, background: "var(--blue)" }} />
          <span style={{ color: "var(--muted)" }}>Nocturnal Circuit Mode</span>
        </div>

        <h1 style={{ margin: 0, fontSize: 44, lineHeight: 1.02 }}>
          Campeonato Oficial de Karting
        </h1>

        <p style={{ margin: 0, color: "var(--muted)", maxWidth: 720 }}>
          Torneos, carreras, carga manual, OCR desde planillas físicas, ranking automático y estadísticas.
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
          <div className="k-chrono">00:58.327</div>
          <div className="k-chrono" style={{ borderColor: "rgba(46,107,255,0.35)" }}>BEST LAP</div>
          <div className="k-chrono" style={{ borderColor: "rgba(255,46,46,0.35)" }}>POLE</div>
        </div>

        <div style={{ marginTop: 6, width: 260, height: 58, position: "relative" }}>
          <div className="checkered" />
        </div>
      </div>

      <style>{`
        .checkered{
          width: 260px; height: 58px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,0.12);
          background:
            linear-gradient(90deg, rgba(255,46,46,0.18), rgba(46,107,255,0.16)),
            repeating-conic-gradient(#fff 0% 25%, #000 0% 50%) 0 0 / 22px 22px;
          filter: drop-shadow(0 0 12px rgba(255,255,255,0.10));
          animation: wave 1.8s ease-in-out infinite;
          transform-origin: left center;
          position: relative;
          overflow: hidden;
        }
        .checkered::after{
          content:"";
          position:absolute; inset:-40%;
          background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.22), transparent 55%);
          transform: rotate(18deg);
          animation: sheen 2.2s ease-in-out infinite;
        }
        @keyframes wave {
          0% { transform: skewX(0deg) translateY(0px); }
          35% { transform: skewX(-10deg) translateY(-2px); }
          70% { transform: skewX(8deg) translateY(1px); }
          100% { transform: skewX(0deg) translateY(0px); }
        }
        @keyframes sheen {
          0% { opacity: 0.2; transform: translateX(-20%) rotate(18deg); }
          50% { opacity: 0.35; transform: translateX(10%) rotate(18deg); }
          100% { opacity: 0.2; transform: translateX(-20%) rotate(18deg); }
        }
      `}</style>
    </section>
  );
}
