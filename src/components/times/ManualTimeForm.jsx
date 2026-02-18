import React from "react";
import { parseTimeToMs } from "./TimeUtils";
import { upsertLap, upsertResult } from "../../services/db";

export default function ManualTimeForm({ raceId, drivers, onSaved }) {
  const [driverId, setDriverId] = React.useState(drivers?.[0]?.id ?? "");
  const [lapNumber, setLapNumber] = React.useState(1);
  const [timeText, setTimeText] = React.useState("00:00.000");
  const [penaltySec, setPenaltySec] = React.useState(0);
  const [notes, setNotes] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [err, setErr] = React.useState("");

  async function handleSave(e) {
    e.preventDefault();
    setErr("");

    const time_ms = parseTimeToMs(timeText);
    if (!driverId) return setErr("Elegí un piloto.");
    if (!time_ms) return setErr("Tiempo inválido. Formato esperado mm:ss.ms (ej 01:02.345)");
    if (!Number.isInteger(Number(lapNumber)) || lapNumber <= 0) return setErr("Vuelta inválida.");

    setSaving(true);
    try {
      await upsertLap({ race_id: raceId, driver_id: driverId, lap_number: Number(lapNumber), time_ms });
      await upsertResult({
        race_id: raceId,
        driver_id: driverId,
        penalty_ms: Math.max(0, Number(penaltySec)) * 1000,
        notes: notes || null,
      });
      onSaved?.();
    } catch (e2) {
      setErr(e2?.message ?? "Error guardando");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="k-grid" onSubmit={handleSave} style={{ padding: 16, display: "grid", gap: 12 }}>
      <div style={{ display: "grid", gap: 6 }}>
        <label style={{ color: "var(--muted)" }}>Piloto</label>
        <select className="k-select" value={driverId} onChange={(e) => setDriverId(e.target.value)}>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>{d.display_name}</option>
          ))}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ color: "var(--muted)" }}>Vuelta #</label>
          <input className="k-input" type="number" min="1" value={lapNumber} onChange={(e) => setLapNumber(Number(e.target.value))} />
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ color: "var(--muted)" }}>Tiempo (mm:ss.ms)</label>
          <input className="k-input" value={timeText} onChange={(e) => setTimeText(e.target.value)} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ color: "var(--muted)" }}>Penalización (+seg)</label>
          <input className="k-input" type="number" min="0" value={penaltySec} onChange={(e) => setPenaltySec(Number(e.target.value))} />
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ color: "var(--muted)" }}>Notas</label>
          <input className="k-input" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>

      {err && <div style={{ color: "#ff8a8a" }}>{err}</div>}

      <button className="k-btn primary" disabled={saving}>
        {saving ? "Guardando..." : "Guardar tiempo"}
      </button>
    </form>
  );
}
