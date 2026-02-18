import React from "react";
import { useParams, Link } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";

import { loadTournaments } from "../state/tournamentsStore";
import { loadRaces, saveRaces, createRace } from "../state/racesStore";

import { loadRaceResults } from "../state/raceResultsStore";
import { loadDrivers } from "../state/driversStore";
import { computeChampionship } from "../services/championship";

export default function TournamentDetail() {
  const { id } = useParams();

  const t = loadTournaments().find((x) => x.id === id);

  const [races, setRaces] = React.useState(() =>
    loadRaces().filter((r) => r.tournamentId === id)
  );

  const [name, setName] = React.useState("");
  const [date, setDate] = React.useState(() => new Date().toISOString().slice(0, 10));

  // persist races (global) pero editamos filtrado por torneo
  React.useEffect(() => {
    const all = loadRaces();
    const without = all.filter((r) => r.tournamentId !== id);
    saveRaces([...races, ...without]);
  }, [races, id]);

  const drivers = React.useMemo(() => loadDrivers(), []);
  const allResults = React.useMemo(() => loadRaceResults(), []);

  const championship = React.useMemo(() => {
    return computeChampionship({
      races,
      drivers,
      allResults,
    });
  }, [races, drivers, allResults]);

  function onCreateRace(e) {
    e.preventDefault();
    if (!t) return;

    const n = name.trim();
    if (!n) return;

    const race = createRace({
      tournamentId: t.id,
      name: n,
      date,
    });

    setRaces((prev) => [race, ...prev]);
    setName("");
  }

  return (
    <AppLayout>
      <section className="k-grid" style={{ padding: 18 }}>
        <Link to="/tournaments" style={{ color: "var(--muted)" }}>
          ← Volver a torneos
        </Link>

        {!t ? (
          <div style={{ marginTop: 12 }}>No existe ese torneo.</div>
        ) : (
          <>
            <h2 style={{ margin: "10px 0 0" }}>{t.name}</h2>
            <div style={{ color: "var(--muted)", fontFamily: "var(--mono)" }}>
              {t.date} · {races.length} carreras
            </div>

            {/* Crear carrera */}
            <div className="k-grid" style={{ padding: 16, marginTop: 14 }}>
              <h3 style={{ marginTop: 0 }}>Agregar carrera</h3>

              <form onSubmit={onCreateRace} style={{ display: "grid", gap: 10, maxWidth: 520 }}>
                <input
                  className="k-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder='Nombre (ej: "Clasificación Fecha N° 1")'
                />
                <input className="k-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                <button className="k-btn primary" type="submit">
                  Crear carrera
                </button>
              </form>
            </div>

            {/* Lista de carreras */}
            <div className="k-grid" style={{ padding: 16, marginTop: 12 }}>
              <h3 style={{ marginTop: 0 }}>Carreras</h3>

              {races.length === 0 ? (
                <div style={{ color: "var(--muted)" }}>Todavía no hay carreras.</div>
              ) : (
                <div style={{ display: "grid", gap: 10 }}>
                  {races.map((r) => (
                    <div
                      key={r.id}
                      className="k-grid"
                      style={{ padding: 12, display: "flex", alignItems: "center", justifyContent: "space-between" }}
                    >
                      <div>
                        <div style={{ fontWeight: 800 }}>{r.name}</div>
                        <div style={{ color: "var(--muted)", fontFamily: "var(--mono)" }}>{r.date}</div>
                      </div>

                      <Link className="k-btn" to={`/tournaments/${t.id}/races/${r.id}`}>
                        Abrir
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ✅ ESTO ES “la tabla debajo de carreras” */}
            <div className="k-grid" style={{ padding: 16, marginTop: 12 }}>
              <h3 style={{ marginTop: 0 }}>Ranking General</h3>

              {championship.length === 0 ? (
                <div style={{ color: "var(--muted)" }}>
                  Cuando cargues resultados en alguna carrera, acá vas a ver el campeonato.
                </div>
              ) : (
                <div style={{ overflow: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ color: "var(--muted)", textAlign: "left" }}>
                        <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>#</th>
                        <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>Piloto</th>
                        <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>Puntos</th>
                        <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>Carreras</th>
                      </tr>
                    </thead>
                    <tbody>
                      {championship.map((row, i) => (
                        <tr key={row.driverId} style={{ background: i === 0 ? "rgba(255,255,255,0.05)" : "transparent" }}>
                          <td style={{ padding: 10, borderBottom: "1px solid var(--line)", fontFamily: "var(--mono)" }}>
                            {i + 1}
                          </td>
                          <td style={{ padding: 10, borderBottom: "1px solid var(--line)", fontWeight: 800 }}>
                            {row.driverName} {i === 0 ? <span style={{ color: "var(--muted)" }}>(Líder)</span> : null}
                          </td>
                          <td style={{ padding: 10, borderBottom: "1px solid var(--line)", fontFamily: "var(--mono)" }}>
                            {row.totalPoints}
                          </td>
                          <td style={{ padding: 10, borderBottom: "1px solid var(--line)", fontFamily: "var(--mono)" }}>
                            {row.races}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </AppLayout>
  );
}
