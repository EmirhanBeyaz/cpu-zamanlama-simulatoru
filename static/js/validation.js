let processes = [];
let selectedAlgorithm = "fcfs";

function initAuthForms() {
  document.querySelector('[data-auth="register"]')?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = formToObject(event.currentTarget);
    try {
      const data = await apiFetch("/api/auth/register", { method: "POST", body: JSON.stringify(payload) });
      localStorage.setItem("cpu_token", data.token);
      toast("Kayıt başarılı. Kullanıcı paneline yönlendiriliyorsun.");
      setTimeout(() => location.href = "/user-panel", 700);
    } catch (error) {
      toast(error.message);
    }
  });

  document.querySelector('[data-auth="login"]')?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = formToObject(event.currentTarget);
    try {
      const data = await apiFetch("/api/auth/login", { method: "POST", body: JSON.stringify(payload) });
      localStorage.setItem("cpu_token", data.token);
      toast("Giriş başarılı.");
      setTimeout(() => location.href = "/simulation", 700);
    } catch (error) {
      toast(error.message);
    }
  });
}

function initFeedbackForm() {
  document.querySelector("[data-feedback]")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = formToObject(event.currentTarget);
    try {
      await apiFetch("/api/feedback", { method: "POST", body: JSON.stringify(payload) });
      event.currentTarget.reset();
      toast("Geri bildirim kaydedildi.");
    } catch (error) {
      toast(error.message);
    }
  });
}

function renderProcessRows() {
  const tbody = document.querySelector("#processRows");
  const count = document.querySelector("#processCount");
  if (!tbody || !count) return;

  count.textContent = `${processes.length} süreç`;
  if (!processes.length) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty">Henüz süreç eklenmedi.</div></td></tr>`;
    return;
  }

  tbody.innerHTML = processes.map((item, index) => `
    <tr>
      <td class="mono">${item.pid}</td>
      <td>${item.arrival_time}</td>
      <td>${item.burst_time}</td>
      <td>${item.priority}</td>
      <td><button class="btn danger" data-remove-process="${index}" type="button">Sil</button></td>
    </tr>
  `).join("");

  tbody.querySelectorAll("[data-remove-process]").forEach((button) => {
    button.addEventListener("click", () => {
      processes.splice(Number(button.dataset.removeProcess), 1);
      renderProcessRows();
    });
  });
}

function initSimulationPage() {
  const form = document.querySelector("#processForm");
  if (!form) return;

  document.querySelector("#sampleProcesses")?.addEventListener("click", () => {
    processes = [
      { pid: "P1", arrival_time: 0, burst_time: 5, priority: 2 },
      { pid: "P2", arrival_time: 1, burst_time: 3, priority: 1 },
      { pid: "P3", arrival_time: 2, burst_time: 1, priority: 3 },
    ];
    renderProcessRows();
    toast("Örnek süreçler yüklendi.");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const payload = formToObject(form);
    processes.push({
      pid: payload.pid.trim(),
      arrival_time: Number(payload.arrival_time),
      burst_time: Number(payload.burst_time),
      priority: Number(payload.priority),
    });
    form.reset();
    document.querySelector("#pid").value = `P${processes.length + 1}`;
    renderProcessRows();
  });

  document.querySelectorAll(".segment").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".segment").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      selectedAlgorithm = button.dataset.algorithm;
    });
  });

  document.querySelector("#runSimulation")?.addEventListener("click", runSimulation);
  renderProcessRows();
}

async function runSimulation() {
  if (!processes.length) {
    toast("Önce en az bir süreç ekle.");
    return;
  }

  const payload = {
    algorithm: selectedAlgorithm,
    quantum: Number(document.querySelector("#quantum").value || 2),
    priority_order: document.querySelector("#priority_order").value,
    processes,
  };

  try {
    const data = await apiFetch("/api/simulate", { method: "POST", body: JSON.stringify(payload) });
    renderSimulationResult(data.result);
    toast("Simülasyon tamamlandı.");
  } catch (error) {
    toast(error.message);
  }
}

function renderSimulationResult(result) {
  const output = document.querySelector("#simulationOutput");
  output.style.display = "block";
  output.scrollIntoView({ behavior: "smooth", block: "start" });

  renderGantt(document.querySelector('[data-gantt="result"]'), result.timeline);

  document.querySelector("#metricCards").innerHTML = `
    <div class="metric"><strong>${result.metrics.average_waiting_time}</strong><span>Ortalama waiting</span></div>
    <div class="metric"><strong>${result.metrics.average_turnaround_time}</strong><span>Ortalama turnaround</span></div>
    <div class="metric"><strong>${result.metrics.cpu_utilization}%</strong><span>CPU kullanımı</span></div>
  `;

  document.querySelector("#resultRows").innerHTML = result.processes.map((item) => `
    <tr>
      <td class="mono">${item.pid}</td>
      <td>${item.completion_time}</td>
      <td>${item.waiting_time}</td>
      <td>${item.turnaround_time}</td>
      <td>${item.response_time}</td>
    </tr>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  initAuthForms();
  initFeedbackForm();
  initSimulationPage();
});
