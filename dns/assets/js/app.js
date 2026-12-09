/* DNSDB SPA — vanilla JS, hash routing, no build step. */
"use strict";

const STATE = { q: "", filter: "all", sort: "name", cap: 60 };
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

function copyBtn(text, titleKey = "toast_copied") {
  const title = t(titleKey);
  return `<button class="copy-btn" data-copy="${esc(text)}" title="${title}" aria-label="${title}">${COPY_SVG}</button>`;
}

function addResolverLink(txtKey) {
  return `<button type="button" class="linklike" data-hqopen="dns">${t(txtKey)}</button>`;
}

const PENCIL_SVG = `<i class="fa-solid fa-pen ico-pen" aria-hidden="true"></i>`;

/* ---------------- data loading ---------------- */
let INDEX = null;

async function loadIndex() {
  if (INDEX) return INDEX;
  INDEX = await jget("data/dns.json");
  return INDEX;
}

function tagLabel(tag) {
  // tags use hyphens ("no-logging") but i18n keys use underscores ("tag_no_logging")
  const key = `tag_${String(tag).replace(/-/g, "_")}`;
  const label = t(key);
  return label && label !== key ? label : esc(tag);
}

function regionLabel(region) {
  return t(`region_${region}`) !== `region_${region}` ? t(`region_${region}`) : esc(region);
}

/* ---------------- search (HQSearch advanced pattern engine) ---------------- */
let engine = null;
function getEngine() {
  if (engine || !INDEX) return engine;
  engine = HQSearch.createEngine({
    docs: INDEX.resolvers,
    name: (r) => r.name || "",
    extra: (r) => [r.slug || "", r.operator || "", r.summary || "",
      ...(r.ipv4 || []), ...(r.ipv6 || []), ...(r.doh || []), ...(r.dot || []), ...(r.tags || [])],
    filters: (r) => ({
      region: r.region || "global",
      tag: r.tags || [],
      operator: r.operator || "",
    }),
    boost: (r) => (r.endpoint_count || 0) / 10,
  });
  return engine;
}

const PAGE = 60;

function currentHits() {
  const res = HQSearch.search(getEngine(), STATE.q);
  let hits = res.hits;
  const f = STATE.filter;
  if (f !== "all") {
    hits = hits.filter((h) => {
      const r = h.doc;
      if (f === "global" || f === "iran" || f === "community") return (r.region || "global") === f;
      if (f === "encrypted") return (r.doh || []).length > 0 || (r.dot || []).length > 0 || (r.tags || []).includes("encrypted");
      return (r.tags || []).includes(f);
    });
  }
  return { res, hits };
}

function sortResolvers(list) {
  const arr = [...list];
  if (STATE.sort === "endpoints") arr.sort((a, b) => (b.endpoint_count || 0) - (a.endpoint_count || 0));
  else arr.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  return arr;
}

