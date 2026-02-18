import React from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import { loadTournaments, saveTournaments, createTournament } from "../state/tournamentsStore";

export default function Tournaments() {
  const [items, setItems] = React.useState(() => loadTournaments());
  const [name, setName] = React.useState("");
  const [date, setDate] = React.useState(() => new Date().toISOString().slice(0, 10));
  const [pointsSchema, setPointsSchema] = React.useState("F1_2024");

  React.useEffect(() => {
    saveTournaments(items);
  }, [items]);

  function onCreate(e) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;

    const t = createTournament({ name: n, date, pointsSchema });
    setItems((prev) => [t, ...prev]);
    setName("");
  }

  function onDelete(id) {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <AppLayout>
      <section className="k-grid" style={{ padding: 18 }}>
        <h2 style={{ margin: 0 }}>Torneos</h2>
        <p style={{ marginTop: 8, color: "var(--muted)" }}>
          Creá un torneo, entrá al detalle y después agregamos carreras y tiempos.
        </p>
      </section>

      <section className="k-grid" style={{ padding: 18 }}>
        <h3 style={{ marginTop: 0 }}>Crear torneo</h3>

        <form onSubmit={onCreate} style={{ display: "grid", gap: 10, maxWidth: 520 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ color: "var(--muted)" }}>Nombre</span>
            <input className="k-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Copa Viernes Nocturna" />
          </label>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ color: "var(--muted)" }}>Fecha</span>
              <input className="k-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={{ color: "var(--muted)" }}>Sistema de puntos</span>
              <select className="k-select" value={pointsSchema} onChange={(e) => setPointsSchema(e.target.value)}>
                <option value="F1_2024">F1 (25-18-15...)</option>
                <option value="KART_SIMPLE">Kart simple (10-8-6...)</option>
                <option value="CUSTOM">Custom (después)</option>
              </select>
            </label>
          </div>

          <button className="k-btn primary" type="submit">Crear torneo</button>
        </form>
      </section>

      <section className="k-grid" style={{ padding: 18 }}>
        <h3 style={{ marginTop: 0 }}>Listado</h3>

        {items.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>Todavía no hay torneos.</p>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {items.map((t) => (
              <div
                key={t.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: 10,
                  padding: 12,
                  border: "1px solid var(--line)",
                  borderRadius: 14,
                  background: "rgba(0,0,0,0.25)",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "grid", gap: 4 }}>
                  <Link to={`/tournaments/${t.id}`} style={{ fontWeight: 700 }}>
                    {t.name}
                  </Link>
                  <div style={{ color: "var(--muted)", fontFamily: "var(--mono)" }}>
                    {t.date} · {t.pointsSchema}
                  </div>
                </div>

                <button className="k-btn" onClick={() => onDelete(t.id)}>Eliminar</button>
              </div>
            ))}
          </div>
        )}
      </section>
    </AppLayout>
  );
}
