// Sistema F1 clásico (configurable)
export const DEFAULT_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

export function getPointsForPosition(position, system = DEFAULT_POINTS) {
  if (!Number.isFinite(position)) return 0;
  return system[position - 1] ?? 0;
}