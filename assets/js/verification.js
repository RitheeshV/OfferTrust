import { jaccardSimilarity, tfIdfCosine, normalizeText } from "./duplicate-detection.js";
import { LRUCache } from "./algorithms.js";

const cache = new LRUCache(20);
let dbPromise;

export async function sha256(file) {
  return hashBytes(await file.arrayBuffer());
}

async function hashBytes(bytes) {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function extractPdfText(file) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const data = file instanceof ArrayBuffer ? new Uint8Array(file) : new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const parts = [];
  const pageLimit = Math.min(pdf.numPages, 20);
  for (let pageNumber = 1; pageNumber <= pageLimit; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    parts.push(content.items.map(item => item.str).join(" "));
  }
  return { text: parts.join("\n"), pages: pdf.numPages };
}

export function validateOfferFile(file) {
  if (!file) return "Please select a PDF offer letter.";
  if (file.size > 10 * 1024 * 1024) return "The PDF must be 10 MB or smaller.";
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return "Only PDF files are accepted.";
  if (file.size === 0) return "The selected file is empty.";
  return "";
}

export function calculateRisk(details, text) {
  const normalized = normalizeText(text);
  let score = 0;
  const indicators = [];
  const recruitmentTerms = ["offer", "salary", "position", "joining", "company", "employment", "role", "candidate"];
  const foundTerms = recruitmentTerms.filter(term => normalized.includes(term)).length;
  if (!details.company?.trim()) { score += 12; indicators.push("Company name was not provided."); }
  if (!details.jobTitle?.trim()) { score += 12; indicators.push("Job title was not provided."); }
  if (!details.email?.trim()) { score += 10; indicators.push("Recruiter email was not provided."); }
  if (!details.compensation?.trim()) { score += 12; indicators.push("Compensation was not provided."); }
  if (details.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) { score += 12; indicators.push("Recruiter email format appears invalid."); }
  if (foundTerms < 4) { score += 16; indicators.push("Expected recruitment terminology was limited."); }
  if (/urgent|wire transfer|processing fee|bitcoin|crypto|gift card/i.test(text)) { score += 24; indicators.push("Request for payment or urgency wording was detected."); }
  if (/whatsapp|telegram|personal account/i.test(text)) { score += 10; indicators.push("Informal contact or personal account language was detected."); }
  if (!normalized) { score += 20; indicators.push("No readable text was extracted from the PDF."); }
  if (!indicators.length) indicators.push("No common automated screening indicators were detected.");
  const clamped = Math.min(100, score);
  return {
    score: clamped,
    category: clamped <= 29 ? "Low screening risk" : clamped <= 59 ? "Medium screening risk" : "High screening risk",
    level: clamped <= 29 ? "low" : clamped <= 59 ? "medium" : "high",
    indicators
  };
}

export function duplicateResult(hash, text, records) {
  const exact = records.find(record => record.hash === hash);
  if (exact) return { status: "Exact duplicate", match: exact, percentage: 100 };
  let best = null;
  let bestPercentage = 0;
  records.forEach(record => {
    if (!record.normalizedText) return;
    const jaccard = jaccardSimilarity(text, record.normalizedText);
    const cosine = tfIdfCosine(text, record.normalizedText);
    const percentage = Math.round(Math.max(jaccard, cosine) * 100);
    if (percentage > bestPercentage) {
      bestPercentage = percentage;
      best = record;
    }
  });
  if (bestPercentage >= 35) return { status: "Potentially similar", match: best, percentage: bestPercentage };
  return { status: "No duplicate detected", match: null, percentage: 0 };
}

export async function analyseOffer(file, details) {
  const bytes = await file.arrayBuffer();
  const hash = await hashBytes(bytes);
  let extracted = cache.get(hash);
  if (!extracted) {
    extracted = await extractPdfText(bytes);
    cache.set(hash, extracted);
  }
  const records = await getAllRecords();
  const duplicate = duplicateResult(hash, extracted.text, records);
  const risk = calculateRisk(details, extracted.text);
  const record = {
    id: `OT-${Date.now().toString(36).toUpperCase()}`,
    hash,
    company: details.company || "Undeclared",
    jobTitle: details.jobTitle || "Undeclared",
    email: details.email || "",
    compensation: details.compensation || "",
    normalizedText: normalizeText(extracted.text),
    text: "",
    pages: extracted.pages,
    risk: risk.score,
    category: risk.category,
    level: risk.level,
    duplicateStatus: duplicate.status,
    duplicatePercentage: duplicate.percentage,
    status: duplicate.status === "Exact duplicate" || duplicate.status === "Potentially similar" ? "Duplicate" : risk.level === "high" ? "Flagged" : "Pending",
    submittedAt: new Date().toISOString()
  };
  await putRecord(record);
  return { hash, extracted, risk, duplicate, record };
}

function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open("offertrust-demo", 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("records")) db.createObjectStore("records", { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
}

export async function putRecord(record) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("records", "readwrite");
    transaction.objectStore("records").put(record);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function getAllRecords() {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction("records", "readonly");
      const request = transaction.objectStore("records").getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  } catch {
    return [];
  }
}
