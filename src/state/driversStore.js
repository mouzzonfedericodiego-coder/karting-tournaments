const LS_KEY = "kartz.drivers.v1";

export function loadDrivers() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveDrivers(items) {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export function createDriver({ name }) {
  return {
    id: crypto.randomUUID(),
    name,
    createdAt: new Date().toISOString(),
  };
}
