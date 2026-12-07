/**
 * HqNetMan — anonymous submissions inbox (Google Apps Script backend)
 * ==================================================================
 *
 * Receives the anonymous contribution form (assets/js/hq-submit.js) of the
 * HqNetMan site, validates it, rate-limits it and stores it in a Google Sheet.
 * Visitors never need an account; you never expose your e-mail or tokens.
 *
 * ─── WHAT IT ACCEPTS ─────────────────────────────────────────────
 * POST (form-encoded or multipart — both arrive as e.parameter):
 *   _hp       honeypot (must be EMPTY — bots fill it, humans never see it)
 *   payload   the submission as a JSON string (the only source of truth)
 *   ...flattened copies of the fields (used only for your e-mail preview)
 *
 * payload.kind values: "game" | "service" | "dns" | "edit" | "blocks"
 *
 * ─── SECURITY MODEL (defense in depth) ───────────────────────────
 *  1. Honeypot            bots that fill `_hp` are silently dropped.
 *  2. Strict validation   field whitelist per kind + type/regex/length caps.
 *                         Only the JSON `payload` is trusted; flattened
 *                         duplicates are ignored.
 *  3. Sanitization        control characters stripped, lengths capped.
 *  4. Rate limiting       per-fingerprint (content hash) and global hourly
 *                         caps through CacheService, under LockService.
 *  5. Size caps           whole payload ≤ 12 KB, arrays ≤ 24 items.
 *  6. No secrets client-side   the script URL is the only public thing,
 *                         and Google hosts it over HTTPS.
 *
 * ─── SETUP (5 minutes) ───────────────────────────────────────────
 *  1. script.google.com → New project → paste this file → Save.
 *  2. Run `setup` once (authorizes; creates the "Submissions" sheet
 *     and stores its id in Script Properties; logs the id).
 *  3. Deploy → New deployment → Web app:
 *        Execute as:      Me
 *        Who has access:  Anyone
 *  4. Copy the /exec URL into assets/js/config.js:
 *        SUBMIT_MODE: "url",
 *        SUBMIT_TO:   "https://script.google.com/macros/s/…/exec",
 *  5. Optional (Script Properties): NOTIFY_EMAIL = you@example.com
 *     to get one notification e-mail per submission (quota-friendly).
 *
 * Test: curl -X POST -d "payload={\"kind\":\"game\",\"name\":\"Test Game\"}" <URL>
 */

"use strict";

/* ───────────────────────── configuration ───────────────────────── */

var CFG = {
  MAX_JSON_CHARS: 12000,     // hard cap for the payload JSON string
  MAX_ARRAY_ITEMS: 24,       // per-array cap (also per-field below)
  GLOBAL_HOUR_CAP: 150,      // submissions per hour, whole site
  FINGERPRINT_HOURLY_CAP: 3, // same content from same visitor per hour
};

var KINDS = {
  game: {
    required: ["name"],
    fields: {
      name:         { type: "str", cap: 120 },
      steam_appid:  { type: "int" },
      domains:      { type: "arr", cap: 20, item: "domain", itemCap: 200 },
      cidrs:        { type: "arr", cap: 24, item: "cidr",   itemCap: 60 },
      regions:      { type: "arr", cap: 30, item: "str",    itemCap: 80 },
      sources:      { type: "arr", cap: 10, item: "url",    itemCap: 400 },
      notes:        { type: "str", cap: 1000 },
      reply_email:  { type: "email" },
    },
  },
  service: {
    required: ["name"],
    fields: {
      name:         { type: "str", cap: 120 },
      domains:      { type: "arr", cap: 20, item: "domain", itemCap: 200 },
      cidrs:        { type: "arr", cap: 24, item: "cidr",   itemCap: 60 },
      sources:      { type: "arr", cap: 10, item: "url",    itemCap: 400 },
      notes:        { type: "str", cap: 1000 },
      reply_email:  { type: "email" },
    },
  },
  dns: {
    required: ["name"],
    fields: {
      name:         { type: "str", cap: 120 },
      ips:          { type: "arr", cap: 20, item: "ip",      itemCap: 60 },
      encrypted:    { type: "arr", cap: 20, item: "endpoint", itemCap: 250 },
      sources:      { type: "arr", cap: 10, item: "url",     itemCap: 400 },
      notes:        { type: "str", cap: 1000 },
      reply_email:  { type: "email" },
    },
  },
  edit: {
    required: ["game", "changes"],
    fields: {
      game:         { type: "str", cap: 120 },
      steam_appid:  { type: "int" },
      changes:      { type: "str", cap: 1500 },
      sources:      { type: "arr", cap: 10, item: "url",    itemCap: 400 },
      reply_email:  { type: "email" },
    },
  },
  blocks: {
    required: ["country", "problem"],
    fields: {
      country:      { type: "cc" },
      problem:      { type: "str", cap: 1500 },
      sources:      { type: "arr", cap: 10, item: "url",    itemCap: 400 },
      reply_email:  { type: "email" },
    },
  },
};

