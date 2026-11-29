import { analyseOffer, validateOfferFile, getAllRecords } from "./verification.js";
import { Trie } from "./algorithms.js";
import {
  createIcons, ShieldCheck, Menu, Sun, ScanLine, ArrowDown, LockKeyhole,
  Fingerprint, UserCheck, Lock, FileText, Check, LoaderCircle, FileWarning,
  Files, BadgeDollarSign, UserX, Upload, ScanSearch, ClipboardCheck,
  FileCheck2, CopyCheck, Building2, ChartNoAxesCombined, ShieldAlert,
  CloudUpload, Shield, Download, TrendingUp, Search, ChevronLeft,
  ChevronRight, KeyRound, Users, ScrollText, FileUp, Binary, X
} from "lucide";
import { checkLocalRateLimit, escapeSpreadsheetFormula } from "./security.js";

const state = {
  three: null,
  records: [],
  reports: readJSON("offertrust-reports", []),
  salaryConsent: readJSON("offertrust-salary-consent", false),
  currentAuth: readJSON("offertrust-demo-auth", null)
};

function readJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}

function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage is optional in the static demo. */ }
}

function toast(message) {
  const item = document.createElement("div");
  item.className = "toast";
  item.textContent = message;
  document.querySelector("#toast-region").append(item);
  setTimeout(() => item.remove(), 3800);
}

function confirmAction(title, message) {
  return new Promise(resolve => {
    const dialog = document.querySelector("#confirm-dialog");
    document.querySelector("#confirm-title").textContent = title;
    document.querySelector("#confirm-message").textContent = message;
    dialog.showModal();
    const ok = () => { cleanup(); resolve(true); };
    const cancel = () => { cleanup(); resolve(false); };
    const cleanup = () => {
      dialog.querySelector("[data-confirm-ok]").removeEventListener("click", ok);
      dialog.querySelector("[data-confirm-cancel]").removeEventListener("click", cancel);
      dialog.close();
    };
    dialog.querySelector("[data-confirm-ok]").addEventListener("click", ok);
    dialog.querySelector("[data-confirm-cancel]").addEventListener("click", cancel);
  });
}

async function refreshIcons() {
  createIcons({
    icons: {
      ShieldCheck, Menu, Sun, ScanLine, ArrowDown, LockKeyhole, Fingerprint,
      UserCheck, Lock, FileText, Check, LoaderCircle, FileWarning, Files,
      BadgeDollarSign, UserX, Upload, ScanSearch, ClipboardCheck, FileCheck2,
      CopyCheck, Building2, ChartNoAxesCombined, ShieldAlert, CloudUpload,
      Shield, Download, TrendingUp, Search, ChevronLeft, ChevronRight,
      KeyRound, Users, ScrollText, FileUp, Binary, X
    },
    attrs: { "aria-hidden": "true" }
  });
}

function initNavigation() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector("#nav-links");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    links.classList.toggle("open", !open);
  });
  links.addEventListener("click", event => {
    if (event.target.closest("a")) {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  const sections = [...document.querySelectorAll("main section[id]")];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll(".nav-link").forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-35% 0px -55%", threshold: 0 });
  sections.forEach(section => observer.observe(section));
  window.addEventListener("scroll", () => document.querySelector(".site-header").classList.toggle("scrolled", window.scrollY > 12), { passive: true });

}

function initTheme() {
  const saved = readJSON("offertrust-theme", "dark");
  document.documentElement.dataset.theme = saved;
  const button = document.querySelector("#theme-toggle");
  button.setAttribute("aria-label", saved === "dark" ? "Switch to light theme" : "Switch to dark theme");
  button.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    writeJSON("offertrust-theme", next);
    button.setAttribute("aria-label", next === "dark" ? "Switch to light theme" : "Switch to dark theme");
  });
}

