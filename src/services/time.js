// src/services/time.js

// Normaliza tiempos típicos de OCR a formato "m:ss.mmm" o "ss.mmm"
// Acepta cosas como:
// - "00:58.327" "0:58,327" "58,327" "58.327"
// - "00:58:327" (OCR a veces mete ":" en lugar de ".")
// - "0 58 327" / "00 58 327"
export function normalizeTime(input) {
  if (input == null) return "";
  let s = String(input).trim();
  if (!s) return "";

  // reemplazar coma por punto
  s = s.replace(/,/g, ".");

  // a veces OCR mete espacios
  s = s.replace(/\s+/g, "");

  // caso raro OCR: "00:58:327" => "00:58.327"
  // si hay 2 ":" y no hay ".", asumimos que el último ":" separa milisegundos
  const colons = (s.match(/:/g) || []).length;
  if (colons >= 2 && !s.includes(".")) {
    const last = s.lastIndexOf(":");
    s = s.slice(0, last) + "." + s.slice(last + 1);
  }

  // caso OCR: "0 58 327" ya quedó sin espacios => "058327" (difícil)
  // si queda todo numérico y largo, no tocamos más acá.

  return s;
}

// Acepta: "m:ss.ms" o "mm:ss.ms" o "ss.ms"
// Devuelve ms (number) o null si inválido
export function parseLapTimeToMs(input) {
  if (input == null) return null;
  const s0 = normalizeTime(input);
  if (!s0) return null;

  // 1) mm:ss.mmm o m:ss.mmm
  if (s0.includes(":")) {
    const [mStr, rest] = s0.split(":");
    const minutes = Number(mStr);
    if (!Number.isFinite(minutes) || minutes < 0) return null;

    const sec = Number(rest);
    if (!Number.isFinite(sec) || sec < 0) return null;

    return Math.round((minutes * 60 + sec) * 1000);
  }

  // 2) ss.mmm
  const secOnly = Number(s0);
  if (!Number.isFinite(secOnly) || secOnly < 0) return null;

  return Math.round(secOnly * 1000);
}

export function formatMs(ms) {
  if (!Number.isFinite(ms) || ms < 0) return "--:--.---";
  const total = Math.floor(ms);
  const m = Math.floor(total / 60000);
  const rem = total % 60000;
  const s = Math.floor(rem / 1000);
  const milli = rem % 1000;

  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  const mmm = String(milli).padStart(3, "0");
  return `${mm}:${ss}.${mmm}`;
}