var META_FIELDS = {
  submitted_from: { type: "str", cap: 300 },
  submitted_at:   { type: "str", cap: 40 },
  user_language:  { type: "str", cap: 8 },
};

/* ───────────────────────── web entry points ────────────────────── */

function doGet() {
  return jsonOut({ ok: true, service: "HqNetMan submissions inbox", methods: ["POST"] });
}

function doPost(e) {
  try {
    if (!e || !e.parameter) return bad("no_parameters");

    // 1) honeypot — bots fill it, humans never see it
    if (String(e.parameter._hp || "").length > 0) return ok({ ok: true, ignored: "honeypot" });

    // 2) payload must be present, JSON, and within the size cap
    var raw = String(e.parameter.payload || "");
    if (!raw) return bad("missing_payload");
    if (raw.length > CFG.MAX_JSON_CHARS) return bad("payload_too_large");

    var data;
    try { data = JSON.parse(raw); } catch (err) { return bad("payload_not_json"); }
    if (!data || typeof data !== "object" || Array.isArray(data)) return bad("payload_not_object");

    var kind = String(data.kind || "");
    if (!KINDS[kind]) return bad("unknown_kind");

    // 3) rate limits (cheap pre-check without the lock)
    var fp = fingerprint(kind, data);
    var limited = precheckRateLimits(fp);
    if (limited) return bad(limited);

    // 4) validate + sanitize against the per-kind whitelist
    var clean = validate(kind, data);
    if (!clean.ok) return bad(clean.error);

    // 5) store (row append + counters under lock)
    var id = store(kind, clean.value, fp);

    // 6) optional notification
    notify(kind, clean.value, id);

    return ok({ ok: true, id: id });
  } catch (err) {
    try { console.error(String(err)); } catch (ignored) {}
    return bad("internal_error");
  }
}

/* ───────────────────────── validation ──────────────────────────── */

var RE = {
  domain:  /^[a-z0-9*][a-z0-9*.-]{0,198}[a-z0-9*]$/i,
  cidr:    /^(\d{1,3}\.){3}\d{1,3}\/\d{1,2}$|^[0-9a-f:]{2,45}\/\d{1,3}$/i,
  ip4:     /^(\d{1,3}\.){3}\d{1,3}$/,
  ip6:     /^[0-9a-f:]{2,45}$/i,
  url:     /^https?:\/\/[^\s]{3,397}$/i,
  email:   /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/,
  isoDate: /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?/,
};

function sanitizeStr(v, cap) {
  var s = String(v == null ? "" : v);
  // strip control chars, collapse excess whitespace
  s = s.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, " ").replace(/[ \t]{2,}/g, " ");
  s = s.trim();
  if (s.length > cap) s = s.slice(0, cap);
  return s;
}

function checkScalar(spec, v) {
  if (v === undefined || v === null || v === "") return { skip: true };
  if (spec.type === "int") {
    if (!/^\d{1,10}$/.test(String(v))) return { error: "bad_int" };
    return { value: Number(v) };
  }
  if (spec.type === "cc") {
    var cc = String(v).toUpperCase();
    if (!/^[A-Z]{2}$/.test(cc)) return { error: "bad_country" };
    return { value: cc };
  }
  if (spec.type === "email") {
    if (String(v).length > 220) return { error: "bad_email" };
    if (!RE.email.test(String(v))) return { error: "bad_email" };
    return { value: sanitizeStr(v, 220) };
  }
  return { value: sanitizeStr(v, spec.cap || 1200) };
}

