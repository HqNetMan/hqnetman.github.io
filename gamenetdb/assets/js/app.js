/* GameNetDB SPA — vanilla JS, hash routing, no build step. */
"use strict";

const STATE = { q: "", genre: null, status: null, sort: "name" };
const $app = document.getElementById("app");
const mem = {}; // in-memory response cache
const t = (...a) => I18N.t(...a);
const fdate = (...a) => I18N.fmtDate(...a);
const REPO = (window.HQ_CONFIG && window.HQ_CONFIG.REPO) || "https://github.com/HqNetMan/hqnetman.github.io";

/* ---------------- utils ---------------- */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const faNum = (s) => String(s).replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
const norm = (s) => faNum(String(s || "").toLowerCase()).replace(/\s+/g, " ").trim();

async function jget(url) {
  if (mem[url]) return mem[url];
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  const data = await r.json();
  mem[url] = data;
  return data;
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

function portsLabel(ports) {
  if (!ports || !ports.length) return "";
  return ports.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(", ");
}

const COPY_SVG = `<svg class="ico-copy" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

function copyBtn(text, titleKey = "copy") {
  const title = t(titleKey);
  return `<button class="copy-btn" data-copy="${esc(text)}" title="${title}" aria-label="${title}">${COPY_SVG}</button>`;
}

function addGameLink(txtKey) {
  return `<a href="${REPO}/issues/new?template=add-game.yml" target="_blank" rel="noopener">${t(txtKey)}</a>`;
}

/* pre-filled "Edit game info" form (GitHub issue-form fields are filled
   from URL query params matching their ids) */
function editGameHref(g) {
  const p = new URLSearchParams({ template: "edit-game.yml" });
  if (g.slug) p.set("slug", g.slug);
  if (g.name) p.set("game-name", g.name);
  if (g.steam_appid) p.set("steam-appid", String(g.steam_appid));
  return `${REPO}/issues/new?${p.toString()}`;
}

const PENCIL_SVG = `<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M4 20h4L19.5 8.5a2.12 2.12 0 0 0-3-3L5 17l-1 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m13.5 6.5 3 3" stroke="currentColor" stroke-width="1.8"/></svg>`;

function editGameBtn(g) {
  return `<a class="btn-edit-game" href="${editGameHref(g)}" target="_blank" rel="noopener">${PENCIL_SVG}<span>${t("edit_link")}</span></a>`;
}

/* ---------------- data loading (localStorage fast path) ---------------- */
let INDEX = null;
const LS_IDX = "gdb_index_v1";

function lsIndex() {
  try {
    const raw = localStorage.getItem(LS_IDX);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return p && p.games && p.games.length ? p : null;
  } catch { return null; }
}

function saveLsIndex(idx) {
  try {
    localStorage.setItem(LS_IDX, JSON.stringify({ generated_at: idx.generated_at, games: idx.games }));
  } catch { /* storage full / private mode */ }
}

async function loadIndex() {
  if (INDEX) return INDEX;
  const cached = lsIndex();
  if (cached) {
    INDEX = cached.games;           // instant first paint
    jget("data/index.json")         // then revalidate in background
      .then((fresh) => {
        if (fresh.generated_at !== cached.generated_at) {
          INDEX = fresh.games;
          saveLsIndex(fresh);
          if (!location.hash.startsWith("#/g/")) renderHome();
        }
        mem["data/index.json"] = fresh;
      })
      .catch(() => {});
    return INDEX;
  }
  const idx = await jget("data/index.json");
  INDEX = idx.games;
  saveLsIndex(idx);
  return INDEX;
}

/* ---------------- matching ---------------- */
function matches(g) {
  const q = norm(STATE.q);
  if (STATE.genre && !(g.genres || []).includes(STATE.genre)) return false;
  if (STATE.status && g.status !== STATE.status) return false;
  if (!q) return true;
  const hay = norm([g.name, ...(g.aliases || []), g.slug, g.steam_appid || "", g.rawg_id || ""].join(" "));
  return q.split(" ").every((tok) => hay.includes(tok));
}

function sortGames(list) {
  const arr = [...list];
  if (STATE.sort === "pops") arr.sort((a, b) => b.pop_count - a.pop_count);
  else if (STATE.sort === "cidrs") arr.sort((a, b) => b.cidr_count - a.cidr_count);
  else arr.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  return arr;
}

function statusInfo(code) {
  const key = `status_${code}`;
  const dict = { public: "mint", partial: "amber", private: "coral", community: "cyan", unknown: "gray" };
  return { label: I18N.t(key), dot: dict[code] || "gray" };
}

/* ---------------- views ---------------- */
function cardHTML(g) {
  const st = statusInfo(g.status);
  const cover = g.cover
    ? `<img src="${esc(g.cover)}" alt="" loading="lazy" onerror="this.style.display='none';this.parentElement.querySelector('.ph').style.display='flex'">`
    : "";
  const icon = g.icon
    ? `<img class="game-icon" src="${esc(g.icon)}" alt="" loading="lazy" onerror="this.remove()">`
    : "";
  return `<article class="card" data-slug="${esc(g.slug)}" tabindex="0" role="link" aria-label="${esc(g.name)}">
    <div class="cover">
      ${cover}<div class="ph" style="display:${g.cover ? "none" : "flex"}">${esc((g.name || "?")[0])}</div>
      <span class="status-dot"><span class="dot ${st.dot}"></span>${st.label}</span>
      ${icon}
    </div>
    <div class="card-body">
      <h3>${esc(g.name)}</h3>
      <div class="meta-row">
        ${g.steam_appid ? `<span class="appid-pill">appid ${g.steam_appid}</span>` : ""}
        <span>${esc((g.genres || [])[0] || "")}</span>
        <span class="counts">${g.pop_count} POP · ${g.cidr_count} CIDR</span>
      </div>
    </div>
  </article>`;
}

function featureCards() {
  return [1, 2, 3, 4, 5, 6].map((i) => `
    <div class="feat-card">
      <div class="feat-ico f${i}">
        <svg viewBox="0 0 24 24" aria-hidden="true">${FEAT_SVGS[i]}</svg>
      </div>
      <h4>${t(`feat${i}_t`)}</h4>
      <p>${t(`feat${i}_d`)}</p>
    </div>`).join("");
}

const FEAT_SVGS = {
  1: '<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  2: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".45"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".7"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
  3: '<rect x="3" y="5" width="18" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 21h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  4: '<path d="M3 12h4l2.5-7 4.5 14 2.5-7H21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  5: '<path d="M9 4H7.6C6 4 5.5 4.9 5.5 6.2v2.4c0 1.2-.6 2.1-2 2.4v2c1.4.3 2 1.2 2 2.4V18c0 1.3.5 2 2.1 2H9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M15 4h1.4c1.6 0 2.1.9 2.1 2.2v2.4c0 1.2.6 2.1 2 2.4v2c-1.4.3-2 1.2-2 2.4V18c0 1.3-.5 2-2.1 2H15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  6: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
};

function renderHome() {
  const list = sortGames(INDEX.filter(matches));
  const genres = [...new Set(INDEX.flatMap((g) => g.genres || []))].sort();
  const statuses = [...new Set(INDEX.map((g) => g.status))];
  const total = INDEX.reduce((a, g) => a + g.cidr_count, 0);
  const pops = INDEX.reduce((a, g) => a + g.pop_count, 0);
  const gen = mem["data/index.json"]?.generated_at || lsIndex()?.generated_at;

  $app.innerHTML = `
    <div class="hero">
      <div class="kicker">${t("hero_kicker")}</div>
      <h1>${t("hero_html")}</h1>
      <p class="lead">${t("hero_lead")}</p>
      <div class="stats-row">
        <span class="stat-chip"><span class="num">${INDEX.length}</span><span class="lbl">${t("stat_games")}</span></span>
        <span class="stat-chip"><span class="num">${total.toLocaleString("en")}</span><span class="lbl">${t("stat_cidrs")}</span></span>
        <span class="stat-chip"><span class="num">${pops}</span><span class="lbl">${t("stat_pops")}</span></span>
        ${gen ? `<span class="stat-chip updated"><span class="num">${t("stat_updated", { d: fdate(gen) })}</span></span>` : ""}
      </div>
      <div class="anon-cta">
        <span>${t("anon_cta")}</span>
        <button type="button" class="btn-anon" id="btn-anon">${t("anon_cta_link")}</button>
      </div>
    </div>

    <div class="feat-grid">${featureCards()}</div>

    <div class="mission">
      <div class="mission-badge">
        <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="var(--surface-2)"/>
          <circle cx="16" cy="20" r="3.2" fill="var(--mint)"/>
          <path d="M8 14a11 11 0 0 1 16 0" stroke="var(--mint)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <path d="M11.5 17.5a6.5 6.5 0 0 1 9 0" stroke="var(--amber)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        </svg>
      </div>
      <div>
        <b>${t("mission_t")}</b>
        <p>${t("mission_d")} <a href="../" title="${t("mission_link")}">${t("mission_link")}</a></p>
      </div>
    </div>

    <div class="filterbar" role="toolbar" aria-label="${t("search_ph")}">
      <button class="chip ${!STATE.genre ? "on" : ""}" data-genre="">${t("filter_all")}</button>
      ${genres.map((g) => `<button class="chip ${STATE.genre === g ? "on" : ""}" data-genre="${esc(g)}">${esc(g)}</button>`).join("")}
      <span class="chip-sep"></span>
      ${statuses.map((s) => `<button class="chip ${STATE.status === s ? "on" : ""}" data-status="${esc(s)}">${statusInfo(s).label}</button>`).join("")}
      <select class="sortsel" id="sortsel" aria-label="${t("sort_name")}">
        <option value="name" ${STATE.sort === "name" ? "selected" : ""}>${t("sort_name")}</option>
        <option value="pops" ${STATE.sort === "pops" ? "selected" : ""}>${t("sort_pops")}</option>
        <option value="cidrs" ${STATE.sort === "cidrs" ? "selected" : ""}>${t("sort_cidrs")}</option>
      </select>
    </div>
    <div class="result-line">${t("results_n", { n: list.length })}</div>
    <div class="grid">
      ${list.length ? list.map(cardHTML).join("") : `<div class="empty"><div class="big">📡</div>${t("empty_q")} ${addGameLink("empty_q_link")}.</div>`}
    </div>`;

  bindHomeEvents();
}

function bindHomeEvents() {
  document.getElementById("btn-anon")?.addEventListener("click", () => window.HQSubmit?.open("game"));
  $app.querySelectorAll(".chip[data-genre]").forEach((b) =>
    b.addEventListener("click", () => { STATE.genre = b.dataset.genre || null; renderHome(); }));
  $app.querySelectorAll(".chip[data-status]").forEach((b) =>
    b.addEventListener("click", () => { STATE.status = STATE.status === b.dataset.status ? null : b.dataset.status; renderHome(); }));
  const sel = document.getElementById("sortsel");
  sel?.addEventListener("change", () => { STATE.sort = sel.value; renderHome(); });
  $app.querySelectorAll(".card").forEach((c) => {
    const go = () => (location.hash = `#/g/${c.dataset.slug}`);
    c.addEventListener("click", go);
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  bindCopy();
}

/* ---------------- detail ---------------- */
function relayCommand(ip, ports) {
  return ports && ports.length ? `tcping ${ip} ${ports[0][0]}` : `ping ${ip}`;
}

function domKind(kind) {
  return kind === "cdn" ? t("dom_cdn") : kind === "community" ? t("dom_community") : t("dom_service");
}

function detailHTML(g) {
  const sv = g.servers || {};
  const st = statusInfo(sv.status);
  const portsL = portsLabel(sv.ports);

  const networks = (sv.networks || []).map((n) => {
    const all4 = (n.cidrs_v4 || []).join("\n");
    const all6 = (n.cidrs_v6 || []).join("\n");
    const ncidr = (n.cidrs_v4 || []).length + (n.cidrs_v6 || []).length;
    const cidrs = [...(n.cidrs_v4 || []), ...(n.cidrs_v6 || [])]
      .map((c) => `<span class="cidr">${esc(c)}${copyBtn(c, "copy_cidr")}</span>`).join("");
    return `<div class="net-card">
      <div class="net-head">
        <span class="asn-badge">${esc(n.asn)}</span>
        <span class="org">${esc(n.org)}</span>
        <span class="kind-tag ${esc(n.kind)}">${t(n.kind === "cloud-host" ? "kind_cloud" : `kind_${n.kind}`) || esc(n.kind)}</span>
        ${n.region ? `<span class="kind-tag">${esc(n.region_label || n.region)}</span>` : ""}
        <span class="cidr-count">${t("net_n", { n: ncidr })}</span>
      </div>
      <div class="cidr-list">${cidrs || "—"}</div>
      ${all4 ? `<button class="btn-copy-all" data-copy="${esc(all4)}">${t("copy_all_v4")}</button>` : ""}
      ${all6 ? `<button class="btn-copy-all" data-copy="${esc(all6)}">${t("copy_all_v6")}</button>` : ""}
    </div>`;
  }).join("");

  const pops = (sv.pops || []).map((p) => {
    const relays = (p.relays || []).slice(0, 3).map((r) => relayCommand(r, sv.ports));
    return `<div class="pop-card">
      <div class="code">${esc(p.code)}</div>
      <div class="name">${esc(p.name)}</div>
      ${p.ip ? `<div class="relay-line">${esc(p.ip)}${copyBtn(`ping ${p.ip}`, "copy_cmd")}</div>` : ""}
      ${p.geo ? `<div class="relay-line">geo ${esc(p.geo.join(", "))}</div>` : ""}
      ${(p.relays || []).length ? `<div class="relay-line">${esc(relays[0])}${copyBtn(relays[0], "copy_cmd")}</div><div class="relay-line">${t("relays_n", { n: (p.relays || []).length })}</div>` : ""}
    </div>`;
  }).join("");

  const domains = (sv.domains || []).map((d) =>
    `<span class="domain-chip">${esc(d.host)}${copyBtn(d.host, "copy")}<span class="k">${domKind(d.kind)}</span></span>`
  ).join("");

  const sources = (sv.sources || []).map((s) => `<span>${t("src_prefix")} <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.type)}</a></span>`).join("");

  return `
    <div class="crumb"><a href="#/">${t("crumb_home")}</a> / ${esc(g.name)}</div>
    <div class="detail-hero">
      <div class="${g.cover ? "bg" : "ph-bg"}" ${g.cover ? `style="background-image:url('${esc(g.cover)}')"` : ""}></div>
      <div class="in">
        <div class="poster">${g.cover ? `<img src="${esc(g.cover)}" alt="">` : esc((g.name || "?")[0])}</div>
        <div>
          <h2>${esc(g.name)}</h2>
          <div class="idline">
            <span class="status-pill ${esc(sv.status)}"><span class="dot ${st.dot}"></span>${st.label}</span>
            <span class="id-chip">RAWG: <b>${g.rawg_id ?? "—"}</b></span>
            ${g.steam_appid ? `<span class="id-chip steam">Steam AppID: <b>${g.steam_appid}</b></span>` : ""}
            ${(g.genres || []).slice(0, 3).map((x) => `<span class="genre-pill">${esc(x)}</span>`).join("")}
          </div>
          ${editGameBtn(g)}
        </div>
      </div>
    </div>
    ${g.description ? `<p class="desc">${esc(g.description)}</p>` : ""}

    <section class="block">
      <h3>${t("blk_net_t")} <span class="n">${t("blk_net_n", { n: (sv.networks || []).length })}</span></h3>
      <p class="sub">${portsL ? `<b>${t("ports_prefix")}</b> <span style="font-family:var(--font-mono);direction:ltr;display:inline-block">${esc(portsL)}</span> — ` : ""}${t("blk_net_sub")}</p>
      ${networks || `<div class="note-box">${t("no_cidr")} ${addGameLink("add_link")}</div>`}
    </section>

    ${pops ? `<section class="block">
      <h3>${t("blk_pop_t")} <span class="n">${t("blk_pop_n", { n: (sv.pops || []).length })}</span></h3>
      <p class="sub">${t("blk_pop_sub")}</p>
      <div class="pop-grid">${pops}</div>
    </section>` : ""}

    ${domains ? `<section class="block">
      <h3>${t("blk_dom_t")} <span class="n">${(sv.domains || []).length}</span></h3>
      <div class="domain-chips">${domains}</div>
    </section>` : ""}

    ${sv.notes ? `<section class="block"><div class="note-box">${esc(sv.notes)}</div></section>` : ""}
    <div class="src-line">${sources}<span>${t("updated_line", { d: fdate(sv.updated || Date.now(), true) })}</span></div>`;
}

async function renderDetail(slug) {
  $app.innerHTML = `<div class="hero"><div class="skeleton" style="width:100%"></div></div>`;
  try {
    const d = await jget(`data/games/${slug}.json`);
    $app.innerHTML = detailHTML(d.game);
    bindCopy();
  } catch {
    $app.innerHTML = `<div class="empty" style="padding-top:80px"><div class="big">🛰️</div>${t("game_missing")}<br>${addGameLink("add_link")}</div>`;
  }
}

function renderAbout() {
  const gen = mem["data/index.json"]?.generated_at || lsIndex()?.generated_at;
  const FILES = [
    ["data/index.json", "lightweight index — search & grid"],
    ["data/games.json", "full database, one file"],
    ["data/games/{slug}.json", "one game: metadata + networks + POPs + domains"],
    ["data/lookup/by-appid.json", "Steam AppID → slug map"],
  ];
  const CARDS = [1, 2, 3, 4, 5];
  $app.innerHTML = `<div class="about">
    <h2>${t("about_t")}</h2>

    <h3>${t("about_cards_t")}</h3>
    <div class="feat-grid about-grid">
      ${CARDS.map((i) => `<div class="feat-card">
        <h4>${t(`about_c${i}_t`)}</h4>
        <p>${t(`about_c${i}_d`)}</p>
      </div>`).join("")}
    </div>

    <h3>${t("about_t4")}</h3>
    <p>${t("about_p4")} <a href="#" id="dev-toggle">${t("about_dev_link")}</a>${gen ? ` · ${t("stat_updated", { d: fdate(gen) })}` : ""}</p>
    <details class="dev-box" id="dev-box">
      <summary>${t("dev_t")}</summary>
      <p>${t("dev_p")}</p>
      <table class="api-table">
        ${FILES.map(([f, d]) => `<tr><td><code>${f}</code></td><td>${d}</td></tr>`).join("")}
      </table>
    </details>
  </div>`;
  document.getElementById("dev-toggle")?.addEventListener("click", (e) => {
    e.preventDefault();
    const box = document.getElementById("dev-box");
    box.open = !box.open;
  });
}

/* ---------------- router ---------------- */
function route() {
  const h = location.hash;
  const m = h.match(/^#\/g\/(.+)$/);
  if (m) {
    renderDetail(decodeURIComponent(m[1]));
  } else if (h === "#/about") {
    renderAbout();
  } else {
    if (INDEX) renderHome();
    else {
      $app.innerHTML = `<div class="hero" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;padding-top:30px">
        ${'<div class="skeleton"></div>'.repeat(8)}</div>`;
      loadIndex().then(() => { if (!location.hash.startsWith("#/g/") && location.hash !== "#/about") renderHome(); }).catch(() => {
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
    if (!location.hash.startsWith("#/g/")) { if (location.hash === "#/about") location.hash = "#/"; else if (location.hash === "#/" || !location.hash) renderHome(); }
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

// re-render current view when the language flips
window.addEventListener("gdb:lang", () => {
  searchInput.placeholder = t("search_ph");
  route();
});

I18N.init();
searchInput.placeholder = t("search_ph");
window.addEventListener("hashchange", route);
route();
bindCopy();

// anonymous contribution button in the top bar
const btnContrib = document.getElementById("btn-contribute");
btnContrib?.addEventListener("click", () => window.HQSubmit?.open("game"));

// single source of truth for GitHub links inside static HTML
const CONTRIB_URL = `${REPO}/issues/new?template=add-game.yml`;
document.querySelectorAll("[data-contrib-url]").forEach((a) => (a.href = CONTRIB_URL));

// service worker: cache static assets + JSON (GitHub Pages has no cache-control on POST; SW adds offline + speed)
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
