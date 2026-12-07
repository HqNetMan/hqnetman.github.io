/* CountryBlocks SPA — vanilla JS, hash routing, no build step. */
"use strict";

const STATE = { q: "", sort: "name" };
const $app = document.getElementById("app");
const mem = {};
const t = (...a) => I18N.t(...a);
const fdate = (...a) => I18N.fmtDate(...a);

/* ---------------- utils ---------------- */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const faNum = (s) => String(s).replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
const norm = (s) => faNum(String(s || "").toLowerCase()).replace(/\s+/g, " ").trim();
const fmtBytes = (b) => b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : b > 1024 ? `${Math.round(b / 1024)} KB` : `${b} B`;
const COPY_LIMIT = 20000; // don't stuff hundreds of thousands of lines into the clipboard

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
const PENCIL_SVG = `<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M4 20h4L19.5 8.5a2.12 2.12 0 0 0-3-3L5 17l-1 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m13.5 6.5 3 3" stroke="currentColor" stroke-width="1.8"/></svg>`;

/* ---------------- data ---------------- */
let INDEX = null;

async function loadIndex() {
  if (INDEX) return INDEX;
  INDEX = await jget("data/index.json");
  return INDEX;
}

function matches(c) {
  const q = norm(STATE.q);
  if (!q) return true;
  return q.split(" ").every((tok) => norm([c.name, c.cc]).join(" ").includes(tok));
}

function sortList(list) {
  const arr = [...list];
  if (STATE.sort === "cidrs") arr.sort((a, b) => (b.counts.ipv4 + b.counts.ipv6) - (a.counts.ipv4 + a.counts.ipv6));
  else arr.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  return arr;
}