function initVerification() {
  const form = document.querySelector("#verification-form");
  const fileInput = document.querySelector("#offer-file");
  const fileName = document.querySelector("#file-name");
  const zone = document.querySelector("#upload-zone");
  const error = document.querySelector("#verification-error");

  fileInput.addEventListener("change", () => {
    fileName.textContent = fileInput.files[0]?.name || "No file selected";
  });
  ["dragenter", "dragover"].forEach(type => zone.addEventListener(type, event => {
    event.preventDefault();
    zone.classList.add("dragging");
  }));
  ["dragleave", "drop"].forEach(type => zone.addEventListener(type, event => {
    event.preventDefault();
    zone.classList.remove("dragging");
  }));
  zone.addEventListener("drop", event => {
    if (event.dataTransfer.files[0]) {
      fileInput.files = event.dataTransfer.files;
      fileName.textContent = event.dataTransfer.files[0].name;
    }
  });

  form.onsubmit = async event => {
    event.preventDefault();
    const rateLimit = checkLocalRateLimit("analysis", 10, 60 * 60 * 1000);
    if (!rateLimit.allowed) {
      error.textContent = "Too many local analyses. Please wait before trying again.";
      toast("Local demonstration rate limit reached.");
      return;
    }
    const file = fileInput.files[0];
    const validation = validateOfferFile(file);
    if (validation) {
      error.textContent = validation;
      toast(validation);
      return;
    }
    error.textContent = "";
    const button = document.querySelector("#analyse-button");
    button.disabled = true;
    button.textContent = "Analyzing locally...";
    try {
      const data = new FormData(form);
      const result = await analyseOffer(file, {
        company: data.get("company"),
        jobTitle: data.get("jobTitle"),
        email: data.get("email"),
        compensation: data.get("compensation")
      });
      renderAnalysis(result);
      await refreshDashboard();
      toast("Offer screening completed. Human review required.");
    } catch {
      error.textContent = "The PDF could not be analysed. It may be encrypted or invalid.";
      toast("PDF analysis failed.");
    } finally {
      button.disabled = false;
      button.replaceChildren();
      const icon = document.createElement("i");
      icon.setAttribute("data-lucide", "scan-line");
      button.append(icon, document.createTextNode(" Analyse offer"));
      refreshIcons();
    }
  };
}

function renderAnalysis(result) {
  document.querySelector("#empty-analysis").hidden = true;
  document.querySelector("#analysis-results").hidden = false;
  document.querySelector("#risk-score").textContent = result.risk.score;
  document.querySelector("#risk-category").textContent = result.risk.category;
  const badge = document.querySelector("#risk-badge");
  badge.textContent = result.risk.category;
  badge.className = `risk-badge ${result.risk.level}`;
  document.querySelector("#result-fingerprint").textContent = `${result.hash.slice(0, 18)}…`;
  document.querySelector("#result-validity").textContent = "Valid PDF structure";
  document.querySelector("#result-duplicate").textContent = result.duplicate.status + (result.duplicate.percentage ? ` · ${result.duplicate.percentage}% match` : "");
  document.querySelector("#result-info").textContent = `${result.extracted.pages} page${result.extracted.pages === 1 ? "" : "s"} · ${result.extracted.text.length.toLocaleString()} readable characters`;
  const list = document.querySelector("#result-indicators");
  list.replaceChildren();
  result.risk.indicators.slice(0, 5).forEach(indicator => {
    const item = document.createElement("li");
    item.textContent = indicator;
    list.append(item);
  });
}

async function refreshDashboard() {
  const indexed = await getAllRecords();
  if (!indexed.length) {
    state.records = seedRecords();
  } else {
    state.records = indexed;
  }
  const dashboard = await import("./dashboard.js");
  dashboard.setDashboardRecords(state.records);
}

