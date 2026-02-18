const LS_KEY = "kartz.race_results.v1";

// results: [{ id, tournamentId?, raceId, driverId, lapMs, penaltyMs, position, createdAt }]
export function loadRaceResults() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRaceResults(items) {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export function createRaceResult({
  tournamentId = null,
  raceId,
  driverId,
  lapMs,
  penaltyMs = 0,
  position = null,
}) {
  return {
    id: crypto.randomUUID(),
    tournamentId, // ✅ nuevo (backward-compatible)
    raceId,
    driverId,
    lapMs,
    penaltyMs,
    position,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Reemplaza de forma segura SOLO los resultados de una carrera.
 * - No toca otras carreras.
 * - Usa tournamentId + raceId si existe tournamentId; si no, cae a raceId.
 */
export function upsertRaceResultsForRace({
  allResults,
  tournamentId,
  raceId,
  newResults,
}) {
  const tid = String(tournamentId ?? "");
  const rid = String(raceId ?? "");

  const kept = (allResults || []).filter((x) => {
    const xRid = String(x.raceId ?? "");
    const xTid = x.tournamentId == null ? null : String(x.tournamentId);

    // si el registro viejo no tiene tournamentId, lo consideramos match solo por raceId
    if (xTid == null) return xRid !== rid;

    return !(xTid === tid && xRid === rid);
  });

  return [...newResults, ...kept];
}
