/* ServiceNetDB SPA — vanilla JS, hash routing, no build step. */
"use strict";

const STATE = { q: "", cat: null, sort: "name" };
const $app = document.getElementById("app");
const mem = {}; // in-memory response cache
const t = (...a) => I18N.t(...a);
const fdate = (...a) => I18N.fmtDate(...a);

/* ---------------- utils ---------------- */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const faNum = (s) => String(s).replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
const norm = (s) => faNum(String(s || "").toLowerCase()).replace(/\s+/g, " ").trim();

async function jget(url) {
  if (mem[url]) return mem[url];
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  mem[url] = await r.json();
  return mem[url];
}

let toastTimer;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 1600);
}

async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    document.execCommand("copy"); ta.remove();
  }
  toast(t("toast_copied"));
  if (btn) {
    btn.classList.add("done");
    setTimeout(() => btn.classList.remove("done"), 1300);
  }
}

const COPY_SVG = `<svg class="ico-copy" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

function copyBtn(text, titleKey = "copy") {
  const title = t(titleKey);
  return `<button class="copy-btn" data-copy="${esc(text)}" title="${title}" aria-label="${title}">${COPY_SVG}</button>`;
}

function addServiceLink(txtKey) {
  return `<button type="button" class="linklike" data-hqopen="service">${t(txtKey)}</button>`;
}

const PENCIL_SVG = `<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M4 20h4L19.5 8.5a2.12 2.12 0 0 0-3-3L5 17l-1 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m13.5 6.5 3 3" stroke="currentColor" stroke-width="1.8"/></svg>`;

/* ---------------- data loading ---------------- */
let INDEX = null;

async function loadIndex() {
  if (INDEX) return INDEX;
  const idx = await jget("data/services.json");
  INDEX = idx;
  return INDEX;
}

function matches(s) {
  const q = norm(STATE.q);
  if (STATE.cat && s.category !== STATE.cat) return false;
  if (!q) return true;
  const hay = norm([s.name, s.slug, s.summary, ...(s.domains || [])].join(" "));
  return q.split(" ").every((tok) => hay.includes(tok));
}

function sortSvcs(list) {
  const arr = [...list];
  if (STATE.sort === "cidrs") arr.sort((a, b) => b.cidr_count - a.cidr_count);
  else if (STATE.sort === "domains") arr.sort((a, b) => b.domain_count - a.domain_count);
  else arr.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  return arr;
}

function statusInfo(code) {
  const dict = { official: "mint", partial: "amber", "domains-only": "cyan" };
  const key = `status_${code}`;
  return { label: I18N.t(key), dot: dict[code] || "gray" };
}

function catColor(cat) {
  return `var(--svc-c-${cat}, var(--mint))`;
}

/* ---------------- views ---------------- */
const FEAT_SVGS = {
  1: '<rect x="3" y="5" width="18" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 9h18" stroke="currentColor" stroke-width="1.8"/>',
  2: '<path d="M12 3v3m0 12v3m-9-9h3m12 0h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  3: '<rect x="8" y="8" width="11" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10" fill="none" stroke="currentColor" stroke-width="2"/>',
  4: '<path d="M8 9l-4 3 4 3m8-6 4 3-4 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 6l-2 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  5: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
};

function featureCards() {
  return [1, 2, 3, 4, 5].map((i) => `
    <div class="feat-card">
      <div class="feat-ico f${i}">
        <svg viewBox="0 0 24 24" aria-hidden="true">${FEAT_SVGS[i]}</svg>
      </div>
      <h4>${t(`feat${i}_t`)}</h4>
      <p>${t(`feat${i}_d`)}</p>
    </div>`).join("");
}

function cardHTML(s) {
  const st = statusInfo(s.status);
  const letter = esc((s.name || "?")[0]);
  const color = catColor(s.category);
  return `<article class="svc-card" data-slug="${esc(s.slug)}" tabindex="0" role="link" aria-label="${esc(s.name)}" style="--svc:${color}">
    <div class="svc-avatar">${letter}</div>
    <div style="flex:1;min-width:0">
      <h3>${esc(s.name)}</h3>
      <p class="sum">${esc(s.summary || "")}</p>
      <div class="svc-meta">
        <span class="st ${esc(s.status)}">${st.label}</span>
        <span class="pill">${s.cidr_count} CIDR</span>
        <span class="pill">${s.domain_count} dom</span>
        <span>${t(`cat_${s.category}`) || esc(s.category)}</span>
      </div>
    </div>
  </article>`;
}

