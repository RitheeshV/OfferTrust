import { mergeSort } from "./algorithms.js";

let records = [];
let filter = "All";
let page = 1;
let query = "";
const pageSize = 5;
let riskChart;
let activityChart;
let ChartClass;
let chartsEnabled = false;

export function setDashboardRecords(newRecords) {
  records = mergeSort([...newRecords], (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  page = 1;
  render();
}

function matches(record) {
  const haystack = `${record.id} ${record.company} ${record.status} ${record.category}`.toLowerCase();
  const searchMatch = !query || haystack.includes(query);
  const filterMatch = filter === "All" || record.status === filter;
  return searchMatch && filterMatch;
}

export function renderDashboard() {
  const filtered = records.filter(matches);
  document.querySelector("#stat-total").textContent = records.length;
  document.querySelector("#stat-pending").textContent = records.filter(r => r.status === "Pending").length;
  document.querySelector("#stat-verified").textContent = records.filter(r => r.status === "Verified").length;
  document.querySelector("#stat-duplicates").textContent = records.filter(r => r.status === "Duplicate" || r.duplicateStatus?.includes("similar")).length;

  const low = records.filter(r => r.level === "low").length;
  const medium = records.filter(r => r.level === "medium").length;
  const high = records.filter(r => r.level === "high").length;
  renderRiskChart(low, medium, high);
  renderActivityChart();

  const start = (page - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);
  const table = document.querySelector("#record-table");
  table.replaceChildren();
  if (!visible.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = "No matching demonstration records.";
    row.append(cell);
    table.append(row);
  } else {
    visible.forEach(record => {
      const row = document.createElement("tr");
      const statusClass = record.status.toLowerCase();
      const values = [record.id, record.company, record.risk ?? 0];
      values.forEach(value => {
        const cell = document.createElement("td");
        cell.textContent = String(value);
        row.append(cell);
      });
      const statusCell = document.createElement("td");
      const status = document.createElement("span");
      status.className = `table-status ${statusClass}`;
      status.textContent = record.status;
      statusCell.append(status);
      row.append(statusCell);
      const dateCell = document.createElement("td");
      dateCell.textContent = formatDate(record.submittedAt);
      row.append(dateCell);
      table.append(row);
    });
  }
  document.querySelector("#record-count").textContent = `${filtered.length} record${filtered.length === 1 ? "" : "s"}`;
  document.querySelector("#page-label").textContent = `Page ${page}`;
  document.querySelector("#page-prev").disabled = page === 1;
  document.querySelector("#page-next").disabled = start + pageSize >= filtered.length;
}

function renderRiskChart(low, medium, high) {
  if (!chartsEnabled || !ChartClass) return;
  const context = document.querySelector("#risk-chart");
  if (riskChart) riskChart.destroy();
  riskChart = new ChartClass(context, {
    type: "doughnut",
    data: { labels: ["Low", "Medium", "High"], datasets: [{ data: [low, medium, high], backgroundColor: ["#55d6a6", "#f1b75b", "#f27a8a"], borderWidth: 0, hoverOffset: 4 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: "72%", plugins: { legend: { position: "bottom", labels: { color: "#94a4b8", boxWidth: 8, font: { size: 11 } } } } }
  });
}

function renderActivityChart() {
  if (!chartsEnabled || !ChartClass) return;
  const context = document.querySelector("#activity-chart");
  if (activityChart) activityChart.destroy();
  const values = [2, 3, 2, 5, 4, 6, records.length];
  activityChart = new ChartClass(context, {
    type: "line",
    data: { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"], datasets: [{ data: values, borderColor: "#35a9ff", backgroundColor: "rgba(53,169,255,.08)", fill: true, tension: .35, pointRadius: 3, pointBackgroundColor: "#59d7d0" }] },
    options: { responsive: true, maintainAspectRatio: false, scales: { x: { ticks: { color: "#61728a" }, grid: { display: false } }, y: { beginAtZero: true, ticks: { color: "#61728a", precision: 0 }, grid: { color: "rgba(159,190,220,.08)" } } }, plugins: { legend: { display: false } } }
  });
}

export function setupDashboardEvents(onExport) {
  const dashboardObserver = new IntersectionObserver(async entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    dashboardObserver.disconnect();
    const chartModule = await import("chart.js/auto");
    ChartClass = chartModule.default;
    chartsEnabled = true;
    renderDashboard();
  }, { rootMargin: "200px" });
  dashboardObserver.observe(document.querySelector("#dashboard"));

  document.querySelector("#record-search").addEventListener("input", event => {
    query = event.target.value.trim().toLowerCase();
    clearTimeout(setupDashboardEvents.timer);
    setupDashboardEvents.timer = setTimeout(() => { page = 1; renderDashboard(); }, 180);
  });
  document.querySelector("#record-filters").addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    document.querySelectorAll("[data-filter]").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    filter = button.dataset.filter;
    page = 1;
    renderDashboard();
  });
  document.querySelector("#page-prev").addEventListener("click", () => { if (page > 1) { page -= 1; renderDashboard(); } });
  document.querySelector("#page-next").addEventListener("click", () => { page += 1; renderDashboard(); });
  document.querySelector("#export-csv").addEventListener("click", onExport);
}

function render() { renderDashboard(); }
function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown" : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
