const LS_KEY = "kartz.tournaments.v1";

export function loadTournaments() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTournaments(items) {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export function createTournament({ name, date, pointsSchema = "F1_2024" }) {
  const id = crypto.randomUUID();
  return {
    id,
    name,
    date, // yyyy-mm-dd
    pointsSchema,
    createdAt: new Date().toISOString(),
  };
}
