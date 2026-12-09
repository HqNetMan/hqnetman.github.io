/* GameNetDB SPA — vanilla JS, hash routing, no build step. */
"use strict";

const STATE = { q: "", genre: null, status: null, sort: "name", cap: 60 };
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
  const data = await r.json();
  mem[url] = data;
  return data;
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

function portsLabel(ports) {
  if (!ports || !ports.length) return "";
  return ports.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(", ");
}

const COPY_SVG = `<i class="fa-regular fa-copy ico-copy" aria-hidden="true"></i>`;

function copyBtn(text, titleKey = "copy") {
  const title = t(titleKey);
  return `<button class="copy-btn" data-copy="${esc(text)}" title="${title}" aria-label="${title}">${COPY_SVG}</button>`;
}

function addGameLink(txtKey) {
  return `<button type="button" class="linklike" data-hqopen="game">${t(txtKey)}</button>`;
}

/* pre-filled anonymous "Edit game info" form (opens on-site, no account) */
const PENCIL_SVG = `<i class="fa-solid fa-pen ico-pen" aria-hidden="true"></i>`;

function editGameBtn(g) {
  const prefill = esc(JSON.stringify({ name: g.name || "", appid: g.steam_appid || "", slug: g.slug || "" }));
  return `<button type="button" class="btn-edit-game" data-hqopen="edit" data-prefill='${prefill}'>${PENCIL_SVG}<span>${t("edit_link")}</span></button>`;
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

/* ---------------- search (HQSearch advanced pattern engine) ---------------- */
let engine = null;
function getEngine() {
  if (engine || !INDEX) return engine;
  engine = HQSearch.createEngine({
    docs: INDEX,
    name: (g) => g.name || "",
    extra: (g) => [
      ...(g.aliases || []), g.slug || "",
      g.steam_appid || "", g.rawg_id || "",
      ...Object.keys(g.package_name || {}), ...Object.values(g.package_name || {}),
      ...(g.genres || []), g.release_year || "",
    ],
    filters: (g) => ({
      platform: Object.keys(g.package_name || {}),
      appid: g.steam_appid ? String(g.steam_appid) : undefined,
      rawg: g.rawg_id ? String(g.rawg_id) : undefined,
      status: g.status,
      genre: g.genres || [],
    }),
    boost: (g) => (g.pop_count || 0) / 300,
  });
  return engine;
}

const PAGE = 60; // cards per batch — never render 54k nodes at once

/** Query search + chip filters. Empty query → doc order (the sort selector rules). */
function currentHits() {
  const res = HQSearch.search(getEngine(), STATE.q);
  let hits = res.hits;
  if (STATE.genre) hits = hits.filter((h) => (h.doc.genres || []).includes(STATE.genre));
  if (STATE.status) hits = hits.filter((h) => (h.doc.status || "unknown") === STATE.status);
  return { res, hits };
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
function cardHTML(g, hi) {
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
      <h3>${HQSearch.hlHTML(g.name, hi)}</h3>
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
      <div class="feat-ico f${i}"><i class="fa-solid ${FEAT_ICONS[i]}" aria-hidden="true"></i></div>
      <h4>${t(`feat${i}_t`)}</h4>
      <p>${t(`feat${i}_d`)}</p>
    </div>`).join("");
}

const FEAT_ICONS = { 1: "fa-magnifying-glass", 2: "fa-crosshairs", 3: "fa-display", 4: "fa-wave-square", 5: "fa-code", 6: "fa-plus" };

function renderHome() {
  const genres = [...new Set(INDEX.flatMap((g) => g.genres || []))].sort();
  const statuses = [...new Set(INDEX.map((g) => g.status || "unknown"))];
  const total = INDEX.reduce((a, g) => a + g.cidr_count, 0);
  const pops = INDEX.reduce((a, g) => a + g.pop_count, 0);
  const gen = mem["data/index.json"]?.generated_at || lsIndex()?.generated_at;

  $app.innerHTML = `
    <div class="hero">
      <div class="kicker">${t("hero_kicker")}</div>
      <h1>${t("hero_html")}</h1>
      <p class="lead">${t("hero_lead")}</p>
      <div class="stats-row">
        <span class="stat-chip"><i class="fa-solid fa-gamepad" aria-hidden="true"></i><span class="num">${INDEX.length}</span><span class="lbl">${t("stat_games")}</span></span>
        <span class="stat-chip"><i class="fa-solid fa-network-wired" aria-hidden="true"></i><span class="num">${total.toLocaleString("en")}</span><span class="lbl">${t("stat_cidrs")}</span></span>
        <span class="stat-chip"><i class="fa-solid fa-server" aria-hidden="true"></i><span class="num">${pops}</span><span class="lbl">${t("stat_pops")}</span></span>
        ${gen ? `<span class="stat-chip updated"><i class="fa-solid fa-clock" aria-hidden="true"></i><span class="num">${t("stat_updated", { d: fdate(gen) })}</span></span>` : ""}
      </div>
      <div class="anon-cta">
        <i class="fa-solid fa-hand-pointer" aria-hidden="true"></i>
        <span>${t("anon_cta")}</span>
        <button type="button" class="btn-anon" id="btn-anon">${t("anon_cta_link")}</button>
      </div>
    </div>

    <div class="feat-grid">${featureCards()}</div>

    <div class="mission">
      <div class="mission-badge"><i class="fa-solid fa-bullseye" aria-hidden="true"></i></div>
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
    <div class="result-line" id="result-line"></div>
    <div class="grid" id="grid"></div>`;

  bindHomeEvents();
  renderResults();
}

/** Re-renders ONLY the result line + grid (fast path for typing/filtering). */
function renderResults() {
  const { res, hits } = currentHits();
  let arr;
  if (res.scored) arr = hits;                                  // relevance order
  else arr = sortGames(hits.map((h) => h.doc)).map((d) => ({ doc: d, hi: undefined }));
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
      : `<div class="empty"><div class="big"><i class="fa-solid fa-satellite-dish" aria-hidden="true"></i></div>${t("empty_q")} ${addGameLink("empty_q_link")}.</div>`}
    ${total > view.length ? `<div class="more-wrap"><button type="button" class="btn-more" id="btn-more"><i class="fa-solid fa-angle-down" aria-hidden="true"></i>${HQSearch.esc(HQSearch.L("load_more"))}</button></div>` : ""}`;

  bindResults();
}

function bindResults() {
  const gridEl = document.getElementById("grid");
  gridEl.querySelectorAll(".card").forEach((c) => {
    const go = () => (location.hash = `#/g/${c.dataset.slug}`);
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
  document.getElementById("btn-anon")?.addEventListener("click", () => window.HQSubmit?.open("game"));
  $app.querySelectorAll(".chip[data-genre]").forEach((b) =>
    b.addEventListener("click", () => { STATE.genre = b.dataset.genre || null; renderResults(); }));
  $app.querySelectorAll(".chip[data-status]").forEach((b) =>
    b.addEventListener("click", () => { STATE.status = STATE.status === b.dataset.status ? null : b.dataset.status; renderResults(); }));
  const sel = document.getElementById("sortsel");
  sel?.addEventListener("change", () => { STATE.sort = sel.value; renderResults(); });
}

/* ---------------- detail ---------------- */
function relayCommand(ip, ports) {
  return ports && ports.length ? `tcping ${ip} ${ports[0][0]}` : `ping ${ip}`;
}

function domKind(kind) {
  return kind === "cdn" ? t("dom_cdn") : kind === "community" ? t("dom_community") : t("dom_service");
}

const PKG_ICONS = {
  android: "fa-brands fa-android", ios: "fa-brands fa-apple", macos: "fa-brands fa-apple",
  windows: "fa-brands fa-windows", web: "fa-solid fa-globe",
};

function packageChips(g) {
  const entries = Object.entries(g.package_name || {});
  if (!entries.length) return "";
  return `<section class="block">
    <h3><i class="fa-solid fa-box" aria-hidden="true"></i>${t("blk_pack_t")} <span class="n">${entries.length}</span></h3>
    <p class="sub">${t("blk_pack_sub")}</p>
    <div class="domain-chips">${entries.map(([p, v]) =>
      `<span class="domain-chip"><i class="${PKG_ICONS[p] || "fa-solid fa-cube"}" aria-hidden="true"></i>${esc(v)}${copyBtn(v, "copy")}<span class="k">${esc(p)}</span></span>`
    ).join("")}</div>
  </section>`;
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
      ${all4 ? `<button class="btn-copy-all" data-copy="${esc(all4)}"><i class="fa-regular fa-clipboard" aria-hidden="true"></i>${t("copy_all_v4")}</button>` : ""}
      ${all6 ? `<button class="btn-copy-all" data-copy="${esc(all6)}"><i class="fa-regular fa-clipboard" aria-hidden="true"></i>${t("copy_all_v6")}</button>` : ""}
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
    <div class="crumb"><a href="#/"><i class="fa-solid fa-house" aria-hidden="true"></i>${t("crumb_home")}</a><i class="fa-solid fa-angle-right" aria-hidden="true"></i><span>${esc(g.name)}</span></div>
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

    ${packageChips(g)}

    <section class="block">
      <h3><i class="fa-solid fa-network-wired" aria-hidden="true"></i>${t("blk_net_t")} <span class="n">${t("blk_net_n", { n: (sv.networks || []).length })}</span></h3>
      <p class="sub">${portsL ? `<b>${t("ports_prefix")}</b> <span style="font-family:var(--font-mono);direction:ltr;display:inline-block">${esc(portsL)}</span> — ` : ""}${t("blk_net_sub")}</p>
      ${networks || `<div class="note-box">${t("no_cidr")} ${addGameLink("add_link")}</div>`}
    </section>

    ${pops ? `<section class="block">
      <h3><i class="fa-solid fa-server" aria-hidden="true"></i>${t("blk_pop_t")} <span class="n">${t("blk_pop_n", { n: (sv.pops || []).length })}</span></h3>
      <p class="sub">${t("blk_pop_sub")}</p>
      <div class="pop-grid">${pops}</div>
    </section>` : ""}

    ${domains ? `<section class="block">
      <h3><i class="fa-solid fa-globe" aria-hidden="true"></i>${t("blk_dom_t")} <span class="n">${(sv.domains || []).length}</span></h3>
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
    $app.innerHTML = `<div class="empty" style="padding-top:80px"><div class="big"><i class="fa-solid fa-satellite-dish" aria-hidden="true"></i></div>${t("game_missing")}<br>${addGameLink("add_link")}</div>`;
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
    if (!location.hash || location.hash === "#/") renderResults();
    else if (!location.hash.startsWith("#/g/")) renderResults();
    else location.hash = "#/";
  }, 180);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== searchInput) {
    e.preventDefault(); searchInput.focus();
  }
});

/* advanced search suggestions + pattern help (shared engine UI) */
HQSearch.attach(searchInput, {
  engine: getEngine,
  perRow: 8,
  name: (g) => g.name || "",
  icon: (g) => g.icon
    ? `<img src="${esc(g.icon)}" alt="">`
    : '<i class="fa-solid fa-gamepad" aria-hidden="true"></i>',
  sub: (g) => {
    const parts = [];
    if (g.steam_appid) parts.push(`appid ${g.steam_appid}`);
    if ((g.genres || [])[0]) parts.push(HQSearch.esc(g.genres[0]));
    const pkg = Object.values(g.package_name || {})[0];
    if (pkg) parts.push(`<code>${HQSearch.esc(pkg)}</code>`);
    return parts.join(" · ");
  },
  onpick: (g) => { location.hash = `#/g/${g.slug}`; },
  onenter: () => {
    if (location.hash.startsWith("#/g/") || location.hash === "#/about") location.hash = "#/";
    else renderResults();
  },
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

/* anonymous contribution button in the top bar */
const btnContrib = document.getElementById("btn-contribute");
btnContrib?.addEventListener("click", () => window.HQSubmit?.open("game"));

/* open the anonymous form from anywhere inside rendered content
   ("add this game" links, "edit this game" button, …) */
$app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-hqopen]");
  if (!el) return;
  let prefill = {};
  if (el.dataset.prefill) { try { prefill = JSON.parse(el.dataset.prefill); } catch { /* ignore */ } }
  window.HQSubmit?.open(el.dataset.hqopen, prefill);
});

// service worker: cache static assets + JSON (GitHub Pages has no cache-control on POST; SW adds offline + speed)
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