function checkItem(kind2, item, cap) {
  var s = sanitizeStr(item, cap || 400);
  var okV = false;
  if (kind2 === "domain") okV = RE.domain.test(s);
  else if (kind2 === "cidr") okV = RE.cidr.test(s);
  else if (kind2 === "ip") okV = (RE.ip4.test(s) && validIPv4Octets(s)) || (s.indexOf(":") !== -1 && RE.ip6.test(s));
  else if (kind2 === "endpoint") okV = RE.url.test(s) || /^[a-z0-9.-]{3,200}$/i.test(s);
  else if (kind2 === "url") okV = RE.url.test(s);
  else okV = s.length > 0; // "str"
  return okV ? s : null;
}

function validIPv4Octets(s) {
  var parts = s.split(".");
  for (var i = 0; i < 4; i++) {
    var n = Number(parts[i]);
    if (!(n >= 0 && n <= 255) || !/^\d{1,3}$/.test(parts[i])) return false;
  }
  return true;
}

function validate(kind, data) {
  var spec = KINDS[kind];
  var out = {};

  for (var r = 0; r < spec.required.length; r++) {
    var req = spec.required[r];
    if (data[req] === undefined || data[req] === null || String(data[req]).trim() === "") {
      return { ok: false, error: "missing:" + req };
    }
  }

  var names = Object.keys(spec.fields);
  for (var i = 0; i < names.length; i++) {
    var name = names[i];
    var f = spec.fields[name];
    var v = data[name];
    if (v === undefined || v === null || v === "") continue;

    if (f.type === "arr") {
      if (!Array.isArray(v)) return { ok: false, error: "not_array:" + name };
      if (v.length > f.cap) return { ok: false, error: "too_many:" + name };
      var arr = [];
      for (var j = 0; j < v.length; j++) {
        var item = checkItem(f.item, v[j], f.itemCap);
        if (item === null) return { ok: false, error: "bad_item:" + name };
        arr.push(item);
      }
      out[name] = arr;
    } else {
      var sc = checkScalar(f, v);
      if (sc.error) return { ok: false, error: sc.error + ":" + name };
      if (!sc.skip) out[name] = sc.value;
    }
  }

  var mNames = Object.keys(META_FIELDS);
  for (var m = 0; m < mNames.length; m++) {
    var mv = data[mNames[m]];
    if (mv === undefined || mv === null || mv === "") continue;
    var ms = checkScalar(META_FIELDS[mNames[m]], mv);
    if (!ms.skip && ms.value) out[mNames[m]] = ms.value;
  }
  if (out.submitted_at && !RE.isoDate.test(out.submitted_at)) delete out.submitted_at;

  return { ok: true, value: out };
}

/* ───────────────────────── rate limiting ───────────────────────── */

function fingerprint(kind, data) {
  var basis = kind + "|" + String(data.name || data.game || data.country || "");
  var arr = Array.isArray(data.domains) && data.domains.length ? data.domains
    : Array.isArray(data.ips) && data.ips.length ? data.ips
    : Array.isArray(data.cidrs) && data.cidrs.length ? data.cidrs : [];
  basis += "|" + String(arr[0] || "");
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, basis, Utilities.Charset.UTF_8);
  var hex = bytes.map(function (b) { return ("0" + (b & 0xff).toString(16)).slice(-2); }).join("");
  return hex.slice(0, 24);
}

function hourKey() {
  var d = new Date();
  return "g" + d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + pad(d.getUTCHours());
}

function pad(n) { return n < 10 ? "0" + n : String(n); }

function precheckRateLimits(fp) {
  var cache = CacheService.getScriptCache();
  var g = Number(cache.get(hourKey()) || 0);
  if (g >= CFG.GLOBAL_HOUR_CAP) return "rate_global";
  var f = Number(cache.get("fp" + fp) || 0);
  if (f >= CFG.FINGERPRINT_HOURLY_CAP) return "rate_fingerprint";
  return null;
}