function renderHome() {
  const list = sortSvcs(INDEX.services.filter(matches));
  const cats = [...new Set(INDEX.services.map((s) => s.category))];
  const st = INDEX.stats || {};
  const gen = INDEX.generated_at;

  $app.innerHTML = `
    <div class="hero">
      <div class="kicker">${t("hero_kicker")}</div>
      <h1>${t("hero_html")}</h1>
      <p class="lead">${t("hero_lead")}</p>
      <div class="stats-row">
        <span class="stat-chip"><span class="num">${st.services ?? INDEX.services.length}</span><span class="lbl">${t("stat_services")}</span></span>
        <span class="stat-chip"><span class="num">${(st.cidrs ?? 0).toLocaleString("en")}</span><span class="lbl">${t("stat_cidrs")}</span></span>
        <span class="stat-chip"><span class="num">${(st.domains ?? 0).toLocaleString("en")}</span><span class="lbl">${t("stat_domains")}</span></span>
        ${gen ? `<span class="stat-chip updated"><span class="num">${t("stat_updated", { d: fdate(gen) })}</span></span>` : ""}
      </div>
    </div>

    <div class="feat-grid">${featureCards()}</div>

    <div class="mission">
      <div class="mission-badge">
        <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="var(--surface-2)"/>
          <circle cx="11" cy="16" r="3.2" fill="var(--mint)"/>
          <circle cx="21" cy="16" r="3.2" fill="var(--cyan)"/>
          <path d="M11 16h7" stroke="var(--border-strong)" stroke-width="2.2"/>
        </svg>
      </div>
      <div>
        <b>${t("mission_t")}</b>
        <p>${t("mission_d")} <a href="../" title="${t("mission_link")}">${t("mission_link")}</a></p>
      </div>
    </div>

    <div class="filterbar" role="toolbar" aria-label="${t("search_ph")}">
      <button class="chip ${!STATE.cat ? "on" : ""}" data-cat="">${t("filter_all")}</button>
      ${cats.map((c) => `<button class="chip ${STATE.cat === c ? "on" : ""}" data-cat="${esc(c)}">${t(`cat_${c}`) || esc(c)}</button>`).join("")}
      <span class="chip-sep"></span>
      <select class="sortsel" id="sortsel" aria-label="${t("sort_name")}">
        <option value="name" ${STATE.sort === "name" ? "selected" : ""}>${t("sort_name")}</option>
        <option value="cidrs" ${STATE.sort === "cidrs" ? "selected" : ""}>${t("sort_cidrs")}</option>
        <option value="domains" ${STATE.sort === "domains" ? "selected" : ""}>${t("sort_domains")}</option>
      </select>
    </div>
    <div class="result-line">${t("results_n", { n: list.length })}</div>
    <div class="svc-grid">
      ${list.length ? list.map(cardHTML).join("") : `<div class="empty"><div class="big">🔎</div>${t("empty_q")} ${addServiceLink("empty_q_link")}.</div>`}
    </div>`;

  bindHomeEvents();
}

