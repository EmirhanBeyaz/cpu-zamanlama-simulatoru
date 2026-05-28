const sampleComparison = [
  { algorithm: "FCFS", waiting: 3.33, turnaround: 6.33, response: 3.33, cpu: "100%" },
  { algorithm: "SJF", waiting: 2.67, turnaround: 5.67, response: 2.67, cpu: "100%" },
  { algorithm: "Priority", waiting: 2.67, turnaround: 5.67, response: 2.67, cpu: "100%" },
  { algorithm: "Round Robin", waiting: 3.33, turnaround: 6.33, response: 1.00, cpu: "100%" },
];

const sampleResults = [
  { pid: "P1", arrival: 0, burst: 5, completion: 9, waiting: 4, turnaround: 9, response: 0 },
  { pid: "P2", arrival: 1, burst: 3, completion: 8, waiting: 4, turnaround: 7, response: 1 },
  { pid: "P3", arrival: 2, burst: 1, completion: 5, waiting: 2, turnaround: 3, response: 2 },
];

function renderBarChart(container, metric) {
  if (!container) return;
  const max = Math.max(...sampleComparison.map((item) => item[metric]), 1);
  container.innerHTML = sampleComparison.map((item) => `
    <div class="bar-row">
      <strong>${item.algorithm}</strong>
      <div class="bar-track"><div class="bar-fill" style="width:${(item[metric] / max) * 100}%"></div></div>
      <span class="mono">${item[metric]}</span>
    </div>
  `).join("");
}

function renderComparisonTable() {
  const table = document.querySelector("[data-comparison-table]");
  if (!table) return;
  table.innerHTML = sampleComparison.map((item) => `
    <tr>
      <td>${item.algorithm}</td>
      <td>${item.waiting}</td>
      <td>${item.turnaround}</td>
      <td>${item.response}</td>
      <td>${item.cpu}</td>
    </tr>
  `).join("");
}

function renderSampleResults() {
  const table = document.querySelector("[data-sample-results]");
  if (!table) return;
  table.innerHTML = sampleResults.map((item) => `
    <tr>
      <td>${item.pid}</td>
      <td>${item.arrival}</td>
      <td>${item.burst}</td>
      <td>${item.completion}</td>
      <td>${item.waiting}</td>
      <td>${item.turnaround}</td>
      <td>${item.response}</td>
    </tr>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderBarChart(document.querySelector('[data-chart="waiting"]'), "waiting");
  renderBarChart(document.querySelector('[data-chart="response"]'), "response");
  renderComparisonTable();
  renderSampleResults();
});
