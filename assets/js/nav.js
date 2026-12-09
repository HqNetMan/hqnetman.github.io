/* ============================================================
   HqNetMan — shared UI behaviors (all pages)
   · scroll progress bar (auto-injected)
   · mobile drawer menu (backdrop + Esc + scroll lock)
   · reveal-on-scroll, works with SPA re-renders (MutationObserver)
   · honours prefers-reduced-motion
   No dependencies. Loaded by every page.
   ============================================================ */
"use strict";

(function () {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- scroll progress ---------- */
  let bar = document.querySelector(".scroll-progress");
  if (!bar) {
    bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.prepend(bar);
  }
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile drawer ---------- */
  // backdrop (created once, shared by every topbar on the page)
  let backdrop = document.querySelector(".nav-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.className = "nav-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    document.body.appendChild(backdrop);
  }

  function closeDrawers() {
    document.querySelectorAll(".topbar.nav-open").forEach((bar) => {
      bar.classList.remove("nav-open");
      const b = bar.querySelector(".nav-burger");
      if (b) b.setAttribute("aria-expanded", "false");
    });
    document.body.classList.remove("drawer-open");
  }

  document.querySelectorAll(".nav-burger").forEach((btn) => {
    const barEl = btn.closest(".topbar");
    if (!barEl) return;
    btn.addEventListener("click", () => {
      const open = barEl.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("drawer-open", open);
    });
    barEl.querySelectorAll(".topnav a, .topnav button").forEach((el) =>
      el.addEventListener("click", closeDrawers));
  });

  backdrop.addEventListener("click", closeDrawers);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawers();
  });
  // any nav link click closes (event delegation — covers SPA re-renders)
  document.addEventListener("click", (e) => {
    if (e.target.closest(".topnav a")) closeDrawers();
  });

  /* ---------- reveal on scroll ---------- */
  if (reduced || !("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        io.unobserve(en.target);
      }
    }
  }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });

  const GRID_SEL = ".grid, .svc-grid, .cc-grid, .feat-grid, .proj-grid, .pop-grid";
  let scanTimer;

  const SKIP_SEL =
    ".bg-fx, .bg-grid, .scroll-progress, .topbar, .footer, .toast, .nav-backdrop, script, link, style, #hqsub-overlay";

  function scan() {
    const $app = document.getElementById("app");
    const root = $app || document.body;
    root.querySelectorAll(":scope > *").forEach((el) => {
      if (el.classList.contains("rv") || el.classList.contains("toast")) return;
      if (el.matches(SKIP_SEL)) return;
      el.classList.add("rv");
      io.observe(el);
    });
    root.querySelectorAll(GRID_SEL).forEach((grid) => {
      if (grid.dataset.rvDone) return;
      grid.dataset.rvDone = "1";
      [...grid.children].slice(0, 14).forEach((card, i) => {
        card.classList.add("rv");
        card.style.transitionDelay = Math.min(i * 45, 420) + "ms";
        io.observe(card);
      });
    });
  }

  function queueScan() {
    clearTimeout(scanTimer);
    scanTimer = setTimeout(scan, 80);
  }

  const mo = new MutationObserver(queueScan);
  mo.observe(document.body, { childList: true, subtree: true });
  queueScan();

  window.addEventListener("hq:lang", queueScan);
})();
