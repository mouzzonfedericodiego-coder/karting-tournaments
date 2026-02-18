import { DEFAULT_POINTS, getPointsForPosition } from "./pointsSystem";

export function computeChampionship({ races, drivers, allResults, pointsSystem = DEFAULT_POINTS }) {
  const table = new Map();

  for (const race of races) {
    const raceResults = allResults.filter((r) => r.raceId === race.id);

    // Orden por totalMs
    const ordered = raceResults
      .map((r) => ({
        ...r,
        totalMs: r.lapMs + (r.penaltyMs || 0),
      }))
      .sort((a, b) => a.totalMs - b.totalMs);

    ordered.forEach((r, idx) => {
      const position = idx + 1;
      const points = getPointsForPosition(position, pointsSystem);

      const prev = table.get(r.driverId) || {
        driverId: r.driverId,
        driverName: drivers.find((d) => d.id === r.driverId)?.name ?? "—",
        totalPoints: 0,
        races: 0,
      };

      prev.totalPoints += points;
      prev.races += 1;

      table.set(r.driverId, prev);
    });
  }

  return Array.from(table.values()).sort((a, b) => b.totalPoints - a.totalPoints);
}
