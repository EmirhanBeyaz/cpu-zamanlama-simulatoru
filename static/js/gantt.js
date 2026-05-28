const GANTT_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#4648d4", "#b85b18"];

const previewTimeline = [
  { pid: "P1", start: 0, end: 2, duration: 2 },
  { pid: "P2", start: 2, end: 4, duration: 2 },
  { pid: "P3", start: 4, end: 5, duration: 1 },
  { pid: "P1", start: 5, end: 7, duration: 2 },
  { pid: "P2", start: 7, end: 8, duration: 1 },
  { pid: "P1", start: 8, end: 9, duration: 1 },
];

function colorForPid(pid) {
  if (pid === "IDLE") return "#8b95a7";
  const number = [...pid].reduce((total, char) => total + char.charCodeAt(0), 0);
  return GANTT_COLORS[number % GANTT_COLORS.length];
}

function renderGantt(container, timeline) {
  if (!container) return;
  const total = Math.max(...timeline.map((item) => item.end), 1);
  container.innerHTML = timeline.map((item) => {
    const width = Math.max((item.duration / total) * 100, 7);
    const idleClass = item.pid === "IDLE" || item.is_idle ? " idle" : "";
    return `
      <div class="gantt-block${idleClass}" style="flex-basis:${width}%;background:${colorForPid(item.pid)}">
        <span>${item.pid}</span>
        <small>${item.start}</small>
      </div>
    `;
  }).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('[data-gantt="preview"]').forEach((node) => renderGantt(node, previewTimeline));
});
