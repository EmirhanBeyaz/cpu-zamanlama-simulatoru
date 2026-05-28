const NAV_ITEMS = [
  ["Ana Sayfa", "/"],
  ["Hakkında", "/about"],
  ["Simülasyon", "/simulation"],
  ["Karşılaştırma", "/comparison"],
  ["Senaryolar", "/scenarios"],
  ["Panel", "/user-panel"],
  ["İletişim", "/contact"],
];

function routeMatches(path, href) {
  if (href === "/") return path === "/";
  return path.startsWith(href);
}

function buildNavigation() {
  const nav = document.querySelector("[data-nav]");
  if (!nav) return;

  const links = NAV_ITEMS.map(([label, href]) => {
    const active = routeMatches(location.pathname, href) ? " active" : "";
    return `<a class="nav-link${active}" href="${href}">${label}</a>`;
  }).join("");

  nav.innerHTML = `
    <a class="brand" href="/">
      <span class="brand-mark">CPU</span>
      <span>Zamanlama Simülatörü</span>
    </a>
    <button class="mobile-toggle" type="button" aria-label="Menüyü aç">☰</button>
    <nav class="nav-links">${links}</nav>
  `;

  nav.querySelector(".mobile-toggle")?.addEventListener("click", () => {
    nav.querySelector(".nav-links")?.classList.toggle("open");
  });
}

function revealOnScroll() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach((item) => observer.observe(item));
}

function toast(message) {
  const oldToast = document.querySelector(".toast");
  oldToast?.remove();

  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 3200);
}

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("cpu_token");
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(path, { ...options, headers });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || "İstek başarısız oldu");
  }
  return data;
}

function formToObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}

document.addEventListener("DOMContentLoaded", () => {
  buildNavigation();
  revealOnScroll();
});