function seedRecords() {
  const now = Date.now();
  return [
    { id: "OT-DEMO-1001", company: "Northstar Labs", risk: 18, level: "low", status: "Verified", submittedAt: new Date(now - 86400000).toISOString(), category: "Low screening risk" },
    { id: "OT-DEMO-1002", company: "Aperture Systems", risk: 44, level: "medium", status: "Pending", submittedAt: new Date(now - 172800000).toISOString(), category: "Medium screening risk" },
    { id: "OT-DEMO-1003", company: "Fictional Retail Group", risk: 72, level: "high", status: "Flagged", submittedAt: new Date(now - 259200000).toISOString(), category: "High screening risk" },
    { id: "OT-DEMO-1004", company: "Example Health Tech", risk: 36, level: "medium", status: "Duplicate", submittedAt: new Date(now - 345600000).toISOString(), category: "Medium screening risk", duplicateStatus: "Potentially similar" },
    { id: "OT-DEMO-1005", company: "Cedar Digital", risk: 22, level: "low", status: "Pending", submittedAt: new Date(now - 432000000).toISOString(), category: "Low screening risk" }
  ];
}

function exportCSV() {
  const rows = [["Record", "Company", "Risk", "Status", "Submitted"]];
  state.records.forEach(record => rows.push([record.id, record.company, record.risk ?? "", record.status, record.submittedAt]));
  const csv = rows.map(row => row.map(value => {
    return `"${escapeSpreadsheetFormula(value)}"`;
  }).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "offertrust-demo-records.csv";
  link.click();
  URL.revokeObjectURL(url);
  toast("Demonstration records exported as CSV.");
}

async function initSalary() {
  const consentSwitch = document.querySelector("#salary-consent");
  consentSwitch.setAttribute("aria-checked", String(state.salaryConsent));
  consentSwitch.addEventListener("click", () => {
    state.salaryConsent = !state.salaryConsent;
    writeJSON("offertrust-salary-consent", state.salaryConsent);
    consentSwitch.setAttribute("aria-checked", String(state.salaryConsent));
    toast(state.salaryConsent ? "Local demonstration consent granted." : "Local demonstration consent cleared.");
  });
  document.querySelector("#revoke-consent").addEventListener("click", async () => {
    const accepted = await confirmAction("Revoke salary consent?", "This clears your local demonstration consent. It does not affect any real compensation record.");
    if (!accepted) return;
    state.salaryConsent = false;
    writeJSON("offertrust-salary-consent", false);
    consentSwitch.setAttribute("aria-checked", "false");
    toast("Local consent revoked.");
  });

  const role = document.querySelector("#salary-role");
  const industry = document.querySelector("#salary-industry");
  [role, industry].forEach(control => control.addEventListener("change", renderSalaryChart));
  const salarySection = document.querySelector("#salary");
  const observer = new IntersectionObserver(async entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    const chartModule = await import("chart.js/auto");
    ChartClass = chartModule.default;
    renderSalaryChart();
  }, { rootMargin: "300px" });
  observer.observe(salarySection);
}

let salaryChart;
let ChartClass;
function renderSalaryChart() {
  if (!ChartClass) return;
  const role = document.querySelector("#salary-role").value;
  const industry = document.querySelector("#salary-industry").value;
  const base = role === "Product Manager" ? [7, 10, 13, 17, 22] : role === "Data Analyst" ? [5, 7, 9, 12, 15] : [6, 9, 12, 16, 20];
  const factor = industry === "Financial Services" ? 1.15 : industry === "Healthcare" ? .95 : 1;
  const values = base.map(value => Math.round(value * factor));
  document.querySelector("#salary-range").textContent = `₹${values[0]}.0L – ₹${values[4]}.0L`;
  const context = document.querySelector("#salary-chart");
  if (salaryChart) salaryChart.destroy();
  salaryChart = new ChartClass(context, {
    type: "bar",
    data: { labels: values.map((_, index) => ["Entry", "Mid", "Senior", "Lead", "Principal"][index]), datasets: [{ data: values, backgroundColor: ["#61728a", "#35a9ff", "#59d7d0", "#55d6a6", "#168ff0"], borderRadius: 5, borderSkipped: false }] },
    options: { responsive: true, maintainAspectRatio: false, scales: { x: { ticks: { color: "#94a4b8" }, grid: { display: false } }, y: { ticks: { color: "#61728a", callback: value => `₹${value}L` }, grid: { color: "rgba(159,190,220,.08)" } } }, plugins: { legend: { display: false } } }
  });
}

