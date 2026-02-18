import React from "react";
import AppLayout from "../components/layout/AppLayout";
import HeroCheckered from "../components/hero/HeroCheckered";

export default function Home() {
  return (
    <AppLayout>
      <HeroCheckered />
      <section className="k-grid" style={{ padding: 18 }}>
        <h2 style={{ margin: 0 }}>Próximo paso</h2>
        <p style={{ marginTop: 8, color: "var(--muted)" }}>
          Ahora armamos: Torneos → Carreras → Carga manual → OCR → Ranking.
        </p>
      </section>
    </AppLayout>
  );
}
