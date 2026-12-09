/**
 * HqNetMan — Requests API (Google Apps Script backend)
 * =====================================================
 * A small JSON API that receives the site's anonymous contribution form
 * (assets/js/hq-submit.js), stores every request in a Google Sheet and
 * lets YOU review, list, verify, approve or reject them.
 *
 * No setup ceremony: on the first request the backing sheet is created
 * automatically (lazy init). No e-mail notifications at all.
 *
 * ─── ENDPOINTS ────────────────────────────────────────────────────
 * Public (no token):
 *   GET  ?action=ping                 → service info / health
 *   POST {payload=<json>}             → submit a request (what the site form uses)
 *                                        (form-encoded or multipart body)
 *   GET  ?action=verify&id=<id>       → status of one request
 *                                       (returns only id / kind / status / date)
 *
 * Admin (need ?token=<API_TOKEN>):
 *   GET  ?action=list   [&limit=20] [&status=NEW|APPROVED|REJECTED] [&kind=game|service|dns|edit|blocks]
 *                                     → newest requests (limit: 1..100, default 20)
 *   GET  ?action=get&id=<id>          → one request, full payload
 *   GET  ?action=approve&id=<id>      → mark a request APPROVED
 *   GET  ?action=reject&id=<id>       → mark a request REJECTED
 *   GET  ?action=stats                → counts per status/kind
 *
 * POST also works for admin actions: send JSON body
 *   {"action":"approve","id":"s…","token":"…"}
 *
 * ─── THE TOKEN ────────────────────────────────────────────────────
 * Every admin call must carry the secret token YOU chose. Two ways to
 * set it — the variable is simplest, the property needs no redeploy:
 *   1. VARIABLE (default): edit  API_TOKEN  at the top of this file,
 *      save, then Deploy → Manage deployments → ✏ → New version.
 *   2. SCRIPT PROPERTY (override, no redeploy): Project Settings (⚙) →
 *      Script Properties → add  API_TOKEN,  or run
 *      setApiToken("your-long-random-secret")  once from the editor.
 * If neither is set, admin endpoints answer "token_not_configured"
 * and public submissions keep working. NEVER put the token in the site
 * frontend — it is only for you (curl / browser / Sheets).
 *
 * ─── SECURITY MODEL ───────────────────────────────────────────────
 *  1. Honeypot            bots that fill `_hp` are silently dropped.
 *  2. Strict validation   per-kind field whitelist + type/regex/length caps.
 *  3. Sanitization        control chars stripped, lengths capped.
 *  4. Rate limiting       per-content fingerprint (3/h) + global (150/h),
 *                         under LockService.
 *  5. Size caps           payload ≤ 12 KB, arrays ≤ 24 items.
 *  6. Admin isolation     approve/reject/list/get/stats require API_TOKEN.
 *  7. verify() is public but returns only id/kind/status — no content.
 *
 * ─── DEPLOY (2 minutes) ───────────────────────────────────────────
 *  1. script.google.com → New project → paste this file → Save.
 *  2. Set API_TOKEN (see above).
 *  3. Deploy → New deployment → Web app:
 *        Execute as:      Me
 *        Who has access:  Anyone
 *  4. Copy the /exec URL into assets/js/config.js:
 *        SUBMIT_MODE: "url",
 *        SUBMIT_TO:   "https://script.google.com/macros/s/…/exec"
 *  That's it — the sheet is created automatically on the first request.
 *
 * Test:
 *   curl "<URL>?action=ping"
 *   curl -X POST -d 'payload={"kind":"game","name":"Test","package_name":"cs2.exe"}' "<URL>"
 *   curl "<URL>?action=verify&id=s…" 
 *   curl "<URL>?action=list&limit=10&token=YOUR_TOKEN"
 *   curl "<URL>?action=approve&id=s…&token=YOUR_TOKEN"
 */

"use strict";

/* ──────────────── ADMIN TOKEN — set yours here (variable) ─────────
 * This is YOUR secret for list / get / approve / reject / stats.
 * Pick something long and random. After editing, redeploy once:
 * Deploy → Manage deployments → ✏ → New version.
 * (A Script Property named API_TOKEN overrides this variable and can
 * be changed any time WITHOUT redeploying.) */
