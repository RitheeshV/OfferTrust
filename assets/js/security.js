export function neutralizeCSVCell(value) {
  const text = String(value ?? "").replace(/[\u0000-\u001F\u007F]/g, "");
  const trimmed = text.trimStart();
  return /^[=+\-@]/.test(trimmed) ? `'${text}` : text;
}

export function escapeSpreadsheetFormula(value) {
  return neutralizeCSVCell(value).replace(/"/g, '""');
}

export function checkLocalRateLimit(key, limit, windowMs) {
  const now = Date.now();
  const stored = JSON.parse(sessionStorage.getItem(`offertrust-rate-${key}`) || "[]");
  const recent = Array.isArray(stored) ? stored.filter(timestamp => now - timestamp < windowMs) : [];
  if (recent.length >= limit) return { allowed: false, retryAfterMs: windowMs - (now - recent[0]) };
  recent.push(now);
  sessionStorage.setItem(`offertrust-rate-${key}`, JSON.stringify(recent));
  return { allowed: true, retryAfterMs: 0 };
}
