import { parseLapTimeToMs, normalizeTime } from "./time";

/**
 * Wrapper backward-compatible:
 * Devuelve [{ driverName, lapStr, lapMs, penaltySec }]
 */
export function parseOcrTextToRows(text) {
  return parseOcrTextToRowsWithIssues(text).rows;
}

/**
 * Versión pro:
 * Devuelve { rows, issues }
 */
export function parseOcrTextToRowsWithIssues(text) {
  const raw = String(text || "");
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.replace(/\t/g, " ").trim())
    .filter(Boolean);

  const rows = [];
  const issues = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const normalized = line.replace(/\s{2,}/g, " ").trim();

    const timeMatch = findTimeToken(normalized);
    if (!timeMatch) {
      issues.push({ line: i + 1, type: "NO_TIME", text: line });
      continue;
    }

    const lapStr = normalizeTime(timeMatch.token);
    const lapMs = parseLapTimeToMs(lapStr);
    if (lapMs == null) {
      issues.push({
        line: i + 1,
        type: "BAD_TIME",
        text: line,
        token: timeMatch.token,
      });
      continue;
    }

    const penaltySec = extractPenaltySeconds(normalized);

    const beforeTime = normalized.slice(0, timeMatch.index).trim();

    // sacar posible puesto al inicio: "1", "#1", "(1)", "P1"
    const withoutPos = beforeTime
      .replace(/^#?\s*\(?p?\s*\d+\)?\s*/i, "")
      .replace(/^\d+\s*/g, "");

    let driverName = withoutPos.trim();

    // si quedó vacío, probamos después del tiempo (OCR invierte columnas a veces)
    if (!driverName) {
      driverName = normalized
        .slice(timeMatch.index + timeMatch.token.length)
        // remover penalización si viene después
        .replace(/^\s*[+-]?\s*\d+\s*s?\b/i, "")
        .trim();
    }

    driverName = cleanDriverName(driverName);
    if (!driverName || driverName.length < 2) {
      issues.push({ line: i + 1, type: "NO_DRIVER", text: line });
      continue;
    }

    rows.push({ driverName, lapStr, lapMs, penaltySec });
  }

  return { rows: dedupeRows(rows), issues };
}

function findTimeToken(line) {
  // mm:ss.mmm ó mm:ss.ms (con coma o punto)
  const re1 = /\b(\d{1,2}:\d{2}[.,]\d{1,3})\b/;
  const m1 = line.match(re1);
  if (m1) return { token: m1[1], index: m1.index ?? line.indexOf(m1[1]) };

  // ss.mmm ó ss,mmm
  const re2 = /\b(\d{1,3}[.,]\d{1,3})\b/;
  const m2 = line.match(re2);
  if (m2) return { token: m2[1], index: m2.index ?? line.indexOf(m2[1]) };

  // OCR raro: mm:ss:ms  (ej 00:58:327)
  const re3 = /\b(\d{1,2}:\d{2}:\d{1,3})\b/;
  const m3 = line.match(re3);
  if (m3) return { token: m3[1], index: m3.index ?? line.indexOf(m3[1]) };

  return null;
}

function extractPenaltySeconds(line) {
  // +5, -5, 5s, PEN 5, P 5, etc.
  const m = line.match(/\b(?:pen|p)?\s*([+-]?\s*\d{1,3})\s*(s|sec|secs|seg|segs)?\b/i);
  if (!m) return 0;

  const raw = String(m[1]).replace(/\s+/g, "");
  const n = Number(raw);

  return Number.isFinite(n) ? n : 0;
}

function cleanDriverName(name) {
  return String(name || "")
    .replace(/\s{2,}/g, " ")
    .replace(/^[^A-Za-zÀ-ÿ0-9]+/g, "")
    .replace(/[^A-Za-zÀ-ÿ0-9\s'.-]+$/g, "")
    .trim();
}

function dedupeRows(rows) {
  const seen = new Set();
  const out = [];
  for (const r of rows) {
    const key = `${r.driverName.toLowerCase()}|${r.lapMs}|${r.penaltySec}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
  }
  return out;
}