function resColor(r) {
  if (r.region === "iran") return "var(--amber)";
  if ((r.tags || []).includes("adblock")) return "var(--cyan)";
  return "var(--mint)";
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

function cardHTML(r, hi) {
  const color = resColor(r);
  const letter = esc((r.name || "?")[0]);
  const ips = (r.ipv4 || []).slice(0, 2)
    .map((ip) => `<span class="ip-chip">${esc(ip)}${copyBtn(ip)}</span>`).join("");
  const tags = (r.tags || []).slice(0, 3).map((tg) => `<span class="tag-chip">${tagLabel(tg)}</span>`).join("");
  const enc = ((r.doh || []).length + (r.dot || []).length)
    ? `<span class="enc-badge">DoH/DoT</span>` : "";
  return `<article class="svc-card" data-slug="${esc(r.slug)}" tabindex="0" role="link" aria-label="${esc(r.name)}" style="--svc:${color}">
    <div class="svc-avatar">${letter}</div>
    <div style="flex:1;min-width:0">
      <h3>${HQSearch.hlHTML(r.name, hi)}</h3>
      <p class="sum">${esc(r.summary || "")}</p>
      <div class="ips">${ips}</div>
      <div class="svc-meta">
        <span class="region-badge ${esc(r.region || "global")}">${regionLabel(r.region || "global")}</span>
        ${enc}
        ${tags}
        <span>${t("endpoints_n", { n: r.endpoint_count || 0 })}</span>
      </div>
    </div>
  </article>`;
}

function renderHome() {
  const st = INDEX.stats || {};
  const gen = INDEX.generated_at;

  $app.innerHTML = `
    <div class="hero">
      <div class="kicker">${t("hero_kicker")}</div>
      <h1>${t("hero_html")}</h1>
      <p class="lead">${t("hero_lead")}</p>
      <div class="stats-row">
        <span class="stat-chip"><i class="fa-solid fa-tower-broadcast" aria-hidden="true"></i><span class="num">${st.resolvers ?? INDEX.resolvers.length}</span><span class="lbl">${t("stat_resolvers")}</span></span>
        <span class="stat-chip"><i class="fa-solid fa-network-wired" aria-hidden="true"></i><span class="num">${(st.ipv4 ?? 0).toLocaleString("en")}</span><span class="lbl">${t("stat_ipv4")}</span></span>
        <span class="stat-chip"><i class="fa-solid fa-globe" aria-hidden="true"></i><span class="num">${(st.ipv6 ?? 0).toLocaleString("en")}</span><span class="lbl">${t("stat_ipv6")}</span></span>
        <span class="stat-chip"><i class="fa-solid fa-lock" aria-hidden="true"></i><span class="num">${((st.doh ?? 0) + (st.dot ?? 0)).toLocaleString("en")}</span><span class="lbl">${t("stat_encrypted")}</span></span>
        ${gen ? `<span class="stat-chip updated"><i class="fa-solid fa-clock" aria-hidden="true"></i><span class="num">${t("stat_updated", { d: fdate(gen) })}</span></span>` : ""}
      </div>
    </div>

    <div class="feat-grid">${featureCards()}</div>

    <div class="mission">
      <div class="mission-badge"><i class="fa-solid fa-tower-broadcast" aria-hidden="true"></i></div>
      <div>
        <b>${t("mission_t")}</b>
        <p>${t("mission_d")} <a href="../" title="${t("mission_link")}">${t("mission_link")}</a></p>
      </div>
    </div>

    <div class="filterbar" role="toolbar" aria-label="${t("search_ph")}">
      <button class="chip ${STATE.filter === "all" ? "on" : ""}" data-filter="all">${t("filter_all")}</button>
      ${["global", "iran", "gaming", "adblock", "family", "privacy", "encrypted"].map((f) =>
        `<button class="chip ${STATE.filter === f ? "on" : ""}" data-filter="${f}">${t(`filter_${f}`)}</button>`).join("")}
      <span class="chip-sep"></span>
      <select class="sortsel" id="sortsel" aria-label="${t("sort_name")}">
        <option value="name" ${STATE.sort === "name" ? "selected" : ""}>${t("sort_name")}</option>
        <option value="endpoints" ${STATE.sort === "endpoints" ? "selected" : ""}>${t("sort_endpoints")}</option>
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
  else arr = sortResolvers(hits.map((h) => h.doc)).map((d) => ({ doc: d, hi: undefined }));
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
      : `<div class="empty"><div class="big"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></div>${t("empty_q")} ${addResolverLink("empty_q_link")}.</div>`}
    ${total > view.length ? `<div class="more-wrap"><button type="button" class="btn-more" id="btn-more"><i class="fa-solid fa-angle-down" aria-hidden="true"></i>${HQSearch.esc(HQSearch.L("load_more"))}</button></div>` : ""}`;

  grid.querySelectorAll(".svc-card").forEach((c) => {
    const go = () => (location.hash = `#/r/${c.dataset.slug}`);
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
  $app.querySelectorAll(".chip[data-filter]").forEach((b) =>
    b.addEventListener("click", () => { STATE.filter = b.dataset.filter || "all"; renderResults(); }));
  const sel = document.getElementById("sortsel");
  sel?.addEventListener("change", () => { STATE.sort = sel.value; renderResults(); });
}

/* ---------------- detail ---------------- */
function endpointList(items, cls = "ip-chip") {
  return (items || []).map((x) => `<span class="${cls}">${esc(x)}${copyBtn(x)}</span>`).join("");
}

function detailHTML(r) {
  const color = resColor(r);
  const variants = (r.variants || []).map((v) => {
    const enc = [...(v.doh || []), ...(v.dot || [])].map((x) => `<code>${esc(x)}</code>`).join(" · ");
    return `<tr>
      <td>${esc(v.name)}</td>
      <td>${endpointList(v.ipv4 || []) || "—"}</td>
      <td>${endpointList(v.ipv6 || []) || "—"}</td>
      <td>${enc || "—"}</td>
    </tr>`;
  }).join("");

  const sources = (r.sources || []).filter((x) => x.url).map((x) =>
    `<span>${t("src_prefix")} <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.type)}</a></span>`).join("");

  const all4 = (r.ipv4 || []).join("\n");
  const all6 = (r.ipv6 || []).join("\n");
  const allEnc = [...(r.doh || []), ...(r.dot || [])].join("\n");

  return `
    <div class="crumb"><a href="#/"><i class="fa-solid fa-house" aria-hidden="true"></i>${t("crumb_home")}</a><i class="fa-solid fa-angle-right" aria-hidden="true"></i><span>${esc(r.name)}</span></div>
    <div class="detail-hero">
      <div class="ph-bg"></div>
      <div class="in">
        <div class="svc-poster" style="--svc:${color}">${esc((r.name || "?")[0])}</div>
        <div>
          <h2>${esc(r.name)}</h2>
          <div class="idline">
            <span class="region-badge ${esc(r.region || "global")}">${regionLabel(r.region || "global")}</span>
            <span class="cat-chip" style="--svc:${color}">${esc(r.operator || "")}</span>
            <span class="id-chip">${t("endpoints_n", { n: r.endpoint_count || 0 })}</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
            <button type="button" class="btn-edit-game" id="btn-correct">${PENCIL_SVG}<span>${t("edit_link")}</span></button>
            ${r.homepage ? `<a class="btn-edit-game" href="${esc(r.homepage)}" target="_blank" rel="noopener">${t("open_homepage")}</a>` : ""}
          </div>
        </div>
      </div>
    </div>
    ${r.summary ? `<p class="desc">${esc(r.summary)}</p>` : ""}

    <section class="block">
      <h3><i class="fa-solid fa-network-wired" aria-hidden="true"></i>${t("blk_primary_t")} <span class="n">${t("endpoints_n", { n: (r.ipv4 || []).length + (r.ipv6 || []).length })}</span></h3>
      <p class="sub">${t("blk_primary_sub")}</p>
      <div class="cidr-list" style="margin-top:10px">${endpointList(r.ipv4 || [])}${endpointList(r.ipv6 || [])}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        ${all4 ? `<button class="btn-copy-all" data-copy="${esc(all4)}"><i class="fa-regular fa-clipboard" aria-hidden="true"></i>${t("copy_all_v4")}</button>` : ""}
        ${all6 ? `<button class="btn-copy-all" data-copy="${esc(all6)}"><i class="fa-regular fa-clipboard" aria-hidden="true"></i>${t("copy_all_v6")}</button>` : ""}
      </div>
      ${all4 ? `<a class="btn-edit-game" style="margin-top:12px" href="data/resolvers/${esc(r.slug)}.txt" download="${esc(r.slug)}.txt"><i class="fa-solid fa-download" aria-hidden="true"></i> ${esc(r.slug)}.txt</a>` : ""}
    </section>

    ${allEnc ? `<section class="block">
      <h3><i class="fa-solid fa-lock" aria-hidden="true"></i>${t("blk_encrypted_t")} <span class="n">${t("endpoints_n", { n: (r.doh || []).length + (r.dot || []).length })}</span></h3>
      <p class="sub">${t("blk_encrypted_sub")}</p>
      <div class="cidr-list" style="margin-top:10px">
        ${endpointList(r.doh || [])}${endpointList(r.dot || [])}
      </div>
      <div style="margin-top:12px"><button class="btn-copy-all" data-copy="${esc(allEnc)}"><i class="fa-regular fa-clipboard" aria-hidden="true"></i>${t("copy_all_enc")}</button></div>
    </section>` : ""}

    ${(r.variants || []).length ? `<section class="block">
      <h3><i class="fa-solid fa-table-list" aria-hidden="true"></i>${t("blk_variants_t")} <span class="n">${t("blk_variants_n", { n: r.variants.length })}</span></h3>
      <p class="sub">${t("blk_variants_sub")}</p>
      <div class="net-card" style="margin-top:10px;overflow-x:auto">
        <table class="variant-table">
          <thead><tr><th>${t("variant_col")}</th><th>${t("variant_ipv4")}</th><th>${t("variant_ipv6")}</th><th>${t("variant_enc")}</th></tr></thead>
          <tbody>${variants}</tbody>
        </table>
      </div>
    </section>` : ""}

    ${r.notes ? `<section class="block"><h3>${t("blk_notes_t")}</h3><div class="note-box">${esc(r.notes)}</div></section>` : ""}
    <div class="note-box" style="border-color:rgba(255,180,84,.4)">
      ${r.region === "iran" ? esc(t("privacy_warn_iran")) : esc(t("privacy_warn_global"))}
    </div>
    <div class="src-line">${sources}<span>${t("updated_line", { d: fdate(r.updated, true) })}</span></div>`;
}

async function renderDetail(slug) {
  $app.innerHTML = `<div class="hero"><div class="skeleton" style="width:100%"></div></div>`;
  try {
    const d = await jget(`data/resolvers/${slug}.json`);
    $app.innerHTML = detailHTML(d.resolver);
    bindCopy();
    document.getElementById("btn-correct")?.addEventListener("click", () => window.HQSubmit?.open("dns", { name: d.resolver.name }));
  } catch {
    $app.innerHTML = `<div class="empty" style="padding-top:80px"><div class="big"><i class="fa-solid fa-tower-broadcast" aria-hidden="true"></i></div>${t("resolver_missing")}<br>${addResolverLink("empty_q_link")}</div>`;
  }
}

function renderAbout() {
  const gen = INDEX?.generated_at;
  const FILES = [
    ["data/dns.json", "lightweight index — search & grid"],
    ["data/resolvers/{slug}.json", "one resolver: all endpoints + notes"],
    ["data/resolvers/{slug}.txt", "one address per line — copy-ready"],
    ["data/all-ipv4.txt", "every unique IPv4 endpoint in the DB"],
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
  const m = h.match(/^#\/r\/(.+)$/);
  if (m) {
    renderDetail(decodeURIComponent(m[1]));
  } else if (h === "#/about") {
    renderAbout();
  } else {
    if (INDEX) renderHome();
    else {
      $app.innerHTML = `<div class="hero" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;padding-top:30px">
        ${'<div class="skeleton"></div>'.repeat(6)}</div>`;
      loadIndex().then(() => { if (!location.hash.startsWith("#/r/") && location.hash !== "#/about") renderHome(); }).catch(() => {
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
    if (location.hash.startsWith("#/r/")) location.hash = "#/";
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
  name: (r) => r.name || "",
  icon: (r) => `<span class="sugg-letter" style="--svc:${resColor(r)}">${HQSearch.esc((r.name || "?")[0])}</span>`,
  sub: (r) => {
    const parts = [];
    if (r.operator) parts.push(HQSearch.esc(r.operator));
    parts.push(HQSearch.esc(regionLabel(r.region || "global")));
    if (r.endpoint_count) parts.push(t("endpoints_n", { n: r.endpoint_count }));
    return parts.filter(Boolean).join(" · ");
  },
  onpick: (r) => { location.hash = `#/r/${r.slug}`; },
  onenter: () => {
    if (location.hash.startsWith("#/r/") || location.hash === "#/about") location.hash = "#/";
    else renderResults();
  },
});

document.querySelectorAll(".lang-sw button").forEach((b) =>
  b.addEventListener("click", () => I18N.set(b.dataset.lang)));

window.addEventListener("dns:lang", () => {
  searchInput.placeholder = t("search_ph");
  route();
});

searchInput.placeholder = t("search_ph");
window.addEventListener("hashchange", route);
route();
bindCopy();

/* anonymous contribution: top-bar button + any rendered [data-hqopen] */
document.getElementById("btn-add")?.addEventListener("click", () => window.HQSubmit?.open("dns"));
$app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-hqopen]");
  if (!el) return;
  let prefill = {};
  if (el.dataset.prefill) { try { prefill = JSON.parse(el.dataset.prefill); } catch { /* ignore */ } }
  window.HQSubmit?.open(el.dataset.hqopen, prefill);
});
