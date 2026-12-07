/* DNSDB SPA — vanilla JS, hash routing, no build step. */
"use strict";

const STATE = { q: "", filter: "all", sort: "name" };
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

function copyBtn(text, titleKey = "toast_copied") {
  const title = t(titleKey);
  return `<button class="copy-btn" data-copy="${esc(text)}" title="${title}" aria-label="${title}">${COPY_SVG}</button>`;
}

function addResolverLink(txtKey) {
  return `<button type="button" class="linklike" data-hqopen="dns">${t(txtKey)}</button>`;
}

const PENCIL_SVG = `<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M4 20h4L19.5 8.5a2.12 2.12 0 0 0-3-3L5 17l-1 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m13.5 6.5 3 3" stroke="currentColor" stroke-width="1.8"/></svg>`;

/* ---------------- data loading ---------------- */
let INDEX = null;

async function loadIndex() {
  if (INDEX) return INDEX;
  INDEX = await jget("data/dns.json");
  return INDEX;
}

function tagLabel(tag) {
  return t(`tag_${tag}`) !== `tag_${tag}` ? t(`tag_${tag}`) : tag;
}

function regionLabel(region) {
  return t(`region_${region}`) !== `region_${region}` ? t(`region_${region}`) : esc(region);
}

function matches(r) {
  const q = norm(STATE.q);
  const f = STATE.filter;
  if (f === "global" || f === "iran" || f === "community") {
    if ((r.region || "global") !== f) return false;
  } else if (f === "gaming" || f === "adblock" || f === "family" || f === "privacy" || f === "encrypted") {
    if (f === "encrypted") { if (!(r.doh || []).length && !(r.dot || []).length) return false; }
    else if (!(r.tags || []).includes(f)) return false;
  }
  if (!q) return true;
  const hay = norm([r.name, r.slug, r.operator, r.summary,
    ...(r.ipv4 || []), ...(r.ipv6 || []), ...(r.doh || []), ...(r.dot || []),
    ...(r.tags || [])].join(" "));
  return q.split(" ").every((tok) => hay.includes(tok));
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

function cardHTML(r) {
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
      <h3>${esc(r.name)}</h3>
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
  const list = sortResolvers(INDEX.resolvers.filter(matches));
  const st = INDEX.stats || {};
  const gen = INDEX.generated_at;

  $app.innerHTML = `
    <div class="hero">
      <div class="kicker">${t("hero_kicker")}</div>
      <h1>${t("hero_html")}</h1>
      <p class="lead">${t("hero_lead")}</p>
      <div class="stats-row">
        <span class="stat-chip"><span class="num">${st.resolvers ?? INDEX.resolvers.length}</span><span class="lbl">${t("stat_resolvers")}</span></span>
        <span class="stat-chip"><span class="num">${(st.ipv4 ?? 0).toLocaleString("en")}</span><span class="lbl">${t("stat_ipv4")}</span></span>
        <span class="stat-chip"><span class="num">${(st.ipv6 ?? 0).toLocaleString("en")}</span><span class="lbl">${t("stat_ipv6")}</span></span>
        <span class="stat-chip"><span class="num">${((st.doh ?? 0) + (st.dot ?? 0)).toLocaleString("en")}</span><span class="lbl">${t("stat_encrypted")}</span></span>
        ${gen ? `<span class="stat-chip updated"><span class="num">${t("stat_updated", { d: fdate(gen) })}</span></span>` : ""}
      </div>
    </div>

    <div class="feat-grid">${featureCards()}</div>

    <div class="mission">
      <div class="mission-badge">
        <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="var(--surface-2)"/>
          <circle cx="16" cy="13" r="3.4" fill="var(--mint)"/>
          <path d="M8 22h16M8 22a8.5 8.5 0 0 1 16 0" stroke="var(--cyan)" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        </svg>
      </div>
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
    <div class="result-line">${t("results_n", { n: list.length })}</div>
    <div class="svc-grid">
      ${list.length ? list.map(cardHTML).join("") : `<div class="empty"><div class="big">🔎</div>${t("empty_q")} ${addResolverLink("empty_q_link")}.</div>`}
    </div>`;

  bindHomeEvents();
}

function bindHomeEvents() {
  $app.querySelectorAll(".chip[data-filter]").forEach((b) =>
    b.addEventListener("click", () => { STATE.filter = b.dataset.filter || "all"; renderHome(); }));
  const sel = document.getElementById("sortsel");
  sel?.addEventListener("change", () => { STATE.sort = sel.value; renderHome(); });
  $app.querySelectorAll(".svc-card").forEach((c) => {
    const go = () => (location.hash = `#/r/${c.dataset.slug}`);
    c.addEventListener("click", go);
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  bindCopy();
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
    <div class="crumb"><a href="#/">${t("crumb_home")}</a> / ${esc(r.name)}</div>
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
      <h3>${t("blk_primary_t")} <span class="n">${t("endpoints_n", { n: (r.ipv4 || []).length + (r.ipv6 || []).length })}</span></h3>
      <p class="sub">${t("blk_primary_sub")}</p>
      <div class="cidr-list" style="margin-top:10px">${endpointList(r.ipv4 || [])}${endpointList(r.ipv6 || [])}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        ${all4 ? `<button class="btn-copy-all" data-copy="${esc(all4)}">${t("copy_all_v4")}</button>` : ""}
        ${all6 ? `<button class="btn-copy-all" data-copy="${esc(all6)}">${t("copy_all_v6")}</button>` : ""}
      </div>
      ${all4 ? `<a class="btn-edit-game" style="margin-top:12px" href="data/resolvers/${esc(r.slug)}.txt" download="${esc(r.slug)}.txt">⬇ ${esc(r.slug)}.txt</a>` : ""}
    </section>

    ${allEnc ? `<section class="block">
      <h3>${t("blk_encrypted_t")} <span class="n">${t("endpoints_n", { n: (r.doh || []).length + (r.dot || []).length })}</span></h3>
      <p class="sub">${t("blk_encrypted_sub")}</p>
      <div class="cidr-list" style="margin-top:10px">
        ${endpointList(r.doh || [])}${endpointList(r.dot || [])}
      </div>
      <div style="margin-top:12px"><button class="btn-copy-all" data-copy="${esc(allEnc)}">${t("copy_all_enc")}</button></div>
    </section>` : ""}

    ${(r.variants || []).length ? `<section class="block">
      <h3>${t("blk_variants_t")} <span class="n">${t("blk_variants_n", { n: r.variants.length })}</span></h3>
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
    $app.innerHTML = `<div class="empty" style="padding-top:80px"><div class="big">📡</div>${t("resolver_missing")}<br>${addResolverLink("empty_q_link")}</div>`;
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
    if (!location.hash.startsWith("#/r/")) { if (location.hash === "#/about") location.hash = "#/"; else if (location.hash === "#/" || !location.hash) renderHome(); }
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
