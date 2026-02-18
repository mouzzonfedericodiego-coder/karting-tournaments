import { getPointsForPosition } from "./pointsSystem";

export function computeRaceRanking({ drivers, results, pointsSystem }) {
  const rows = results
    .map((r) => {
      const d = drivers.find((x) => x.id === r.driverId);
      const totalMs = r.lapMs + (r.penaltyMs || 0);
      return {
        ...r,
        driverName: d?.name ?? "—",
        totalMs,
      };
    })
    .filter((x) => Number.isFinite(x.lapMs));

  rows.sort((a, b) => a.totalMs - b.totalMs);

  const bestLap = rows.length ? Math.min(...rows.map((x) => x.lapMs)) : null;

  const enriched = rows.map((r, index) => {
    const position = index + 1;
    const points = getPointsForPosition(position, pointsSystem);
    return {
      ...r,
      position,
      points,
    };
  });

  const winnerId = enriched.length ? enriched[0].driverId : null;

  return { rows: enriched, bestLap, winnerId };
}
