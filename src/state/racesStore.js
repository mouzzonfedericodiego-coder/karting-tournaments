const LS_KEY = "kartz.races.v1";

export function loadRaces() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRaces(items) {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export function createRace({ tournamentId, name, date }) {
  return {
    id: crypto.randomUUID(),
    tournamentId,
    name,
    date, // yyyy-mm-dd
    createdAt: new Date().toISOString(),
  };
}
