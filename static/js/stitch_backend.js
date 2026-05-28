(function () {
  "use strict";

  const TOKEN_KEY = "cpu_scheduler_token";
  const USER_KEY = "cpu_scheduler_user";
  const REMEMBER_KEY = "cpu_scheduler_remember";
  const GUEST_KEY = "cpu_scheduler_guest";
  const THEME_KEY = "cpu_scheduler_theme";
  const PROCESSES_KEY = "cpu_scheduler_processes";
  const LAST_RESULT_KEY = "cpu_scheduler_last_result";
  const LAST_COMPARISON_KEY = "cpu_scheduler_last_comparison";
  const DEFAULT_PROFILE_IMAGE = "/static/images/default_profile.svg";
  const USER_SCOPED_KEYS = new Set([PROCESSES_KEY, LAST_RESULT_KEY, LAST_COMPARISON_KEY]);

  const colors = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#6063ee", "#3730a3", "#14B8A6", "#A855F7"];

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function cleanText(value) {
    return String(value || "")
      .replace(
        /\b(add|save|play_arrow|delete|download|send|login|logout|settings|notifications|dark_mode|light_mode|visibility|visibility_off|routine|menu|folder_open|play_circle|analytics|history|account_circle|help|developer_board|memory|science|search|filter_list|sort|expand_more|calendar_today|chevron_left|chevron_right|view_timeline|align_horizontal_left|sort_by_alpha)\b/g,
        " "
      )
      .replace(/\s+/g, " ")
      .trim();
  }

  function textOf(node) {
    if (!node) {
      return "";
    }
    const clone = node.cloneNode(true);
    clone.querySelectorAll(".material-symbols-outlined").forEach((icon) => icon.remove());
    return cleanText(clone.textContent);
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || "";
  }

  function setSession(data, remember) {
    const storage = remember ? localStorage : sessionStorage;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(GUEST_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(GUEST_KEY);
    USER_SCOPED_KEYS.forEach((key) => {
      localStorage.removeItem(`${key}:guest`);
      sessionStorage.removeItem(`${key}:guest`);
    });
    storage.setItem(TOKEN_KEY, data.token);
    storage.setItem(USER_KEY, JSON.stringify(data.user));
    if (remember) {
      localStorage.setItem(REMEMBER_KEY, "1");
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }
  }

  function storeUser(user) {
    const storage = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
    storage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(REMEMBER_KEY);
    localStorage.removeItem(GUEST_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(GUEST_KEY);
    USER_SCOPED_KEYS.forEach((key) => {
      localStorage.removeItem(`${key}:guest`);
      sessionStorage.removeItem(`${key}:guest`);
    });
  }

  function isGuestMode() {
    return sessionStorage.getItem(GUEST_KEY) === "1" && !getToken();
  }

  function beginGuestMode() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(REMEMBER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    sessionStorage.setItem(GUEST_KEY, "1");
    if (!Array.isArray(loadJson(PROCESSES_KEY, null))) {
      saveJson(PROCESSES_KEY, sampleProcesses());
    }
  }

  function currentStoredUserIdentity() {
    if (isGuestMode()) {
      return "guest";
    }
    try {
      const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
      const user = raw ? JSON.parse(raw) : null;
      return user && (user.id || user.email) ? String(user.id || user.email) : "";
    } catch (_error) {
      return "";
    }
  }

  function storageKey(key) {
    const identity = currentStoredUserIdentity();
    return USER_SCOPED_KEYS.has(key) && identity ? `${key}:${identity}` : key;
  }

  function getStoredUser() {
    if (isGuestMode()) {
      return {
        id: "guest",
        name: "Ziyaretçi",
        email: "",
        role: "guest",
      };
    }
    try {
      const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_error) {
      return null;
    }
  }

  function saveJson(key, value) {
    const target = isGuestMode() && USER_SCOPED_KEYS.has(key) ? sessionStorage : localStorage;
    target.setItem(storageKey(key), JSON.stringify(value));
  }

  function loadJson(key, fallback) {
    try {
      const keyName = storageKey(key);
      const raw =
        isGuestMode() && USER_SCOPED_KEYS.has(key)
          ? sessionStorage.getItem(keyName)
          : localStorage.getItem(keyName) || sessionStorage.getItem(keyName);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_error) {
      return fallback;
    }
  }

  function injectThemeStyles() {
    if (document.querySelector("#cpuSchedulerThemeStyles")) {
      return;
    }
    const style = document.createElement("style");
    style.id = "cpuSchedulerThemeStyles";
    style.textContent = `
      html.dark,
      html.dark body {
        background: #0f172a !important;
        color: #e5e7eb !important;
      }

      html.dark .bg-background {
        background-color: #0f172a !important;
      }

      html.dark .bg-surface,
      html.dark .bg-surface-bright,
      html.dark .bg-surface-container-lowest,
      html.dark .bg-white {
        background-color: #111827 !important;
      }

      html.dark .bg-surface-container,
      html.dark .bg-surface-container-low,
      html.dark .bg-surface-container-high,
      html.dark .bg-surface-container-highest,
      html.dark .bg-surface-variant {
        background-color: #1f2937 !important;
      }

      html.dark .bg-primary,
      html.dark .bg-primary-container,
      html.dark .bg-secondary-container {
        background-color: #4f46e5 !important;
        color: #ffffff !important;
      }

      html.dark .bg-primary-fixed,
      html.dark .bg-secondary-fixed,
      html.dark .bg-secondary-fixed-dim,
      html.dark .bg-tertiary-fixed {
        background-color: #312e81 !important;
        color: #ddd6fe !important;
      }

      html.dark .text-on-background,
      html.dark .text-on-surface,
      html.dark .text-on-primary,
      html.dark .text-on-secondary-container,
      html.dark .text-on-primary-container {
        color: #f8fafc !important;
      }

      html.dark .text-on-surface-variant,
      html.dark .text-outline,
      html.dark .text-outline-variant {
        color: #cbd5e1 !important;
      }

      html.dark .text-primary,
      html.dark .text-secondary,
      html.dark .text-primary-fixed-variant,
      html.dark .text-on-primary-fixed-variant {
        color: #c4b5fd !important;
      }

      html.dark .border-outline,
      html.dark .border-outline-variant,
      html.dark .border-surface-variant,
      html.dark .border-surface-container-high,
      html.dark .divide-surface-container-high > :not([hidden]) ~ :not([hidden]) {
        border-color: #334155 !important;
      }

      html.dark input,
      html.dark select,
      html.dark textarea {
        background-color: #0b1220 !important;
        color: #f8fafc !important;
        border-color: #475569 !important;
      }

      html.dark input::placeholder,
      html.dark textarea::placeholder {
        color: #94a3b8 !important;
      }

      html.dark table,
      html.dark thead,
      html.dark tbody,
      html.dark tr {
        background-color: transparent !important;
      }

      html.dark tr:hover {
        background-color: #1e293b !important;
      }

      html.dark .shadow-sm,
      html.dark .shadow-soft,
      html.dark .shadow-level-1,
      html.dark .ambient-shadow,
      html.dark .soft-shadow,
      html.dark .shadow-soft-elevated {
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.28) !important;
      }

      html.dark .bg-error-container {
        background-color: #7f1d1d !important;
        color: #fee2e2 !important;
      }

      html.dark .bg-\\[\\#10B981\\]\\/20 {
        background-color: rgba(16, 185, 129, 0.18) !important;
      }

      .role-option {
        cursor: pointer;
      }

      .role-option-card {
        min-height: 106px;
        position: relative;
        transition: background 180ms ease, border-color 180ms ease, box-shadow 180ms ease, color 180ms ease, transform 180ms ease;
      }

      .role-option-card::after {
        align-items: center;
        background: #4f46e5;
        border-radius: 999px;
        color: #ffffff;
        content: "check";
        display: flex;
        font-family: "Material Symbols Outlined";
        font-size: 16px;
        height: 24px;
        justify-content: center;
        opacity: 0;
        position: absolute;
        right: 10px;
        top: 10px;
        transform: scale(0.72);
        transition: opacity 160ms ease, transform 160ms ease;
        width: 24px;
      }

      .role-option:hover .role-option-card {
        background: #eef4ff !important;
        border-color: #6063ee !important;
        box-shadow: 0 10px 22px rgba(55, 48, 163, 0.14);
        transform: translateY(-2px);
      }

      input[name="role"]:focus-visible + .role-option-card {
        outline: 3px solid rgba(96, 99, 238, 0.35);
        outline-offset: 3px;
      }

      input[name="role"]:checked + .role-option-card {
        background: linear-gradient(135deg, #eef2ff 0%, #ddd6fe 100%) !important;
        border-color: #4f46e5 !important;
        box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.22), 0 14px 26px rgba(55, 48, 163, 0.18);
      }

      input[name="role"]:checked + .role-option-card::after {
        opacity: 1;
        transform: scale(1);
      }

      input[name="role"]:checked + .role-option-card .material-symbols-outlined,
      input[name="role"]:checked + .role-option-card span:not(.material-symbols-outlined) {
        color: #1f108e !important;
        font-weight: 700;
      }

      html.dark .role-option-card {
        background: #0b1220 !important;
        border-color: #475569 !important;
      }

      html.dark .role-option:hover .role-option-card {
        background: #172033 !important;
        border-color: #a78bfa !important;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.38);
      }

      html.dark input[name="role"]:checked + .role-option-card {
        background: linear-gradient(135deg, #312e81 0%, #4c1d95 100%) !important;
        border-color: #c4b5fd !important;
        box-shadow: 0 0 0 3px rgba(196, 181, 253, 0.28), 0 16px 30px rgba(0, 0, 0, 0.45);
      }

      html.dark input[name="role"]:checked + .role-option-card::after {
        background: #c4b5fd;
        color: #1e1b4b;
      }

      html.dark input[name="role"]:checked + .role-option-card .material-symbols-outlined,
      html.dark input[name="role"]:checked + .role-option-card span:not(.material-symbols-outlined) {
        color: #ffffff !important;
      }

      .theme-switch-button {
        appearance: none;
        border: 0;
        background: transparent;
        color: #334155;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        transition: transform 160ms ease, color 160ms ease, background 160ms ease;
      }

      .theme-switch-button:hover {
        transform: translateY(-1px);
      }

      .theme-switch-button--compact {
        padding: 6px 8px;
        border-radius: 999px;
      }

      .theme-switch-button--row {
        width: 100%;
        justify-content: space-between;
        padding: 14px 20px;
        border-radius: 8px;
        text-align: left;
      }

      .theme-switch-button--row:hover,
      .theme-switch-button--compact:hover {
        background: #e5eeff;
      }

      .theme-switch-label {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        min-width: 92px;
      }

      .theme-switch-control {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }

      .theme-switch-icon {
        color: #6b7280;
        font-size: 22px !important;
        line-height: 1;
      }

      .theme-switch-track {
        position: relative;
        width: 54px;
        height: 30px;
        border-radius: 999px;
        background: #cbd5e1;
        box-shadow: inset 0 1px 3px rgba(15, 23, 42, 0.18);
        transition: background 180ms ease;
      }

      .theme-switch-thumb {
        position: absolute;
        left: 4px;
        top: 4px;
        width: 22px;
        height: 22px;
        border-radius: 999px;
        background: #ffffff;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.25);
        transition: transform 220ms ease, background 180ms ease;
      }

      html.dark .theme-switch-button {
        color: #e5e7eb;
      }

      html.dark .theme-switch-button--row:hover,
      html.dark .theme-switch-button--compact:hover {
        background: #1f2937;
      }

      html.dark .theme-switch-icon {
        color: #e5e7eb;
      }

      html.dark .theme-switch-track {
        background: #64748b;
      }

      html.dark .theme-switch-thumb {
        transform: translateX(24px);
        background: #f8fafc;
      }

      html.dark svg text,
      html.dark canvas {
        color-scheme: dark;
      }
    `;
    document.head.appendChild(style);
  }

  function currentTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "dark" || stored === "light") {
      return stored;
    }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    const dark = theme === "dark";
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.classList.toggle("light", !dark);
    document.body.classList.toggle("dark", dark);
    document.body.classList.toggle("light", !dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    updateThemeToggleIcons();
  }

  function toggleTheme() {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
    toast(next === "dark" ? "Koyu tema açıldı." : "Açık tema açıldı.");
  }

  function updateThemeToggleIcons() {
    const dark = document.documentElement.classList.contains("dark");
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      const label = button.querySelector("[data-theme-label]");
      button.setAttribute("aria-pressed", dark ? "true" : "false");
      if (label) label.textContent = dark ? "Koyu Tema" : "Açık Tema";
      button.title = dark ? "Açık temaya geç" : "Koyu temaya geç";
    });
  }

  function themeToggleMarkup(variant) {
    const compact = variant === "compact";
    return `
      <button class="theme-switch-button ${compact ? "theme-switch-button--compact" : "theme-switch-button--row"}" data-theme-toggle type="button" aria-pressed="false">
        ${
          compact
            ? ""
            : '<span class="theme-switch-label"><span class="material-symbols-outlined theme-switch-icon">routine</span><span class="font-body-sm text-body-sm" data-theme-label>Koyu Tema</span></span>'
        }
        <span class="theme-switch-control" aria-hidden="true">
          <span class="material-symbols-outlined theme-switch-icon">dark_mode</span>
          <span class="theme-switch-track"><span class="theme-switch-thumb"></span></span>
          <span class="material-symbols-outlined theme-switch-icon">light_mode</span>
        </span>
        ${compact ? '<span class="sr-only" data-theme-label>Koyu Tema</span>' : ""}
      </button>
    `;
  }

  function initTheme() {
    injectThemeStyles();
    applyTheme(currentTheme());
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-theme-toggle]");
      if (!button) return;
      event.preventDefault();
      toggleTheme();
    });
  }

  function finishBackendLoading() {
    document.documentElement.classList.remove("backend-loading");
    document.documentElement.classList.add("backend-ready");
  }

  async function api(path, options) {
    const config = Object.assign({ method: "GET" }, options || {});
    config.headers = Object.assign({ "Content-Type": "application/json" }, config.headers || {});

    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.body && typeof config.body !== "string") {
      config.body = JSON.stringify(config.body);
    }

    const response = await fetch(path, config);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data && data.error && data.error.message ? data.error.message : "Istek basarisiz oldu";
      throw new Error(message);
    }
    return data;
  }

  function toast(message, tone) {
    const existing = document.querySelector("[data-backend-toast]");
    if (existing) {
      existing.remove();
    }

    const box = document.createElement("div");
    box.dataset.backendToast = "true";
    box.textContent = message;
    box.style.cssText = [
      "position:fixed",
      "right:24px",
      "bottom:24px",
      "z-index:9999",
      "max-width:360px",
      "padding:12px 16px",
      "border-radius:12px",
      "font:600 14px Inter,system-ui,sans-serif",
      "box-shadow:0 12px 30px rgba(15,23,42,.18)",
      "background:" + (tone === "error" ? "#ffdad6" : "#213145"),
      "color:" + (tone === "error" ? "#93000a" : "#eaf1ff"),
    ].join(";");
    document.body.appendChild(box);
    window.setTimeout(() => box.remove(), 3000);
  }

  function algorithmFromText(value) {
    const raw = String(value || "").toLowerCase();
    if (raw.includes("round") || raw.includes("rr")) {
      return "round_robin";
    }
    if (raw.includes("priority") || raw.includes("öncelik") || raw.includes("oncelik")) {
      return "priority";
    }
    if (raw.includes("sjf") || raw.includes("shortest")) {
      return "sjf";
    }
    return "fcfs";
  }

  function algorithmLabel(value, quantum) {
    const labels = {
      fcfs: "FCFS",
      sjf: "SJF",
      priority: "Öncelikli Zamanlama",
      round_robin: quantum ? `Round Robin (Q=${quantum})` : "Round Robin",
    };
    return labels[value] || value || "FCFS";
  }

  function normalizedRole(value) {
    const role = typeof value === "object" && value ? value.role : value;
    if (role === "teacher" || role === "researcher" || role === "admin") {
      return "researcher";
    }
    return "user";
  }

  function isResearcherUser(user) {
    return normalizedRole(user || getStoredUser()) === "researcher";
  }

  function roleTitle(user) {
    return isResearcherUser(user) ? "Araştırmacı / Akademisyen" : "Öğrenci";
  }

  function roleFocusArea(user) {
    return isResearcherUser(user) ? "Algoritma Analizi ve Ders Anlatımı" : "CPU Zamanlama Öğrenimi";
  }

  function defaultProcesses() {
    return [
      { pid: "P1", arrival_time: 0, burst_time: 8, priority: 2 },
      { pid: "P2", arrival_time: 1, burst_time: 4, priority: 1 },
      { pid: "P3", arrival_time: 2, burst_time: 9, priority: 3 },
    ];
  }

  function sampleProcesses() {
    return [
      { pid: "P1", arrival_time: 0, burst_time: 5, priority: 2 },
      { pid: "P2", arrival_time: 1, burst_time: 3, priority: 1 },
      { pid: "P3", arrival_time: 2, burst_time: 6, priority: 3 },
      { pid: "P4", arrival_time: 4, burst_time: 2, priority: 2 },
    ];
  }

  function numberValue(input, fallback) {
    const parsed = Number(input && input.value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function processColor(pid) {
    if (pid === "IDLE") {
      return "#dce9ff";
    }
    let hash = 0;
    for (const char of String(pid)) {
      hash += char.charCodeAt(0);
    }
    return colors[hash % colors.length];
  }

  function setLink(anchor, href) {
    anchor.href = href;
    anchor.removeAttribute("target");
  }

  function currentSection() {
    const path = window.location.pathname;
    if (path.includes("comparison")) return "comparison";
    if (path.includes("scenarios") || path.includes("scenario-detail")) return "scenarios";
    if (path.includes("user-panel")) return "user-panel";
    if (path.includes("about") || path.includes("contact")) return "about";
    if (path.includes("simulation") || path.includes("results")) return "simulation";
    return "home";
  }

  function navItemClass(key, active) {
    return key === active
      ? "bg-secondary-container text-on-secondary-container rounded-lg flex items-center gap-base p-card-padding transition-all duration-200 ease-in-out"
      : "text-on-surface-variant flex items-center gap-base p-card-padding rounded-lg hover:bg-surface-container transition-all duration-200 ease-in-out";
  }

  function normalizeDesktopSidebar() {
    const active = currentSection();
    const existing = document.querySelector(
      'body > aside[class*="w-[280px]"], body > nav[class*="w-[280px]"], body > nav[class*="fixed"][class*="left-0"][class*="hidden"][class*="md:flex"]'
    );
    if (!existing) return;

    const sidebar = document.createElement("nav");
    sidebar.className =
      "hidden md:flex flex-col fixed left-0 top-0 h-full w-[280px] bg-surface border-r border-outline-variant py-container-margin px-4 transition-all duration-200 ease-in-out z-20";
    sidebar.innerHTML = `
      <div class="flex items-center gap-base mb-section-gap px-2">
        <div class="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container">
          <span class="material-symbols-outlined" data-weight="fill">memory</span>
        </div>
        <div>
          <h1 class="font-title-sm text-title-sm text-primary">CPU Zamanlayıcı</h1>
          <p class="font-body-sm text-body-sm text-on-surface-variant">Akademik Simülatör</p>
        </div>
      </div>
      <a class="mb-section-gap w-full bg-primary text-on-primary font-title-sm text-title-sm rounded-lg py-2 px-4 flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors" href="/simulation">
        <span class="material-symbols-outlined">add</span>
        Yeni Simülasyon
      </a>
      <div class="flex flex-col gap-1 flex-1">
        <a class="${navItemClass("simulation", active)}" href="/simulation">
          <span class="material-symbols-outlined" ${active === "simulation" ? 'data-weight="fill"' : ""}>play_circle</span>
          <span class="font-title-sm text-title-sm">Simülasyon</span>
        </a>
        <a class="${navItemClass("comparison", active)}" href="/comparison">
          <span class="material-symbols-outlined" ${active === "comparison" ? 'data-weight="fill"' : ""}>analytics</span>
          <span class="font-title-sm text-title-sm">Karşılaştırma</span>
        </a>
        <a class="${navItemClass("scenarios", active)}" href="/scenarios">
          <span class="material-symbols-outlined" ${active === "scenarios" ? 'data-weight="fill"' : ""}>history</span>
          <span class="font-title-sm text-title-sm">Senaryolar</span>
        </a>
        <a class="${navItemClass("user-panel", active)}" href="/user-panel">
          <span class="material-symbols-outlined" ${active === "user-panel" ? 'data-weight="fill"' : ""}>account_circle</span>
          <span class="font-title-sm text-title-sm">Kullanıcı Paneli</span>
        </a>
      </div>
      <div class="flex flex-col gap-1 mt-auto pt-section-gap border-t border-outline-variant">
        <a class="${navItemClass("about", active)}" href="/about">
          <span class="material-symbols-outlined" ${active === "about" ? 'data-weight="fill"' : ""}>help</span>
          <span class="font-body-sm text-body-sm">Yardım</span>
        </a>
        ${themeToggleMarkup("row")}
        <a class="text-on-surface-variant flex items-center gap-base p-card-padding rounded-lg hover:bg-surface-container transition-all duration-200 ease-in-out" href="#" data-backend-action="logout">
          <span class="material-symbols-outlined">logout</span>
          <span class="font-body-sm text-body-sm">Çıkış</span>
        </a>
      </div>
    `;

    existing.replaceWith(sidebar);
  }

  function normalizeMainOffset() {
    const main = document.querySelector("main");
    if (!main) return;

    const sidebar = document.querySelector(
      'body > aside[class*="w-[280px]"], body > nav[class*="w-[280px]"], body > nav[class*="fixed"][class*="left-0"][class*="hidden"][class*="md:flex"]'
    );
    const isHomePage = Boolean(document.querySelector(".home-shell"));

    if (sidebar && !isHomePage) {
      main.classList.add("md:ml-[280px]");
      main.classList.remove("md:pl-[280px]");
      return;
    }

    main.classList.remove("md:ml-[280px]");
    main.classList.remove("md:pl-[280px]");
  }

  function wireNavigation() {
    document.querySelectorAll('a[href="#"], a:not([href])').forEach((anchor) => {
      const label = textOf(anchor);
      const icon = anchor.querySelector(".material-symbols-outlined");
      const iconName = icon ? icon.textContent.trim() : "";
      if (label === "Örnek Simülasyon") {
        setLink(anchor, "/sample-simulation");
      } else if (label === "Simülasyon" || iconName === "play_circle") {
        setLink(anchor, "/simulation");
      } else if (label === "Karşılaştırma" || iconName === "analytics") {
        setLink(anchor, "/comparison");
        anchor.classList.remove("opacity-60", "cursor-not-allowed");
        anchor.removeAttribute("data-researcher-only");
      } else if (label === "Senaryolar" || label === "Tümünü Gör" || iconName === "history") {
        setLink(anchor, "/scenarios");
      } else if (label === "Kullanıcı Paneli" || iconName === "account_circle") {
        setLink(anchor, "/user-panel");
      } else if (label === "Yardım" || label === "Hakkında" || label === "İletişim" || iconName === "help") {
        setLink(anchor, "/about");
      } else if (label === "Giriş Yap") {
        setLink(anchor, "/login");
      } else if (label === "Kayıt Ol") {
        setLink(anchor, "/register");
      } else if (label === "Çıkış" || iconName === "logout") {
        anchor.href = "#";
        anchor.dataset.backendAction = "logout";
      }
    });

    document.addEventListener("click", async (event) => {
      const action = event.target.closest("[data-backend-action]");
      if (action && action.dataset.backendAction === "logout") {
        event.preventDefault();
        try {
          if (getToken()) {
            await api("/api/auth/logout", { method: "POST", body: {} });
          }
        } catch (_error) {
          // Local session is still cleared below.
        }
        clearSession();
        window.location.href = "/login";
        return;
      }

      const button = event.target.closest("button");
      if (!button) {
        return;
      }

      const label = textOf(button);
      if (label.includes("Örnek Simülasyon")) {
        event.preventDefault();
        window.location.href = "/sample-simulation";
      } else if (label.includes("Simülasyona Başla") || label === "Yeni Simülasyon") {
        event.preventDefault();
        window.location.href = "/simulation";
      } else if (label === "Senaryolarım" || label === "Tümünü Gör") {
        event.preventDefault();
        window.location.href = "/scenarios";
      } else if (label.includes("Dışa Aktar") || label.includes("Raporu İndir")) {
        event.preventDefault();
        exportLastData();
      }
    });
  }

  function wireTopbarActions() {
    document.querySelectorAll("span, div, h1").forEach((node) => {
      if (textOf(node) === "SimuCPU") {
        node.style.cursor = "pointer";
        node.setAttribute("role", "button");
        node.addEventListener("click", () => {
          window.location.href = getToken() ? "/home" : "/login";
        });
      }
    });

    document.querySelectorAll("button").forEach((button) => {
      const icon = button.querySelector(".material-symbols-outlined");
      const iconName = icon ? icon.textContent.trim() : "";
      if (iconName === "notifications") {
        button.title = "Bildirimler";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          const result = loadJson(LAST_RESULT_KEY, null);
          toast(result ? "Son simülasyon sonucu hazır." : "Yeni bildirim yok.");
        });
      } else if (iconName === "settings") {
        button.title = "Ayarlar";
        button.addEventListener("click", (event) => {
          event.preventDefault();
          window.location.href = getToken() ? "/user-panel" : "/login";
        });
      }
    });

    if (document.title.includes("Kullanıcı Paneli")) {
      return;
    }

    document.querySelectorAll('img[alt*="Kullanıcı"], img[data-alt*="profile"], img.rounded-full').forEach((image) => {
      image.style.cursor = "pointer";
      image.title = "Profil";
      image.addEventListener("click", () => {
        window.location.href = getToken() ? "/user-panel" : "/login";
      });
    });
  }

  function ensureHomeSampleAction() {
    if (!document.title.includes("CPU Zamanlama Simülatörü") || !window.location.pathname.includes("home")) {
      return;
    }
    const primary = Array.from(document.querySelectorAll("button")).find((button) => textOf(button).includes("Simülasyona Başla"));
    if (!primary || document.querySelector("[data-sample-simulation-button]")) {
      return;
    }
    const wrapper = primary.parentElement;
    if (!wrapper) {
      return;
    }
    wrapper.classList.add("flex", "flex-wrap", "items-center", "justify-center", "gap-3");
    primary.insertAdjacentHTML(
      "afterend",
      `<button data-sample-simulation-button class="bg-surface-container text-primary px-6 py-4 rounded-lg font-title-sm text-title-sm hover:bg-surface-container-high transition-colors shadow-sm flex items-center gap-2 active:scale-95 duration-150 border border-outline-variant" type="button">
        <span class="material-symbols-outlined">visibility</span>
        Örnek Simülasyon
      </button>`
    );
  }

  function ensureThemeToggle() {
    document.querySelectorAll("button").forEach((button) => {
      const icon = button.querySelector(".material-symbols-outlined");
      if (!icon || icon.textContent.trim() !== "settings") {
        return;
      }
      const container = button.parentElement;
      if (!container || container.querySelector("[data-theme-toggle]")) {
        return;
      }
      button.insertAdjacentHTML("beforebegin", themeToggleMarkup("compact"));
    });

    const sidebar = document.querySelector(
      'body > aside[class*="w-[280px]"], body > nav[class*="w-[280px]"], body > nav[class*="fixed"][class*="left-0"][class*="hidden"][class*="md:flex"]'
    );
    const logout = sidebar && sidebar.querySelector('[data-backend-action="logout"]');
    if (logout && !sidebar.querySelector("[data-theme-toggle]")) {
      logout.insertAdjacentHTML("beforebegin", themeToggleMarkup("row"));
    }

    updateThemeToggleIcons();
  }

  function applyStoredProfileImage() {
    const user = getStoredUser();
    const imageSource = user && user.avatar_data ? user.avatar_data : DEFAULT_PROFILE_IMAGE;
    document.querySelectorAll('img[alt*="Kullanıcı"], img[data-alt*="profile"], img.rounded-full').forEach((image) => {
      image.src = imageSource;
    });
  }

  function setupPasswordVisibilityToggles() {
    document.querySelectorAll('input[type="password"], input[data-password-toggle-ready="true"]').forEach((input) => {
      if (input.dataset.passwordToggleReady === "true") {
        return;
      }
      input.dataset.passwordToggleReady = "true";
      input.style.paddingRight = "44px";

      const parent = input.parentElement;
      if (!parent) {
        return;
      }
      if (getComputedStyle(parent).position === "static") {
        parent.style.position = "relative";
      }

      const button = document.createElement("button");
      button.type = "button";
      button.className =
        "absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors p-1 rounded-full";
      button.setAttribute("aria-label", "Şifreyi göster");
      button.innerHTML = '<span class="material-symbols-outlined text-[22px]">visibility</span>';

      button.addEventListener("click", (event) => {
        event.preventDefault();
        const visible = input.type === "text";
        input.type = visible ? "password" : "text";
        button.setAttribute("aria-label", visible ? "Şifreyi göster" : "Şifreyi gizle");
        const icon = button.querySelector(".material-symbols-outlined");
        if (icon) {
          icon.textContent = visible ? "visibility" : "visibility_off";
        }
        input.focus();
      });

      parent.appendChild(button);
    });
  }

  function exportLastData() {
    const result = loadJson(LAST_RESULT_KEY, null);
    const comparison = loadJson(LAST_COMPARISON_KEY, null);
    const comparisonPage = currentSection() === "comparison";
    if (comparisonPage && !isResearcherUser()) {
      toast("Karşılaştırma raporu dışa aktarma araştırmacı rolüne özeldir.", "error");
      return;
    }
    const payload = comparisonPage ? comparison : result || comparison;
    if (!payload) {
      toast("Dışa aktarılacak veri yok.", "error");
      return;
    }

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = result ? "simulasyon-sonucu.json" : "karsilastirma-raporu.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function skipLoginWhenRemembered() {
    if (!document.title.includes("Giriş Yap")) {
      return;
    }
    if (localStorage.getItem(REMEMBER_KEY) !== "1" || !localStorage.getItem(TOKEN_KEY)) {
      return;
    }
    try {
      const data = await api("/api/auth/me");
      storeUser(data.user);
      window.location.href = "/home";
    } catch (_error) {
      clearSession();
    }
  }

  function ensureGuestLoginAction() {
    if (!document.title.includes("Giriş Yap") || document.querySelector("[data-guest-login]")) {
      return;
    }
    const registerLink = Array.from(document.querySelectorAll("a")).find((anchor) => textOf(anchor).includes("Kayıt Ol"));
    const registerBlock = registerLink && registerLink.closest("div");
    if (!registerBlock) {
      return;
    }
    registerBlock.insertAdjacentHTML(
      "beforeend",
      `<div class="mt-4 pt-4 border-t border-outline-variant">
        <button data-guest-login class="w-full flex justify-center items-center py-3 px-4 rounded-lg font-title-sm text-title-sm text-primary bg-surface-container hover:bg-surface-container-high border border-outline-variant transition-colors active:scale-95 duration-150" type="button">
          <span class="material-symbols-outlined mr-2">visibility</span>
          Ziyaretçi Girişi
        </button>
        <p class="font-body-sm text-body-sm text-on-surface-variant mt-2">Geçici oturumdur; senaryo ve sonuçlar veritabanına kaydedilmez.</p>
      </div>`
    );

    registerBlock.querySelector("[data-guest-login]").addEventListener("click", (event) => {
      event.preventDefault();
      beginGuestMode();
      toast("Ziyaretçi modu açıldı. Veriler bu oturumda geçicidir.");
      window.setTimeout(() => {
        window.location.href = "/simulation";
      }, 350);
    });
  }

  function ensureVerificationField() {
    if (!document.title.includes("Kayıt Ol") || document.querySelector("#verificationCode")) {
      return;
    }
    const passwordField = document.querySelector("#password");
    const form = document.querySelector("form");
    if (!passwordField || !form) {
      return;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "space-y-base";
    wrapper.innerHTML = `
      <label class="block font-title-sm text-title-sm text-on-surface" for="verificationCode">Email Doğrulama Kodu</label>
      <div class="relative">
        <span aria-hidden="true" class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">pin</span>
        <input class="w-full pl-10 pr-3 py-2 bg-surface-container-low border border-outline-variant rounded-lg font-body-base text-body-base text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow" id="verificationCode" name="verification_code" placeholder="6 haneli kod" type="text" inputmode="numeric" maxlength="6"/>
      </div>
      <button class="w-full py-2 px-4 bg-surface-container text-primary rounded-lg font-title-sm text-title-sm hover:bg-surface-container-high transition-all flex items-center justify-center gap-2" id="sendVerificationCode" type="button">
        <span class="material-symbols-outlined">mail</span>
        Doğrulama Kodu Gönder
      </button>
    `;
    const passwordGroup = passwordField.closest(".space-y-base");
    passwordGroup.insertAdjacentElement("afterend", wrapper);

    wrapper.querySelector("#sendVerificationCode").addEventListener("click", async (event) => {
      event.preventDefault();
      const email = document.querySelector("#email").value.trim();
      if (!email) {
        toast("Önce email adresinizi girin.", "error");
        return;
      }
      try {
        const data = await api("/api/auth/send-verification-code", {
          method: "POST",
          body: { email },
        });
        if (data.development_code) {
          toast("SMTP geliÅŸtirme modu aÃ§Ä±k. GerÃ§ek mail iÃ§in .env dosyasÄ±ndaki SMTP ayarlarÄ±nÄ± doldurun.", "error");
          return;
        }
        toast("Doğrulama kodu email adresinize gönderildi.");
      } catch (error) {
        toast(error.message, "error");
      }
    });
  }

  function wireAuthForms() {
    if (document.title.includes("Giriş Yap")) {
      const form = document.querySelector("form");
      const button = Array.from(document.querySelectorAll("button")).find((item) => textOf(item).includes("Giriş Yap"));
      const login = async (event) => {
        event.preventDefault();
        try {
          const data = await api("/api/auth/login", {
            method: "POST",
            body: {
              email: document.querySelector("#email").value.trim(),
              password: document.querySelector("#password").value,
            },
          });
          setSession(data, Boolean(document.querySelector("#remember-me") && document.querySelector("#remember-me").checked));
          toast("Giriş başarılı.");
          window.setTimeout(() => {
            window.location.href = "/home";
          }, 400);
        } catch (error) {
          toast(error.message, "error");
        }
      };
      if (form) form.addEventListener("submit", login);
      if (button) button.addEventListener("click", login);
    }

    if (document.title.includes("Kayıt Ol")) {
      const form = document.querySelector("form");
      const button = Array.from(document.querySelectorAll("button")).find((item) => textOf(item).includes("Kayıt Ol"));
      const register = async (event) => {
        event.preventDefault();
        const selectedRole = document.querySelector('input[name="role"]:checked');
        const role = selectedRole && ["teacher", "researcher", "admin"].includes(selectedRole.value) ? "researcher" : "user";
        try {
          const data = await api("/api/auth/register", {
            method: "POST",
            body: {
              name: document.querySelector("#fullName").value.trim(),
              email: document.querySelector("#email").value.trim(),
              password: document.querySelector("#password").value,
              role,
              verification_code: document.querySelector("#verificationCode") ? document.querySelector("#verificationCode").value.trim() : "",
            },
          });
          setSession(data, false);
          toast("Kayıt tamamlandı.");
          window.setTimeout(() => {
            window.location.href = "/home";
          }, 400);
        } catch (error) {
          toast(error.message, "error");
        }
      };
      if (form) form.addEventListener("submit", register);
      if (button) button.addEventListener("click", register);
    }
  }

  function wireFeedbackForm() {
    if (!document.title.includes("Hakkında")) {
      return;
    }

    const form = document.querySelector("form");
    const button = Array.from(document.querySelectorAll("button")).find((item) => textOf(item).includes("Gönder"));
    const send = async (event) => {
      event.preventDefault();
      try {
        await api("/api/feedback", {
          method: "POST",
          body: {
            name: document.querySelector("#name").value.trim(),
            email: document.querySelector("#email").value.trim(),
            message: document.querySelector("#message").value.trim(),
          },
        });
        form.reset();
        toast("Geri bildirim kaydedildi.");
      } catch (error) {
        toast(error.message, "error");
      }
    };

    if (form) form.addEventListener("submit", send);
    if (button) button.addEventListener("click", send);
  }

  function initSimulationPage() {
    if (!document.title.includes("Simülasyon Sayfası")) {
      return;
    }

    const form = document.querySelector("form");
    const algorithmSelect = document.querySelector("select");
    const quantumInput = Array.from(document.querySelectorAll('input[type="number"]')).find((input) => !form.contains(input));
    let processes = loadJson(PROCESSES_KEY, []);
    if (!Array.isArray(processes)) {
      processes = [];
    }

    renderQueue(processes);

    document.addEventListener("click", async (event) => {
      const deleteButton = event.target.closest("[data-delete-index]");
      if (deleteButton) {
        event.preventDefault();
        processes.splice(Number(deleteButton.dataset.deleteIndex), 1);
        saveJson(PROCESSES_KEY, processes);
        renderQueue(processes);
        return;
      }

      const button = event.target.closest("button");
      if (!button) {
        return;
      }

      const label = textOf(button);
      if (label.includes("Kuyruğa Ekle")) {
        event.preventDefault();
        const next = readProcessForm(form);
        if (!next) {
          return;
        }
        if (processes.some((process) => process.pid === next.pid)) {
          toast("Aynı PID ile birden fazla süreç eklenemez.", "error");
          return;
        }
        processes.push(next);
        saveJson(PROCESSES_KEY, processes);
        renderQueue(processes);
        form.reset();
      } else if (label.includes("Simülasyonu Çalıştır")) {
        event.preventDefault();
        try {
          const result = await runSimulation(processes, algorithmSelect, quantumInput);
          saveJson(LAST_RESULT_KEY, result);
          saveJson(PROCESSES_KEY, processes);
          toast("Simülasyon çalıştı.");
          window.setTimeout(() => {
            window.location.href = "/results";
          }, 350);
        } catch (error) {
          toast(error.message, "error");
        }
      } else if (label.includes("Senaryoyu Kaydet")) {
        event.preventDefault();
        saveScenario(processes, algorithmSelect, quantumInput);
      }
    });
  }

  function parseProcessRows() {
    const rows = Array.from(document.querySelectorAll("tbody tr"));
    const parsed = rows
      .map((row) => {
        const cells = Array.from(row.children).map((cell) => textOf(cell));
        if (cells.length < 4 || !cells[0]) return null;
        return {
          pid: cells[0],
          arrival_time: Number(cells[1]),
          burst_time: Number(cells[2]),
          priority: Number(cells[3]),
        };
      })
      .filter(Boolean);
    return parsed.length ? parsed : null;
  }

  function readProcessForm(form) {
    const inputs = Array.from(form.querySelectorAll("input"));
    const pid = inputs[0] && inputs[0].value.trim();
    const arrival = numberValue(inputs[1], NaN);
    const burst = numberValue(inputs[2], NaN);
    const priority = numberValue(inputs[3], 0);

    if (!pid || !Number.isFinite(arrival) || !Number.isFinite(burst) || burst <= 0) {
      toast("PID, varış zamanı ve burst süresi geçerli olmalıdır.", "error");
      return null;
    }

    return {
      pid,
      arrival_time: Math.max(0, Math.trunc(arrival)),
      burst_time: Math.max(1, Math.trunc(burst)),
      priority: Math.max(0, Math.trunc(priority)),
    };
  }

  function renderQueue(processes) {
    const tbody = document.querySelector("tbody");
    if (!tbody) return;

    tbody.innerHTML = processes.length
      ? processes
          .map(
            (process, index) => `
          <tr class="border-b border-outline-variant last:border-0 hover:bg-surface-container-low transition-colors group">
            <td class="py-3 px-4 font-code-label text-code-label text-on-surface">${escapeHtml(process.pid)}</td>
            <td class="py-3 px-4 font-code-label text-code-label text-on-surface-variant">${process.arrival_time}</td>
            <td class="py-3 px-4 font-code-label text-code-label text-on-surface-variant">${process.burst_time}</td>
            <td class="py-3 px-4 font-code-label text-code-label text-on-surface-variant">${process.priority}</td>
            <td class="py-3 px-4">
              <span class="inline-flex items-center px-2 py-1 rounded-full text-[12px] font-medium bg-surface-container text-on-surface-variant border border-outline-variant">Hazır</span>
            </td>
            <td class="py-3 px-4 text-right">
              <button class="text-on-surface-variant hover:text-error transition-colors p-1 rounded opacity-0 group-hover:opacity-100 focus:opacity-100" data-delete-index="${index}" type="button">
                <span class="material-symbols-outlined text-[20px]">delete</span>
              </button>
            </td>
          </tr>
        `
          )
          .join("")
      : `
          <tr>
            <td class="py-10 px-4 text-center text-on-surface-variant font-body-sm text-body-sm" colspan="6">
              Henüz süreç eklenmedi.
            </td>
          </tr>
        `;

    const count = Array.from(document.querySelectorAll("span")).find((span) => textOf(span).includes("Süreç") && textOf(span).match(/^\d+/));
    if (count) {
      count.textContent = `${processes.length} Süreç`;
    }
  }

  async function runSimulation(processes, algorithmSelect, quantumInput) {
    if (!processes.length) {
      throw new Error("En az bir süreç eklenmelidir.");
    }
    const algorithm = algorithmFromText(algorithmSelect ? algorithmSelect.value : "fcfs");
    const payload = {
      algorithm,
      quantum: numberValue(quantumInput, 2),
      priority_order: "asc",
      processes,
    };
    const data = await api("/api/simulate", { method: "POST", body: payload });
    return data.result;
  }

  async function saveScenario(processes, algorithmSelect, quantumInput) {
    if (!getToken()) {
      toast(
        isGuestMode()
          ? "Ziyaretçi modunda senaryo veritabanına kaydedilmez. Kaydetmek için hesap oluşturun."
          : "Senaryo kaydetmek için önce giriş yapmalısınız.",
        "error"
      );
      return;
    }
    try {
      const algorithm = algorithmFromText(algorithmSelect ? algorithmSelect.value : "fcfs");
      await api("/api/scenarios", {
        method: "POST",
        body: {
          name: `Senaryo ${new Date().toLocaleString("tr-TR")}`,
          description: "Stitch arayüzünden kaydedildi.",
          algorithm,
          quantum: numberValue(quantumInput, 2),
          priority_order: "asc",
          processes,
        },
      });
      toast("Senaryo kaydedildi.");
    } catch (error) {
      toast(error.message, "error");
    }
  }

  async function initSampleSimulationPage() {
    if (!window.location.pathname.includes("sample-simulation")) {
      return false;
    }
    try {
      const data = await api("/api/simulate", {
        method: "POST",
        body: {
          algorithm: "round_robin",
          quantum: 2,
          priority_order: "asc",
          processes: sampleProcesses(),
        },
      });
      saveJson(LAST_RESULT_KEY, data.result);
      renderResult(data.result);
      decorateSampleResultPage();
    } catch (error) {
      toast(error.message, "error");
    }
    return true;
  }

  function decorateSampleResultPage() {
    const heading = document.querySelector("main h2") || document.querySelector("main h1");
    if (heading) {
      heading.textContent = "Örnek Simülasyon";
    }
    const main = document.querySelector("main");
    if (!main || main.querySelector("[data-sample-notice]")) {
      return;
    }
    main.insertAdjacentHTML(
      "afterbegin",
      `<section data-sample-notice class="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-level-1 p-card-padding">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 class="font-title-sm text-title-sm text-on-surface">Ziyaretçi Örneği</h3>
            <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Bu sonuç, giriş yapmadan incelenebilen hazır Round Robin senaryosudur. Kayıtlı kullanıcılar kendi süreçlerini ekleyip senaryo olarak saklayabilir.</p>
          </div>
          <button class="bg-primary text-on-primary rounded-lg px-4 py-2 font-title-sm text-title-sm flex items-center gap-2 hover:bg-primary/90 transition-colors" type="button" onclick="window.location.href='/simulation'">
            <span class="material-symbols-outlined">add</span>
            Kendi Simülasyonunu Başlat
          </button>
        </div>
      </section>`
    );
  }

  function initResultsPage() {
    if (!document.title.includes("Sonuçlar")) {
      return;
    }
    const result = loadJson(LAST_RESULT_KEY, null);
    if (!result) {
      return;
    }
    renderResult(result);
  }

  function renderResult(result) {
    const metrics = result.metrics || {};
    const headerMeta = Array.from(document.querySelectorAll("main p")).find((item) => textOf(item).includes("Algoritma"));
    if (headerMeta) {
      headerMeta.innerHTML = `
        <span class="px-2 py-1 bg-surface-container-high rounded-full font-code-label text-code-label text-primary">Algoritma: ${algorithmLabel(result.algorithm, result.quantum)}</span>
        <span>•</span>
        <span>Tamamlanma Zamanı: ${metrics.total_time || 0}ms</span>
      `;
    }

    renderGantt(result);
    setMetric("Ortalama Bekleme", metrics.average_waiting_time, "ms");
    setMetric("Ortalama Dönüş", metrics.average_turnaround_time, "ms");
    setMetric("CPU Kullanımı", metrics.cpu_utilization, "%");
    renderResultTable(result.processes || []);
    renderResultCharts(result);
  }

  function renderGantt(result) {
    const section = Array.from(document.querySelectorAll("section")).find((item) => textOf(item).includes("Gantt Şeması"));
    if (!section) return;

    const timeline = result.timeline || [];
    const total = result.metrics && result.metrics.total_time ? result.metrics.total_time : timeline.reduce((sum, item) => sum + item.duration, 0);
    const bar = Array.from(section.querySelectorAll("div")).find((item) => String(item.className).includes("h-12") && String(item.className).includes("overflow-hidden"));
    if (bar) {
      bar.innerHTML = timeline
        .map((item, index) => {
          const color = processColor(item.pid);
          const textColor = item.pid === "IDLE" ? "text-on-surface-variant" : "text-white";
          const border = index < timeline.length - 1 ? "border-r border-white/20" : "";
          return `
            <div class="flex items-center justify-center inner-glow ${border} relative" style="flex:${item.duration} 1 0;background:${color}">
              <span class="font-code-label text-code-label ${textColor}">${escapeHtml(item.pid)}</span>
              <div class="absolute -top-6 left-0 text-xs text-on-surface-variant font-code-label">${item.start}</div>
              ${index === timeline.length - 1 ? `<div class="absolute -top-6 right-0 text-xs text-on-surface-variant font-code-label">${item.end || total}</div>` : ""}
            </div>
          `;
        })
        .join("");
    }

    const legend = Array.from(section.querySelectorAll("div")).find((item) => String(item.className).includes("font-body-sm") && String(item.className).includes("gap-4"));
    if (legend) {
      const pids = Array.from(new Set(timeline.map((item) => item.pid)));
      legend.innerHTML = pids
        .map((pid) => `<div class="flex items-center gap-1"><span class="w-3 h-3 rounded-full" style="background:${processColor(pid)}"></span> ${escapeHtml(pid)}</div>`)
        .join("");
    }
  }

  function setMetric(label, value, suffix) {
    const cardTitle = Array.from(document.querySelectorAll("h4")).find((item) => textOf(item).includes(label));
    if (!cardTitle) return;
    const card = cardTitle.closest("div.bg-surface-container-lowest") || cardTitle.closest("div");
    const valueNode = card && card.querySelector(".font-display-lg");
    if (!valueNode) return;

    const display = suffix === "%" ? `%${Number(value || 0).toFixed(1)}` : Number(value || 0).toFixed(2);
    valueNode.innerHTML = suffix === "%" ? display : `${display} <span class="text-body-base text-on-surface-variant">${suffix}</span>`;
  }

  function renderResultTable(processes) {
    const table = Array.from(document.querySelectorAll("table")).pop();
    const tbody = table && table.querySelector("tbody");
    if (!tbody) return;

    tbody.innerHTML = processes
      .map(
        (process, index) => `
          <tr class="${index % 2 ? "bg-surface-bright " : ""}hover:bg-surface-container-lowest transition-colors">
            <td class="p-4 font-code-label text-primary">${escapeHtml(process.pid)}</td>
            <td class="p-4 text-on-surface-variant">${process.arrival_time}</td>
            <td class="p-4 text-on-surface-variant">${process.burst_time}</td>
            <td class="p-4 font-medium text-on-surface">${process.completion_time}</td>
            <td class="p-4 text-on-surface-variant">${process.turnaround_time}</td>
            <td class="p-4 text-on-surface-variant">${process.waiting_time}</td>
            <td class="p-4 text-on-surface-variant">${process.response_time}</td>
          </tr>
        `
      )
      .join("");
  }

  function renderResultCharts(result) {
    if (!window.Chart) {
      return;
    }
    const processes = result.processes || [];
    const barCanvas = document.querySelector("#performanceBarChart");
    const donutCanvas = document.querySelector("#loadDonutChart");

    if (barCanvas) {
      const existing = Chart.getChart(barCanvas);
      if (existing) existing.destroy();
      new Chart(barCanvas.getContext("2d"), {
        type: "bar",
        data: {
          labels: processes.map((item) => item.pid),
          datasets: [
            { label: "Bekleme Süresi (ms)", data: processes.map((item) => item.waiting_time), backgroundColor: "#6063ee", borderRadius: 4 },
            { label: "Dönüş Süresi (ms)", data: processes.map((item) => item.turnaround_time), backgroundColor: "#3730a3", borderRadius: 4 },
          ],
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true }, x: { grid: { display: false } } } },
      });
    }

    if (donutCanvas) {
      const existing = Chart.getChart(donutCanvas);
      if (existing) existing.destroy();
      new Chart(donutCanvas.getContext("2d"), {
        type: "doughnut",
        data: {
          labels: processes.map((item) => item.pid),
          datasets: [{ data: processes.map((item) => item.burst_time), backgroundColor: colors, borderWidth: 0 }],
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: "70%", plugins: { legend: { position: "bottom" } } },
      });
    }
  }

  async function initComparisonPage() {
    if (!document.title.includes("Karşılaştırma")) {
      return;
    }

    if (!getToken()) {
      if (isGuestMode()) {
        renderGuestComparisonSetup();
        return;
      }
      showComparisonEmpty(
        "Karşılaştırma için giriş yapmalısınız.",
        "Kayıtlı senaryolarınız olmadan algoritma karşılaştırması oluşturulmaz."
      );
      return;
    }

    try {
      const data = await api("/api/scenarios");
      const scenarios = (data.scenarios || []).filter((scenario) => Number(scenario.process_count || 0) > 0);
      renderComparisonSetup(scenarios);
      if (!scenarios.length) {
        localStorage.removeItem(LAST_COMPARISON_KEY);
        showComparisonEmpty(
          "Kayıtlı süreç verisi yok.",
          "Önce simülasyon ekranında süreçleri ekleyip senaryoyu veritabanına kaydedin. Karşılaştırma sadece kayıtlı senaryolar üzerinden yapılır."
        );
        return;
      }
      showComparisonEmpty(
        "Henüz karşılaştırma yapılmadı.",
        "Bir kayıtlı senaryo seçin, karşılaştırılacak algoritmaları işaretleyin ve Karşılaştır butonuna basın."
      );
    } catch (error) {
      toast(error.message, "error");
      showComparisonEmpty("Karşılaştırma verisi alınamadı.", error.message);
    }
  }

  function renderGuestComparisonSetup() {
    const processes = loadJson(PROCESSES_KEY, []);
    const validProcesses = Array.isArray(processes) ? processes : [];
    const main = document.querySelector("main");
    const header = main && main.querySelector("header");
    if (!main || !header) {
      return;
    }

    const intro = header.querySelector("p");
    if (intro) {
      intro.textContent = "Ziyaretçi modunda karşılaştırma sadece bu oturumdaki süreç kuyruğu üzerinden yapılır; veriler veritabanına kaydedilmez.";
    }

    if (!document.querySelector("[data-guest-comparison-controls]")) {
      const controls = document.createElement("section");
      controls.dataset.guestComparisonControls = "true";
      controls.className =
        "bg-surface-container-lowest border border-outline-variant rounded-xl p-card-padding ambient-shadow mb-gutter";
      controls.innerHTML = `
        <div class="grid grid-cols-1 xl:grid-cols-[minmax(260px,1fr)_minmax(360px,2fr)_140px_auto] gap-4 items-end">
          <div class="flex flex-col gap-1">
            <label class="font-body-sm text-body-sm text-on-surface-variant">Geçici Veri Seti</label>
            <div class="bg-surface-container-lowest border border-outline-variant text-on-surface rounded-lg py-2 px-3">
              Ziyaretçi Kuyruğu · ${validProcesses.length} süreç
            </div>
          </div>
          <fieldset class="flex flex-col gap-2">
            <legend class="font-body-sm text-body-sm text-on-surface-variant mb-1">Karşılaştırılacak Algoritmalar</legend>
            <div class="flex flex-wrap gap-2">
              ${comparisonAlgorithms()
                .map(
                  (algorithm) => `
                    <label class="inline-flex items-center gap-2 rounded-lg border border-outline-variant bg-surface px-3 py-2 font-body-sm text-body-sm text-on-surface cursor-pointer">
                      <input class="guest-comparison-algorithm text-primary focus:ring-primary" type="checkbox" value="${algorithm.value}" checked ${validProcesses.length ? "" : "disabled"}>
                      <span>${algorithm.label}</span>
                    </label>
                  `
                )
                .join("")}
            </div>
          </fieldset>
          <div class="flex flex-col gap-1">
            <label class="font-body-sm text-body-sm text-on-surface-variant" for="guestComparisonQuantum">Quantum</label>
            <input id="guestComparisonQuantum" class="bg-surface-container-lowest border border-outline-variant text-on-surface rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary font-code-label text-code-label" min="1" type="number" value="2" ${validProcesses.length ? "" : "disabled"}>
            <p class="font-body-sm text-[12px] leading-4 text-on-surface-variant">Sadece Round Robin seçiliyken etkilidir.</p>
          </div>
          <button id="runGuestComparisonButton" class="bg-primary text-on-primary rounded-lg px-5 py-2.5 font-title-sm text-title-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed" type="button" ${validProcesses.length ? "" : "disabled"}>
            <span class="material-symbols-outlined">analytics</span>
            Karşılaştır
          </button>
        </div>
        <div class="mt-4 border-t border-outline-variant pt-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <p class="font-body-sm text-body-sm text-on-surface-variant">Süreçleri değiştirmek için simülasyon sayfasına dönün. Kaydetme işlemi ziyaretçi modunda kapalıdır.</p>
          <button class="px-4 py-2 rounded-lg bg-surface-container-high text-primary hover:bg-surface-container-highest font-title-sm text-title-sm flex items-center gap-2" type="button" onclick="window.location.href='/simulation'">
            <span class="material-symbols-outlined">edit</span>
            Kuyruğu Düzenle
          </button>
        </div>
      `;
      header.insertAdjacentElement("afterend", controls);

      const button = controls.querySelector("#runGuestComparisonButton");
      const quantumInput = controls.querySelector("#guestComparisonQuantum");
      const runGuestComparison = async () => {
        const currentProcesses = loadJson(PROCESSES_KEY, []);
        const algorithms = Array.from(controls.querySelectorAll(".guest-comparison-algorithm:checked")).map((input) => input.value);
        if (!Array.isArray(currentProcesses) || !currentProcesses.length) {
          toast("Karşılaştırma için önce süreç ekleyin.", "error");
          return;
        }
        if (algorithms.length < 2) {
          toast("Karşılaştırma için en az iki algoritma seçin.", "error");
          return;
        }
        try {
          button.disabled = true;
          button.innerHTML = '<span class="material-symbols-outlined">hourglass_empty</span> Hesaplanıyor';
          const data = await api("/api/compare", {
            method: "POST",
            body: {
              processes: currentProcesses,
              algorithms,
              quantum: Number(quantumInput.value || 2),
              priority_order: "asc",
            },
          });
          saveJson(LAST_COMPARISON_KEY, data.comparison);
          renderComparison(data.comparison);
        } catch (error) {
          toast(error.message, "error");
        } finally {
          button.disabled = false;
          button.innerHTML = '<span class="material-symbols-outlined">analytics</span> Karşılaştır';
        }
      };
      button.addEventListener("click", runGuestComparison);
      quantumInput.addEventListener("change", () => {
        const selected = Array.from(controls.querySelectorAll(".guest-comparison-algorithm:checked")).map((input) => input.value);
        if (selected.includes("round_robin") && selected.length >= 2) {
          runGuestComparison();
        }
      });
    }

    if (!validProcesses.length) {
      localStorage.removeItem(storageKey(LAST_COMPARISON_KEY));
      showComparisonEmpty(
        "Ziyaretçi kuyruğu boş.",
        "Simülasyon sayfasında süreç ekleyin; ardından bu geçici süreç listesiyle algoritmaları karşılaştırabilirsiniz."
      );
      return;
    }

    showComparisonEmpty(
      "Ziyaretçi karşılaştırması hazır.",
      "Bu oturumdaki süreç kuyruğu üzerinden en az iki algoritma seçip Karşılaştır butonuna basın."
    );
  }

  function comparisonAlgorithms() {
    return [
      { value: "fcfs", label: "FCFS" },
      { value: "sjf", label: "SJF" },
      { value: "priority", label: "Priority" },
      { value: "round_robin", label: "Round Robin" },
    ];
  }

  function renderComparisonSetup(scenarios) {
    const main = document.querySelector("main");
    const header = main && main.querySelector("header");
    if (!main || !header || document.querySelector("[data-comparison-controls]")) {
      return;
    }

    const intro = header.querySelector("p");
    if (intro) {
      intro.textContent = isResearcherUser()
        ? "Kayıtlı bir senaryo seçin, algoritmaları karşılaştırın ve gerektiğinde rapor çıktısı alın."
        : "Kayıtlı bir senaryo seçin ve algoritmaları öğrenme amaçlı karşılaştırın. Rapor dışa aktarma araştırmacı rolüne özeldir.";
    }

    const options = scenarios
      .map(
        (scenario) =>
          `<option value="${scenario.id}">${escapeHtml(scenario.name)} (${Number(scenario.process_count || 0)} süreç)</option>`
      )
      .join("");

    const controls = document.createElement("section");
    controls.dataset.comparisonControls = "true";
    controls.className =
      "bg-surface-container-lowest border border-outline-variant rounded-xl p-card-padding ambient-shadow mb-gutter";
    controls.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-[minmax(240px,1fr)_minmax(360px,2fr)_140px_auto] gap-4 items-end">
        <div class="flex flex-col gap-1">
          <label class="font-body-sm text-body-sm text-on-surface-variant" for="comparisonScenarioSelect">Kayıtlı Senaryo</label>
          <select id="comparisonScenarioSelect" class="bg-surface-container-lowest border border-outline-variant text-on-surface rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary" ${scenarios.length ? "" : "disabled"}>
            ${options || '<option value="">Kayıtlı senaryo yok</option>'}
          </select>
        </div>
        <fieldset class="flex flex-col gap-2">
          <legend class="font-body-sm text-body-sm text-on-surface-variant mb-1">Karşılaştırılacak Algoritmalar</legend>
          <div class="flex flex-wrap gap-2">
            ${comparisonAlgorithms()
              .map(
                (algorithm) => `
                  <label class="inline-flex items-center gap-2 rounded-lg border border-outline-variant bg-surface px-3 py-2 font-body-sm text-body-sm text-on-surface cursor-pointer">
                    <input class="comparison-algorithm text-primary focus:ring-primary" type="checkbox" value="${algorithm.value}" ${scenarios.length ? "" : "disabled"}>
                    <span>${algorithm.label}</span>
                  </label>
                `
              )
              .join("")}
          </div>
        </fieldset>
        <div class="flex flex-col gap-1">
          <label class="font-body-sm text-body-sm text-on-surface-variant" for="comparisonQuantum">Quantum</label>
          <input id="comparisonQuantum" class="bg-surface-container-lowest border border-outline-variant text-on-surface rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary font-code-label text-code-label" min="1" type="number" value="2" ${scenarios.length ? "" : "disabled"}>
          <p class="font-body-sm text-[12px] leading-4 text-on-surface-variant">Sadece Round Robin seçiliyken etkilidir.</p>
        </div>
        <button id="runComparisonButton" class="bg-primary text-on-primary rounded-lg px-5 py-2.5 font-title-sm text-title-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed" type="button" ${scenarios.length ? "" : "disabled"}>
          <span class="material-symbols-outlined">analytics</span>
          Karşılaştır
        </button>
      </div>
    `;
    header.insertAdjacentElement("afterend", controls);

    const button = controls.querySelector("#runComparisonButton");
    const quantumInput = controls.querySelector("#comparisonQuantum");
    const scenarioSelect = controls.querySelector("#comparisonScenarioSelect");
    const queryScenarioId = new URLSearchParams(window.location.search).get("scenario_id");
    if (queryScenarioId && scenarioSelect && Array.from(scenarioSelect.options).some((option) => option.value === queryScenarioId)) {
      scenarioSelect.value = queryScenarioId;
    }

    if (isResearcherUser() && scenarios.length && !controls.querySelector("[data-teaching-demo]")) {
      controls.insertAdjacentHTML(
        "beforeend",
        `<div data-teaching-demo class="mt-4 border-t border-outline-variant pt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 class="font-title-sm text-title-sm text-on-surface">Araştırmacı Ders Modu</h3>
            <p class="font-body-sm text-body-sm text-on-surface-variant">Round Robin quantum değerini hızlı değiştirip aynı senaryo üzerinde etkisini gösterebilirsiniz.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            ${[2, 4, 8].map((value) => `<button class="px-3 py-2 rounded-lg border border-outline-variant text-primary font-code-label text-code-label hover:bg-surface-container" data-demo-quantum="${value}" type="button">q=${value}</button>`).join("")}
          </div>
        </div>`
      );
    }

    quantumInput.addEventListener("change", () => {
      const selectedAlgorithms = Array.from(controls.querySelectorAll(".comparison-algorithm:checked")).map((input) => input.value);
      if (controls.querySelector("#comparisonScenarioSelect").value && selectedAlgorithms.includes("round_robin") && selectedAlgorithms.length >= 2) {
        button.click();
      }
    });

    controls.addEventListener("click", (event) => {
      const demoButton = event.target.closest("[data-demo-quantum]");
      if (!demoButton) return;
      event.preventDefault();
      quantumInput.value = demoButton.dataset.demoQuantum;
      controls.querySelectorAll(".comparison-algorithm").forEach((input) => {
        input.checked = ["fcfs", "sjf", "priority", "round_robin"].includes(input.value);
      });
      button.click();
    });

    button.addEventListener("click", async () => {
      const scenarioId = controls.querySelector("#comparisonScenarioSelect").value;
      const algorithms = Array.from(controls.querySelectorAll(".comparison-algorithm:checked")).map((input) => input.value);
      const quantum = Number(quantumInput.value || 2);
      const hasRoundRobin = algorithms.includes("round_robin");

      if (!scenarioId) {
        toast("Önce kayıtlı bir senaryo seçin.", "error");
        return;
      }
      if (algorithms.length < 2) {
        toast("Karşılaştırma için en az iki algoritma seçin.", "error");
        return;
      }
      if (!hasRoundRobin) {
        toast("Quantum sadece Round Robin seçiliyse sonucu değiştirir.");
      }

      try {
        button.disabled = true;
        button.innerHTML = '<span class="material-symbols-outlined">hourglass_empty</span> Hesaplanıyor';
        const data = await api(`/api/scenarios/${scenarioId}/compare`, {
          method: "POST",
          body: { algorithms, quantum, priority_order: "asc" },
        });
        saveJson(LAST_COMPARISON_KEY, data.comparison);
        renderComparison(data.comparison);
      } catch (error) {
        toast(error.message, "error");
      } finally {
        button.disabled = false;
        button.innerHTML = '<span class="material-symbols-outlined">analytics</span> Karşılaştır';
      }
    });
  }

  function renderComparison(comparison) {
    const best = comparison.best && comparison.best.waiting_time;
    renderBestComparisonCard(best, comparison.summary);
    renderComparisonChart(comparison);
    renderComparisonTable(comparison, best);
  }

  function showComparisonEmpty(title, detail) {
    renderBestComparisonCard(null, []);
    renderComparisonChart(null, title, detail);
    renderComparisonTable(null, null, detail);
  }

  function renderBestComparisonCard(best, summary) {
    const bestTitle = Array.from(document.querySelectorAll("h2")).find((item) => textOf(item).includes("En İyi Performans"));
    const card = bestTitle && bestTitle.closest(".bg-surface-container-lowest");
    if (!card) return;

    const circle = card.querySelector(".w-20.h-20 span");
    const title = card.querySelector("h3");
    const description = card.querySelector("p");
    const values = card.querySelectorAll(".font-title-sm.text-title-sm.text-primary");

    if (!best) {
      if (circle) circle.textContent = "-";
      if (title) title.textContent = "Karşılaştırma yok";
      if (description) description.textContent = "Sonuç görmek için kayıtlı bir senaryo ve en az iki algoritma seçin.";
      values.forEach((value) => {
        value.innerHTML = '- <span class="font-code-label text-code-label text-outline">ms</span>';
      });
      return;
    }

    if (circle) circle.textContent = shortAlgorithmLabel(best.algorithm || best.display_name);
    if (title) title.textContent = comparisonDisplayName(best);
    if (description) description.textContent = "Bu veri setinde en düşük ortalama bekleme süresini verdi.";
    if (values[0]) values[0].innerHTML = `${best.average_waiting_time} <span class="font-code-label text-code-label text-outline">ms</span>`;
    if (values[1]) values[1].innerHTML = `${best.average_turnaround_time} <span class="font-code-label text-code-label text-outline">ms</span>`;
  }

  function comparisonChartPanel() {
    const title = Array.from(document.querySelectorAll("h2")).find((item) => textOf(item).includes("Ortalama Süre"));
    return title && title.closest(".bg-surface-container-lowest");
  }

  function renderComparisonChart(comparison, emptyTitle, emptyDetail) {
    const panel = comparisonChartPanel();
    if (!panel) return;

    const summary = comparison && comparison.summary ? comparison.summary : [];
    const maxValue = Math.max(
      1,
      ...summary.flatMap((item) => [
        Number(item.average_waiting_time || 0),
        Number(item.average_turnaround_time || 0),
        Number(item.total_time || 0),
      ])
    );
    const axisMax = Math.ceil(maxValue / 5) * 5 || 5;

    panel.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h2 class="font-title-sm text-title-sm text-on-surface">Ortalama Süre Karşılaştırması</h2>
          <p class="font-body-sm text-body-sm text-on-surface-variant">Bekleme ve dönüş süreleri kayıtlı senaryo üzerinden hesaplanır.</p>
        </div>
        <div class="flex flex-wrap items-center gap-4 text-sm font-body-sm">
          <div class="flex items-center gap-2"><div class="w-3 h-3 rounded-full bg-primary-container"></div><span class="text-on-surface-variant">Bekleme</span></div>
          <div class="flex items-center gap-2"><div class="w-3 h-3 rounded-full bg-surface-dim border border-outline-variant"></div><span class="text-on-surface-variant">Dönüş</span></div>
        </div>
      </div>
      ${
        summary.length
          ? renderComparisonBars(summary, axisMax)
          : `<div class="h-[320px] min-h-[320px] rounded-lg border border-dashed border-outline-variant bg-surface flex flex-col items-center justify-center text-center px-6">
              <span class="material-symbols-outlined text-primary text-4xl mb-3">analytics</span>
              <h3 class="font-title-sm text-title-sm text-on-surface">${escapeHtml(emptyTitle || "Karşılaştırma yok")}</h3>
              <p class="font-body-sm text-body-sm text-on-surface-variant max-w-xl mt-2">${escapeHtml(emptyDetail || "Kayıtlı senaryo ve algoritma seçimi olmadan grafik oluşturulmaz.")}</p>
            </div>`
      }
    `;
  }

  function renderComparisonBars(summary, axisMax) {
    const yLabels = [axisMax, Math.round(axisMax * 0.75), Math.round(axisMax * 0.5), Math.round(axisMax * 0.25), 0];
    return `
      <div data-comparison-chart class="relative h-[340px] min-h-[340px] overflow-visible pl-10 pr-4 pt-4 pb-14">
        <div class="absolute left-0 top-4 bottom-14 flex w-8 flex-col justify-between text-right text-xs font-code-label text-outline-variant">
          ${yLabels.map((label) => `<span>${label}</span>`).join("")}
        </div>
        <div class="absolute left-10 right-4 top-4 bottom-14 border-l border-b border-outline-variant">
          <div class="absolute inset-0 flex flex-col justify-between pointer-events-none">
            <div class="border-t border-surface-container w-full h-0"></div>
            <div class="border-t border-surface-container w-full h-0"></div>
            <div class="border-t border-surface-container w-full h-0"></div>
            <div class="border-t border-surface-container w-full h-0"></div>
            <div class="border-t-0 w-full h-0"></div>
          </div>
          <div class="absolute inset-x-4 top-4 bottom-0 flex items-end justify-around gap-4">
            ${summary
              .map((item) => {
                const waitingHeight = Math.max(4, Math.min(100, (Number(item.average_waiting_time || 0) / axisMax) * 100));
                const turnaroundHeight = Math.max(4, Math.min(100, (Number(item.average_turnaround_time || 0) / axisMax) * 100));
                return `
                  <div class="relative flex h-full min-w-[58px] flex-1 max-w-[104px] items-end justify-center gap-2">
                    <div class="w-7 rounded-t bg-primary-container transition-all duration-300" style="height:${waitingHeight}%"></div>
                    <div class="w-7 rounded-t bg-surface-dim border-l border-r border-t border-outline-variant transition-all duration-300" style="height:${turnaroundHeight}%"></div>
                    <div class="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap font-code-label text-code-label text-on-surface">${escapeHtml(shortAlgorithmLabel(item.algorithm || item.display_name, item.quantum))}</div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderComparisonTable(comparison, best, emptyDetail) {
    const table = document.querySelector("table");
    const tbody = table && table.querySelector("tbody");
    if (!tbody) return;

    if (!comparison || !comparison.summary || !comparison.summary.length) {
      tbody.innerHTML = `
        <tr>
          <td class="py-8 px-4 text-center text-on-surface-variant" colspan="5">${escapeHtml(emptyDetail || "Henüz karşılaştırma sonucu yok.")}</td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = comparison.summary
      .map((item) => {
        const isBest = best && item.algorithm === best.algorithm;
        return `
          <tr class="border-b border-outline-variant ${isBest ? "bg-surface-container-low font-medium text-primary" : "hover:bg-surface-container-lowest"} transition-colors">
            <td class="py-4 px-4 font-code-label text-code-label whitespace-nowrap">${escapeHtml(comparisonDisplayName(item))}${isBest ? ' <span class="inline-block align-middle bg-secondary-container text-on-secondary-container text-[10px] px-2 py-0.5 rounded-full font-bold ml-2">EN İYİ</span>' : ""}</td>
            <td class="py-4 px-4 whitespace-nowrap">${item.average_waiting_time}</td>
            <td class="py-4 px-4 whitespace-nowrap">${item.average_turnaround_time}</td>
            <td class="py-4 px-4 whitespace-nowrap">-</td>
            <td class="py-4 px-4 whitespace-nowrap">%${Number(item.cpu_utilization || 0).toFixed(1)}</td>
          </tr>
        `;
      })
      .join("");
  }

  function comparisonDisplayName(item) {
    if (!item) return "-";
    if (item.algorithm === "round_robin" && item.quantum) {
      return `${item.display_name || "Round Robin"} (q=${item.quantum})`;
    }
    return item.display_name || item.algorithm || "-";
  }

  function shortAlgorithmLabel(value, quantum) {
    const normalized = String(value || "").toLowerCase();
    if (normalized.includes("round")) return quantum ? `RR q=${quantum}` : "RR";
    if (normalized.includes("priority")) return "Priority";
    if (normalized.includes("sjf")) return "SJF";
    if (normalized.includes("fcfs") || normalized.includes("first")) return "FCFS";
    return String(value || "-");
  }

  async function initScenariosPage() {
    if (!document.title.includes("Senaryolar")) {
      return;
    }

    document.addEventListener("click", async (event) => {
      const deleteButton = event.target.closest("[data-scenario-delete]");
      const runButton = event.target.closest("[data-scenario-run]");
      const detailButton = event.target.closest("[data-scenario-detail]");
      const plainButton = event.target.closest("button");
      const plainLabel = textOf(plainButton);
      const scenarioList = plainButton && plainButton.closest(".grid.grid-cols-1.gap-4");

      if (!getToken() && scenarioList && (plainLabel === "Detay" || plainLabel.includes("Tekrar Çalıştır") || plainLabel === "")) {
        event.preventDefault();
        toast("Senaryoları kullanmak için giriş yapmalısınız.", "error");
        window.setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }

      if (detailButton) {
        event.preventDefault();
        window.location.href = `/scenario-detail?id=${detailButton.dataset.scenarioDetail}`;
      } else if (deleteButton) {
        event.preventDefault();
        try {
          await api(`/api/scenarios/${deleteButton.dataset.scenarioDelete}`, { method: "DELETE" });
          const data = await api("/api/scenarios");
          renderScenarios(data.scenarios || []);
          toast("Senaryo silindi.");
        } catch (error) {
          toast(error.message, "error");
        }
      } else if (runButton) {
        event.preventDefault();
        try {
          const data = await api(`/api/scenarios/${runButton.dataset.scenarioRun}/run`, { method: "POST", body: {} });
          saveJson(LAST_RESULT_KEY, data.result);
          window.location.href = "/results";
        } catch (error) {
          toast(error.message, "error");
        }
      }
    });

    if (!getToken()) {
      if (isGuestMode()) {
        renderGuestScenarioNotice();
        return;
      }
      renderScenarioLoginRequired();
      return;
    }

    try {
      const data = await api("/api/scenarios");
      renderScenarios(data.scenarios || []);
    } catch (error) {
      toast(error.message, "error");
    }
  }

  function renderScenarioLoginRequired() {
    const list = Array.from(document.querySelectorAll(".grid.grid-cols-1.gap-4")).pop();
    if (!list) return;
    list.innerHTML = `
      <div class="bg-surface rounded-xl p-card-padding shadow-soft-elevated border border-outline-variant">
        <h3 class="font-title-sm text-title-sm text-on-surface">Senaryolar için giriş gerekli</h3>
        <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Kayıtlı senaryolarınızı listelemek, tekrar çalıştırmak ve silmek için oturum açın.</p>
        <button class="mt-4 px-4 py-2 rounded-lg bg-primary text-on-primary font-title-sm text-title-sm hover:bg-primary-fixed-variant transition-colors" type="button" onclick="window.location.href='/login'">Giriş Yap</button>
      </div>
    `;
  }

  function renderGuestScenarioNotice() {
    const list = Array.from(document.querySelectorAll(".grid.grid-cols-1.gap-4")).pop();
    if (!list) return;
    list.innerHTML = `
      <div class="bg-surface rounded-xl p-card-padding shadow-soft-elevated border border-outline-variant">
        <h3 class="font-title-sm text-title-sm text-on-surface">Ziyaretçi modunda kayıtlı senaryo yok</h3>
        <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Bu modda simülasyon ve karşılaştırma yapabilirsiniz; senaryolar veritabanına kaydedilmez.</p>
        <div class="flex flex-wrap gap-3 mt-4">
          <button class="px-4 py-2 rounded-lg bg-primary text-on-primary font-title-sm text-title-sm hover:bg-primary-fixed-variant transition-colors" type="button" onclick="window.location.href='/simulation'">Simülasyona Git</button>
          <button class="px-4 py-2 rounded-lg bg-surface-container-high text-primary font-title-sm text-title-sm hover:bg-surface-container-highest transition-colors" type="button" onclick="window.location.href='/register'">Hesap Oluştur</button>
        </div>
      </div>
    `;
  }

  function renderScenarios(scenarios) {
    const list = Array.from(document.querySelectorAll(".grid.grid-cols-1.gap-4")).pop();
    if (!list) return;

    if (!scenarios.length) {
      list.innerHTML = `
        <div class="bg-surface rounded-xl p-card-padding shadow-soft-elevated border border-outline-variant">
          <h3 class="font-title-sm text-title-sm text-on-surface">Henüz kayıtlı senaryo yok</h3>
          <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Simülasyon ekranından senaryo kaydedebilirsiniz.</p>
        </div>
      `;
      return;
    }

    list.innerHTML = scenarios
      .map(
        (scenario) => `
          <div class="bg-surface rounded-xl p-card-padding shadow-soft-elevated flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-primary/30 transition-all group border-transparent border">
            <div class="flex gap-4 items-start w-full md:w-auto">
              <div class="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                <span class="material-symbols-outlined text-[24px]">view_timeline</span>
              </div>
              <div class="flex flex-col gap-1">
                <h3 class="font-title-sm text-title-sm text-on-surface group-hover:text-primary transition-colors">${escapeHtml(scenario.name)}</h3>
                <div class="flex items-center gap-3 text-on-surface-variant font-body-sm text-body-sm flex-wrap">
                  <span>${escapeHtml((scenario.created_at || "").slice(0, 10))}</span>
                  <span class="w-1 h-1 rounded-full bg-outline-variant"></span>
                  <span>${scenario.process_count || (scenario.processes || []).length || 0} Süreç</span>
                </div>
              </div>
            </div>
            <div class="flex flex-wrap md:flex-nowrap items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t border-outline-variant pt-4 md:border-t-0 md:pt-0">
              <span class="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full font-code-label text-code-label tracking-wide border border-secondary/20">${algorithmLabel(scenario.algorithm, scenario.quantum)}</span>
              <div class="flex items-center gap-2 shrink-0">
                <button class="p-2 rounded-lg text-error hover:bg-error-container hover:text-on-error-container transition-colors" data-scenario-delete="${scenario.id}" title="Sil" type="button"><span class="material-symbols-outlined">delete</span></button>
                <button class="px-4 py-2 rounded-lg text-primary font-title-sm text-title-sm hover:bg-surface-container transition-colors border border-transparent hover:border-outline-variant" data-scenario-detail="${scenario.id}" title="Detay" type="button">Detay</button>
                <button class="px-4 py-2 rounded-lg bg-primary text-on-primary font-title-sm text-title-sm hover:bg-primary-fixed-variant transition-colors flex items-center gap-2 shadow-sm" data-scenario-run="${scenario.id}" type="button"><span class="material-symbols-outlined text-[18px]">play_arrow</span>Tekrar Çalıştır</button>
              </div>
            </div>
          </div>
        `
      )
      .join("");
  }

  async function initUserPanel() {
    if (!document.title.includes("Kullanıcı Paneli")) {
      return;
    }
    if (!getToken()) {
      renderPanelLoginRequired();
      return;
    }
    try {
      const me = await api("/api/auth/me");
      storeUser(me.user);
      applyStoredProfileImage();
      updateProfileCardUser(me.user);
      const scenarioPayload = await api("/api/scenarios");
      const scenarioList = scenarioPayload.scenarios || [];
      const resultList = await fetchUserPanelResults(scenarioList);
      setPanelNumber("Kayıtlı Senaryolar", scenarioList.length);
      setPanelNumber("Toplam Simülasyon", resultList.length);
      setPanelHelperText("Toplam Simülasyon", resultList.length ? "Kayıtlı senaryolardan hesaplandı" : "Henüz simülasyon sonucu yok");
      setPanelHelperText("Kayıtlı Senaryolar", scenarioList.length ? "Senaryolarınız veritabanından yüklendi" : "Henüz kayıtlı senaryo yok");
      updateAverageCompletionMetric(resultList);
      renderAlgorithmDistribution(scenarioList);
      renderUserPanelActivities(scenarioList, resultList);
      setupAvatarUpload();
    } catch (error) {
      toast(error.message, "error");
    }
  }

  function setupAvatarUpload() {
    if (!document.title.includes("Kullanıcı Paneli") || document.querySelector("#avatarUploadInput")) {
      return;
    }
    const image = document.querySelector('img[alt*="Kullanıcı Profili"]');
    if (!image) {
      return;
    }

    const input = document.createElement("input");
    input.id = "avatarUploadInput";
    input.type = "file";
    input.accept = "image/png,image/jpeg,image/webp";
    input.style.display = "none";
    document.body.appendChild(input);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "mt-3 z-10 bg-surface-container-high text-primary hover:bg-surface-container-highest px-4 py-2 rounded-lg font-body-sm text-body-sm flex items-center gap-2 transition-colors";
    button.innerHTML = '<span class="material-symbols-outlined text-[18px]">photo_camera</span> Fotoğrafı Değiştir';
    image.insertAdjacentElement("afterend", button);

    const openPicker = (event) => {
      event.preventDefault();
      if (!getToken()) {
        toast("Profil fotoğrafı için giriş yapmalısınız.", "error");
        return;
      }
      input.click();
    };
    button.addEventListener("click", openPicker);
    image.addEventListener("click", openPicker);

    input.addEventListener("change", async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      if (file.size > 900_000) {
        toast("Profil resmi 900 KB altında olmalıdır.", "error");
        input.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const data = await api("/api/auth/me", {
            method: "PUT",
            body: { avatar_data: reader.result },
          });
          storeUser(data.user);
          applyStoredProfileImage();
          toast("Profil fotoğrafı güncellendi.");
        } catch (error) {
          toast(error.message, "error");
        } finally {
          input.value = "";
        }
      };
      reader.readAsDataURL(file);
    });
  }

  function renderPanelLoginRequired() {
    const grid = document.querySelector(".grid.grid-cols-1.md\\:grid-cols-12");
    if (!grid) return;
    grid.innerHTML = `
      <div class="md:col-span-12 bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-card-padding shadow-[0_4px_12px_rgba(55,48,163,0.04)]">
        <h3 class="font-title-sm text-title-sm text-on-surface">Kullanıcı paneli için giriş gerekli</h3>
        <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Simülasyon geçmişi, kayıtlı senaryolar ve kullanıcı bilgileri oturum açtıktan sonra backend üzerinden yüklenir.</p>
        <div class="flex gap-3 mt-4">
          <button class="bg-primary text-on-primary hover:bg-primary/90 px-4 py-2 rounded-lg font-body-sm text-body-sm transition-colors" type="button" onclick="window.location.href='/login'">Giriş Yap</button>
          <button class="bg-surface-container-high text-primary hover:bg-surface-container-highest px-4 py-2 rounded-lg font-body-sm text-body-sm transition-colors" type="button" onclick="window.location.href='/register'">Kayıt Ol</button>
        </div>
      </div>
    `;
  }

  function setPanelNumber(label, value) {
    const card = findPanelCard(label);
    const number = card && card.querySelector(".font-display-lg");
    if (number) number.textContent = value;
  }

  function findPanelCard(label) {
    const title = Array.from(document.querySelectorAll("h4")).find((item) => textOf(item).includes(label));
    return title ? title.closest("div.bg-surface-container-lowest") || title.closest("div") : null;
  }

  function setPanelMetric(label, html) {
    const card = findPanelCard(label);
    const number = card && card.querySelector(".font-display-lg");
    if (number) number.innerHTML = html;
  }

  function setPanelHelperText(label, value) {
    const card = findPanelCard(label);
    if (!card) return;
    const helper = Array.from(card.querySelectorAll(".font-body-sm.text-body-sm")).find((item) => !textOf(item).includes(label));
    if (helper) helper.textContent = value;
  }

  function formatNumber(value, digits) {
    const number = Number(value || 0);
    return number.toLocaleString("tr-TR", { maximumFractionDigits: digits == null ? 2 : digits });
  }

  function formatDateTime(value) {
    const date = new Date(value || "");
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleString("tr-TR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatShortDate(value) {
    const date = new Date(value || "");
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("tr-TR", { month: "short", year: "numeric" });
  }

  function updateProfileCardUser(user) {
    const image = document.querySelector('img[alt*="Kullanıcı Profili"]');
    const card = image && (image.closest("div.bg-surface-container-lowest") || image.closest("div"));
    if (!card) return;
    const name = card.querySelector("h3");
    if (name) {
      name.textContent = user.name || user.email || "Kullanıcı";
    }
    const roleLine = name && name.nextElementSibling;
    if (roleLine && roleLine.matches("p")) {
      roleLine.textContent = roleTitle(user);
    }
    const focusLabel = Array.from(card.querySelectorAll("p")).find((item) => textOf(item).includes("Çalışma Alanı"));
    if (focusLabel && focusLabel.nextElementSibling) {
      focusLabel.nextElementSibling.textContent = roleFocusArea(user);
    }
    const registrationLabel = Array.from(card.querySelectorAll("p")).find((item) => textOf(item).includes("Kayıt Tarihi"));
    if (registrationLabel && registrationLabel.nextElementSibling) {
      registrationLabel.nextElementSibling.textContent = formatShortDate(user.created_at);
    }
  }

  async function fetchUserPanelResults(scenarios) {
    const lists = await Promise.all(
      scenarios.map(async (scenario) => {
        try {
          const data = await api(`/api/scenarios/${scenario.id}/results`);
          return (data.results || []).map((result) => ({
            scenario_name: scenario.name,
            process_count: scenario.process_count || 0,
            ...result,
          }));
        } catch (_error) {
          return [];
        }
      })
    );
    return lists.flat();
  }

  function updateAverageCompletionMetric(results) {
    const totals = results
      .map((item) => item && item.result && item.result.metrics ? Number(item.result.metrics.total_time || 0) : 0)
      .filter((value) => Number.isFinite(value) && value > 0);
    const average = totals.length ? totals.reduce((sum, value) => sum + value, 0) / totals.length : 0;
    const max = totals.length ? Math.max(...totals) : 1;
    setPanelMetric("Ort. Tamamlanma", `${formatNumber(average)}<span class="text-title-sm text-on-surface-variant ml-1">ms</span>`);
    const card = findPanelCard("Ort. Tamamlanma");
    const bar = card && card.querySelector(".h-full.bg-primary");
    if (bar) {
      bar.style.width = totals.length ? `${Math.max(4, Math.min(100, (average / max) * 100))}%` : "0%";
    }
  }

  function renderAlgorithmDistribution(scenarios) {
    const card = findPanelCard("Algoritma Dağılımı");
    if (!card) return;
    const counts = scenarios.reduce((acc, scenario) => {
      const key = scenario.algorithm || "fcfs";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    setPanelHelperText("Kayıtlı Senaryolar", entries.length ? `En çok ${algorithmLabel(entries[0][0])} algoritması kullanıldı` : "Henüz kayıtlı senaryo yok");

    let chart = card.querySelector("[data-panel-algorithm-distribution]");
    if (!chart) {
      chart = Array.from(card.querySelectorAll("div")).find((item) => item.querySelector(".rounded-t-sm"));
      if (!chart) {
        chart = document.createElement("div");
        card.appendChild(chart);
      }
      chart.dataset.panelAlgorithmDistribution = "true";
    }

    if (!entries.length) {
      chart.className = "h-16 flex items-center text-on-surface-variant font-body-sm text-body-sm";
      chart.innerHTML = "Henüz kayıtlı senaryo yok.";
      return;
    }

    const max = Math.max(...entries.map((entry) => entry[1]));
    chart.className = "flex gap-2";
    chart.innerHTML = entries
      .map(([algorithm, count], index) => {
        const height = Math.max(16, Math.round((count / max) * 100));
        const barColors = ["bg-primary", "bg-secondary-container", "bg-surface-tint", "bg-inverse-primary"];
        return `
          <div class="flex-1 flex flex-col justify-end gap-1 items-center h-16">
            <div class="w-full ${barColors[index % barColors.length]} rounded-t-sm" style="height:${height}%"></div>
            <span class="font-code-label text-code-label text-on-surface-variant text-[10px]">${escapeHtml(algorithmLabel(algorithm))}</span>
          </div>
        `;
      })
      .join("");
  }

  function renderUserPanelActivities(scenarios, results) {
    const title = Array.from(document.querySelectorAll("h3")).find((item) => textOf(item).includes("Son Aktiviteler"));
    const card = title && (title.closest("div.bg-surface-container-lowest") || title.closest("div"));
    if (!card) return;
    let rows = card.querySelector("[data-panel-activities]");
    if (!rows) {
      rows = Array.from(card.children).find((child) => child.classList.contains("flex") && child.classList.contains("flex-col"));
      if (!rows) {
        rows = document.createElement("div");
        rows.className = "flex flex-col";
        card.appendChild(rows);
      }
      rows.dataset.panelActivities = "true";
    }

    const scenarioEvents = scenarios.map((scenario) => ({
      type: "scenario",
      id: scenario.id,
      created_at: scenario.created_at,
      title: "Senaryo Kaydedildi",
      subtitle: `İsim: ${scenario.name}`,
      badge: `SCN-${scenario.id}`,
      icon: "save",
    }));
    const resultEvents = results.map((result) => ({
      type: "result",
      id: result.id,
      created_at: result.created_at,
      title: `${algorithmLabel(result.algorithm, result.quantum)} Simülasyonu Çalıştırıldı`,
      subtitle: `Senaryo: ${result.scenario_name || "-"}`,
      badge: `SIM-${result.id}`,
      icon: "play_arrow",
    }));
    const events = scenarioEvents
      .concat(resultEvents)
      .sort((a, b) => (Date.parse(b.created_at || "") || 0) - (Date.parse(a.created_at || "") || 0))
      .slice(0, 5);

    if (!events.length) {
      rows.innerHTML = `
        <div class="p-6 text-on-surface-variant font-body-sm text-body-sm">
          Henüz aktivite yok. Bir simülasyon çalıştırıp senaryo kaydettiğinizde burada görünür.
        </div>
      `;
      return;
    }

    rows.innerHTML = events
      .map(
        (event, index) => `
          <div class="p-4 ${index < events.length - 1 ? "border-b border-outline-variant/20" : ""} hover:bg-surface-container-lowest transition-colors flex items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                <span class="material-symbols-outlined">${event.icon}</span>
              </div>
              <div>
                <h5 class="font-body-base text-body-base text-on-surface font-medium">${escapeHtml(event.title)}</h5>
                <p class="font-body-sm text-body-sm text-on-surface-variant">${escapeHtml(event.subtitle)}</p>
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="font-body-sm text-body-sm text-on-surface-variant">${formatDateTime(event.created_at)}</div>
              <span class="inline-block px-2 py-1 mt-1 bg-surface-container rounded-full font-code-label text-[11px] text-primary">${escapeHtml(event.badge)}</span>
            </div>
          </div>
        `
      )
      .join("");
  }

  async function initScenarioDetail() {
    if (!window.location.pathname.includes("scenario-detail")) {
      return;
    }
    if (!getToken()) {
      renderScenarioDetailLoginRequired();
      return;
    }
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) return;
    try {
      const [scenarioPayload, resultsPayload] = await Promise.all([
        api(`/api/scenarios/${id}`),
        api(`/api/scenarios/${id}/results`),
      ]);
      renderScenarioDetailPage(scenarioPayload.scenario, resultsPayload.results || []);
    } catch (error) {
      toast(error.message, "error");
    }
  }

  function renderScenarioDetailLoginRequired() {
    const main = document.querySelector("main");
    if (!main) return;
    main.innerHTML = `
      <section class="bg-surface-container-lowest border border-outline-variant rounded-xl p-card-padding shadow-level-1">
        <h1 class="font-headline-md text-headline-md text-on-surface">Senaryo detayı için giriş gerekli</h1>
        <p class="font-body-sm text-body-sm text-on-surface-variant mt-2">Kayıtlı süreçleri ve eski sonuçları görüntülemek için oturum açın.</p>
        <button class="mt-4 bg-primary text-on-primary rounded-lg px-4 py-2 font-title-sm text-title-sm" type="button" onclick="window.location.href='/login'">Giriş Yap</button>
      </section>
    `;
  }

  function renderScenarioDetailPage(scenario, results) {
    const main = document.querySelector("main");
    if (!main) return;
    const processes = scenario.processes || [];
    const latest = results[0] || null;
    main.className = "flex-1 md:ml-[280px] pt-16 md:pt-0 p-container-margin min-h-screen overflow-y-auto bg-background";
    main.innerHTML = `
      <header class="flex flex-col xl:flex-row xl:items-end justify-between gap-4 mb-section-gap">
        <div>
          <button class="text-primary font-body-sm text-body-sm inline-flex items-center gap-1 mb-4" type="button" onclick="window.location.href='/scenarios'">
            <span class="material-symbols-outlined text-[18px]">arrow_back</span>
            Senaryolara dön
          </button>
          <h1 class="font-display-lg text-display-lg text-on-surface">${escapeHtml(scenario.name || "Senaryo Detayı")}</h1>
          <p class="font-body-base text-body-base text-on-surface-variant mt-2 max-w-3xl">${escapeHtml(scenario.description || "Açıklama eklenmemiş.")}</p>
        </div>
        <div class="flex flex-wrap gap-3">
          <button class="bg-surface-container-high text-primary hover:bg-surface-container-highest px-4 py-2 rounded-lg font-title-sm text-title-sm flex items-center gap-2 transition-colors" data-detail-compare="${scenario.id}" type="button">
            <span class="material-symbols-outlined">analytics</span>
            Karşılaştırma Yap
          </button>
          <button class="bg-primary text-on-primary hover:bg-primary/90 px-4 py-2 rounded-lg font-title-sm text-title-sm flex items-center gap-2 transition-colors shadow-sm" data-detail-run="${scenario.id}" type="button">
            <span class="material-symbols-outlined">play_arrow</span>
            Tekrar Çalıştır
          </button>
        </div>
      </header>

      <section class="grid grid-cols-1 md:grid-cols-4 gap-gutter mb-section-gap">
        ${scenarioMetricCard("Algoritma", algorithmLabel(scenario.algorithm, scenario.quantum), "developer_board")}
        ${scenarioMetricCard("Süreç Sayısı", String(processes.length), "view_list")}
        ${scenarioMetricCard("Kayıt Tarihi", formatDateTime(scenario.created_at), "calendar_today")}
        ${scenarioMetricCard("Sonuç Geçmişi", String(results.length), "history")}
      </section>

      <section class="grid grid-cols-1 xl:grid-cols-12 gap-gutter mb-section-gap">
        <div class="xl:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-level-1 overflow-hidden">
          <div class="p-card-padding border-b border-outline-variant bg-surface-container-low/50">
            <h2 class="font-title-sm text-title-sm text-on-surface flex items-center gap-2">
              <span class="material-symbols-outlined text-primary">table_chart</span>
              Kayıtlı Süreçler
            </h2>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-surface-container-low font-code-label text-code-label text-on-surface-variant uppercase tracking-wider">
                  <th class="p-4 py-3">PID</th>
                  <th class="p-4 py-3">Varış</th>
                  <th class="p-4 py-3">Burst</th>
                  <th class="p-4 py-3">Öncelik</th>
                </tr>
              </thead>
              <tbody class="font-body-sm text-body-sm divide-y divide-surface-container-high">
                ${scenarioProcessRows(processes)}
              </tbody>
            </table>
          </div>
        </div>
        <div class="xl:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-level-1 overflow-hidden">
          <div class="p-card-padding border-b border-outline-variant bg-surface-container-low/50 flex items-center justify-between gap-4">
            <h2 class="font-title-sm text-title-sm text-on-surface flex items-center gap-2">
              <span class="material-symbols-outlined text-primary">history</span>
              Eski Simülasyon Sonuçları
            </h2>
            <span class="font-code-label text-code-label text-on-surface-variant">${results.length} kayıt</span>
          </div>
          <div class="divide-y divide-outline-variant/40" data-scenario-results-list>
            ${scenarioResultHistoryRows(results)}
          </div>
        </div>
      </section>

      <section data-scenario-latest-result class="mb-section-gap">
        ${latest ? scenarioLatestResultMarkup(latest) : scenarioNoResultMarkup()}
      </section>
    `;

    main.addEventListener("click", async (event) => {
      const runButton = event.target.closest("[data-detail-run]");
      const compareButton = event.target.closest("[data-detail-compare]");
      const openResultButton = event.target.closest("[data-detail-result-index]");
      if (runButton) {
        event.preventDefault();
        try {
          runButton.disabled = true;
          const data = await api(`/api/scenarios/${scenario.id}/run`, { method: "POST", body: {} });
          saveJson(LAST_RESULT_KEY, data.result);
          window.location.href = "/results";
        } catch (error) {
          toast(error.message, "error");
          runButton.disabled = false;
        }
      } else if (compareButton) {
        event.preventDefault();
        window.location.href = `/comparison?scenario_id=${scenario.id}`;
      } else if (openResultButton) {
        event.preventDefault();
        const record = results[Number(openResultButton.dataset.detailResultIndex)];
        if (!record) return;
        if (record.algorithm === "compare" || (record.result && record.result.summary)) {
          saveJson(LAST_COMPARISON_KEY, record.result);
          window.location.href = `/comparison?scenario_id=${scenario.id}`;
        } else {
          saveJson(LAST_RESULT_KEY, record.result);
          window.location.href = "/results";
        }
      }
    });
  }

  function scenarioMetricCard(label, value, icon) {
    return `
      <div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-card-padding shadow-level-1">
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="font-body-sm text-body-sm text-on-surface-variant">${escapeHtml(label)}</p>
            <p class="font-title-sm text-title-sm text-on-surface mt-2">${escapeHtml(value || "-")}</p>
          </div>
          <span class="material-symbols-outlined text-primary bg-primary-fixed p-2 rounded-lg">${icon}</span>
        </div>
      </div>
    `;
  }

  function scenarioProcessRows(processes) {
    if (!processes.length) {
      return `<tr><td class="p-6 text-center text-on-surface-variant" colspan="4">Bu senaryoda süreç yok.</td></tr>`;
    }
    return processes
      .map(
        (process) => `
          <tr class="hover:bg-surface-container-lowest transition-colors">
            <td class="p-4 font-code-label text-primary">${escapeHtml(process.pid)}</td>
            <td class="p-4 text-on-surface-variant">${process.arrival_time}</td>
            <td class="p-4 text-on-surface-variant">${process.burst_time}</td>
            <td class="p-4 text-on-surface-variant">${process.priority}</td>
          </tr>
        `
      )
      .join("");
  }

  function scenarioResultHistoryRows(results) {
    if (!results.length) {
      return `
        <div class="p-6 text-on-surface-variant font-body-sm text-body-sm">
          Henüz kayıtlı sonuç yok. Tekrar çalıştır butonu ile bu senaryo için sonuç üretilebilir.
        </div>
      `;
    }
    return results
      .map((record, index) => {
        const result = record.result || {};
        const metrics = result.metrics || {};
        const isComparison = record.algorithm === "compare" || !!result.summary;
        const title = isComparison ? "Algoritma Karşılaştırması" : algorithmLabel(record.algorithm, record.quantum);
        const meta = isComparison
          ? `${(result.summary || []).length} algoritma karşılaştırıldı`
          : `Toplam süre: ${metrics.total_time || 0} ms`;
        return `
          <div class="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 class="font-title-sm text-title-sm text-on-surface">${escapeHtml(title)}</h3>
              <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">${escapeHtml(formatDateTime(record.created_at))} · ${escapeHtml(meta)}</p>
            </div>
            <button class="px-4 py-2 rounded-lg text-primary font-title-sm text-title-sm hover:bg-surface-container transition-colors border border-outline-variant" data-detail-result-index="${index}" type="button">
              ${isComparison ? "Karşılaştırmayı Aç" : "Sonucu Aç"}
            </button>
          </div>
        `;
      })
      .join("");
  }

  function scenarioNoResultMarkup() {
    return `
      <div class="bg-surface-container-lowest border border-dashed border-outline-variant rounded-xl p-card-padding text-center">
        <span class="material-symbols-outlined text-primary text-4xl">play_circle</span>
        <h2 class="font-title-sm text-title-sm text-on-surface mt-3">Henüz sonuç üretilmedi</h2>
        <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Bu senaryoyu tekrar çalıştırdığınızda Gantt şeması ve metrikler burada görünür.</p>
      </div>
    `;
  }

  function scenarioLatestResultMarkup(record) {
    const result = record.result || {};
    if (record.algorithm === "compare" || result.summary) {
      return `
        <div class="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-level-1 overflow-hidden">
          <div class="p-card-padding border-b border-outline-variant bg-surface-container-low/50">
            <h2 class="font-title-sm text-title-sm text-on-surface flex items-center gap-2">
              <span class="material-symbols-outlined text-primary">analytics</span>
              Son Karşılaştırma Özeti
            </h2>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-surface-container-low font-code-label text-code-label text-on-surface-variant uppercase tracking-wider">
                  <th class="p-4 py-3">Algoritma</th>
                  <th class="p-4 py-3">Ort. Bekleme</th>
                  <th class="p-4 py-3">Ort. Dönüş</th>
                  <th class="p-4 py-3">Ort. Yanıt</th>
                  <th class="p-4 py-3">CPU</th>
                </tr>
              </thead>
              <tbody>${miniComparisonRows(result.summary || [])}</tbody>
            </table>
          </div>
        </div>
      `;
    }

    const metrics = result.metrics || {};
    return `
      <div class="flex flex-col gap-gutter">
        <section class="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-level-1 p-card-padding">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h2 class="font-title-sm text-title-sm text-on-surface flex items-center gap-2">
              <span class="material-symbols-outlined text-primary">view_timeline</span>
              Son Gantt Şeması
            </h2>
            <span class="px-2 py-1 bg-surface-container-high rounded-full font-code-label text-code-label text-primary">${escapeHtml(algorithmLabel(record.algorithm, record.quantum))}</span>
          </div>
          ${ganttMarkup(result)}
        </section>
        <section class="grid grid-cols-1 md:grid-cols-4 gap-gutter">
          ${scenarioMetricCard("Ort. Bekleme", `${formatNumber(metrics.average_waiting_time)} ms`, "hourglass_empty")}
          ${scenarioMetricCard("Ort. Dönüş", `${formatNumber(metrics.average_turnaround_time)} ms`, "rotate_right")}
          ${scenarioMetricCard("Ort. Yanıt", `${formatNumber(metrics.average_response_time)} ms`, "speed")}
          ${scenarioMetricCard("CPU Kullanımı", `%${formatNumber(metrics.cpu_utilization, 1)}`, "memory")}
        </section>
        <section class="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-level-1 overflow-hidden">
          <div class="p-card-padding border-b border-outline-variant bg-surface-container-low/50">
            <h2 class="font-title-sm text-title-sm text-on-surface flex items-center gap-2">
              <span class="material-symbols-outlined text-primary">table_chart</span>
              Sonuç Tablosu
            </h2>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-surface-container-low font-code-label text-code-label text-on-surface-variant uppercase tracking-wider">
                  <th class="p-4 py-3">PID</th>
                  <th class="p-4 py-3">Varış</th>
                  <th class="p-4 py-3">Burst</th>
                  <th class="p-4 py-3">Öncelik</th>
                  <th class="p-4 py-3">Tamamlanma</th>
                  <th class="p-4 py-3">Bekleme</th>
                  <th class="p-4 py-3">Dönüş</th>
                  <th class="p-4 py-3">Yanıt</th>
                </tr>
              </thead>
              <tbody>${scenarioResultRows(result.processes || [])}</tbody>
            </table>
          </div>
        </section>
      </div>
    `;
  }

  function ganttMarkup(result) {
    const timeline = result.timeline || [];
    if (!timeline.length) {
      return `<div class="rounded-lg border border-dashed border-outline-variant p-6 text-on-surface-variant">Gantt verisi yok.</div>`;
    }
    const legend = Array.from(new Set(timeline.map((item) => item.pid)));
    return `
      <div class="flex flex-wrap gap-4 font-body-sm text-body-sm mb-8">
        ${legend.map((pid) => `<div class="flex items-center gap-1"><span class="w-3 h-3 rounded-full" style="background:${processColor(pid)}"></span>${escapeHtml(pid)}</div>`).join("")}
      </div>
      <div class="relative pt-8 pb-4">
        <div class="flex h-12 rounded-lg overflow-hidden border border-outline-variant/30">
          ${timeline
            .map((item, index) => {
              const textColor = item.pid === "IDLE" ? "text-on-surface-variant" : "text-white";
              return `
                <div class="flex items-center justify-center inner-glow ${index < timeline.length - 1 ? "border-r border-white/20" : ""} relative" style="flex:${item.duration} 1 0;background:${processColor(item.pid)}">
                  <span class="font-code-label text-code-label ${textColor}">${escapeHtml(item.pid)}</span>
                  <div class="absolute -top-6 left-0 text-xs text-on-surface-variant font-code-label">${item.start}</div>
                  ${index === timeline.length - 1 ? `<div class="absolute -top-6 right-0 text-xs text-on-surface-variant font-code-label">${item.end}</div>` : ""}
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  function scenarioResultRows(processes) {
    if (!processes.length) {
      return `<tr><td class="p-6 text-center text-on-surface-variant" colspan="8">Sonuç satırı yok.</td></tr>`;
    }
    return processes
      .map(
        (process) => `
          <tr class="hover:bg-surface-container-lowest transition-colors">
            <td class="p-4 font-code-label text-primary">${escapeHtml(process.pid)}</td>
            <td class="p-4 text-on-surface-variant">${process.arrival_time}</td>
            <td class="p-4 text-on-surface-variant">${process.burst_time}</td>
            <td class="p-4 text-on-surface-variant">${process.priority}</td>
            <td class="p-4 text-on-surface-variant">${process.completion_time}</td>
            <td class="p-4 text-on-surface-variant">${process.waiting_time}</td>
            <td class="p-4 text-on-surface-variant">${process.turnaround_time}</td>
            <td class="p-4 text-on-surface-variant">${process.response_time}</td>
          </tr>
        `
      )
      .join("");
  }

  function miniComparisonRows(summary) {
    if (!summary.length) {
      return `<tr><td class="p-6 text-center text-on-surface-variant" colspan="5">Karşılaştırma satırı yok.</td></tr>`;
    }
    return summary
      .map(
        (item) => `
          <tr class="hover:bg-surface-container-lowest transition-colors">
            <td class="p-4 font-code-label text-primary">${escapeHtml(comparisonDisplayName(item))}</td>
            <td class="p-4 text-on-surface-variant">${item.average_waiting_time}</td>
            <td class="p-4 text-on-surface-variant">${item.average_turnaround_time}</td>
            <td class="p-4 text-on-surface-variant">${item.average_response_time}</td>
            <td class="p-4 text-on-surface-variant">%${formatNumber(item.cpu_utilization, 1)}</td>
          </tr>
        `
      )
      .join("");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  ready(async () => {
    try {
      initTheme();
      normalizeDesktopSidebar();
      normalizeMainOffset();
      skipLoginWhenRemembered();
      ensureGuestLoginAction();
      ensureVerificationField();
      wireNavigation();
      wireTopbarActions();
      ensureThemeToggle();
      ensureHomeSampleAction();
      applyStoredProfileImage();
      setupPasswordVisibilityToggles();
      wireAuthForms();
      wireFeedbackForm();
      initSimulationPage();
      await initSampleSimulationPage();
      initResultsPage();
      await initComparisonPage();
      await initScenariosPage();
      await initUserPanel();
      await initScenarioDetail();
    } finally {
      finishBackendLoading();
    }
  });
})();
