/* ServiceNetDB SPA — vanilla JS, hash routing, no build step. */
"use strict";

const STATE = { q: "", cat: null, country: null, sort: "name", cap: 60 };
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
  el.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i><span>${esc(msg)}</span>`;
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

const COPY_SVG = `<i class="fa-regular fa-copy ico-copy" aria-hidden="true"></i>`;

function copyBtn(text, titleKey = "copy") {
  const title = t(titleKey);
  return `<button class="copy-btn" data-copy="${esc(text)}" title="${title}" aria-label="${title}">${COPY_SVG}</button>`;
}

function addServiceLink(txtKey) {
  return `<button type="button" class="linklike" data-hqopen="service">${t(txtKey)}</button>`;
}

const PENCIL_SVG = `<i class="fa-solid fa-pen ico-pen" aria-hidden="true"></i>`;

/* ---------------- data loading ---------------- */
let INDEX = null;

async function loadIndex() {
  if (INDEX) return INDEX;
  const idx = await jget("data/services.json");
  INDEX = idx;
  return INDEX;
}

/* ---------------- search (HQSearch advanced pattern engine) ---------------- */
let engine = null;
function getEngine() {
  if (engine || !INDEX) return engine;
  engine = HQSearch.createEngine({
    docs: INDEX.services,
    name: (s) => s.name || "",
    extra: (s) => [s.slug || "", s.summary || "", s.category || "", s.country || ""],
    filters: (s) => ({
      cat: s.category || undefined,
      category: s.category || undefined,
      country: s.country || "global",
      status: s.status || undefined,
    }),
    boost: (s) => (s.cidr_count || 0) / 50,
  });
  return engine;
}

const PAGE = 60;

function currentHits() {
  const res = HQSearch.search(getEngine(), STATE.q);
  let hits = res.hits;
  if (STATE.cat) hits = hits.filter((h) => h.doc.category === STATE.cat);
  if (STATE.country) hits = hits.filter((h) => (h.doc.country || "global") === STATE.country);
  return { res, hits };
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
const FEAT_ICONS = { 1: "fa-server", 2: "fa-earth-americas", 3: "fa-shield-halved", 4: "fa-code", 5: "fa-plus" };

function featureCards() {
  return [1, 2, 3, 4, 5].map((i) => `
    <div class="feat-card">
      <div class="feat-ico f${i}"><i class="fa-solid ${FEAT_ICONS[i]}" aria-hidden="true"></i></div>
      <h4>${t(`feat${i}_t`)}</h4>
      <p>${t(`feat${i}_d`)}</p>
    </div>`).join("");
}

function countryLabel(cc) {
  const k = `country_${cc}`;
  return t(k) !== k && t(k) !== "" ? t(k) : String(cc || "").toUpperCase();
}

function cardHTML(s, hi) {
  const st = statusInfo(s.status);
  const letter = esc((s.name || "?")[0]);
  const color = catColor(s.category);
  return `<article class="svc-card" data-slug="${esc(s.slug)}" tabindex="0" role="link" aria-label="${esc(s.name)}" style="--svc:${color}">
    <div class="svc-avatar">${letter}</div>
    <div style="flex:1;min-width:0">
      <h3>${HQSearch.hlHTML(s.name, hi)}</h3>
      <p class="sum">${esc(s.summary || "")}</p>
      <div class="svc-meta">
        <span class="st ${esc(s.status)}">${st.label}</span>
        <span class="pill">${s.cidr_count} CIDR</span>
        <span class="pill">${s.domain_count} dom</span>
        <span>${t(`cat_${s.category}`) || esc(s.category)}</span>
        <span class="country-chip">${esc(countryLabel(s.country || "global"))}</span>
      </div>
    </div>
  </article>`;
}

function renderHome() {
  const cats = [...new Set(INDEX.services.map((s) => s.category))];
  const countries = [...new Set(INDEX.services.map((s) => s.country || "global"))].sort();
  const st = INDEX.stats || {};
  const gen = INDEX.generated_at;

  $app.innerHTML = `
    <div class="hero">
      <div class="kicker">${t("hero_kicker")}</div>
      <h1>${t("hero_html")}</h1>
      <p class="lead">${t("hero_lead")}</p>
      <div class="stats-row">
        <span class="stat-chip"><i class="fa-solid fa-globe" aria-hidden="true"></i><span class="num">${st.services ?? INDEX.services.length}</span><span class="lbl">${t("stat_services")}</span></span>
        <span class="stat-chip"><i class="fa-solid fa-network-wired" aria-hidden="true"></i><span class="num">${(st.cidrs ?? 0).toLocaleString("en")}</span><span class="lbl">${t("stat_cidrs")}</span></span>
        <span class="stat-chip"><i class="fa-solid fa-at" aria-hidden="true"></i><span class="num">${(st.domains ?? 0).toLocaleString("en")}</span><span class="lbl">${t("stat_domains")}</span></span>
        ${gen ? `<span class="stat-chip updated"><i class="fa-solid fa-clock" aria-hidden="true"></i><span class="num">${t("stat_updated", { d: fdate(gen) })}</span></span>` : ""}
      </div>
    </div>

    <div class="feat-grid">${featureCards()}</div>

    <div class="mission">
      <div class="mission-badge"><i class="fa-solid fa-globe" aria-hidden="true"></i></div>
      <div>
        <b>${t("mission_t")}</b>
        <p>${t("mission_d")} <a href="../" title="${t("mission_link")}">${t("mission_link")}</a></p>
      </div>
    </div>

    <div class="filterbar" role="toolbar" aria-label="${t("search_ph")}">
      <button class="chip ${!STATE.cat ? "on" : ""}" data-cat="">${t("filter_all")}</button>
      ${cats.map((c) => `<button class="chip ${STATE.cat === c ? "on" : ""}" data-cat="${esc(c)}">${t(`cat_${c}`) || esc(c)}</button>`).join("")}
      <span class="chip-sep"></span>
      ${countries.map((c) => `<button class="chip ${STATE.country === c ? "on" : ""}" data-country="${esc(c)}">${esc(countryLabel(c))}</button>`).join("")}
      <span class="chip-sep"></span>
      <select class="sortsel" id="sortsel" aria-label="${t("sort_name")}">
        <option value="name" ${STATE.sort === "name" ? "selected" : ""}>${t("sort_name")}</option>
        <option value="cidrs" ${STATE.sort === "cidrs" ? "selected" : ""}>${t("sort_cidrs")}</option>
        <option value="domains" ${STATE.sort === "domains" ? "selected" : ""}>${t("sort_domains")}</option>
      </select>
    </div>
    <div class="result-line" id="result-line"></div>
    <div class="svc-grid" id="grid"></div>`;

  bindHomeEvents();
  renderResults();
}

function renderResults() {
  const { res, hits } = currentHits();
  let arr;
  if (res.scored) arr = hits;
  else arr = sortSvcs(hits.map((h) => h.doc)).map((d) => ({ doc: d, hi: undefined }));
  const total = arr.length;
  const view = arr.slice(0, STATE.cap);

  let line = t("results_n", { n: total });
  if (res.scored) line += ` · ${res.ms} ms`;
  if (res.fuzzyAny) line += ` · <span class="fuzzy-note">${HQSearch.esc(HQSearch.L("fuzzy_note"))}</span>`;
  if (total > view.length) line += ` · ${HQSearch.esc(HQSearch.L("show_of", { a: view.length, b: total }))}`;

  const lineEl = document.getElementById("result-line");
  const grid = document.getElementById("grid");
  if (!lineEl || !grid) return;
  lineEl.innerHTML = line;
  grid.innerHTML = `
    ${view.length ? view.map((h) => cardHTML(h.doc, h.hi)).join("")
      : `<div class="empty"><div class="big"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></div>${t("empty_q")} ${addServiceLink("empty_q_link")}.</div>`}
    ${total > view.length ? `<div class="more-wrap"><button type="button" class="btn-more" id="btn-more"><i class="fa-solid fa-angle-down" aria-hidden="true"></i>${HQSearch.esc(HQSearch.L("load_more"))}</button></div>` : ""}`;

  grid.querySelectorAll(".svc-card").forEach((c) => {
    const go = () => (location.hash = `#/s/${c.dataset.slug}`);
    c.addEventListener("click", go);
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  document.getElementById("btn-more")?.addEventListener("click", () => {
    STATE.cap += PAGE;
    renderResults();
  });
  bindCopy();
}