function bindHomeEvents() {
  $app.querySelectorAll(".chip[data-cat]").forEach((b) =>
    b.addEventListener("click", () => { STATE.cat = b.dataset.cat || null; renderHome(); }));
  const sel = document.getElementById("sortsel");
  sel?.addEventListener("change", () => { STATE.sort = sel.value; renderHome(); });
  $app.querySelectorAll(".svc-card").forEach((c) => {
    const go = () => (location.hash = `#/s/${c.dataset.slug}`);
    c.addEventListener("click", go);
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  bindCopy();
}

/* ---------------- detail ---------------- */
function netKind(kind) {
  return kind === "official" ? t("kind_official") : kind === "derived" ? t("kind_derived") : t("kind_community");
}

function domKind(kind) {
  return kind === "cdn" ? t("dom_cdn") : kind === "community" ? t("dom_community") : t("dom_service");
}

function detailHTML(s) {
  const st = statusInfo(s.status);
  const color = catColor(s.category);

  const networks = (s.networks || []).map((n) => {
    const all4 = (n.cidrs_v4 || []).join("\n");
    const all6 = (n.cidrs_v6 || []).join("\n");
    const ncidr = (n.cidrs_v4 || []).length + (n.cidrs_v6 || []).length;
    const cidrs = [...(n.cidrs_v4 || []), ...(n.cidrs_v6 || [])]
      .map((c) => `<span class="cidr">${esc(c)}${copyBtn(c, "copy_cidr")}</span>`).join("");
    return `<div class="net-card">
      <div class="net-head">
        ${n.asn ? `<span class="asn-badge">${esc(n.asn)}</span>` : ""}
        <span class="org">${esc(n.label || n.org)}</span>
        <span class="kind-tag ${esc(n.kind)}">${netKind(n.kind)}</span>
        <span class="cidr-count">${t("net_n", { n: ncidr })}</span>
      </div>
      <div class="cidr-list">${cidrs || "—"}</div>
      ${all4 ? `<button class="btn-copy-all" data-copy="${esc(all4)}">${t("copy_all_v4")}</button>` : ""}
      ${all6 ? `<button class="btn-copy-all" data-copy="${esc(all6)}">${t("copy_all_v6")}</button>` : ""}
    </div>`;
  }).join("");

  const domains = (s.domains || []).map((d) =>
    `<span class="domain-chip">${esc(d.host)}${copyBtn(d.host, "copy")}<span class="k">${domKind(d.kind)}</span></span>`
  ).join("");

  const sources = (s.sources || []).filter((x) => x.url).map((x) =>
    `<span>${t("src_prefix")} <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.type)}</a></span>`).join("");

  return `
    <div class="crumb"><a href="#/">${t("crumb_home")}</a> / ${esc(s.name)}</div>
    <div class="detail-hero">
      <div class="ph-bg"></div>
      <div class="in">
        <div class="svc-poster" style="--svc:${color}">${esc((s.name || "?")[0])}</div>
        <div>
          <h2>${esc(s.name)}</h2>
          <div class="idline">
            <span class="status-pill ${esc(s.status)}"><span class="dot ${st.dot}"></span>${st.label}</span>
            <span class="cat-chip" style="--svc:${color}">${t(`cat_${s.category}`) || esc(s.category)}</span>
            <span class="id-chip">${s.cidr_count ?? s.counts?.cidr_count ?? 0} CIDR</span>
            <span class="id-chip">${s.domain_count ?? s.counts?.domain_count ?? 0} ${t("stat_domains")}</span>
          </div>
          <button type="button" class="btn-edit-game" id="btn-correct">${PENCIL_SVG}<span>${t("edit_link")}</span></button>
        </div>
      </div>
    </div>
    ${s.summary ? `<p class="desc">${esc(s.summary)}</p>` : ""}

    <section class="block">
      <h3>${t("blk_net_t")} <span class="n">${t("blk_net_n", { n: (s.networks || []).length })}</span></h3>
      <p class="sub">${t("blk_net_sub")}</p>
      ${networks || `<div class="note-box">${t("no_cidr")} ${addServiceLink("add_link")}</div>`}
      ${s.cidr_count ? `<a class="btn-edit-game" style="margin-top:2px" href="data/services/${esc(s.slug)}.txt" download="${esc(s.slug)}.txt">⬇ <span>${t("download_txt")}</span></a>
        <p class="sub" style="margin-top:8px">${t("download_txt_note")}</p>` : ""}
    </section>

    ${domains ? `<section class="block">
      <h3>${t("blk_dom_t")} <span class="n">${t("blk_dom_n", { n: (s.domains || []).length })}</span></h3>
      <p class="sub">${t("blk_dom_sub")}</p>
      <div class="domain-chips">${domains}</div>
    </section>` : ""}

    ${s.notes ? `<section class="block"><div class="note-box">${esc(s.notes)}</div></section>` : ""}
    <div class="src-line">${sources}<span>${t("updated_line", { d: fdate(s.updated, true) })}</span></div>`;
}

async function renderDetail(slug) {
  $app.innerHTML = `<div class="hero"><div class="skeleton" style="width:100%"></div></div>`;
  try {
    const d = await jget(`data/services/${slug}.json`);
    $app.innerHTML = detailHTML(d.service);
    bindCopy();
    document.getElementById("btn-correct")?.addEventListener("click", () => window.HQSubmit?.open("service", { name: d.service.name }));
  } catch {
    $app.innerHTML = `<div class="empty" style="padding-top:80px"><div class="big">🛰️</div>${t("service_missing")}<br>${addServiceLink("add_link")}</div>`;
  }
}

function renderAbout() {
  const gen = INDEX?.generated_at;
  const FILES = [
    ["data/services.json", "lightweight index — search & grid"],
    ["data/services/{slug}.json", "one service: domains + networks + sources"],
    ["data/services/{slug}.txt", "one CIDR per line — copy-ready lists"],
  ];
  $app.innerHTML = `<div class="about">
    <h2>${t("about_t")}</h2>
    <h3>${t("about_cards_t")}</h3>
    <div class="feat-grid about-grid">
      ${[1, 2, 3, 4, 5].map((i) => `<div class="feat-card"><h4>${t(`about_c${i}_t`)}</h4><p>${t(`about_c${i}_d`)}</p></div>`).join("")}
    </div>
    <h3>${t("dev_t")}</h3>
    <p>${t("dev_p")}${gen ? ` · ${t("stat_updated", { d: fdate(gen) })}` : ""}</p>
    <table class="api-table">
      ${FILES.map(([f, d]) => `<tr><td><code>${f}</code></td><td>${d}</td></tr>`).join("")}
    </table>
  </div>`;
}

/* ---------------- router ---------------- */
function route() {
  const h = location.hash;
  const m = h.match(/^#\/s\/(.+)$/);
  if (m) {
    renderDetail(decodeURIComponent(m[1]));
  } else if (h === "#/about") {
    renderAbout();
  } else {
    if (INDEX) renderHome();
    else {
      $app.innerHTML = `<div class="hero" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;padding-top:30px">
        ${'<div class="skeleton"></div>'.repeat(6)}</div>`;
      loadIndex().then(() => { if (!location.hash.startsWith("#/s/") && location.hash !== "#/about") renderHome(); }).catch(() => {
        $app.innerHTML = `<div class="empty" style="padding-top:90px"><div class="big">⚠️</div>${t("load_fail")}</div>`;
      });
    }
  }
  window.scrollTo({ top: 0 });
}

function bindCopy() {
  $app.querySelectorAll("[data-copy]").forEach((b) => {
    b.addEventListener("click", (e) => { e.stopPropagation(); copyText(b.dataset.copy, b); });
  });
}

/* ---------------- boot ---------------- */
const searchInput = document.getElementById("search");
let searchDebounce;
searchInput.addEventListener("input", () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => {
    STATE.q = searchInput.value;
    if (!location.hash.startsWith("#/s/")) { if (location.hash === "#/about") location.hash = "#/"; else if (location.hash === "#/" || !location.hash) renderHome(); }
    else location.hash = "#/";
  }, 180);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== searchInput) {
    e.preventDefault(); searchInput.focus();
  }
});

document.querySelectorAll(".lang-sw button").forEach((b) =>
  b.addEventListener("click", () => I18N.set(b.dataset.lang)));

window.addEventListener("svc:lang", () => {
  searchInput.placeholder = t("search_ph");
  route();
});

I18N.init();
searchInput.placeholder = t("search_ph");
window.addEventListener("hashchange", route);
route();
bindCopy();

/* anonymous contribution: top-bar button + any rendered [data-hqopen] */
document.getElementById("btn-add")?.addEventListener("click", () => window.HQSubmit?.open("service"));
$app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-hqopen]");
  if (!el) return;
  let prefill = {};
  if (el.dataset.prefill) { try { prefill = JSON.parse(el.dataset.prefill); } catch { /* ignore */ } }
  window.HQSubmit?.open(el.dataset.hqopen, prefill);
});
