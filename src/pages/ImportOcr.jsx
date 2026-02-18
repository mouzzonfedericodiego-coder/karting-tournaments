import React from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";

import OcrUpload from "../components/ocr/OcrUpload";
import OcrPreviewEditor from "../components/ocr/OcrPreviewEditor";

import { runOcrOnImage } from "../services/ocr";
import { parseOcrTextToRows } from "../services/ocrParser";
import { parseLapTimeToMs } from "../services/time";

import { loadDrivers, saveDrivers, createDriver } from "../state/driversStore";
import {
  loadRaceResults,
  saveRaceResults,
  createRaceResult,
  upsertRaceResultsForRace,
} from "../state/raceResultsStore";

function normalizeDriverKey(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s'.-]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export default function ImportOcr() {
  const { tournamentId, raceId } = useParams();
  const nav = useNavigate();

  const [file, setFile] = React.useState(null);
  const [progress, setProgress] = React.useState(0);
  const [rawText, setRawText] = React.useState("");
  const [rows, setRows] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const importableCount = React.useMemo(() => {
    // cuenta filas NO ignoradas y con info mínima (el editor ya valida más fino)
    return rows.filter((r) => {
      if (r?.ignored) return false;
      const nameOk = String(r?.driverName || "").trim().length >= 2;
      const hasMs = Number.isFinite(Number(r?.lapMs)) && Number(r?.lapMs) > 0;
      const hasStr = String(r?.lapStr || "").trim().length > 0;
      return nameOk && (hasMs || hasStr);
    }).length;
  }, [rows]);

  async function run() {
    if (!file) return;
    setError("");
    setLoading(true);
    setProgress(0);

    try {
      const text = await runOcrOnImage(file, {
        lang: "spa+eng",
        onProgress: setProgress,
      });

      setRawText(text);

      const parsed = parseOcrTextToRows(text);
      setRows(parsed);
    } catch (e) {
      setError(e?.message || "Error corriendo OCR");
    } finally {
      setLoading(false);
    }
  }

  function importToRace() {
    setError("");

    // 1) preparar drivers
    const drivers = loadDrivers();
    const byName = new Map(drivers.map((d) => [normalizeDriverKey(d.name), d]));
    let nextDrivers = [...drivers];

    // 2) resultados globales actuales
    const all = loadRaceResults();

    // 3) dedupe por piloto: si aparece dos veces, guardamos el mejor total (lap + pen)
    const bestByDriverId = new Map();

    for (const r of rows) {
      if (r?.ignored) continue;

      const name = String(r?.driverName || "").trim();
      if (!name) continue;

      const lapMs =
        Number.isFinite(Number(r?.lapMs)) && Number(r?.lapMs) > 0
          ? Number(r.lapMs)
          : parseLapTimeToMs(String(r?.lapStr || ""));
      if (lapMs == null) continue;

      const pSec = Number(r?.penaltySec ?? 0);
      const penaltyMs = Number.isFinite(pSec) ? Math.round(pSec * 1000) : 0;

      const key = normalizeDriverKey(name);
      let d = byName.get(key);

      if (!d) {
        d = createDriver({ name });
        byName.set(key, d);
        nextDrivers = [d, ...nextDrivers];
      }

      const candidate = createRaceResult({
        tournamentId,
        raceId,
        driverId: d.id,
        lapMs,
        penaltyMs,
      });

      const totalCandidate = candidate.lapMs + candidate.penaltyMs;
      const prev = bestByDriverId.get(d.id);

      if (!prev) {
        bestByDriverId.set(d.id, candidate);
      } else {
        const totalPrev = prev.lapMs + prev.penaltyMs;
        if (totalCandidate < totalPrev) bestByDriverId.set(d.id, candidate);
      }
    }

    const newResults = Array.from(bestByDriverId.values());

    // 4) persistir
    saveDrivers(nextDrivers);

    const nextAll = upsertRaceResultsForRace({
      allResults: all,
      tournamentId,
      raceId,
      newResults,
    });

    saveRaceResults(nextAll);

    // 5) volver a la carrera
    nav(`/tournaments/${tournamentId}/races/${raceId}`);
  }

  return (
    <AppLayout>
      <section className="k-grid" style={{ padding: 18 }}>
        <Link
          to={`/tournaments/${tournamentId}/races/${raceId}`}
          style={{ color: "var(--muted)" }}
        >
          ← Volver a la carrera
        </Link>

        <h2 style={{ margin: "10px 0 0" }}>Importar OCR</h2>
        <div style={{ color: "var(--muted)", fontFamily: "var(--mono)" }}>
          Carrera: {raceId}
        </div>

        <div style={{ marginTop: 14, display: "grid", gap: 12 }}>
          <OcrUpload onFile={(f) => setFile(f)} />

          <div className="k-grid" style={{ padding: 16 }}>
            <h3 style={{ marginTop: 0 }}>2) Ejecutar OCR</h3>

            <div
              style={{
                display: "flex",
                gap: 10,
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <button
                className="k-btn primary"
                onClick={run}
                disabled={!file || loading}
              >
                {loading ? "Leyendo..." : "Correr OCR"}
              </button>

              <span style={{ color: "var(--muted)" }}>
                Progreso:{" "}
                <b style={{ color: "var(--text)" }}>{progress}%</b>
              </span>

              {error ? <span style={{ color: "#ff6b6b" }}>{error}</span> : null}
            </div>

            {rawText ? (
              <details style={{ marginTop: 12 }}>
                <summary style={{ cursor: "pointer", color: "var(--muted)" }}>
                  Ver texto crudo
                </summary>
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    color: "var(--muted)",
                    marginTop: 10,
                  }}
                >
                  {rawText}
                </pre>
              </details>
            ) : null}
          </div>

          <OcrPreviewEditor rows={rows} setRows={setRows} />

          <div
            className="k-grid"
            style={{
              padding: 16,
              display: "flex",
              justifyContent: "space-between",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <div style={{ color: "var(--muted)" }}>
              Se importarán{" "}
              <b style={{ color: "var(--text)" }}>{importableCount}</b>{" "}
              filas (ignoradas/ inválidas no se importan).
            </div>

            <button
              className="k-btn primary"
              onClick={importToRace}
              disabled={importableCount === 0}
            >
              Importar a la carrera
            </button>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