/* ---------------- home ---------------- */
const FEAT_SVGS = {
  1: '<circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 6.5v7M6.5 10h7" stroke="currentColor" stroke-width="1.5"/><path d="m19 19-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  2: '<path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  3: '<rect x="7" y="7" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 15V6a2 2 0 0 1 2-2h9" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  4: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 12h17M12 3.5c2.8 2.6 2.8 14.4 0 17M12 3.5c-2.8 2.6-2.8 14.4 0 17" fill="none" stroke="currentColor" stroke-width="1.3"/>',
  5: '<path d="M12 8v5m0 3.2v.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/>',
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

function cardHTML(c) {
  return `<article class="cc-card" data-cc="${esc(c.cc)}" tabindex="0" role="link" aria-label="${esc(c.name)}">
    <div class="cc-flag">${esc(c.cc)}</div>
    <div style="flex:1;min-width:0">
      <h3>${esc(c.name)}</h3>
      <div class="cc-meta">
        <span><b>${c.counts.ipv4.toLocaleString("en")}</b> v4</span>
        <span><b>${c.counts.ipv6.toLocaleString("en")}</b> v6</span>
      </div>
    </div>
    <span class="cc-code">${esc(c.cc)}</span>
  </article>`;
}

function renderHome() {
  const list = sortList(INDEX.countries.filter(matches));
  const tot4 = INDEX.countries.reduce((a, c) => a + c.counts.ipv4, 0);
  const tot6 = INDEX.countries.reduce((a, c) => a + c.counts.ipv6, 0);

  $app.innerHTML = `
    <div class="hero">
      <div class="kicker">${t("hero_kicker")}</div>
      <h1>${t("hero_html")}</h1>
      <p class="lead">${t("hero_lead")}</p>
      <div class="stats-row">
        <span class="stat-chip"><span class="num">${INDEX.countries.length.toLocaleString("en")}</span><span class="lbl">${t("stat_countries")}</span></span>
        <span class="stat-chip"><span class="num">${tot4.toLocaleString("en")}</span><span class="lbl">${t("stat_cidr4")}</span></span>
        <span class="stat-chip"><span class="num">${tot6.toLocaleString("en")}</span><span class="lbl">${t("stat_cidr6")}</span></span>
        ${INDEX.generated_at ? `<span class="stat-chip updated"><span class="num">${t("stat_updated", { d: fdate(INDEX.generated_at) })}</span></span>` : ""}
      </div>
    </div>

    <div class="feat-grid">${featureCards()}</div>

    <div class="mission">
      <div class="mission-badge">
        <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="var(--surface-2)"/>
          <circle cx="16" cy="16" r="9" fill="none" stroke="var(--mint)" stroke-width="1.8"/>
          <path d="M7 16h18M16 7c3.5 4 3.5 14 0 18M16 7c-3.5 4-3.5 14 0 18" stroke="var(--mint)" stroke-width="1.3" fill="none"/>
        </svg>
      </div>
      <div>
        <b>${t("mission_t")}</b>
        <p>${t("mission_d")} <a href="../" title="${t("mission_link")}">${t("mission_link")}</a></p>
      </div>
    </div>

    <div class="filterbar" role="toolbar" aria-label="${t("search_ph")}">
      <span class="chip-sep"></span>
      <select class="sortsel" id="sortsel" aria-label="${t("sort_name")}">
        <option value="name" ${STATE.sort === "name" ? "selected" : ""}>${t("sort_name")}</option>
        <option value="cidrs" ${STATE.sort === "cidrs" ? "selected" : ""}>${t("sort_cidrs")}</option>
      </select>
    </div>
    <div class="result-line">${t("results_n", { n: list.length })}</div>
    <div class="cc-grid">
      ${list.length ? list.map(cardHTML).join("") : `<div class="empty"><div class="big">🌍</div>${t("empty_q")}</div>`}
    </div>`;

  $app.querySelectorAll(".cc-card").forEach((c) => {
    const go = () => (location.hash = `#/c/${c.dataset.cc}`);
    c.addEventListener("click", go);
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  const sel = document.getElementById("sortsel");
  sel?.addEventListener("change", () => { STATE.sort = sel.value; renderHome(); });
}

/* ---------------- detail ---------------- */
const FILE_DEFS = [
  { key: "ipv4_txt", file: "ipv4.txt", label: "fmt_txt_v4", desc: "fmt_txt_v4_d", icon: "TXT" },
  { key: "ipv6_txt", file: "ipv6.txt", label: "fmt_txt_v6", desc: "fmt_txt_v6_d", icon: "TXT" },
  { key: "combined_txt", file: "combined.txt", label: "fmt_txt_all", desc: "fmt_txt_all_d", icon: "TXT" },
  { key: "ipv4_netset", file: "ipv4.netset", label: "fmt_netset", desc: "fmt_netset_d", icon: "NS" },
  { key: "blocks_json", file: "blocks.json", label: "fmt_json", desc: "fmt_json_d", icon: "JSON" },
];

function detailHTML(c) {
  const rows = FILE_DEFS.filter((f) => c.files[f.key] > 0 || f.key !== "ipv6_txt").map((f) => `
    <tr>
      <td><code>${f.file}</code><div class="size">${fmtBytes(c.files[f.key] || 0)}</div></td>
      <td class="fmt-desc">${t(f.desc)}</td>
      <td>
        <a class="dl" href="data/countries/${esc(c.cc)}/${f.file}" download="${esc(c.cc)}-${f.file}">⬇ ${t("fmt_download")}</a>
        ${(f.key === "ipv4_txt" && c.counts.ipv4 <= COPY_LIMIT) ? `<button class="dl copy-file" data-cc="${esc(c.cc)}" data-file="ipv4.txt">⧉ ${t("fmt_copy")}</button>` : ""}
      </td>
    </tr>`).join("");

  const bigNote = c.counts.ipv4 > COPY_LIMIT ? `<div class="note-box">${t("big_list_note", { n: c.counts.ipv4.toLocaleString("en") })}</div>` : "";

  return `
    <div class="crumb"><a href="#/">${t("crumb_home")}</a> / ${esc(c.name)}</div>
    <div class="detail-hero">
      <div class="ph-bg"></div>
      <div class="in">
        <div class="cc-flag" style="width:64px;height:46px;font-size:17px;border-radius:10px">${esc(c.cc)}</div>
        <div>
          <h2>${esc(c.name)}</h2>
          <div class="idline">
            <span class="id-chip">${t("count_v4")}: <b>${c.counts.ipv4.toLocaleString("en")}</b></span>
            <span class="id-chip">${t("count_v6")}: <b>${c.counts.ipv6.toLocaleString("en")}</b></span>
            ${INDEX.generated_at ? `<span class="id-chip">${t("updated_line", { d: fdate(INDEX.generated_at) })}</span>` : ""}
          </div>
          <button type="button" class="btn-edit-game" data-hqopen="blocks" data-prefill='${esc(JSON.stringify({ country: c.cc }))}'>${PENCIL_SVG}<span>${t("report_link")}</span></button>
        </div>
      </div>
    </div>

    <section class="block">
      <h3>${t("fmt_t")}</h3>
      <p class="sub">${t("fmt_sub")}</p>
      ${bigNote}
      <table class="fmt-table">
        <thead><tr><th>File</th><th>Format</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </section>

    <section class="block" id="preview-sec">
      <h3>${t("preview_t")}</h3>
      <p class="sub">${t("preview_sub", { f: "ipv4.txt" })}</p>
      <pre class="pre-view" id="preview-box">…</pre>
    </section>

    <section class="block">
      <h3>${t("usage_t")}</h3>
      <div class="usage-box">
        <h5>${t("usage1_c")}</h5>
        <code>ipset create ${esc(c.cc.toLowerCase())} hash:net family inet</code>
        <code>curl -s https://hqnetman.github.io/blocks/data/countries/${esc(c.cc)}/ipv4.txt | xargs -n1 ipset add ${esc(c.cc.toLowerCase())}</code>
        <h5>${t("usage2_c")}</h5>
        <code>nft add set inet filter ${esc(c.cc.toLowerCase())} '{ type ipv4_addr; flags interval; }'</code>
        <h5>${t("usage3_c")}</h5>
        <p>${t("usage3_p")}</p>
        <h5>${t("usage4_c")}</h5>
        <p>${t("usage4_p")}</p>
      </div>
    </section>

    <section class="block">
      <h3>${t("src_t")}</h3>
      <p class="sub">${t("src_p")}</p>
    </section>`;
}

async function renderDetail(cc) {
  cc = cc.toUpperCase();
  const c = (INDEX.countries.find((x) => x.cc === cc));
  if (!c) {
    $app.innerHTML = `<div class="empty" style="padding-top:80px"><div class="big">🌍</div>${t("country_missing")}</div>`;
    return;
  }
  $app.innerHTML = detailHTML(c);
  $app.querySelectorAll("[data-copy]").forEach((b) =>
    b.addEventListener("click", (e) => { e.stopPropagation(); copyText(b.dataset.copy, b); }));
  $app.querySelectorAll(".copy-file").forEach((b) =>
    b.addEventListener("click", async () => {
      const txt = await fetch(`data/countries/${b.dataset.cc}/${b.dataset.file}`).then((r) => r.text());
      copyText(txt, b);
    }));
  // preview
  fetch(`data/countries/${cc}/ipv4.txt`)
    .then((r) => r.text())
    .then((txt) => {
      const head = txt.split("\n").slice(0, 40).join("\n");
      const box = document.getElementById("preview-box");
      if (box) box.textContent = head + (txt.split("\n").length > 40 ? "\n…" : "");
    })
    .catch(() => {
      const box = document.getElementById("preview-box");
      if (box) box.textContent = "—";
    });
}

function renderAbout() {
  const FILES = [
    ["data/index.json", "master index — countries, counts, file sizes"],
    ["data/countries/{CC}/ipv4.txt", "one IPv4 CIDR per line"],
    ["data/countries/{CC}/ipv6.txt", "one IPv6 CIDR per line"],
    ["data/countries/{CC}/combined.txt", "v4 + v6 in one file"],
    ["data/countries/{CC}/ipv4.netset", "FireHOL-compatible netset"],
    ["data/countries/{CC}/blocks.json", "structured JSON with counts"],
  ];
  $app.innerHTML = `<div class="about">
    <h2>${t("about_t")}</h2>
    <h3>${t("about_cards_t")}</h3>
    <div class="feat-grid about-grid">
      ${[1, 2, 3, 4, 5].map((i) => `<div class="feat-card"><h4>${t(`about_c${i}_t`)}</h4><p>${t(`about_c${i}_d`)}</p></div>`).join("")}
    </div>
    <h3>${t("dev_t")}</h3>
    <p>${t("dev_p")}</p>
    <table class="api-table">
      ${FILES.map(([f, d]) => `<tr><td><code>${f}</code></td><td>${d}</td></tr>`).join("")}
    </table>
  </div>`;
}

/* ---------------- router ---------------- */
function route() {
  const h = location.hash;
  const m = h.match(/^#\/c\/([A-Za-z]{2})$/);
  if (m) {
    if (INDEX) renderDetail(m[1]);
    else loadIndex().then(() => renderDetail(m[1])).catch(() => loadFail());
  } else if (h === "#/about") {
    renderAbout();
  } else {
    if (INDEX) renderHome();
    else {
      $app.innerHTML = `<div class="hero" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;padding-top:30px">
        ${'<div class="skeleton"></div>'.repeat(9)}</div>`;
      loadIndex().then(() => { if (!location.hash.startsWith("#/c/") && location.hash !== "#/about") renderHome(); }).catch(loadFail);
    }
  }
  window.scrollTo({ top: 0 });
}

function loadFail() {
  $app.innerHTML = `<div class="empty" style="padding-top:90px"><div class="big">⚠️</div>${t("load_fail")}</div>`;
}

/* ---------------- boot ---------------- */
const searchInput = document.getElementById("search");
let searchDebounce;
searchInput.addEventListener("input", () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => {
    STATE.q = searchInput.value;
    if (!location.hash.startsWith("#/c/")) { if (location.hash === "#/about") location.hash = "#/"; else if (location.hash === "#/" || !location.hash) renderHome(); }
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

window.addEventListener("cc:lang", () => {
  searchInput.placeholder = t("search_ph");
  route();
});

I18N.init();
searchInput.placeholder = t("search_ph");
window.addEventListener("hashchange", route);
route();

/* anonymous contribution: top-bar button + any rendered [data-hqopen] */
document.getElementById("btn-report")?.addEventListener("click", () => window.HQSubmit?.open("blocks"));
$app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-hqopen]");
  if (!el) return;
  let prefill = {};
  if (el.dataset.prefill) { try { prefill = JSON.parse(el.dataset.prefill); } catch { /* ignore */ } }
  window.HQSubmit?.open(el.dataset.hqopen, prefill);
});
