/* ============================================================
   HqNetMan — advanced pattern search engine (shared, no deps)
   ============================================================
   One engine powers the search box of every section (games,
   services, DNS, country blocks).

   QUERY PATTERN SYNTAX
   --------------------
     pubg mobile            all words must match (AND)
     "call of duty"         exact phrase
     -online                exclude a word
     -"grand theft"         exclude a phrase
     pubg|fortnite          match either (OR, chainable)
     field:value            field filter (section-specific, e.g.
                            platform:windows · appid:730 ·
                            status:public · genre:action ·
                            country:iran · region:iran · tag:adblock ·
                            cat:social · cc:de)
     -field:value           exclude docs matching that filter

   MATCHING
   --------
     Tiered scoring per term: exact name > name prefix > word
     prefix > name substring > any-field substring. Typos are
     tolerated automatically (trigram index + bounded Levenshtein,
     distance 1, or 2 for long words) and marked as fuzzy.

   Everything is length-preserving normalized (Persian/Arabic
   digits folded, Arabic letters unified, accents stripped), so
   "پوکمون", "Pokémon" and "pokemon" all find the same games.
   ============================================================ */
"use strict";

window.HQSearch = (() => {

  /* ---------------- tiny i18n (engine-owned UI strings) ---------------- */

  const STR = {
    en: {
      sug_none: "No matches",
      sug_tip: 'Patterns: "exact phrase" · -exclude · a|b (either) · field:value',
      sug_enter: "Enter to search everything",
      help_t: "Search patterns",
      help_and: "word word — both words must appear",
      help_phrase: '"call of duty" — exact phrase',
      help_exclude: "-online — leave out a word",
      help_or: "pubg|fortnite — match either one",
      help_field: "field:value — e.g. platform:windows, appid:730, status:public, genre:action",
      help_fuzzy: "Typos are tolerated — pokemn still finds Pokémon.",
      show_of: "showing {a} of {b}",
      load_more: "Load more",
      fuzzy_note: "typo-tolerant matches included",
      unknown_filter: "unknown filter: {f}",
    },
    fa: {
      sug_none: "موردی یافت نشد",
      sug_tip: "الگوها: «عبارت دقیق» · -حذف · الف|ب (یکی) · field:value",
      sug_enter: "Enter برای جست‌وجوی همه",
      help_t: "الگوهای جست‌وجو",
      help_and: "کلمه کلمه — هر دو باید باشند",
      help_phrase: "«call of duty» — عبارت دقیق",
      help_exclude: "-online — حذف یک واژه",
      help_or: "pubg|fortnite — یکی از این دو",
      help_field: "field:value — مثل platform:windows یا appid:730 یا genre:action",
      help_fuzzy: "غلط تایپی بخشیده می‌شود — pokemn هم Pokémon را می‌یابد.",
      show_of: "نمایش {a} از {b}",
      load_more: "نمایش بیشتر",
      fuzzy_note: "نتایج با تحمل غلط تایپی",
      unknown_filter: "فیلتر ناشناس: {f}",
    },
    ar: {
      sug_none: "لا نتائج",
      sug_tip: "الأنماط: «عبارة دقيقة» · -استبعاد · أ|ب (أحدهما) · field:value",
      sug_enter: "اضغط Enter للبحث في الكل",
      help_t: "أنماط البحث",
      help_and: "كلمة كلمة — يجب وجود الكلمتين",
      help_phrase: "«call of duty» — عبارة دقيقة",
      help_exclude: "-online — استبعاد كلمة",
      help_or: "pubg|fortnite — أحدهما يكفي",
      help_field: "field:value — مثل platform:windows أو appid:730 أو genre:action",
      help_fuzzy: "الأخطاء المطبعية تُغتفر — pokemn تجد Pokémon.",
      show_of: "عرض {a} من {b}",
      load_more: "المزيد",
      fuzzy_note: "نتائج متسامحة مع الأخطاء",
      unknown_filter: "مُرشِّح مجهول: {f}",
    },
  };

  function lang() {
    try { if (window.I18N && I18N.lang) return I18N.lang; } catch (e) { /* ignore */ }
    return (document.documentElement.lang || "en").slice(0, 2);
  }
  function L(key, vars) {
    const d = STR[lang()] || STR.en;
    let s = d[key] !== undefined ? d[key] : STR.en[key] || "";
    if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
    return s;
  }

  /* ---------------- normalization (length-preserving) ---------------- */

  const ASCII_RE = /^[\x20-\x7e]*$/;
  const COMBINING_RE = /[\u0300-\u036f]/;
  const FA_DIGITS = { "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9" };
  const AR_DIGITS = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
  const CHAR_MAP = {
    "ي": "ی", "ى": "ی", "ك": "ک", "أ": "ا", "إ": "ا", "آ": "ا", "ة": "ه",
    "İ": "i", "ı": "i",
    "à": "a", "á": "a", "â": "a", "ã": "a", "ä": "a", "å": "a", "ā": "a",
    "ç": "c", "ć": "c", "č": "c",
    "è": "e", "é": "e", "ê": "e", "ë": "e", "ē": "e",
    "ì": "i", "í": "i", "î": "i", "ï": "i", "ī": "i",
    "ñ": "n", "ń": "n",
    "ò": "o", "ó": "o", "ô": "o", "õ": "o", "ö": "o", "ø": "o", "ō": "o",
    "ù": "u", "ú": "u", "û": "u", "ü": "u", "ū": "u",
    "ý": "y", "ÿ": "y",
    "š": "s", "ś": "s", "ş": "s",
    "ž": "z", "ź": "z", "ż": "z",
    "ğ": "g", "ģ": "g", "ł": "l", "ļ": "l", "ķ": "k", "Ņ": "n", "ŗ": "r",
    "ţ": "t", "ŧ": "t", "ď": "d", "ĝ": "g", "ĥ": "h", "ĵ": "j",
  };

  /** Fold a string for matching — 1:1 per character, offsets preserved. */
  function fold(s) {
    s = String(s == null ? "" : s);
    if (COMBINING_RE.test(s)) s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (ASCII_RE.test(s)) return s.toLowerCase();
    let out = "";
    for (let i = 0; i < s.length; i++) {
      const ch = s.charAt(i);
      out += CHAR_MAP[ch] !== undefined ? CHAR_MAP[ch]
        : FA_DIGITS[ch] !== undefined ? FA_DIGITS[ch]
        : AR_DIGITS[ch] !== undefined ? AR_DIGITS[ch]
        : ch.toLowerCase();
    }
    return out;
  }

  /** Fold + collapse whitespace (for query parsing / haystack matching). */
  function normalize(s) {
    return fold(s).replace(/[\s\u200b-\u200f\u2060\u00a0]+/g, " ").trim();
  }

  /* ---------------- escaping ---------------- */

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------------- query parsing ---------------- */

  const TOKEN_RE = /-?[a-zA-Z_][a-zA-Z0-9_]*:"[^"]*"|-?"[^"]*"|\S+/g;
  const FILTER_RE = /^-?([a-zA-Z_][a-zA-Z0-9_]*):(.+)$/;

  /**
   * Parse a query string into an AST:
   *   { terms:[t], or:[[t,t]], phrases:[p], excluded:[x],
   *     filters:[{f,v}], filtersNeg:[{f,v}], hasText }
   * All text is folded (lowercased etc.) here.
   */
  function parse(rawQ) {
    const ast = { terms: [], or: [], phrases: [], excluded: [], filters: [], filtersNeg: [], hasText: false };
    const atoms = [];
    const toks = String(rawQ == null ? "" : rawQ).match(TOKEN_RE) || [];
    for (const tk of toks) {
      if (tk === "|") { if (atoms.length) atoms.push({ orJoin: true }); continue; }
      atoms.push({ raw: tk });
    }
    for (let i = 0; i < atoms.length; i++) {
      const a = atoms[i];
      if (a.orJoin) continue;
      const neg = a.raw.charAt(0) === "-";
      const body = neg ? a.raw.slice(1) : a.raw;
      if (!body) continue;

      // OR chain: a | b | c
      if (i + 1 < atoms.length && atoms[i + 1].orJoin) {
        const grp = [atomText(body)];
        let j = i + 1;
        while (j < atoms.length && atoms[j].orJoin) {
          const nxt = atoms[j + 1];
          if (!nxt || nxt.orJoin) break;
          const t2 = atomText(neg ? nxt.raw.slice(1) : nxt.raw);
          if (t2) grp.push(t2);
          j += 2;
        }
        ast.or.push(grp.filter(Boolean));
        ast.hasText = true;
        continue;
      }

      const fm = body.match(/^-?([^:\s]+):(.+)$/s);
      if (fm) {
        const field = normalize(fm[1]).normalize("NFKC").replace(/[^a-z0-9_]/g, "");
        const v = normalize(fm[2].replace(/"/g, ""));
        if (field && v) (neg ? ast.filtersNeg : ast.filters).push({ f: field, v, raw: normalize(body.replace(/"/g, "")) });
        continue;
      }
      // single atom that carries its own OR chain: a|b|c
      if (!body.startsWith('"') && body.includes("|")) {
        const grp = body.split("|").map((x) => normalize(x.replace(/"/g, ""))).filter(Boolean);
        if (grp.length) {
          if (neg) ast.excluded.push(...grp);
          else { ast.or.push(grp); ast.hasText = true; }
        }
        continue;
      }

      if (body.startsWith('"')) {
        const ph = normalize(body.replace(/"/g, ""));
        if (ph) neg ? ast.excluded.push(ph) : (ast.phrases.push(ph), ast.hasText = true);
        continue;
      }
      const t = normalize(body);
      if (!t) continue;
      if (neg) ast.excluded.push(t);
      else { ast.terms.push(t); ast.hasText = true; }
    }
    return ast;
  }

  function atomText(body) {
    if (!body) return "";
    if (body.startsWith('"')) return normalize(body.replace(/"/g, ""));
    return normalize(body);
  }

  const parseCache = new Map(); // small LRU-ish
  function cachedParse(q) {
    let a = parseCache.get(q);
    if (a) return a;
    a = parse(q);
    if (parseCache.size > 300) parseCache.clear();
    parseCache.set(q, a);
    return a;
  }

  /* ---------------- Damerau-Levenshtein (bounded, OSA) ---------------- */

  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const m = a.length, n = b.length;
    let prev2 = null;
    let prev = new Array(n + 1);
    let cur = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      cur[0] = i;
      let best = cur[0];
      const ca = a.charCodeAt(i - 1);
      for (let j = 1; j <= n; j++) {
        const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
        let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (i > 1 && j > 1 && ca === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === b.charCodeAt(j - 1)) {
          v = Math.min(v, prev2[j - 2] + 1); // transposition (coutner -> counter)
        }
        cur[j] = v;
        if (v < best) best = v;
      }
      if (best > max) return max + 1;
      prev2 = prev; prev = cur; cur = new Array(n + 1);
    }
    return prev[n];
  }

  /* ---------------- engine ---------------- */

  /**
   * createEngine({docs, name, extra, filters, boost})
   *   name(d)    → display name (original case)
   *   extra(d)   → array|string of additional searchable text
   *   filters(d) → { field: value | [values...] } for field:value filters
   *   boost(d)   → number, popularity nudge (small scores only)
   */
  function createEngine(cfg) {
    const docs = cfg.docs || [];
    const N = docs.length;
    const e = {
      docs, cfg, len: N,
      nameO: new Array(N), nameF: new Array(N), nameN: new Array(N),
      words: new Array(N), hay: new Array(N), ftr: new Array(N), bst: new Float64Array(N),
      tri: null, filterKeys: new Set(),
    };
    for (let i = 0; i < N; i++) {
      const d = docs[i];
      const nm = String(cfg.name ? cfg.name(d) : (d.name || d.cc || ""));
      e.nameO[i] = nm;
      e.nameF[i] = fold(nm);
      e.nameN[i] = normalize(nm);
      e.words[i] = e.nameN[i] ? e.nameN[i].split(" ") : [];
      const ex = cfg.extra ? cfg.extra(d) : [];
      const extxt = Array.isArray(ex) ? ex.join(" ") : String(ex || "");
      e.hay[i] = normalize(nm + " " + extxt);
      const f = cfg.filters ? (cfg.filters(d) || {}) : {};
      for (const k of Object.keys(f)) e.filterKeys.add(k);
      e.ftr[i] = f;
      e.bst[i] = cfg.boost ? Number(cfg.boost(d) || 0) : 0;
    }
    return e;
  }

  /* trigram index → candidate docs for fuzzy matching (lazy) */
  function trigramsOf(w) {
    const out = [];
    for (let p = 0; p + 3 <= w.length; p++) out.push(w.slice(p, p + 3));
    return out;
  }
  function ensureTri(e) {
    if (e.tri) return e.tri;
    const m = new Map();
    for (let i = 0; i < e.len; i++) {
      const ws = e.words[i];
      for (let k = 0; k < ws.length; k++) {
        const w = ws[k];
        if (w.length < 3) continue;
        const gs = trigramsOf(w);
        for (let g = 0; g < gs.length; g++) {
          let arr = m.get(gs[g]);
          if (!arr) m.set(gs[g], (arr = []));
          if (arr.length < 400) arr.push(i); // cap pathological trigrams
        }
      }
    }
    e.tri = m;
    return m;
  }

  function termScore(e, i, term) {
    const n = e.nameN[i];
    if (n === term) return 1200;
    if (n.startsWith(term)) return 520;
    const w = e.words[i];
    for (let k = 0; k < w.length; k++) {
      if (w[k] === term) return 380;            // exact word hit
      if (w[k].startsWith(term)) return 330;    // word-prefix hit
    }
    if (n.includes(term)) return 260;
    if (e.hay[i].indexOf(term) !== -1) return 130;
    return 0;
  }

  function fuzzyScore(e, i, term) {
    if (term.length < 4) return 0;
    const tri = ensureTri(e);
    const gs = trigramsOf(term);
    if (!gs.length) return 0;
    const maxD = term.length >= 6 ? 2 : 1;
    // candidates: docs sharing any trigram with the term — only DOC i counts
    const cand = new Set();
    for (let g = 0; g < gs.length; g++) {
      const arr = tri.get(gs[g]);
      if (arr) for (let k = 0; k < arr.length; k++) cand.add(arr[k]);
    }
    if (!cand.has(i)) return 0;
    let best = 0;
    const ws = e.words[i];
    for (let k = 0; k < ws.length; k++) {
      // compare the whole word AND its hyphen/colon parts
      // ("counter-strike" must fuzzy-match "counter" and "strike" too)
      const parts = ws[k].split(/[-:._]/);
      for (let p = 0; p < parts.length; p++) {
        const w = parts[p];
        if (!w) continue;
        if (Math.abs(w.length - term.length) > maxD) continue;
        const d = lev(term, w, maxD);
        if (d <= maxD && (d === 1 || term.charAt(0) === w.charAt(0))) {
          const s = 70 + (w.startsWith(term) ? 10 : 0) + (d === 1 ? 6 : 0);
          if (s > best) best = s;
        }
      }
    }
    return best;
  }

  function filtMatch(val, fv) {
    if (val === undefined || val === null || val === "") return false;
    if (Array.isArray(val)) {
      for (let k = 0; k < val.length; k++) {
        const x = fold(val[k]);
        if (x === fv || (fv.length >= 3 && x.startsWith(fv))) return true;
      }
      return false;
    }
    const v = fold(String(val));
    return v === fv || (fv.length >= 3 && v.startsWith(fv));
  }

  /**
   * search(engine, queryString, {limit})
   *   limit: cap returned hits (0/undefined = all)
   * → { hits:[{doc, i, score, fuzzy, hi}], total, ms, scored, fuzzyAny,
   *     unknownFields:[…] }
   */
  function search(e, q, opts) {
    opts = opts || {};
    const t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    const out = { hits: [], total: 0, ms: 0, scored: false, fuzzyAny: false, unknownFields: [] };
    if (!e || !e.len) { out.ms = 0; return out; }

    const src = cachedParse(normalize(q));
    // clone (search() may degrade unknown filters into text terms)
    const ast = {
      terms: [...src.terms], or: src.or.map((g) => [...g]), phrases: [...src.phrases],
      excluded: [...src.excluded], filters: src.filters.map((f) => ({ ...f })),
      filtersNeg: src.filtersNeg.map((f) => ({ ...f })), hasText: src.hasText,
    };
    // unknown field filters degrade to the whole raw token as text (e.g. "cs:go")
    for (const f of [...ast.filters, ...ast.filtersNeg]) {
      if (!e.filterKeys.has(f.f)) {
        const token = f.raw.includes(" ") ? `"${f.raw}"` : f.raw;
        if (ast.filters.includes(f)) ast.terms.push(token);
        else ast.excluded.push(token);
      }
    }
    const filters = ast.filters.filter((f) => e.filterKeys.has(f.f));
    const filtersNeg = ast.filtersNeg.filter((f) => e.filterKeys.has(f.f));
    out.unknownFields = [];

    for (let i = 0; i < e.len; i++) {
      // field filters
      let okDoc = true;
      for (let k = 0; k < filters.length && okDoc; k++)
        if (!filtMatch(e.ftr[i][filters[k].f], filters[k].v)) okDoc = false;
      for (let k = 0; k < filtersNeg.length && okDoc; k++)
        if (filtMatch(e.ftr[i][filtersNeg[k].f], filtersNeg[k].v)) okDoc = false;
      if (!okDoc) continue;

      // exclusions (substring over full text)
      for (let k = 0; k < ast.excluded.length; k++)
        if (e.hay[i].indexOf(ast.excluded[k]) !== -1) { okDoc = false; break; }
      if (!okDoc) continue;

      let score = 0, fuzzyHit = false, anyText = false;

      // phrases (must appear)
      for (let k = 0; k < ast.phrases.length; k++) {
        const ph = ast.phrases[k];
        anyText = true;
        if (e.nameN[i].includes(ph)) score += 600;
        else if (e.hay[i].indexOf(ph) !== -1) score += 200;
        else { okDoc = false; break; }
      }
      if (!okDoc) continue;

      // plain terms (AND, tiered)
      for (let k = 0; k < ast.terms.length; k++) {
        const t = ast.terms[k];
        anyText = true;
        let s = termScore(e, i, t);
        if (!s) { s = fuzzyScore(e, i, t); if (s) fuzzyHit = true; }
        if (!s) { okDoc = false; break; }
        score += s;
      }
      if (!okDoc) continue;

      // OR groups (any alternative)
      for (let k = 0; k < ast.or.length; k++) {
        const grp = ast.or[k];
        anyText = true;
        let best = 0, fz = false;
        for (let g = 0; g < grp.length; g++) {
          let s = termScore(e, i, grp[g]);
          if (!s) { const fs = fuzzyScore(e, i, grp[g]); if (fs) { s = fs; fz = true; } }
          if (s > best) best = s;
        }
        if (!best) { okDoc = false; break; }
        score += best;
        if (fz) fuzzyHit = true;
      }
      if (!okDoc) continue;

      if (anyText) {
        out.scored = true;
        score += Math.min(20, e.bst[i]); // popularity nudge — never flips a tier gap
      }
      out.hits.push({ doc: e.docs[i], i, score, fuzzy: fuzzyHit });
      if (fuzzyHit) out.fuzzyAny = true;
    }

    if (out.scored) {
      out.hits.sort((a, b) => b.score - a.score ||
        e.nameO[a.i].toLowerCase().localeCompare(e.nameO[b.i].toLowerCase()));
    } else if (opts.unscored === "boost") {
      out.hits.sort((a, b) => e.bst[b.i] - e.bst[a.i]);
    }

    out.total = out.hits.length;
    const lim = opts.limit > 0 ? opts.limit : out.total;
    if (lim < out.hits.length) out.hits = out.hits.slice(0, lim);
    for (const h of out.hits) h.hi = highlightRanges(e, h.i, ast);
    const t1 = (window.performance && performance.now) ? performance.now() : Date.now();
    out.ms = Math.max(0, Math.round((t1 - t0) * 10) / 10);
    return out;
  }

  /* ---------------- highlight ---------------- */

  function highlightRanges(e, i, ast) {
    const H = e.nameF[i];
    const ranges = [];
    const add = (t) => {
      if (!t || t.length < 2) return;
      let p = 0;
      while (ranges.length < 10) {
        const idx = H.indexOf(t, p);
        if (idx === -1) break;
        ranges.push([idx, idx + t.length]);
        p = idx + t.length;
      }
    };
    for (const t of ast.terms) add(t);
    for (const p of ast.phrases) add(p);
    for (const grp of ast.or) for (const t of grp) add(t);
    if (!ranges.length) return [];
    ranges.sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const r of ranges) {
      const last = merged[merged.length - 1];
      if (last && r[0] < last[1]) last[1] = Math.max(last[1], r[1]);
      else merged.push(r.slice());
    }
    return merged;
  }

  /** Wrap ranges in <mark> — text is escaped. */
  function hlHTML(text, ranges) {
    text = String(text == null ? "" : text);
    if (!ranges || !ranges.length) return esc(text);
    let out = "", last = 0;
    for (const [s, en] of ranges) {
      if (s >= text.length) break;
      out += esc(text.slice(last, s)) + "<mark>" + esc(text.slice(s, en)) + "</mark>";
      last = en;
    }
    out += esc(text.slice(last));
    return out;
  }

  /* ---------------- suggestions UI + help popover ---------------- */

  function attach(input, opts) {
    opts = opts || {};
    const wrap = input.closest(".search-wrap");
    if (!wrap) return;
    if (wrap.querySelector(".sugg")) return; // already attached

    const panel = document.createElement("div");
    panel.className = "sugg";
    panel.setAttribute("role", "listbox");
    panel.hidden = true;

    const helpBtn = document.createElement("button");
    helpBtn.type = "button";
    helpBtn.className = "sbtn-help";
    helpBtn.setAttribute("aria-label", L("help_t"));
    helpBtn.innerHTML = '<i class="fa-solid fa-circle-question" aria-hidden="true"></i>';

    const helpPanel = document.createElement("div");
    helpPanel.className = "search-help";
    helpPanel.hidden = true;
    helpPanel.innerHTML = `
      <h5>${esc(L("help_t"))}</h5>
      <div class="sh-row"><code>word word</code><span>${esc(L("help_and"))}</span></div>
      <div class="sh-row"><code>"call of duty"</code><span>${esc(L("help_phrase"))}</span></div>
      <div class="sh-row"><code>-online</code><span>${esc(L("help_exclude"))}</span></div>
      <div class="sh-row"><code>pubg|fortnite</code><span>${esc(L("help_or"))}</span></div>
      <div class="sh-row"><code>field:value</code><span>${esc(L("help_field"))}</span></div>
      <div class="sh-note">${esc(L("help_fuzzy"))}</div>`;

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sbtn-clear";
    clearBtn.setAttribute("aria-label", "Clear");
    clearBtn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
    clearBtn.hidden = true;

    wrap.append(panel, helpPanel);
    wrap.querySelector(".search-wrap .ico, .ico"); // keep icon
    // place buttons: kbd stays, help goes after kbd via absolute CSS
    wrap.append(helpBtn);
    wrap.append(clearBtn);

    let items = [];
    let sel = -1;
    let deb;

    function hide() { panel.hidden = true; sel = -1; }

    function renderPanel() {
      if (!items.length) {
        panel.innerHTML = `<div class="sugg-empty"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <div><b>${esc(L("sug_none"))}</b><span>${esc(L("sug_tip"))}</span></div></div>`;
        panel.hidden = false;
        return;
      }
      panel.innerHTML = items.map((h, k) => `
        <div class="sugg-item${k === sel ? " sel" : ""}" data-k="${k}" role="option" aria-selected="${k === sel}">
          <span class="sugg-ico">${h.icon || '<i class="fa-solid fa-cube" aria-hidden="true"></i>'}</span>
          <span class="sugg-body">
            <span class="sugg-name">${h.title}</span>
            ${h.sub ? `<span class="sugg-sub">${h.sub}</span>` : ""}
          </span>
          <span class="sugg-go"><i class="fa-solid fa-angle-right" aria-hidden="true"></i></span>
        </div>`).join("") +
        `<div class="sugg-foot">${esc(L("sug_enter"))}</div>`;
      panel.hidden = false;
    }

    function suggest() {
      const q = input.value;
      clearBtn.hidden = !q.length;
      wrap.classList.toggle("has-text", !!q.length);
      if (q.trim().length < 2 || !opts.engine || !opts.engine()) { hide(); return; }
      const res = window.HQSearch.search(opts.engine(), q, { limit: opts.perRow || 8 });
      items = res.hits.slice(0, opts.perRow || 8).map((h) => ({
        doc: h.doc,
        title: hlHTML(opts.name ? opts.name(h.doc) : (h.doc.name || ""), h.hi),
        sub: opts.sub ? opts.sub(h.doc) : "",
        icon: opts.icon ? opts.icon(h.doc) : "",
      }));
      renderPanel();
    }

    function pick(k) {
      const it = items[k];
      hide();
      if (it && opts.onpick) opts.onpick(it.doc);
    }

    input.addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(suggest, 90); });
    input.addEventListener("focus", () => { if (input.value.trim().length >= 2) suggest(); });
    input.addEventListener("keydown", (ev) => {
      if (panel.hidden) return;
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        ev.preventDefault();
        if (!items.length) return;
        sel = ev.key === "ArrowDown" ? (sel + 1) % items.length : (sel <= 0 ? items.length - 1 : sel - 1);
        renderPanel();
        const el = panel.querySelectorAll(".sugg-item")[sel];
        if (el) el.scrollIntoView({ block: "nearest" });
      } else if (ev.key === "Enter") {
        ev.preventDefault();
        if (sel >= 0 && items[sel]) pick(sel);
        else { hide(); if (opts.onenter) opts.onenter(); }
      } else if (ev.key === "Escape") {
        hide();
      }
    });
    panel.addEventListener("mousedown", (ev) => {
      const it = ev.target.closest(".sugg-item");
      if (it) { ev.preventDefault(); pick(Number(it.dataset.k)); }
    });
    clearBtn.addEventListener("click", () => {
      input.value = "";
      clearBtn.hidden = true;
      wrap.classList.remove("has-text");
      hide();
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    });
    helpBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      helpPanel.hidden = !helpPanel.hidden;
    });
    helpPanel.addEventListener("click", (ev) => ev.stopPropagation());
    document.addEventListener("click", () => { helpPanel.hidden = true; hide(); });
  }

  return { fold, normalize, parse, createEngine, search, hlHTML, esc, attach, L };
})();