function bindHomeEvents() {
  $app.querySelectorAll(".chip[data-cat]").forEach((b) =>
    b.addEventListener("click", () => { STATE.cat = b.dataset.cat || null; renderResults(); }));
  $app.querySelectorAll(".chip[data-country]").forEach((b) =>
    b.addEventListener("click", () => { STATE.country = b.dataset.country || null; renderResults(); }));
  const sel = document.getElementById("sortsel");
  sel?.addEventListener("change", () => { STATE.sort = sel.value; renderResults(); });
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
      ${all4 ? `<button class="btn-copy-all" data-copy="${esc(all4)}"><i class="fa-regular fa-clipboard" aria-hidden="true"></i>${t("copy_all_v4")}</button>` : ""}
      ${all6 ? `<button class="btn-copy-all" data-copy="${esc(all6)}"><i class="fa-regular fa-clipboard" aria-hidden="true"></i>${t("copy_all_v6")}</button>` : ""}
    </div>`;
  }).join("");

  const domains = (s.domains || []).map((d) =>
    `<span class="domain-chip">${esc(d.host)}${copyBtn(d.host, "copy")}<span class="k">${domKind(d.kind)}</span></span>`
  ).join("");

  const sources = (s.sources || []).filter((x) => x.url).map((x) =>
    `<span>${t("src_prefix")} <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.type)}</a></span>`).join("");

  return `
    <div class="crumb"><a href="#/"><i class="fa-solid fa-house" aria-hidden="true"></i>${t("crumb_home")}</a><i class="fa-solid fa-angle-right" aria-hidden="true"></i><span>${esc(s.name)}</span></div>
    <div class="detail-hero">
      <div class="ph-bg"></div>
      <div class="in">
        <div class="svc-poster" style="--svc:${color}">${esc((s.name || "?")[0])}</div>
        <div>
          <h2>${esc(s.name)}</h2>
          <div class="idline">
            <span class="status-pill ${esc(s.status)}"><span class="dot ${st.dot}"></span>${st.label}</span>
            <span class="cat-chip" style="--svc:${color}">${t(`cat_${s.category}`) || esc(s.category)}</span>
            <span class="id-chip">${t("country_prefix")} <b>${esc(countryLabel(s.country || "global"))}</b></span>
            <span class="id-chip">${s.cidr_count ?? s.counts?.cidr_count ?? 0} CIDR</span>
            <span class="id-chip">${s.domain_count ?? s.counts?.domain_count ?? 0} ${t("stat_domains")}</span>
          </div>
          <button type="button" class="btn-edit-game" id="btn-correct">${PENCIL_SVG}<span>${t("edit_link")}</span></button>
        </div>
      </div>
    </div>
    ${s.summary ? `<p class="desc">${esc(s.summary)}</p>` : ""}

    <section class="block">
      <h3><i class="fa-solid fa-network-wired" aria-hidden="true"></i>${t("blk_net_t")} <span class="n">${t("blk_net_n", { n: (s.networks || []).length })}</span></h3>
      <p class="sub">${t("blk_net_sub")}</p>
      ${networks || `<div class="note-box">${t("no_cidr")} ${addServiceLink("add_link")}</div>`}
      ${s.cidr_count ? `<a class="btn-edit-game" style="margin-top:2px" href="data/services/${esc(s.slug)}.txt" download="${esc(s.slug)}.txt"><i class="fa-solid fa-download" aria-hidden="true"></i> <span>${t("download_txt")}</span></a>
        <p class="sub" style="margin-top:8px">${t("download_txt_note")}</p>` : ""}
    </section>

    ${domains ? `<section class="block">
      <h3><i class="fa-solid fa-globe" aria-hidden="true"></i>${t("blk_dom_t")} <span class="n">${t("blk_dom_n", { n: (s.domains || []).length })}</span></h3>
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
    $app.innerHTML = `<div class="empty" style="padding-top:80px"><div class="big"><i class="fa-solid fa-satellite-dish" aria-hidden="true"></i></div>${t("service_missing")}<br>${addServiceLink("add_link")}</div>`;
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
        $app.innerHTML = `<div class="empty" style="padding-top:90px"><div class="big"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i></div>${t("load_fail")}</div>`;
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
    STATE.cap = PAGE;
    if (location.hash === "#/about") { location.hash = "#/"; return; }
    if (location.hash.startsWith("#/s/")) location.hash = "#/";
    else renderResults();
  }, 180);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== searchInput) {
    e.preventDefault(); searchInput.focus();
  }
});

/* advanced search suggestions + pattern help */
HQSearch.attach(searchInput, {
  engine: getEngine,
  perRow: 8,
  name: (s) => s.name || "",
  icon: (s) => `<span class="sugg-letter" style="--svc:${catColor(s.category)}">${HQSearch.esc((s.name || "?")[0])}</span>`,
  sub: (s) => {
    const parts = [];
    parts.push(HQSearch.esc(t(`cat_${s.category}`) || s.category || ""));
    parts.push(HQSearch.esc(countryLabel(s.country || "global")));
    if (s.cidr_count) parts.push(`${s.cidr_count} CIDR`);
    return parts.filter(Boolean).join(" · ");
  },
  onpick: (s) => { location.hash = `#/s/${s.slug}`; },
  onenter: () => {
    if (location.hash.startsWith("#/s/") || location.hash === "#/about") location.hash = "#/";
    else renderResults();
  },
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
