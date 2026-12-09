/* ============================================================
   HqNetMan — anonymous contribution form (shared by every section)
   Lets any visitor submit game / service / correction data in
   three steps: open the form → fill the fields → press Send.
   Completely anonymous: no account, no GitHub, no sign-up.

   Delivery (assets/js/config.js → SUBMIT_MODE / SUBMIT_TO):
     "formsubmit"  POST JSON to formsubmit.co/ajax/<email>
     "telegram"    POST to api.telegram.org sendMessage
     "url"         POST form fields to any endpoint (Formspree,
                   Google Apps Script, own backend…)
     ""            offline mode: entry is kept in the visitor's
                   browser + copy / download / e-mail options.

   Submission kinds: "game" / "service" (add), "edit" (correction),
   "blocks" (country list fix) and "dns" (DNSDB resolver).

   Self-contained trilingual UI (EN / فارسی / العربية); follows
   the shared site language ("gdb_lang") and RTL automatically.
   ============================================================ */
"use strict";

const HQSubmit = (() => {
  const LS_OUTBOX = "hq_outbox_v1";

  /* ------------------------------------------------------------ strings */
  const SUB = {
    en: {
      title: "Add data — no account needed",
      lead: "Fill the form and press Send. Completely anonymous: no sign-up, no name, nothing tracked.",
      type: "What are you adding?",
      type_game: "A game",
      type_service: "A service (website, app, platform)",
      type_dns: "A DNS resolver",
      dns_name: "Resolver name",
      dns_name_ph: "e.g. Quad9, or Shecan (شکن)",
      dns_ips: "DNS IPs (IPv4 / IPv6, one per line)",
      dns_ips_ph: "9.9.9.9\n149.112.112.112",
      dns_enc: "Encrypted endpoints — DoH / DoT (optional, one per line)",
      dns_enc_ph: "https://dns.quad9.net/dns-query\ndns.quad9.net",
      name: "Name",
      name_ph: "e.g. Rocket League, or Telegram",
      appid: "Steam AppID (optional)",
      appid_ph: "e.g. 252950",
      pkg: "Package name / process name (optional)",
      pkg_ph: "Android: com.tencent.tmgp.pubgmhd · Windows: cs2.exe",
      country: "Country (what is this service for / from)",
      country_ph: "e.g. iran, global, us, ru",
      domains: "Domains (one per line)",
      domains_ph: "*.rocketleague.com\napi.psyonix.com",
      cidrs: "IP ranges / CIDRs (one per line)",
      cidrs_ph: "34.194.0.0/16\n185.30.16.0/22",
      regions: "Regions / POPs (optional, one per line)",
      regions_ph: "EU-West, US-East, Asia…",
      sources: "Sources (links, one per line)",
      sources_ph: "Where did you find this? Official status page, docs, wiki…",
      notes: "Notes (optional)",
      changes: "What should change?",
      changes_ph: "e.g. the CIDR 185.30.16.0/22 is outdated, or a domain is missing…",
      country: "Country code",
      country_ph: "e.g. IR, US, DE",
      problem: "What is wrong?",
      problem_ph: "e.g. some ranges are missing, or a range should be removed…",
      email: "Your e-mail (optional — only if you want a reply)",
      email_ph: "you@example.com",
      send: "Send",
      sending: "Sending…",
      privacy: "Nothing is collected beyond the fields above. No cookies, no accounts, no tracking.",
      err_fill: "Please fill the required fields first.",
      ok_sent: "Sent. Thank you — it will be reviewed and merged into the next database build.",
      ok_saved_t: "No inbox is connected yet, so your entry was saved in this browser — nothing is lost. Send it now with one of these:",
      ok_net_t: "Sending failed (network or service unreachable), so your entry was saved in this browser — nothing is lost. Try again or send it with one of these:",
      ok_copy: "Copy as JSON",
      ok_download: "Download .json",
      ok_mail: "Send by e-mail",
      saved_local_t: "Saved on this device",
      copied: "Copied",
      close: "Close",
    },
    fa: {
      title: "افزودن داده — بدون نیاز به حساب",
      lead: "فرم را پر کنید و دکمهٔ ارسال را بزنید. کاملاً ناشناس: بدون ثبت‌نام، بدون نام، بدون ردگیری.",
      type: "چه چیزی اضافه می‌کنید؟",
      type_game: "یک بازی",
      type_service: "یک سرویس (سایت، اپلیکیشن، پلتفرم)",
      type_dns: "یک DNS",
      dns_name: "نام DNS",
      dns_name_ph: "مثلاً Quad9 یا شکن",
      dns_ips: "نشانی‌های DNS (IPv4 / IPv6، هر خط یک مورد)",
      dns_ips_ph: "9.9.9.9\n149.112.112.112",
      dns_enc: "اندپوینت‌های رمزنگاری‌شده — DoH / DoT (اختیاری، هر خط یک مورد)",
      dns_enc_ph: "https://dns.quad9.net/dns-query\ndns.quad9.net",
      name: "نام",
      name_ph: "مثلاً Rocket League یا Telegram",
      appid: "شناسهٔ Steam AppID (اختیاری)",
      appid_ph: "مثلاً 252950",
      pkg: "نام پکیج / نام پروسه (اختیاری)",
      pkg_ph: "اندروید: com.tencent.tmgp.pubgmhd · ویندوز: cs2.exe",
      country: "کشور (این سرویس برای چه چیزی / از کجاست)",
      country_ph: "مثلاً iran، global، us، ru",
      domains: "دامنه‌ها (هر خط یک مورد)",
      domains_ph: "*.rocketleague.com\napi.psyonix.com",
      cidrs: "بازه‌های IP / CIDR (هر خط یک مورد)",
      cidrs_ph: "34.194.0.0/16\n185.30.16.0/22",
      regions: "ریجن‌ها / نقاط حضور (اختیاری، هر خط یک مورد)",
      regions_ph: "EU-West، US-East، آسیا…",
      sources: "منابع (لینک، هر خط یک مورد)",
      sources_ph: "این داده را از کجا پیدا کردید؟ صفحهٔ وضعیت رسمی، مستندات، ویکی…",
      notes: "یادداشت (اختیاری)",
      changes: "چه چیزی باید تغییر کند؟",
      changes_ph: "مثلاً بازهٔ 185.30.16.0/22 قدیمی است، یا یک دامنه جا افتاده…",
      country: "کد کشور",
      country_ph: "مثلاً IR، US، DE",
      problem: "چه چیزی اشتباه است؟",
      problem_ph: "مثلاً بعضی بازه‌ها جا افتاده‌اند، یا یکی از بازه‌ها باید حذف شود…",
      email: "ایمیل شما (اختیاری — فقط اگر جواب می‌خواهید)",
      email_ph: "you@example.com",
      send: "ارسال",
      sending: "در حال ارسال…",
      privacy: "جز فیلدهای بالا هیچ چیز ذخیره نمی‌شود. بدون کوکی، بدون حساب، بدون ردگیری.",
      err_fill: "لطفاً اول فیلدهای لازم را پر کنید.",
      ok_sent: "ارسال شد. سپاس! بررسی می‌شود و در بیلد بعدی دیتابیس ادغام خواهد شد.",
      ok_saved_t: "هنوز صندوق دریافت وصل نشده، برای همین ثبت شما در همین مرورگر ذخیره شد — هیچ چیزی از دست نمی‌رود. همین حالا با یکی از راه‌های زیر بفرستیدش:",
      ok_net_t: "ارسال ناموفق بود (مشکل شبکه یا دسترسی)، برای همین ثبت شما در همین مرورگر ذخیره شد — هیچ چیزی از دست نمی‌رود. دوباره تلاش کنید یا با یکی از راه‌های زیر بفرستیدش:",
      ok_copy: "کپی به‌صورت JSON",
      ok_download: "دانلود فایل .json",
      ok_mail: "ارسال با ایمیل",
      saved_local_t: "روی همین دستگاه ذخیره شد",
      copied: "کپی شد",
      close: "بستن",
    },
    ar: {
      title: "أضف بيانات — دون الحاجة إلى حساب",
      lead: "املأ النموذج واضغط إرسال. مجهول تماماً: بلا تسجيل، بلا اسم، وبلا أي تتبّع.",
      type: "ماذا تريد أن تضيف؟",
      type_game: "لعبة",
      type_service: "خدمة (موقع، تطبيق، منصة)",
      type_dns: "خادم DNS",
      dns_name: "اسم خادم DNS",
      dns_name_ph: "مثلاً Quad9 أو Shecan (شکن)",
      dns_ips: "عناوين DNS (IPv4 / IPv6، عنوان في كل سطر)",
      dns_ips_ph: "9.9.9.9\n149.112.112.112",
      dns_enc: "النقاط المشفّرة — DoH / DoT (اختياري، سطر لكل واحدة)",
      dns_enc_ph: "https://dns.quad9.net/dns-query\ndns.quad9.net",
      name: "الاسم",
      name_ph: "مثلاً Rocket League أو Telegram",
      appid: "معرّف Steam AppID (اختياري)",
      appid_ph: "مثلاً 252950",
      pkg: "اسم الحزمة / اسم العملية (اختياري)",
      pkg_ph: "أندرويد: com.tencent.tmgp.pubgmhd · ويندوز: cs2.exe",
      country: "الدولة (ما هذه الخدمة / من أين)",
      country_ph: "مثلاً iran أو global أو us أو ru",
      domains: "الدومينات (دومين في كل سطر)",
      domains_ph: "*.rocketleague.com\napi.psyonix.com",
      cidrs: "نطاقات IP / CIDR (نطاق في كل سطر)",
      cidrs_ph: "34.194.0.0/16\n185.30.16.0/22",
      regions: "المناطق / نقاط الحضور (اختياري، سطر لكل واحدة)",
      regions_ph: "EU-West، US-East، آسيا…",
      sources: "المصادر (روابط، رابط في كل سطر)",
      sources_ph: "من أين وجدت هذه البيانات؟ صفحة حالة رسمية، توثيق، ويكي…",
      notes: "ملاحظات (اختياري)",
      changes: "ما الذي يجب تغييره؟",
      changes_ph: "مثلاً النطاق 185.30.16.0/22 قديم، أو هناك دومين ناقص…",
      country: "رمز الدولة",
      country_ph: "مثلاً IR أو US أو DE",
      problem: "ما الخطأ؟",
      problem_ph: "مثلاً بعض النطاقات ناقصة، أو يجب حذف أحد النطاقات…",
      email: "بريدك الإلكتروني (اختياري — فقط إذا أردت رداً)",
      email_ph: "you@example.com",
      send: "إرسال",
      sending: "جارٍ الإرسال…",
      privacy: "لا يُجمع أي شيء سوى الحقول أعلاه. بلا كوكيز، بلا حسابات، بلا تتبّع.",
      err_fill: "يرجى ملء الحقول المطلوبة أولاً.",
      ok_sent: "أُرسلت. شكراً لك — ستُراجع وتُدمج في بناء قاعدة البيانات التالي.",
      ok_saved_t: "لم يتم ربط صندوق استلام بعد، لذا حُفظ إرسالك في هذا المتصفح — لا يضيع شيء. أرسله الآن بإحدى الطرق التالية:",
      ok_net_t: "فشل الإرسال (مشكلة شبكة أو وصول)، لذا حُفظ إرسالك في هذا المتصفح — لا يضيع شيء. أعد المحاولة أو أرسله بإحدى الطرق التالية:",
      ok_copy: "انسخ بصيغة JSON",
      ok_download: "نزّل ملف .json",
      ok_mail: "أرسل بالبريد الإلكتروني",
      saved_local_t: "حُفظ على هذا الجهاز",
      copied: "تم النسخ",
      close: "إغلاق",
    },
  };

  const DIR = { en: "ltr", fa: "rtl", ar: "rtl" };
  const lang = () => localStorage.getItem("gdb_lang") || "en";
  const t = (k) => (SUB[lang()] && SUB[lang()][k]) ?? SUB.en[k] ?? "";

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const escAttr = (s) => esc(s).replace(/\n/g, "&#10;");
  const splitLines = (v) => (v || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const val = (id) => (document.getElementById("hqsub-" + id)?.value || "").trim();

  /* ------------------------------------------------------------ payload */
  function buildPayload(kind) {
    const base = {
      kind,
      submitted_from: location.href,
      submitted_at: new Date().toISOString(),
      user_language: lang(),
    };
    if (kind === "edit") {
      const appid = val("appid");
      return {
        ...base,
        game: val("name"),
        steam_appid: /^\d+$/.test(appid) ? Number(appid) : undefined,
        changes: val("notes"),
        sources: splitLines(val("sources")),
        reply_email: val("email") || undefined,
      };
    }
    if (kind === "blocks") {
      return {
        ...base,
        country: val("country").toUpperCase(),
        problem: val("notes"),
        sources: splitLines(val("sources")),
        reply_email: val("email") || undefined,
      };
    }
    if (kind === "dns") {
      return {
        ...base,
        name: val("name"),
        ips: splitLines(val("domains")),
        encrypted: splitLines(val("cidrs")),
        sources: splitLines(val("sources")),
        notes: val("notes") || undefined,
        reply_email: val("email") || undefined,
      };
    }
    const appid = val("appid");
    const pkg = val("pkg");
    return {
      ...base,
      name: val("name"),
      steam_appid: kind === "game" && /^\d+$/.test(appid) ? Number(appid) : undefined,
      package_name: kind === "game" && pkg ? pkg : undefined,
      country: kind === "service" && val("country") ? val("country").toLowerCase() : undefined,
      domains: splitLines(val("domains")),
      cidrs: splitLines(val("cidrs")),
      regions: kind === "game" ? splitLines(val("regions")) : undefined,
      sources: splitLines(val("sources")),
      notes: val("notes") || undefined,
      reply_email: val("email") || undefined,
    };
  }

  function validPayload(p) {
    if (p.kind === "edit") return !!p.changes;
    if (p.kind === "blocks") return /^[A-Z]{2}$/.test(p.country) && !!p.problem;
    if (p.kind === "dns") return !!p.name && ((p.ips || []).length + (p.encrypted || []).length > 0);
    return !!p.name && ((p.domains || []).length + (p.cidrs || []).length + (p.sources || []).length > 0);
  }

  function telegramText(p) {
    const rows = Object.entries(p)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`);
    return `HqNetMan anonymous submission\n\n${rows.join("\n")}`.slice(0, 3900);
  }

  function saveOutbox(p) {
    try {
      const box = JSON.parse(localStorage.getItem(LS_OUTBOX) || "[]");
      box.push(p);
      localStorage.setItem(LS_OUTBOX, JSON.stringify(box.slice(-50)));
    } catch { /* private mode — ignore */ }
  }

  /* ------------------------------------------------------------ delivery */
  async function deliver(p) {
    const cfg = window.HQ_CONFIG || {};
    const mode = cfg.SUBMIT_MODE || "";
    const to = cfg.SUBMIT_TO || "";

    if (mode === "formsubmit" && to) {
      const body = {
        _subject: `[HqNetMan] anonymous ${p.kind} submission`,
        _template: "table",
        _captcha: "false",
        payload: JSON.stringify(p, null, 2),
      };
      for (const [k, v] of Object.entries(p)) {
        if (v === undefined) continue;
        body[k] = Array.isArray(v) ? v.join(", ") : String(v);
      }
      const r = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error("formsubmit " + r.status);
      return true;
    }

    if (mode === "telegram" && to.includes(":")) {
      const i = to.lastIndexOf(":");
      const token = to.slice(0, i);
      const chat = to.slice(i + 1);
      const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text: telegramText(p) }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.ok !== true) throw new Error("telegram");
      return true;
    }

    if (mode === "url" && to) {
      const fd = new FormData();
      fd.append("_subject", `[HqNetMan] anonymous ${p.kind} submission`);
      fd.append("payload", JSON.stringify(p, null, 2));
      for (const [k, v] of Object.entries(p)) {
        if (v === undefined) continue;
        fd.append(k, Array.isArray(v) ? v.join("\n") : String(v));
      }
      const r = await fetch(to, { method: "POST", body: fd, headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error("url " + r.status);
      return true;
    }

    return false; // offline mode
  }

  /* ------------------------------------------------------------ modal */
  let overlay = null;

  function fieldHTML(label, inputHTML) {
    return `<label class="hqsub-f"><span>${esc(label)}</span>${inputHTML}</label>`;
  }

  function formBodyHTML(kind) {
    const f = {
      text: (id, ph, extra = "") => `<input id="hqsub-${id}" type="text" placeholder="${escAttr(ph)}" autocomplete="off" ${extra}>`,
      area: (id, rows, ph, extra = "") => `<textarea id="hqsub-${id}" rows="${rows}" spellcheck="false" ${extra}></textarea>`,
    };

    if (kind === "edit") {
      return [
        fieldHTML(t("name"), f.text("name", t("name_ph"))),
        fieldHTML(t("appid"), f.text("appid", t("appid_ph"), 'inputmode="numeric"')),
        fieldHTML(t("changes"), f.area("notes", 4, t("changes_ph"))),
        fieldHTML(t("sources"), f.area("sources", 2, t("sources_ph"), 'dir="ltr"')),
      ];
    }
    if (kind === "blocks") {
      return [
        fieldHTML(t("country"), f.text("country", t("country_ph"), 'dir="ltr" maxlength="2" style="text-transform:uppercase"')),
        fieldHTML(t("problem"), f.area("notes", 4, t("problem_ph"))),
        fieldHTML(t("sources"), f.area("sources", 2, t("sources_ph"), 'dir="ltr"')),
      ];
    }
    if (kind === "dns") {
      return [
        fieldHTML(t("dns_name"), f.text("name", t("dns_name_ph"))),
        fieldHTML(t("dns_ips"), f.area("domains", 3, t("dns_ips_ph"), 'dir="ltr"')),
        fieldHTML(t("dns_enc"), f.area("cidrs", 2, t("dns_enc_ph"), 'dir="ltr"')),
        fieldHTML(t("sources"), f.area("sources", 2, t("sources_ph"), 'dir="ltr"')),
        fieldHTML(t("notes"), f.area("notes", 2, "")),
      ];
    }
    const kindSel = `
      <label class="hqsub-f"><span>${esc(t("type"))}</span>
        <select id="hqsub-kind">
          <option value="game">${esc(t("type_game"))}</option>
          <option value="service">${esc(t("type_service"))}</option>
        </select>
      </label>`;
    return [
      kindSel,
      fieldHTML(t("name"), f.text("name", t("name_ph"))),
      kind === "game" ? fieldHTML(t("appid"), f.text("appid", t("appid_ph"), 'inputmode="numeric"')) : "",
      kind === "game" ? fieldHTML(t("pkg"), f.text("pkg", t("pkg_ph"), 'dir="ltr"')) : "",
      kind === "service" ? fieldHTML(t("country"), f.text("country", t("country_ph"), 'dir="ltr"')) : "",
      fieldHTML(t("domains"), f.area("domains", 3, t("domains_ph"))),
      fieldHTML(t("cidrs"), f.area("cidrs", 3, t("cidrs_ph"), 'dir="ltr"')),
      kind === "game" ? fieldHTML(t("regions"), f.area("regions", 2, t("regions_ph"))) : "",
      fieldHTML(t("sources"), f.area("sources", 2, t("sources_ph"), 'dir="ltr"')),
      fieldHTML(t("notes"), f.area("notes", 2, "")),
    ];
  }

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "hqsub-overlay";
    overlay.hidden = true;
    document.body.appendChild(overlay);

    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !overlay.hidden) close(); });
    return overlay;
  }

  function paintModal(kind, prefill) {
    overlay.dir = DIR[lang()];
    overlay.innerHTML = `
      <div class="hqsub-modal" role="dialog" aria-modal="true" aria-labelledby="hqsub-title">
        <div class="hqsub-head">
          <h3 id="hqsub-title">${esc(t("title"))}</h3>
          <button type="button" class="hqsub-x" aria-label="${esc(t("close"))}">&times;</button>
        </div>
        <p class="hqsub-lead">${esc(t("lead"))}</p>
        <form id="hqsub-form" novalidate>
          <!-- honeypot: robots fill this, humans never see it -->
          <input type="text" name="_hp" id="hqsub-hp" tabindex="-1" aria-hidden="true" style="position:absolute;opacity:0;height:0;width:0;pointer-events:none">
          ${formBodyHTML(kind).join("")}
          <label class="hqsub-f"><span>${esc(t("email"))}</span>
            <input id="hqsub-email" type="email" placeholder="${esc(t("email_ph"))}" autocomplete="off" dir="ltr"></label>
          <div class="hqsub-actions">
            <span class="hqsub-privacy">${esc(t("privacy"))}</span>
            <button type="submit" class="hqsub-send">${esc(t("send"))}</button>
          </div>
          <div class="hqsub-msg" id="hqsub-msg" hidden></div>
          <div class="hqsub-fallback" id="hqsub-fallback" hidden>
            <p>${esc(t("ok_saved_t"))}</p>
            <textarea id="hqsub-json" rows="6" dir="ltr" readonly spellcheck="false"></textarea>
            <div class="hqsub-fb-btns">
              <button type="button" class="hqsub-fb" id="hqsub-copy">${esc(t("ok_copy"))}</button>
              <button type="button" class="hqsub-fb" id="hqsub-dl">${esc(t("ok_download"))}</button>
              <button type="button" class="hqsub-fb" id="hqsub-mail">${esc(t("ok_mail"))}</button>
            </div>
          </div>
        </form>
      </div>`;

    overlay.querySelector(".hqsub-x").addEventListener("click", close);
    const form = document.getElementById("hqsub-form");
    form.addEventListener("submit", onSubmit);
    const sel = document.getElementById("hqsub-kind");
    if (sel && kind === "service") sel.value = "service";
    if (prefill) {
      if (prefill.name) document.getElementById("hqsub-name").value = prefill.name;
      if (prefill.appid) document.getElementById("hqsub-appid").value = String(prefill.appid);
      if (prefill.country) document.getElementById("hqsub-country").value = prefill.country;
    }
    const first = document.getElementById("hqsub-name") || document.getElementById("hqsub-country");
    setTimeout(() => first?.focus(), 60);
  }

  function currentKind() {
    const sel = document.getElementById("hqsub-kind");
    return sel ? sel.value : openedKind;
  }

  function showMsg(text, isErr) {
    const m = document.getElementById("hqsub-msg");
    m.hidden = false;
    m.textContent = text;
    m.classList.toggle("err", !!isErr);
    m.classList.toggle("ok", !isErr);
  }

  function openFallback(payload, netErr) {
    const fb = document.getElementById("hqsub-fallback");
    fb.querySelector("p").textContent = t(netErr ? "ok_net_t" : "ok_saved_t");
    document.getElementById("hqsub-json").value = JSON.stringify(payload, null, 2);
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
    fb.hidden = false;
    fb.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  let openedKind = "game";

  async function onSubmit(e) {
    e.preventDefault();
    if (document.getElementById("hqsub-hp").value) return; // honeypot → bot
    const kind = currentKind();
    const payload = buildPayload(kind);
    if (!validPayload(payload)) { showMsg(t("err_fill"), true); return; }

    const btn = document.querySelector(".hqsub-send");
    btn.disabled = true;
    btn.textContent = t("sending");
    try {
      const sent = await deliver(payload);
      if (sent) {
        showMsg(t("ok_sent"), false);
        setTimeout(close, 2200);
      } else {
        saveOutbox(payload);
        openFallback(payload, false);
      }
    } catch {
      saveOutbox(payload);
      openFallback(payload, true);
    } finally {
      btn.disabled = false;
      btn.textContent = t("send");
    }
  }

  /* ------------------------------------------------------------ api */
  function open(kind = null, prefill = null) {
    openedKind = kind || "game";
    ensureOverlay();
    paintModal(kind, prefill);
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function close() {
    if (!overlay) return;
    overlay.hidden = true;
    document.body.style.overflow = "";
  }

  return { open, close };
})();

window.HQSubmit = HQSubmit;