var API_TOKEN = "myapijawad13securel9082d";

/* ───────────────────────── configuration ───────────────────────── */

var CFG = {
  MAX_JSON_CHARS: 12000,     // hard cap for the payload JSON string
  MAX_ARRAY_ITEMS: 24,       // per-array cap (also per-field below)
  GLOBAL_HOUR_CAP: 150,      // submissions per hour, whole site
  FINGERPRINT_HOURLY_CAP: 3, // same content per hour
  LIST_DEFAULT: 20,          // default page size for action=list
  LIST_MAX: 100,             // hard cap for limit=
  SCAN_ROWS: 500,            // how many recent rows list/verify may scan
};

var KINDS = {
  game: {
    required: ["name"],
    fields: {
      name:         { type: "str", cap: 120 },
      steam_appid:  { type: "int" },
      package_name: { type: "str", cap: 160 },  // Android package id OR Windows process name, e.g. com.tencent.tmgp.pubgmhd / cs2.exe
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
      country:      { type: "str", cap: 40 },   // country/origin this service belongs to, e.g. iran / global / ru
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

var STATUSES = { NEW: "NEW", APPROVED: "APPROVED", REJECTED: "REJECTED" };

/* ───────────────────────── web entry points ────────────────────── */

function doGet(e) {
  try {
    var p = (e && e.parameter) || {};
    return dispatch(String(p.action || "ping"), p, null);
  } catch (err) {
    logErr(err);
    return bad("internal_error");
  }
}

function doPost(e) {
  try {
    if (!e) return bad("no_parameters");

    // JSON body API calls (curl / scripts): {"action": "...", "token": "...", ...}
    var ct = String((e.postData && e.postData.type) || "");
    if (ct.indexOf("application/json") !== -1 && e.postData.contents) {
      if (e.postData.contents.length > CFG.MAX_JSON_CHARS) return bad("payload_too_large");
      var body;
      try { body = JSON.parse(e.postData.contents); } catch (err) { return bad("body_not_json"); }
      if (!body || typeof body !== "object" || Array.isArray(body)) return bad("body_not_object");
      return dispatch(String(body.action || ""), body, body);
    }

    // Site form: form-encoded / multipart → e.parameter
    var p = (e && e.parameter) || {};
    return dispatch(String(p.action || "submit"), p, null);
  } catch (err) {
    logErr(err);
    return bad("internal_error");
  }
}

/** Single router for GET + POST. */
function dispatch(action, p, body) {
  switch (action) {
    case "ping": {
      var propTok = PropertiesService.getScriptProperties().getProperty("API_TOKEN");
      return ok({ ok: true, service: "HqNetMan Requests API", version: 3,
                  token_configured: !!(propTok || API_TOKEN),
                  token_source: propTok ? "script_property" : (API_TOKEN ? "variable" : "none"),
                  endpoints: ["submit(POST)", "verify", "list", "get", "approve", "reject", "stats"] });
    }

    case "submit":
      return handleSubmit(p, body);

    case "verify": { // public — minimal fields only
      var row = findRow(String(p.id || ""));
      if (!row) return bad("unknown_id");
      return ok({ ok: true, id: row.id, kind: row.kind, status: row.status, received: row.ts });
    }

    case "list":
    case "get":
    case "approve":
    case "reject":
    case "stats": {
      var guard = checkToken(p.token);
      if (guard) return bad(guard);
      if (action === "list")   return apiList(p);
      if (action === "get")    return apiGet(p);
      if (action === "approve") return setStatus(p.id, STATUSES.APPROVED);
      if (action === "reject")  return setStatus(p.id, STATUSES.REJECTED);
      return apiStats();
    }

    default:
      return bad("unknown_action");
  }
}

/* ───────────────────────── submit (public) ─────────────────────── */

function handleSubmit(p, body) {
  var data;
  if (body) {
    data = body.payload ? tryParse(body.payload) : body; // {"action":"submit","payload":{...}} or direct fields
    if (data === null) return bad("payload_not_json");
    if (!data || typeof data !== "object" || Array.isArray(data)) return bad("payload_not_object");
  } else {
    if (String(p._hp || "").length > 0) return ok({ ok: true, ignored: "honeypot" }); // bots
    var raw = String(p.payload || "");
    if (!raw) return bad("missing_payload");
    if (raw.length > CFG.MAX_JSON_CHARS) return bad("payload_too_large");
    data = tryParse(raw);
    if (data === null) return bad("payload_not_json");
    if (!data || typeof data !== "object" || Array.isArray(data)) return bad("payload_not_object");
  }

  var kind = String(data.kind || "");
  if (!KINDS[kind]) return bad("unknown_kind");

  var fp = fingerprint(kind, data);
  var limited = precheckRateLimits(fp);
  if (limited) return bad(limited);

  var clean = validate(kind, data);
  if (!clean.ok) return bad(clean.error);

  var id = store(kind, clean.value, fp);
  return ok({ ok: true, id: id, verify: "append ?action=verify&id=" + id });
}

function tryParse(raw) {
  try { return JSON.parse(raw); } catch (err) { return null; }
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

function checkItem(itemType, item, cap) {
  var s = sanitizeStr(item, cap || 400);
  var okV = false;
  if (itemType === "domain") okV = RE.domain.test(s);
  else if (itemType === "cidr") okV = RE.cidr.test(s);
  else if (itemType === "ip") okV = (RE.ip4.test(s) && validIPv4Octets(s)) || (s.indexOf(":") !== -1 && RE.ip6.test(s));
  else if (itemType === "endpoint") okV = RE.url.test(s) || /^[a-z0-9.-]{3,200}$/i.test(s);
  else if (itemType === "url") okV = RE.url.test(s);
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

/* ───────────────────────── token (admin) ───────────────────────── */

function checkToken(token) {
  var expected = PropertiesService.getScriptProperties().getProperty("API_TOKEN") || API_TOKEN || "";
  if (!expected) return "token_not_configured";
  token = String(token || "");
  if (token.length !== expected.length) return "unauthorized";
  // constant-time-ish compare
  var diff = 0;
  for (var i = 0; i < expected.length; i++) diff |= token.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0 ? null : "unauthorized";
}

/** Run ONCE from the editor to set your admin token (or use Script Properties). */
function setApiToken(token) {
  if (!token) throw new Error("usage: setApiToken(\"a-long-random-secret\")");
  PropertiesService.getScriptProperties().setProperty("API_TOKEN", String(token));
  Logger.log("API_TOKEN saved.");
}

/* ───────────────────────── storage (lazy, no setup) ────────────── */

var SHEET_NAME = "Requests";
var HEADERS = ["Timestamp", "ID", "Kind", "Status", "Name", "Payload", "Contact", "From", "Lang", "Reviewed"];

/** Creates the spreadsheet + sheet on first use — nothing to initialize by hand. */
function ensureSheet_() {
  var props = PropertiesService.getScriptProperties();
  var ss, sh;

  var ssId = props.getProperty("SHEET_ID");
  if (ssId) {
    ss = SpreadsheetApp.openById(ssId);
  } else {
    ss = SpreadsheetApp.create("HqNetMan requests");
    props.setProperty("SHEET_ID", ss.getId());
    ss.deleteSheet(ss.getSheets()[0]); // drop the default empty sheet
  }

  sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);

  var header = sh.getLastRow() > 0 ? sh.getRange(1, 1, 1, HEADERS.length).getValues()[0] : [];
  var matches = HEADERS.every(function (h, i) { return header[i] === h; });
  if (!matches) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sh.setFrozenRows(1);
    sh.setColumnWidth(6, 520); // Payload
  }
  return sh;
}

function store(kind, clean, fp) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var still = precheckRateLimits(fp);
    if (still) throw new Error(still);
    bumpCounters(fp);

    var sh = ensureSheet_();
    var id = "s" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    sh.appendRow([
      new Date(),
      id,
      kind,
      STATUSES.NEW,
      String(clean.name || clean.game || clean.country || "-"),
      JSON.stringify(clean),                  // full sanitized payload — the API reads this
      String(clean.reply_email || ""),
      String(clean.submitted_from || ""),
      String(clean.user_language || ""),
      "",
    ]);
    return id;
  } finally {
    lock.releaseLock();
  }
}

/** Reads up to CFG.SCAN_ROWS newest rows (newest last in the sheet). */
function readRows() {
  var sh = ensureSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var start = Math.max(2, last - CFG.SCAN_ROWS + 1);
  var values = sh.getRange(start, 1, last - start + 1, HEADERS.length).getValues();
  var out = [];
  for (var i = values.length - 1; i >= 0; i--) { // newest first
    var v = values[i];
    if (!v[1]) continue;
    var payload = {};
    try { payload = JSON.parse(String(v[5] || "{}")); } catch (ignored) {}
    out.push({
      id: String(v[1]), kind: String(v[2]), status: String(v[3] || "NEW"),
      name: String(v[4]), payload: payload, contact: String(v[6] || ""),
      from: String(v[7] || ""), lang: String(v[8] || ""),
      received: v[0] ? v[0].toISOString() : "", reviewed: v[9] ? String(v[9]) : "",
    });
  }
  return out;
}

function findRow(id) {
  if (!id) return null;
  var rows = readRows();
  for (var i = 0; i < rows.length; i++) if (rows[i].id === id) return rows[i];
  return null;
}

function rowIndexOf(id) {
  var sh = ensureSheet_();
  var last = sh.getLastRow();
  if (last < 2) return -1;
  var start = Math.max(2, last - CFG.SCAN_ROWS + 1);
  var ids = sh.getRange(start, 2, last - start + 1, 1).getValues();
  for (var i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]) === id) return start + i;
  }
  return -1;
}