function initReports() {
  renderReports();
  document.querySelector("#report-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const rateLimit = checkLocalRateLimit("reports", 5, 60 * 60 * 1000);
    if (!rateLimit.allowed) {
      document.querySelector("#report-error").textContent = "Too many local reports. Please wait before trying again.";
      toast("Local demonstration rate limit reached.");
      return;
    }
    const data = new FormData(form);
    const entity = String(data.get("entity")).trim();
    const category = String(data.get("category"));
    const description = String(data.get("description")).trim();
    if (!entity || !category || description.length < 20) {
      document.querySelector("#report-error").textContent = "Provide a name, category and at least 20 characters of neutral description.";
      return;
    }
    const report = {
      reference: `RPT-${Date.now().toString(36).toUpperCase()}`,
      entity,
      category,
      description,
      evidence: String(data.get("evidence")).trim(),
      offerId: String(data.get("offerId")).trim(),
      status: "Admin review demonstration",
      submittedAt: new Date().toISOString()
    };
    state.reports.unshift(report);
    writeJSON("offertrust-reports", state.reports);
    form.reset();
    document.querySelector("#report-error").textContent = "";
    renderReports();
    toast(`Report submitted: ${report.reference}`);
  });
}

function renderReports() {
  const list = document.querySelector("#report-list");
  list.replaceChildren();
  if (!state.reports.length) {
    const empty = document.createElement("p");
    empty.textContent = "No reports submitted in this browser.";
    empty.className = "data-note";
    list.append(empty);
  }
  state.reports.slice(0, 8).forEach(report => {
    const item = document.createElement("article");
    item.className = "report-item";
    const name = document.createElement("strong");
    name.textContent = report.entity;
    const reference = document.createElement("span");
    reference.textContent = `${report.reference} · ${report.category}`;
    const status = document.createElement("b");
    status.textContent = report.status;
    item.append(name, reference, status);
    list.append(item);
  });
}

function initBlacklist() {
  const records = [
    { name: "Example Outreach Collective", category: "Identity concern", status: "Under investigation", evidence: "Case review", date: "Nov 2026", appeal: "Pending" },
    { name: "Fictional Hiring Network", category: "Payment request", status: "Evidence verified", evidence: "Multi-source review", date: "Oct 2026", appeal: "Under appeal" },
    { name: "Demo Document Bureau", category: "Template anomaly", status: "Dismissed", evidence: "Insufficient", date: "Sep 2026", appeal: "Closed" }
  ];
  const grid = document.querySelector("#blacklist-grid");
  grid.replaceChildren();
  records.forEach((record, index) => {
    const card = document.createElement("article");
    card.className = "blacklist-card";
    const statusClass = record.status === "Evidence verified" ? "verified" : record.status === "Dismissed" ? "dismissed" : "";
    const head = document.createElement("div");
    head.className = "blacklist-card-head";
    const name = document.createElement("h3");
    name.textContent = record.name;
    const status = document.createElement("span");
    status.className = `case-status ${statusClass}`;
    status.textContent = record.status;
    head.append(name, status);
    const details = document.createElement("dl");
    [["Category", record.category], ["Evidence status", record.evidence], ["Review date", record.date], ["Case reference", `CASE-DEMO-${index + 1}`], ["Appeal status", record.appeal]].forEach(([label, value]) => {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      term.textContent = label;
      const description = document.createElement("dd");
      description.textContent = value;
      row.append(term, description);
      details.append(row);
    });
    const button = document.createElement("button");
    button.className = "button button-secondary appeal-button";
    button.type = "button";
    button.dataset.appeal = String(index);
    button.textContent = "View response workflow";
    card.append(head, details, button);
    grid.append(card);
  });
  grid.addEventListener("click", async event => {
    const button = event.target.closest("[data-appeal]");
    if (!button) return;
    const record = records[Number(button.dataset.appeal)];
    const accepted = await confirmAction("Demonstration appeal workflow", `${record.name} has an appeal demonstration state: ${record.appeal}. Continue to record a neutral response?`);
    if (accepted) toast("Neutral response workflow opened as a local demonstration.");
  });
}

