import React from "react";
import { parseLapTimeToMs, normalizeTime } from "../../services/time";

function normalizeNameKey(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function parsePenaltySec(input) {
  const s = String(input ?? "").trim();
  if (!s) return 0;

  // soporta "+5", " 5 ", "-3"
  const cleaned = s.replace(",", ".").replace(/\s+/g, "");
  const n = Number(cleaned);

  return Number.isFinite(n) ? n : 0;
}

function validateRow(r) {
  const errors = {};

  const name = String(r.driverName || "").trim();
  if (!name || name.length < 2) errors.driverName = "Nombre requerido";

  const lapStr = String(r.lapStr || "").trim();
  if (!lapStr) {
    errors.lapStr = "Tiempo requerido";
  } else {
    const ms = Number.isFinite(Number(r.lapMs)) ? Number(r.lapMs) : null;
    if (ms == null || ms <= 0) errors.lapStr = "Tiempo inválido";
  }

  const p = Number(r.penaltySec ?? 0);
  if (!Number.isFinite(p)) errors.penaltySec = "Penal inválida";

  return errors;
}

export default function OcrPreviewEditor({ rows, setRows }) {
  function update(i, patch) {
    setRows((prev) =>
      prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r))
    );
  }

  function remove(i) {
    setRows((prev) => prev.filter((_, idx) => idx !== i));
  }

  function addEmpty() {
    setRows((prev) => [
      ...prev,
      {
        driverName: "",
        lapStr: "",
        lapMs: null,
        penaltySec: 0,
        ignored: false,
      },
    ]);
  }

  // recalcula lapMs cuando se edita lapStr
  function onChangeLapStr(i, value) {
    const lapStr = String(value || "");
    const normalized = normalizeTime(lapStr);
    const lapMs = parseLapTimeToMs(normalized);
    update(i, { lapStr, lapMs: lapMs ?? null });
  }

  function onChangePenalty(i, value) {
    const penaltySec = parsePenaltySec(value);
    update(i, { penaltySec });
  }

  function toggleIgnored(i) {
    setRows((prev) =>
      prev.map((r, idx) =>
        idx === i ? { ...r, ignored: !r.ignored } : r
      )
    );
  }

  // ---- derivadas UI ----
  const errorsByIndex = React.useMemo(() => {
    return rows.map((r) => validateRow(r));
  }, [rows]);

  const dupNameKeys = React.useMemo(() => {
    const count = new Map();
    for (const r of rows) {
      if (r.ignored) continue;
      const k = normalizeNameKey(r.driverName);
      if (!k) continue;
      count.set(k, (count.get(k) || 0) + 1);
    }
    const dups = new Set();
    for (const [k, n] of count.entries()) if (n > 1) dups.add(k);
    return dups;
  }, [rows]);

  const importableCount = React.useMemo(() => {
    let n = 0;
    rows.forEach((r, i) => {
      if (r.ignored) return;
      const errs = errorsByIndex[i];
      if (Object.keys(errs).length === 0) n++;
    });
    return n;
  }, [rows, errorsByIndex]);

  return (
    <div className="k-grid" style={{ padding: 16 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <h3 style={{ marginTop: 0 }}>3) Revisar / editar</h3>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ color: "var(--muted)", fontSize: 12 }}>
            Importables: <b style={{ color: "var(--text)" }}>{importableCount}</b>{" "}
            / {rows.length}
          </div>
          <button className="k-btn" onClick={addEmpty}>
            + Fila
          </button>
        </div>
      </div>

      <div style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ color: "var(--muted)", textAlign: "left" }}>
              <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                Importar
              </th>
              <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                Piloto
              </th>
              <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                Tiempo
              </th>
              <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                Penal (s)
              </th>
              <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                Total
              </th>
              <th style={{ padding: 10, borderBottom: "1px solid var(--line)" }} />
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: 12, color: "var(--muted)" }}>
                  No hay filas parseadas todavía.
                </td>
              </tr>
            ) : (
              rows.map((r, i) => {
                const errs = errorsByIndex[i];
                const hasErrors = Object.keys(errs).length > 0;

                const nameKey = normalizeNameKey(r.driverName);
                const isDup = nameKey && dupNameKeys.has(nameKey) && !r.ignored;

                const lapMs = Number.isFinite(Number(r.lapMs)) ? Number(r.lapMs) : null;
                const penSec = Number.isFinite(Number(r.penaltySec))
                  ? Number(r.penaltySec)
                  : 0;
                const totalMs = lapMs != null ? lapMs + Math.round(penSec * 1000) : null;

                return (
                  <tr
                    key={i}
                    style={{
                      opacity: r.ignored ? 0.55 : 1,
                    }}
                  >
                    <td style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                      <input
                        type="checkbox"
                        checked={!r.ignored}
                        onChange={() => toggleIgnored(i)}
                        title="Marcar para importar"
                      />
                    </td>

                    <td style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                      <input
                        className="k-input"
                        value={r.driverName || ""}
                        onChange={(e) => update(i, { driverName: e.target.value })}
                        placeholder="Nombre"
                        style={
                          errs.driverName || isDup
                            ? { borderColor: "#ff6b6b" }
                            : undefined
                        }
                      />
                      {errs.driverName ? (
                        <div style={{ color: "#ff6b6b", fontSize: 12, marginTop: 4 }}>
                          {errs.driverName}
                        </div>
                      ) : null}
                      {isDup ? (
                        <div style={{ color: "#ffd166", fontSize: 12, marginTop: 4 }}>
                          Duplicado: este piloto aparece más de una vez.
                        </div>
                      ) : null}
                    </td>

                    <td style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                      <input
                        className="k-input"
                        value={r.lapStr || ""}
                        onChange={(e) => onChangeLapStr(i, e.target.value)}
                        placeholder="00:58.327"
                        style={errs.lapStr ? { borderColor: "#ff6b6b" } : undefined}
                      />
                      {errs.lapStr ? (
                        <div style={{ color: "#ff6b6b", fontSize: 12, marginTop: 4 }}>
                          {errs.lapStr}
                        </div>
                      ) : (
                        <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 4 }}>
                          lapMs: {lapMs ?? "—"}
                        </div>
                      )}
                    </td>

                    <td
                      style={{
                        padding: 10,
                        borderBottom: "1px solid var(--line)",
                        maxWidth: 160,
                      }}
                    >
                      <input
                        className="k-input"
                        value={String(r.penaltySec ?? 0)}
                        onChange={(e) => onChangePenalty(i, e.target.value)}
                        placeholder="0"
                        style={errs.penaltySec ? { borderColor: "#ff6b6b" } : undefined}
                      />
                      {errs.penaltySec ? (
                        <div style={{ color: "#ff6b6b", fontSize: 12, marginTop: 4 }}>
                          {errs.penaltySec}
                        </div>
                      ) : null}
                    </td>

                    <td style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                      <span style={{ fontFamily: "var(--mono)", color: "var(--muted)" }}>
                        {totalMs == null ? "—" : `${totalMs} ms`}
                      </span>
                      {hasErrors && !r.ignored ? (
                        <div style={{ color: "#ff6b6b", fontSize: 12, marginTop: 4 }}>
                          No se importará si queda así.
                        </div>
                      ) : null}
                    </td>

                    <td style={{ padding: 10, borderBottom: "1px solid var(--line)" }}>
                      <button className="k-btn" onClick={() => remove(i)}>
                        Borrar
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 10 }}>
        Consejo: ajustá nombres exactos para que el piloto quede unificado en el campeonato.
        Podés desmarcar filas para no importarlas.
      </div>
    </div>
  );
}
