export function parseTimeToMs(input) {
  // acepta: "1:02.345", "01:02.345", "62.345" (segundos.ms), "1:02" (sin ms)
  const s = String(input || "").trim();
  if (!s) return null;

  // normalizar coma -> punto
  const norm = s.replace(",", ".");

  // mm:ss(.ms)
  const m1 = norm.match(/^(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?$/);
  if (m1) {
    const mm = Number(m1[1]);
    const ss = Number(m1[2]);
    const ms = Number((m1[3] || "0").padEnd(3, "0"));
    return (mm * 60 + ss) * 1000 + ms;
  }

  // ss(.ms)
  const m2 = norm.match(/^(\d{1,3})(?:\.(\d{1,3}))?$/);
  if (m2) {
    const ss = Number(m2[1]);
    const ms = Number((m2[2] || "0").padEnd(3, "0"));
    return ss * 1000 + ms;
  }

  return null;
}

export function formatMs(ms) {
  if (ms == null || Number.isNaN(ms)) return "-";
  const total = Math.max(0, Math.floor(ms));
  const mm = Math.floor(total / 60000);
  const ss = Math.floor((total % 60000) / 1000);
  const mss = total % 1000;
  return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}.${String(mss).padStart(3, "0")}`;
}