function initTechnology() {
  const items = [
    ["SHA-256", "Exact fingerprint", "Determinant digest lookup.", "O(n) time · O(1) digest cache"],
    ["Hash Map", "Fingerprint index", "IndexedDB-backed record lookup.", "Average O(1) lookup"],
    ["Set", "Unique tokens", "Jaccard union/intersection.", "O(a + b) time"],
    ["Merge Sort", "Dashboard sorting", "Stable descending submission sort.", "O(n log n) time"],
    ["Binary Search", "Sorted record lookup", "Supports sorted ID and date lookup.", "O(log n) time"],
    ["Graph", "Trust relationships", "Models document–entity evidence links.", "O(V + E) traversal"],
    ["Priority Queue", "Review queue", "Highest-risk tasks can be surfaced first.", "O(log n) push/pop"],
    ["Trie", "Entity autocomplete", "Prefix lookup for recruiters and companies.", "O(length) lookup"]
  ];
  const grid = document.querySelector("#technology-grid");
  items.forEach(([name, title, description, complexity]) => {
    const card = document.createElement("article");
    card.className = "technology-card";
    const label = document.createElement("span");
    label.textContent = name;
    const heading = document.createElement("h3");
    heading.textContent = title;
    const summary = document.createElement("p");
    summary.textContent = description;
    const complexityLabel = document.createElement("code");
    complexityLabel.textContent = complexity;
    card.append(label, heading, summary, complexityLabel);
    grid.append(card);
  });
  const trie = new Trie();
  ["Northstar Labs", "Aperture Systems", "Cedar Digital"].forEach(name => trie.insert(name));
}

function initInteractiveScene() {
  const enableButton = document.querySelector("#scene-enable");
  const fallback = document.querySelector("#scene-fallback");
  enableButton.addEventListener("click", async () => {
    enableButton.disabled = true;
    enableButton.textContent = "Loading interactive scene…";
    try {
      const { initThreeScene } = await import("./three-scene.js");
      state.three = initThreeScene();
      if (state.three) {
        fallback.hidden = true;
      } else {
        enableButton.textContent = "3D unavailable · showing preview";
      }
    } catch {
      enableButton.textContent = "3D unavailable · showing preview";
    } finally {
      if (state.three) enableButton.disabled = true;
      else enableButton.disabled = false;
    }
  });
}

function initAuth() {
  document.querySelectorAll("[data-auth-open]").forEach(button => button.addEventListener("click", () => {
    const mode = button.dataset.authOpen;
    document.querySelector("#auth-title").textContent = mode === "signin" ? "Demo sign in" : "Demo registration";
    document.querySelector("#auth-dialog").showModal();
  }));
  document.querySelector("[data-dialog-close]").addEventListener("click", () => document.querySelector("#auth-dialog").close());
  document.querySelector("#auth-form").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    state.currentAuth = { name: String(data.get("name")).trim(), role: String(data.get("role")) };
    if (!state.currentAuth.name) return;
    writeJSON("offertrust-demo-auth", state.currentAuth);
    document.querySelector("#auth-dialog").close();
    toast(`Continuing as ${state.currentAuth.role} demo.`);
  });
}

function initSmoothAndLoading() {
  window.addEventListener("load", refreshIcons, { once: true });
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  });
}

async function init() {
  refreshIcons();
  initNavigation();
  initTheme();
  initVerification();
  await initSalary();
  initReports();
  initBlacklist();
  initTechnology();
  initAuth();
  initSmoothAndLoading();
  import("./dashboard.js").then(dashboard => dashboard.setupDashboardEvents(exportCSV)).catch(() => {});
  initInteractiveScene();
  await refreshDashboard();
}

window.addEventListener("beforeunload", () => state.three?.destroy());
init();