function bumpCounters(fp) {
  var cache = CacheService.getScriptCache();
  var gk = hourKey();
  var g = Number(cache.get(gk) || 0) + 1;
  cache.put(gk, String(g), 7200);
  var f = Number(cache.get("fp" + fp) || 0) + 1;
  cache.put("fp" + fp, String(f), 3600);
}

/* ───────────────────────── storage ─────────────────────────────── */

var SHEET_NAME = "Submissions";

function sheetId() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty("SHEET_ID");
  if (!id) throw new Error("Run setup() once to create the Submissions sheet.");
  return id;
}

function openSheet() {
  return SpreadsheetApp.openById(sheetId());
}

function store(kind, clean, fp) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var still = precheckRateLimits(fp);
    if (still) throw new Error(still);

    bumpCounters(fp);

    var ss = openSheet();
    var sh = ss.getSheetByName(SHEET_NAME);
    var id = "s" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    var details = summaryOf(kind, clean);
    sh.appendRow([
      new Date(),
      kind,
      String(clean.name || clean.game || clean.country || "-"),
      details,
      String(clean.reply_email || ""),
      "NEW",
      id,
    ]);
    return id;
  } finally {
    lock.releaseLock();
  }
}

function summaryOf(kind, v) {
  var lines = [];
  var push = function (k, val) { lines.push(k + ": " + (Array.isArray(val) ? val.join(", ") : val)); };
  if (kind === "edit") {
    push("game", v.game);
    if (v.steam_appid) push("steam_appid", v.steam_appid);
    push("changes", v.changes);
  } else if (kind === "blocks") {
    push("country", v.country);
    push("problem", v.problem);
  } else if (kind === "dns") {
    push("ips", v.ips);
    push("encrypted", v.encrypted);
  } else {
    if (v.steam_appid) push("steam_appid", v.steam_appid);
    push("domains", v.domains);
    push("cidrs", v.cidrs);
    push("regions", v.regions);
  }
  push("sources", v.sources);
  if (v.notes) push("notes", v.notes);
  if (v.submitted_from) push("from", v.submitted_from);
  if (v.submitted_at) push("at", v.submitted_at);
  if (v.user_language) push("lang", v.user_language);
  return lines.join("\n").slice(0, 4500);
}

/* ───────────────────────── notification ────────────────────────── */

function notify(kind, clean, id) {
  var email = PropertiesService.getScriptProperties().getProperty("NOTIFY_EMAIL");
  if (!email) return;
  try {
    var subject = "[HqNetMan] new " + kind + " submission (" + id + ")";
    var body = summaryOf(kind, clean);
    MailApp.sendEmail(email, subject, body);
  } catch (err) {
    // mail quota exhausted or invalid address — the row is stored anyway
    console.warn("notify failed: " + err);
  }
}

/* ───────────────────────── helpers ─────────────────────────────── */

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function ok(obj) { return jsonOut(obj); }
function bad(code) { return jsonOut({ ok: false, error: code }); }

/* ───────────────────────── setup & admin ───────────────────────── */

/** Run ONCE from the editor: creates the Submissions sheet + stores its id. */
function setup() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty("SHEET_ID");
  var ss;
  if (id) {
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.create("HqNetMan submissions");
    props.setProperty("SHEET_ID", ss.getId());
  }
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (ss.getSheets().length > 1) {
    // drop the default empty "Sheet1"
    var first = ss.getSheets()[0];
    if (first.getName() !== SHEET_NAME && first.getLastRow() === 0) ss.deleteSheet(first);
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(["Timestamp", "Kind", "Name", "Details", "Contact", "Status", "ID"]);
    sh.getRange("A1:G1").setFontWeight("bold");
    sh.setFrozenRows(1);
    sh.setColumnWidth(4, 520);
  }
  Logger.log("Sheet id: " + ss.getId());
  Logger.log("Spreadsheet: " + ss.getUrl());
  return ss.getUrl();
}

/** Optional: run with your address to enable one e-mail per submission. */
function setNotifyEmail(address) {
  PropertiesService.getScriptProperties().setProperty("NOTIFY_EMAIL", address || "");
}
