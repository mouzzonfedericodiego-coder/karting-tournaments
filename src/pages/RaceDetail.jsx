import React from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";

import { loadRaces } from "../state/racesStore";
import { loadTournaments } from "../state/tournamentsStore";
import { loadDrivers, saveDrivers, createDriver } from "../state/driversStore";
import { loadRaceResults, saveRaceResults, createRaceResult } from "../state/raceResultsStore";

import { parseLapTimeToMs, formatMs } from "../services/time";
import { computeRaceRanking } from "../services/ranking";

export default function RaceDetail() {
  const { tournamentId, raceId } = useParams();

  const tournament = loadTournaments().find((t) => t.id === tournamentId);
  const race = loadRaces().find((r) => r.id === raceId && r.tournamentId === tournamentId);

  const [drivers, setDrivers] = React.useState(() => loadDrivers());
  const [results, setResults] = React.useState(() =>
    loadRaceResults().filter((x) => x.raceId === raceId)
  );

  // form pilotos
  const [newDriverName, setNewDriverName] = React.useState("");

  // form carga manual
  const [driverId, setDriverId] = React.useState("");
  const [lapStr, setLapStr] = React.useState("");
  const [penaltySec, setPenaltySec] = React.useState("0");

  // persist drivers
  React.useEffect(() => {
    saveDrivers(drivers);
  }, [drivers]);

  // persist results (guardamos global, pero editamos solo esta carrera)
  React.useEffect(() => {
    const all = loadRaceResults();
    const without = all.filter((x) => x.raceId !== raceId);
    saveRaceResults([...results, ...without]);
  }, [results, raceId]);

  const ranking = React.useMemo(() => {
    return computeRaceRanking({ drivers, results });
  }, [drivers, results]);

  function onCreateDriver(e) {
    e.preventDefault();
    const n = newDriverName.trim();
    if (!n) return;

    const d = createDriver({ name: n });
    setDrivers((prev) => [d, ...prev]);
    setNewDriverName("");

    if (!driverId) setDriverId(d.id);
  }

  function onSaveResult(e) {
    e.preventDefault();
    if (!driverId) return;

    const lapMs = parseLapTimeToMs(lapStr);
    if (lapMs == null) return;

    const pSec = Number(String(penaltySec).trim() || "0");
    const penaltyMs = Number.isFinite(pSec) ? Math.round(pSec * 1000) : 0;

    setResults((prev) => {
      const filtered = prev.filter((x) => x.driverId !== driverId);
      const item = createRaceResult({ raceId, driverId, lapMs, penaltyMs });
      return [item, ...filtered];
    });

    setLapStr("");
    setPenaltySec("0");
  }

  function onDeleteResult(id) {
    setResults((prev) => prev.filter((x) => x.id !== id));
  }

  return (
    <AppLayout>
      <section className="k-grid" style={{ padding: 18 }}>
        <Link to={`/tournaments/${tournamentId}`} style={{ color: "var(--muted)" }}>
          ← Volver al torneo
        </Link>

        {!tournament ? (
          <div style={{ marginTop: 10 }}>No existe ese torneo.</div>
        ) : !race ? (
          <div style={{ marginTop: 10 }}>No existe esa carrera.</div>
        ) : (
          <>
            <h2 style={{ margin: "10px 0 0" }}>{race.name}</h2>
            <div style={{ color: "var(--muted)", fontFamily: "var(--mono)" }}>
              {race.date} · Torneo: {tournament.name}
            </div>

            <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 12 }}>
              {/* LEFT */}
              <div style={{ display: "grid", gap: 12 }}>
                <div className="k-grid" style={{ padding: 16 }}>
                  <h3 style={{ marginTop: 0 }}>Pilotos</h3>

                  <form onSubmit={onCreateDriver} style={{ display: "grid", gap: 10 }}>
                    <input
                      className="k-input"
                      value={newDriverName}
                      onChange={(e) => setNewDriverName(e.target.value)}
                      placeholder="Nombre del piloto (ej: Nico)"
                    />
                    <button className="k-btn primary" type="submit">
                      Agregar piloto
                    </button>
                  </form>

                  <div style={{ marginTop: 10, color: "var(--muted)" }}>
                    Total: <b style={{ color: "var(--text)" }}>{drivers.length}</b>
                  </div>
                </div>

                <div className="k-grid" style={{ padding: 16 }}>
                  <h3 style={{ marginTop: 0 }}>Carga manual</h3>

                  <form onSubmit={onSaveResult} style={{ display: "grid", gap: 10 }}>
                    <label style={{ display: "grid", gap: 6 }}>
                      <span style={{ color: "var(--muted)" }}>Piloto</span>
                      <select className="k-select" value={driverId} onChange={(e) => setDriverId(e.target.value)}>
                        <option value="">— Seleccionar —</option>
                        {drivers.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label style={{ display: "grid", gap: 6 }}>
                      <span style={{ color: "var(--muted)" }}>Tiempo (mm:ss.ms)</span>
                      <input
                        className="k-input"
                        value={lapStr}
                        onChange={(e) => setLapStr(e.target.value)}
                        placeholder="00:58.327"
                      />
                      <span style={{ color: "var(--muted)", fontSize: 12 }}>
                        Acepta: 58.327 / 0:58.327 / 00:58.327
                      </span>
                    </label>

                    <label style={{ display: "grid", gap: 6, maxWidth: 220 }}>
                      <span style={{ color: "var(--muted)" }}>Penalización (+seg)</span>
                      <input
                        className="k-input"
                        value={penaltySec}
                        onChange={(e) => setPenaltySec(e.target.value)}
                        placeholder="0"
                      />
                    </label>

                    <button className="k-btn primary" type="submit">
                      Guardar / Reemplazar
                    </button>
                  </form>
                </div>
              </div>

              {/* RIGHT */}
              <div className="k-grid" style={{ padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <h3 style={{ margin: 0 }}>Clasificación</h3>
                  <div className="k-badge">
                    <span style={{ color: "var(--muted)" }}>Best Lap</span>
                    <span className="k-chrono">
                      {ranking.bestLap != null ? formatMs(ranking.bestLap) : "--:--.---"}
                    </span>
                  </div>
                </div>

                <div style={{ marginTop: 12, overflow: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ color: "var(--muted)", textAlign: "left" }}>
                        <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>#</th>
                        <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>Piloto</th>
                        <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>Tiempo</th>
                        <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>Penal.</th>
                        <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>Total</th>
                        <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>Pts</th>
                        <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}></th>
                      </tr>
                    </thead>

                    <tbody>
                      {ranking.rows.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ padding: 12, color: "var(--muted)" }}>
                            Cargá resultados para ver la tabla.
                          </td>
                        </tr>
                      ) : (
                        ranking.rows.map((r) => {
                          const isWinner = r.driverId === ranking.winnerId;
                          const isBestLap = ranking.bestLap != null && r.lapMs === ranking.bestLap;

                          return (
                            <tr key={r.id} style={{ background: isWinner ? "rgba(255,255,255,0.05)" : "transparent" }}>
                              <td style={{ padding: 10, borderBottom: "1px solid var(--line)", fontFamily: "var(--mono)" }}>
                                {r.position}
                              </td>

                              <td style={{ padding: 10, borderBottom: "1px solid var(--line)", fontWeight: 800 }}>
                                {r.driverName}{" "}
                                {isWinner && <span style={{ color: "var(--muted)", fontWeight: 600 }}>(P1)</span>}
                              </td>

                              <td style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                                <span className="k-chrono">{formatMs(r.lapMs)}</span>{" "}
                                {isBestLap && (
                                  <span className="k-badge k-neon" style={{ marginLeft: 8 }}>
                                    BEST
                                  </span>
                                )}
                              </td>

                              <td style={{ padding: 10, borderBottom: "1px solid var(--line)", fontFamily: "var(--mono)" }}>
                                +{Math.round((r.penaltyMs || 0) / 1000)}s
                              </td>

                              <td style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                                <span className="k-chrono">{formatMs(r.totalMs)}</span>
                              </td>

                              <td style={{ padding: 10, borderBottom: "1px solid var(--line)", fontFamily: "var(--mono)" }}>
                                {r.points}
                              </td>

                              <td style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                                <button className="k-btn" onClick={() => onDeleteResult(r.id)}>
                                  Borrar
                                </button>
                                <Link className="k-btn" to={`/tournaments/${tournamentId}/races/${raceId}/ocr`}>
                              Importar OCR
                              </Link>
                              </td>
                              

                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </section>
    </AppLayout>
  );
}