function setStatus(id, status) {
  if (!id) return bad("missing_id");
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var row = rowIndexOf(String(id));
    if (row === -1) return bad("unknown_id");
    var sh = ensureSheet_();
    sh.getRange(row, 4).setValue(status);           // Status
    sh.getRange(row, 10).setValue(new Date().toISOString()); // Reviewed
    return ok({ ok: true, id: String(id), status: status });
  } finally {
    lock.releaseLock();
  }
}

/* ───────────────────────── admin endpoints ─────────────────────── */

function apiList(p) {
  var limit = Math.max(1, Math.min(CFG.LIST_MAX, parseInt(p.limit, 10) || CFG.LIST_DEFAULT));
  var status = p.status ? String(p.status).toUpperCase() : null;
  var kind = p.kind ? String(p.kind) : null;

  var rows = readRows().filter(function (r) {
    if (status && r.status !== status) return false;
    if (kind && r.kind !== kind) return false;
    return true;
  });
  return ok({ ok: true, count: Math.min(limit, rows.length),
              total_matched: rows.length,
              requests: rows.slice(0, limit) });
}

function apiGet(p) {
  var row = findRow(String(p.id || ""));
  if (!row) return bad("unknown_id");
  return ok({ ok: true, request: row });
}

function apiStats() {
  var rows = readRows();
  var byStatus = {}, byKind = {};
  rows.forEach(function (r) {
    byStatus[r.status] = (byStatus[r.status] || 0) + 1;
    byKind[r.kind] = (byKind[r.kind] || 0) + 1;
  });
  return ok({ ok: true, scanned: rows.length, by_status: byStatus, by_kind: byKind });
}

/* ───────────────────────── helpers ─────────────────────────────── */

function logErr(err) {
  try { console.error(String(err && err.stack || err)); } catch (ignored) {}
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function ok(obj) { return jsonOut(obj); }

/** Error codes that carry a human-readable hint in the JSON response. */
var HINTS = {
  token_not_configured: "Set your admin token: edit the API_TOKEN variable at the top of Code.gs (then redeploy), or add Script Property API_TOKEN.",
  unauthorized: "Append your admin token, e.g. ?action=list&token=YOUR_TOKEN",
};
function bad(code) {
  var out = { ok: false, error: code };
  if (HINTS[code]) out.hint = HINTS[code];
  return jsonOut(out);
}
