/* ============================================================
   HqNetMan — anonymous contribution form (shared by every section)
   Lets any visitor submit game or service data WITHOUT an account:
     - primary path: POST to window.HQ_CONFIG.FORM_ENDPOINT (Formspree
       or any POST endpoint the site owner configures)
     - fallbacks (no endpoint configured / network error):
       copy-as-JSON, download .json, e-mail, or the GitHub issue forms
   Self-contained trilingual UI (EN / فارسی / العربية), follows the
   site language ("gdb_lang") and the site RTL direction automatically.
   ============================================================ */
"use strict";

const HQSubmit = (() => {
  const SUB = {
    en: {
      title: "Contribute data — no account needed",
      lead: "Send missing game or service data in under a minute. Completely anonymous: no sign-up, no name, nothing tracked.",
      type: "What are you adding?",
      type_game: "A game",
      type_service: "A service (website, app, platform)",
      name: "Name",
      name_ph: "e.g. Rocket League, or Telegram",
      appid: "Steam AppID (games only, optional)",
      appid_ph: "e.g. 252950",
      domains: "Domains (one per line)",
      domains_ph: "*.rocketleague.com\napi.psyonix.com",
      cidrs: "CIDR ranges (one per line, IPv4 or IPv6)",
      cidrs_ph: "34.194.0.0/16 (AWS)\n185.30.16.0/22",
      regions: "Regions / POPs (optional, one per line)",
      regions_ph: "EU-West, US-East, Asia…",
      sources: "Sources (links, one per line)",
      sources_ph: "Where did you find this? An official status page, docs, a wiki…",
      notes: "Notes (optional)",
      email: "Your e-mail (optional — only if you want a reply)",
      email_ph: "you@example.com",
      send: "Send anonymously",
      sending: "Sending…",
      privacy: "Nothing is collected beyond the fields above. No cookies, no accounts, no tracking.",
      err_fill: "Please fill in the name and at least one of: domains, CIDR ranges or sources.",
      err_net: "Sending failed — you can still send this by hand:",
      ok_sent: "Sent. Thank you — it will be reviewed and merged into the next database build.",
      ok_manual_t: "Send it manually — pick one:",
      ok_copy: "Copy as JSON",
      ok_download: "Download .json",
      ok_mail: "Open in e-mail",
      ok_github: "Use the GitHub form instead",
      copied: "Copied",
      close: "Close",
    },
    fa: {
      title: "ثبت داده — بدون نیاز به حساب",
      lead: "دادهٔ بازی یا سرویسی که جا افتاده را در کمتر از یک دقیقه بفرستید. کاملاً ناشناس: بدون ثبت‌نام، بدون نام، بدون ردگیری.",
      type: "چه چیزی اضافه می‌کنید؟",
      type_game: "یک بازی",
      type_service: "یک سرویس (سایت، اپلیکیشن، پلتفرم)",
      name: "نام",
      name_ph: "مثلاً Rocket League یا Telegram",
      appid: "شناسهٔ Steam AppID (فقط بازی، اختیاری)",
      appid_ph: "مثلاً 252950",
      domains: "دامنه‌ها (هر خط یک مورد)",
      domains_ph: "*.rocketleague.com\napi.psyonix.com",
      cidrs: "بازه‌های CIDR (هر خط یک مورد، IPv4 یا IPv6)",
      cidrs_ph: "34.194.0.0/16 (AWS)\n185.30.16.0/22",
      regions: "ریجن‌ها / نقاط حضور (اختیاری، هر خط یک مورد)",
      regions_ph: "EU-West، US-East، آسیا…",
      sources: "منابع (لینک، هر خط یک مورد)",
      sources_ph: "این داده را از کجا پیدا کردید؟ صفحهٔ وضعیت رسمی، مستندات، ویکی…",
      notes: "یادداشت (اختیاری)",
      email: "ایمیل شما (اختیاری — فقط اگر جواب می‌خواهید)",
      email_ph: "you@example.com",
      send: "ارسال ناشناس",
      sending: "در حال ارسال…",
      privacy: "جز فیلدهای بالا هیچ چیز ذخیره نمی‌شود. بدون کوکی، بدون حساب، بدون ردگیری.",
      err_fill: "لطفاً نام و دست‌کم یکی از موارد «دامنه‌ها»، «بازه‌های CIDR» یا «منابع» را پر کنید.",
      err_net: "ارسال ناموفق بود — می‌توانید این داده را دستی بفرستید:",
      ok_sent: "ارسال شد. سپاس! بررسی می‌شود و در بیلد بعدی دیتابیس ادغام خواهد شد.",
      ok_manual_t: "به‌صورت دستی بفرستید — یکی را انتخاب کنید:",
      ok_copy: "کپی به‌صورت JSON",
      ok_download: "دانلود فایل .json",
      ok_mail: "بازکردن در ایمیل",
      ok_github: "استفاده از فرم گیت‌هاب",
      copied: "کپی شد",
      close: "بستن",
    },
    ar: {
      title: "ساهم ببيانات — دون الحاجة إلى حساب",
      lead: "أرسل بيانات لعبة أو خدمة ناقصة في أقل من دقيقة. مجهول تماماً: بلا تسجيل، بلا اسم، وبلا أي تتبّع.",
      type: "ماذا تريد أن تضيف؟",
      type_game: "لعبة",
      type_service: "خدمة (موقع، تطبيق، منصة)",
      name: "الاسم",
      name_ph: "مثلاً Rocket League أو Telegram",
      appid: "معرّف Steam AppID (للألعاب فقط، اختياري)",
      appid_ph: "مثلاً 252950",
      domains: "الدومينات (دومين في كل سطر)",
      domains_ph: "*.rocketleague.com\napi.psyonix.com",
      cidrs: "نطاقات CIDR (نطاق في كل سطر، IPv4 أو IPv6)",
      cidrs_ph: "34.194.0.0/16 (AWS)\n185.30.16.0/22",
      regions: "المناطق / نقاط الحضور (اختياري، سطر لكل واحدة)",
      regions_ph: "EU-West، US-East، آسيا…",
      sources: "المصادر (روابط، رابط في كل سطر)",
      sources_ph: "من أين وجدت هذه البيانات؟ صفحة حالة رسمية، توثيق، ويكي…",
      notes: "ملاحظات (اختياري)",
      email: "بريدك الإلكتروني (اختياري — فقط إذا أردت رداً)",
      email_ph: "you@example.com",
      send: "إرسال مجهول",
      sending: "جارٍ الإرسال…",
      privacy: "لا يُجمع أي شيء سوى الحقول أعلاه. بلا كوكيز، بلا حسابات، بلا تتبّع.",
      err_fill: "يرجى إدخال الاسم وأحد الحقول على الأقل: الدومينات، نطاقات CIDR، أو المصادر.",
      err_net: "فشل الإرسال — لا يزال بإمكانك إرسالها يدوياً:",
      ok_sent: "أُرسلت. شكراً لك — ستُراجع وتُدمج في بناء قاعدة البيانات التالي.",
      ok_manual_t: "أرسلها يدوياً — اختر طريقة:",
      ok_copy: "انسخ بصيغة JSON",
      ok_download: "نزّل ملف .json",
      ok_mail: "افتح في البريد الإلكتروني",
      ok_github: "استخدم نموذج GitHub بدلاً من ذلك",
      copied: "تم النسخ",
      close: "إغلاق",
    },
  };

  const lang = () => localStorage.getItem("gdb_lang") || "en";
  const t = (k) => (SUB[lang()] && SUB[lang()][k]) ?? SUB.en[k] ?? "";

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function splitLines(v) {
    return (v || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  }

  /* ---------- payload ---------- */
  function buildPayload(kind) {
    const box = document.getElementById("hqsub-form");
    const val = (id) => (document.getElementById("hqsub-" + id)?.value || "").trim();
    const payload = {
      kind: kind,
      name: val("name"),
      sources: splitLines(val("sources")),
      submitted_from: location.href,
      submitted_at: new Date().toISOString(),
      user_language: lang(),
      notes: val("notes"),
    };
    const appid = val("appid");
    if (kind === "game") {
      if (appid && /^\d+$/.test(appid)) payload.steam_appid = Number(appid);
      payload.domains = splitLines(val("domains"));
      payload.cidrs = splitLines(val("cidrs"));
      payload.regions = splitLines(val("regions"));
    } else {
      payload.domains = splitLines(val("domains"));
      payload.cidrs = splitLines(val("cidrs"));
    }
    const email = val("email");
    if (email) payload.reply_email = email;
    return payload;
  }

  /* ---------- modal ---------- */
  let overlay = null;

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "hqsub-overlay";
    overlay.innerHTML = `
      <div class="hqsub-modal" role="dialog" aria-modal="true" aria-labelledby="hqsub-title">
        <div class="hqsub-head">
          <h3 id="hqsub-title">${esc(t("title"))}</h3>
          <button type="button" class="hqsub-x" aria-label="${esc(t("close"))}">&times;</button>
        </div>
        <p class="hqsub-lead">${esc(t("lead"))}</p>
        <form id="hqsub-form" novalidate>
          <label class="hqsub-f"><span>${esc(t("type"))}</span>
            <select id="hqsub-kind">
              <option value="game">${esc(t("type_game"))}</option>
              <option value="service">${esc(t("type_service"))}</option>
            </select>
          </label>
          <label class="hqsub-f"><span>${esc(t("name"))} *</span>
            <input id="hqsub-name" type="text" placeholder="${esc(t("name_ph"))}" autocomplete="off"></label>
          <label class="hqsub-f" id="hqsub-appid-f"><span>${esc(t("appid"))}</span>
            <input id="hqsub-appid" type="text" inputmode="numeric" placeholder="${esc(t("appid_ph"))}" autocomplete="off"></label>
          <label class="hqsub-f"><span>${esc(t("domains"))}</span>
            <textarea id="hqsub-domains" rows="3" spellcheck="false"></textarea></label>
          <label class="hqsub-f"><span>${esc(t("cidrs"))}</span>
            <textarea id="hqsub-cidrs" rows="3" spellcheck="false" dir="ltr"></textarea></label>
          <label class="hqsub-f" id="hqsub-regions-f"><span>${esc(t("regions"))}</span>
            <textarea id="hqsub-regions" rows="2"></textarea></label>
          <label class="hqsub-f"><span>${esc(t("sources"))}</span>
            <textarea id="hqsub-sources" rows="2" dir="ltr"></textarea></label>
          <label class="hqsub-f"><span>${esc(t("notes"))}</span>
            <textarea id="hqsub-notes" rows="2"></textarea></label>
          <label class="hqsub-f"><span>${esc(t("email"))}</span>
            <input id="hqsub-email" type="email" placeholder="${esc(t("email_ph"))}" autocomplete="off" dir="ltr"></label>
          <div class="hqsub-actions">
            <span class="hqsub-privacy">${esc(t("privacy"))}</span>
            <button type="submit" class="hqsub-send">${esc(t("send"))}</button>
          </div>
          <div class="hqsub-msg" id="hqsub-msg" hidden></div>
          <div class="hqsub-fallback" id="hqsub-fallback" hidden>
            <p>${esc(t("ok_manual_t"))}</p>
            <textarea id="hqsub-json" rows="6" dir="ltr" readonly spellcheck="false"></textarea>
            <div class="hqsub-fb-btns">
              <button type="button" class="hqsub-fb" id="hqsub-copy">${esc(t("ok_copy"))}</button>
              <button type="button" class="hqsub-fb" id="hqsub-dl">${esc(t("ok_download"))}</button>
              <button type="button" class="hqsub-fb" id="hqsub-mail">${esc(t("ok_mail"))}</button>
              <a class="hqsub-fb hqsub-gh" id="hqsub-gh" target="_blank" rel="noopener">${esc(t("ok_github"))}</a>
            </div>
          </div>
        </form>
      </div>`;
    document.body.appendChild(overlay);

    overlay.querySelector(".hqsub-x").addEventListener("click", close);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !overlay.hidden) close(); });

    const kindSel = document.getElementById("hqsub-kind");
    kindSel.addEventListener("change", () => syncKind());
    document.getElementById("hqsub-form").addEventListener("submit", onSubmit);
    document.getElementById("hqsub-copy").addEventListener("click", () => {
      const ta = document.getElementById("hqsub-json");
      navigator.clipboard?.writeText(ta.value).catch(() => {});
      const b = document.getElementById("hqsub-copy");
      b.textContent = t("copied"); setTimeout(() => (b.textContent = t("ok_copy")), 1200);
    });
    document.getElementById("hqsub-dl").addEventListener("click", () => {
      const blob = new Blob([document.getElementById("hqsub-json").value], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "hqnetman-submission.json";
      a.click(); URL.revokeObjectURL(a.href);
    });
    document.getElementById("hqsub-mail").addEventListener("click", () => {
      const body = encodeURIComponent(document.getElementById("hqsub-json").value.slice(0, 1800));
      location.href = `mailto:?subject=${encodeURIComponent("[HqNetMan] data submission")}&body=${body}`;
    });
    return overlay;
  }

  function syncKind() {
    const kind = document.getElementById("hqsub-kind").value;
    document.getElementById("hqsub-appid-f").style.display = kind === "game" ? "" : "none";
    document.getElementById("hqsub-regions-f").style.display = kind === "game" ? "" : "none";
  }

  function showMsg(text, isErr) {
    const m = document.getElementById("hqsub-msg");
    m.hidden = false;
    m.textContent = text;
    m.classList.toggle("err", !!isErr);
    m.classList.toggle("ok", !isErr);
  }

  function openFallback(payload) {
    const fb = document.getElementById("hqsub-fallback");
    document.getElementById("hqsub-json").value = JSON.stringify(payload, null, 2);
    const cfg = window.HQ_CONFIG || {};
    const gh = document.getElementById("hqsub-gh");
    const tpl = payload.kind === "service" ? "add-service.yml" : "add-game.yml";
    gh.href = `${cfg.REPO || "https://github.com/HqNetMan/hqnetman.github.io"}/issues/new?template=${tpl}`;
    fb.hidden = false;
    fb.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  async function onSubmit(e) {
    e.preventDefault();
    const kind = document.getElementById("hqsub-kind").value;
    const payload = buildPayload(kind);
    if (!payload.name || (!payload.domains.length && !payload.cidrs.length && !payload.sources.length)) {
      showMsg(t("err_fill"), true);
      return;
    }
    const btn = document.querySelector(".hqsub-send");
    btn.disabled = true;
    btn.textContent = t("sending");
    const endpoint = (window.HQ_CONFIG || {}).FORM_ENDPOINT;
    try {
      if (endpoint) {
        const fd = new FormData();
        fd.append("_subject", `[HqNetMan] anonymous ${kind} submission`);
        for (const [k, v] of Object.entries(payload)) fd.append(k, Array.isArray(v) ? v.join("\n") : String(v ?? ""));
        fd.append("payload", JSON.stringify(payload, null, 2));
        const r = await fetch(endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } });
        if (!r.ok) throw new Error("HTTP " + r.status);
        showMsg(t("ok_sent"), false);
        setTimeout(close, 2200);
      } else {
        showMsg(t("err_net"), true);
        openFallback(payload);
      }
    } catch {
      showMsg(t("err_net"), true);
      openFallback(payload);
    } finally {
      btn.disabled = false;
      btn.textContent = t("send");
    }
  }

  function open(kind = "game") {
    ensureOverlay();
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("hqsub-kind").value = kind === "service" ? "service" : "game";
    syncKind();
    setTimeout(() => document.getElementById("hqsub-name").focus(), 60);
  }

  function close() {
    if (!overlay) return;
    overlay.hidden = true;
    document.body.style.overflow = "";
  }

  return { open, close };
})();

window.HQSubmit = HQSubmit;
