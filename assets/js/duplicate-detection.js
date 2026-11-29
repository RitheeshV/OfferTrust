export function normalizeText(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9₹$.\s]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(text) {
  const normalized = normalizeText(text);
  if (!normalized) return new Set();
  return new Set(normalized.split(" ").filter(token => token.length > 1));
}

export function jaccardSimilarity(a, b) {
  const setA = typeof a === "string" ? tokenize(a) : new Set(a);
  const setB = typeof b === "string" ? tokenize(b) : new Set(b);
  if (!setA.size && !setB.size) return 0;
  let intersection = 0;
  setA.forEach(token => { if (setB.has(token)) intersection += 1; });
  const union = new Set([...setA, ...setB]).size;
  return union ? intersection / union : 0;
}

export function tfIdfCosine(textA, textB) {
  const a = typeof textA === "string" ? normalizeText(textA).split(" ").filter(Boolean) : textA.filter(Boolean);
  const b = typeof textB === "string" ? normalizeText(textB).split(" ").filter(Boolean) : textB.filter(Boolean);
  if (!a.length || !b.length) return 0;
  const df = new Map();
  [new Set(a), new Set(b)].forEach(tokens => tokens.forEach(token => df.set(token, (df.get(token) || 0) + 1)));
  const vectorA = tfidf(a, df);
  const vectorB = tfidf(b, df);
  let dot = 0;
  let magA = 0;
  let magB = 0;
  const keys = new Set([...vectorA.keys(), ...vectorB.keys()]);
  keys.forEach(key => {
    const x = vectorA.get(key) || 0;
    const y = vectorB.get(key) || 0;
    dot += x * y;
    magA += x * x;
    magB += y * y;
  });
  return magA && magB ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0;
}

function tfidf(tokens, df) {
  const counts = new Map();
  tokens.forEach(token => counts.set(token, (counts.get(token) || 0) + 1));
  const vector = new Map();
  counts.forEach((count, token) => {
    const frequency = count / tokens.length;
    const inverse = Math.log((2 + 1) / ((df.get(token) || 0) + 1));
    vector.set(token, frequency * (1 + inverse));
  });
  return vector;
}
