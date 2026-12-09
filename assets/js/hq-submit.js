/* ============================================================
   HqNetMan — anonymous contribution form (shared by every section)
   Lets any visitor submit game / service / DNS data in three steps:
   open the form → guided fields tell you exactly what to bring →
   press Send. Completely anonymous: no account, no GitHub, no sign-up.

   Delivery (assets/js/config.js → SUBMIT_MODE / SUBMIT_TO):
     "formsubmit"  POST JSON to formsubmit.co/ajax/<email>
     "telegram"    POST to api.telegram.org sendMessage
     "url"         POST form fields to any endpoint (Google Apps
                   Script Requests-API, Formspree, own backend…)
     ""            offline mode: entry is kept in the visitor's
                   browser + copy / download / e-mail options.

   Submission kinds: "game" / "service" / "dns" (add), "edit"
   (game correction), "blocks" (country list fix).
   game / service / dns share one modal with a live switcher —
   changing the tab rebuilds the fields and keeps what you typed.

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
      type_service: "A service",
      type_dns: "A DNS resolver",
      kind_game_d: "Its name, Steam AppID, package / process name, plus the server domains and IP ranges players connect to.",
      kind_service_d: "Its name and country, the website domains it uses, and the IP ranges (CIDRs) behind it.",
      kind_dns_d: "The resolver name, its plain DNS IPs, and optional encrypted DoH / DoT endpoints.",
      sec_identity: "Identity",
      sec_network: "Network data",
      sec_endpoints: "Endpoints",
      sec_changes: "Your change",
      sec_problem: "The problem",
      sec_proof: "Proof & notes",
      req: "required",
      opt: "optional",
      dns_name: "Resolver name",
      dns_name_ph: "e.g. Quad9, or Shecan (شکن)",
      dns_ips: "DNS IPs (IPv4 / IPv6, one per line)",
      dns_ips_ph: "9.9.9.9\n149.112.112.112",
      dns_enc: "Encrypted endpoints — DoH / DoT (one per line)",
      dns_enc_ph: "https://dns.quad9.net/dns-query\ndns.quad9.net",
      name: "Name",
      name_ph: "e.g. Rocket League, or Telegram",
      appid: "Steam AppID",
      appid_ph: "e.g. 252950",
      pkg: "Package name / process name",
      pkg_ph: "Android: com.tencent.tmgp.pubgmhd · Windows: cs2.exe",
      hint_pkg: "Android = package name (com.developer.game) · Windows = process name (game.exe). Leave empty if unsure.",
      country: "Country — what is it for / where from?",
      country_ph: "e.g. iran, global, us, ru",
      hint_country: "Helps players see what each service is for. Pick a suggestion or type your own.",
      domains: "Domains (one per line)",
      domains_ph: "*.rocketleague.com\napi.psyonix.com",
      hint_domains: "Web / API domains the service uses. Wildcards like *.example.com are fine.",
      cidrs: "IP ranges / CIDRs (one per line)",
      cidrs_ph: "34.194.0.0/16\n185.30.16.0/22",
      hint_cidrs: "Server IP ranges behind the service or game.",
      regions: "Regions / POPs (one per line)",
      regions_ph: "EU-West, US-East, Asia…",
      sources: "Sources (links, one per line)",
      sources_ph: "https://www.rocketleague.com/status\nhttps://community.psyonix.com/wiki",
      hint_sources: "A link where you found this — status page, docs, wiki. It speeds up review a lot.",
      notes: "Notes",
      notes_ph: "Anything else we should know…",
      changes: "What should change?",
      changes_ph: "e.g. the CIDR 185.30.16.0/22 is outdated, or a domain is missing…",
      blocks_country: "Country code",
      blocks_country_ph: "IR",
      problem: "What is wrong?",
      problem_ph: "e.g. some ranges are missing, or a range should be removed…",
      email: "Your e-mail (optional — only if you want a reply)",
      email_ph: "you@example.com",
      send: "Send",
      sending: "Sending…",
      privacy: "Nothing is collected beyond the fields above. No cookies, no accounts, no tracking.",
      err_fill: "Some required fields are empty — they are highlighted below.",
      err_rule_game: "Add the name plus at least one of: domains, IP ranges or a source link.",
      err_rule_dns: "Add the resolver name plus at least one DNS IP or encrypted endpoint.",
      ok_sent: "Sent — thank you!",
      ok_sent_sub: "Your entry is in the review queue and will land in the next database build.",
      ok_saved_t: "No inbox is connected yet, so your entry was saved in this browser — nothing is lost. Send it now with one of these:",
      ok_net_t: "Sending failed (network or service unreachable), so your entry was saved in this browser — nothing is lost. Try again or send it with one of these:",
      ok_copy: "Copy as JSON",
      ok_download: "Download .json",
      ok_mail: "Send by e-mail",
      copied: "Copied",
      add_another: "Add another",
      close: "Close",
    },
    fa: {
      title: "افزودن داده — بدون نیاز به حساب",
      lead: "فرم را پر کنید و دکمهٔ ارسال را بزنید. کاملاً ناشناس: بدون ثبت‌نام، بدون نام، بدون ردگیری.",
      type: "چه چیزی اضافه می‌کنید؟",
      type_game: "یک بازی",
      type_service: "یک سرویس",
      type_dns: "یک DNS",
      kind_game_d: "نام بازی، شناسهٔ Steam، نام پکیج / پروسه، به‌همراه دامنه‌ها و بازه‌های IP سرورهایی که بازیکن‌ها به آن‌ها وصل می‌شوند.",
      kind_service_d: "نام و کشور سرویس، دامنه‌های وبی که استفاده می‌کند، و بازه‌های IP (CIDR) پشت آن.",
      kind_dns_d: "نام DNS، نشانی‌های معمولی، و در صورت وجود اندپوینت‌های رمزنگاری‌شدهٔ DoH / DoT.",
      sec_identity: "شناسه",
      sec_network: "داده‌های شبکه",
      sec_endpoints: "اندپوینت‌ها",
      sec_changes: "تغییر پیشنهادی شما",
      sec_problem: "مشکل",
      sec_proof: "منبع و یادداشت",
      req: "لازم",
      opt: "اختیاری",
      dns_name: "نام DNS",
      dns_name_ph: "مثلاً Quad9 یا شکن",
      dns_ips: "نشانی‌های DNS (IPv4 / IPv6، هر خط یک مورد)",
      dns_ips_ph: "9.9.9.9\n149.112.112.112",
      dns_enc: "اندپوینت‌های رمزنگاری‌شده — DoH / DoT (هر خط یک مورد)",
      dns_enc_ph: "https://dns.quad9.net/dns-query\ndns.quad9.net",
      name: "نام",
      name_ph: "مثلاً Rocket League یا Telegram",
      appid: "شناسهٔ Steam AppID",
      appid_ph: "مثلاً 252950",
      pkg: "نام پکیج / نام پروسه",
      pkg_ph: "اندروید: com.tencent.tmgp.pubgmhd · ویندوز: cs2.exe",
      hint_pkg: "اندروید = نام پکیج (com.developer.game) · ویندوز = نام پروسه (game.exe). مطمئن نیستید، خالی بگذارید.",
      country: "کشور — برای چه کاری / از کجاست؟",
      country_ph: "مثلاً iran، global، us، ru",
      hint_country: "کمک می‌کند مشخص شود هر سرویس برای چیست. از پیشنهادها انتخاب کنید یا خودتان بنویسید.",
      domains: "دامنه‌ها (هر خط یک مورد)",
      domains_ph: "*.rocketleague.com\napi.psyonix.com",
      hint_domains: "دامنه‌های وب / API که سرویس استفاده می‌کند. وایلدکارد مثل *.example.com هم اوکی است.",
      cidrs: "بازه‌های IP / CIDR (هر خط یک مورد)",
      cidrs_ph: "34.194.0.0/16\n185.30.16.0/22",
      hint_cidrs: "بازه‌های IP سرورهای پشت سرویس یا بازی.",
      regions: "ریجن‌ها / نقاط حضور (هر خط یک مورد)",
      regions_ph: "EU-West، US-East، آسیا…",
      sources: "منابع (لینک، هر خط یک مورد)",
      sources_ph: "https://www.rocketleague.com/status\nhttps://community.psyonix.com/wiki",
      hint_sources: "لینکی که این داده را از آن پیدا کردید — صفحهٔ وضعیت، مستندات، ویکی. خیلی سریع‌تر بررسی می‌شود.",
      notes: "یادداشت",
      notes_ph: "هر چیز دیگری که باید بدانیم…",
      changes: "چه چیزی باید تغییر کند؟",
      changes_ph: "مثلاً بازهٔ 185.30.16.0/22 قدیمی است، یا یک دامنه جا افتاده…",
      blocks_country: "کد کشور",
      blocks_country_ph: "IR",
      problem: "چه چیزی اشتباه است؟",
      problem_ph: "مثلاً بعضی بازه‌ها جا افتاده‌اند، یا یکی از بازه‌ها باید حذف شود…",
      email: "ایمیل شما (اختیاری — فقط اگر جواب می‌خواهید)",
      email_ph: "you@example.com",
      send: "ارسال",
      sending: "در حال ارسال…",
      privacy: "جز فیلدهای بالا هیچ چیز ذخیره نمی‌شود. بدون کوکی، بدون حساب، بدون ردگیری.",
      err_fill: "بعضی فیلدهای لازم خالی‌اند — در پایین مشخص شده‌اند.",
      err_rule_game: "نام به‌همراه حداقل یکی از این‌ها: دامنه‌ها، بازه‌های IP یا لینک منبع.",
      err_rule_dns: "نام DNS به‌همراه حداقل یک نشانی IP یا یک اندپوینت رمزنگاری‌شده.",
      ok_sent: "ارسال شد — سپاس!",
      ok_sent_sub: "ثبت شما در صف بررسی است و در بیلد بعدی دیتابیس قرار می‌گیرد.",
      ok_saved_t: "هنوز صندوق دریافت وصل نشده، برای همین ثبت شما در همین مرورگر ذخیره شد — هیچ چیزی از دست نمی‌رود. همین حالا با یکی از راه‌های زیر بفرستیدش:",
      ok_net_t: "ارسال ناموفق بود (مشکل شبکه یا دسترسی)، برای همین ثبت شما در همین مرورگر ذخیره شد — هیچ چیزی از دست نمی‌رود. دوباره تلاش کنید یا با یکی از راه‌های زیر بفرستیدش:",
      ok_copy: "کپی به‌صورت JSON",
      ok_download: "دانلود فایل .json",
      ok_mail: "ارسال با ایمیل",
      copied: "کپی شد",
      add_another: "افزودن مورد دیگر",
      close: "بستن",
    },
    ar: {
      title: "أضف بيانات — دون الحاجة إلى حساب",
      lead: "املأ النموذج واضغط إرسال. مجهول تماماً: بلا تسجيل، بلا اسم، وبلا أي تتبّع.",
      type: "ماذا تريد أن تضيف؟",
      type_game: "لعبة",
      type_service: "خدمة",
      type_dns: "خادم DNS",
      kind_game_d: "اسمها، معرّف Steam، اسم الحزمة / العملية، إضافة إلى دومينات ونطاقات IP الخوادم التي يتصل بها اللاعبون.",
      kind_service_d: "اسمها ودولتها، الدومينات التي تستخدمها، ونطاقات IP (CIDR) التي تقف خلفها.",
      kind_dns_d: "اسم الخادم، عناوين DNS العادية، ونقاط DoH / DoT المشفّرة إن وُجدت.",
      sec_identity: "الهوية",
      sec_network: "بيانات الشبكة",
      sec_endpoints: "نقاط الاتصال",
      sec_changes: "التغيير المقترح",
      sec_problem: "المشكلة",
      sec_proof: "المصدر والملاحظات",
      req: "مطلوب",
      opt: "اختياري",
      dns_name: "اسم خادم DNS",
      dns_name_ph: "مثلاً Quad9 أو Shecan (شکن)",
      dns_ips: "عناوين DNS (IPv4 / IPv6، عنوان في كل سطر)",
      dns_ips_ph: "9.9.9.9\n149.112.112.112",
      dns_enc: "النقاط المشفّرة — DoH / DoT (سطر لكل واحدة)",
      dns_enc_ph: "https://dns.quad9.net/dns-query\ndns.quad9.net",
      name: "الاسم",
      name_ph: "مثلاً Rocket League أو Telegram",
      appid: "معرّف Steam AppID",
      appid_ph: "مثلاً 252950",
      pkg: "اسم الحزمة / اسم العملية",
      pkg_ph: "أندرويد: com.tencent.tmgp.pubgmhd · ويندوز: cs2.exe",
      hint_pkg: "أندرويد = اسم الحزمة (com.developer.game) · ويندوز = اسم العملية (game.exe). اتركه فارغاً إن لم تكن متأكداً.",
      country: "الدولة — لما هي / من أين؟",
      country_ph: "مثلاً iran أو global أو us أو ru",
      hint_country: "يساعد على معرفة ما هي كل خدمة ولمن. اختر من الاقتراحات أو اكتب ما تريد.",
      domains: "الدومينات (دومين في كل سطر)",
      domains_ph: "*.rocketleague.com\napi.psyonix.com",
      hint_domains: "دومينات الويب / API التي تستخدمها الخدمة. الرموز البديلة مثل *.example.com مقبولة.",
      cidrs: "نطاقات IP / CIDR (نطاق في كل سطر)",
      cidrs_ph: "34.194.0.0/16\n185.30.16.0/22",
      hint_cidrs: "نطاقات IP للخوادم خلف الخدمة أو اللعبة.",
      regions: "المناطق / نقاط الحضور (سطر لكل واحدة)",
      regions_ph: "EU-West، US-East، آسيا…",
      sources: "المصادر (روابط، رابط في كل سطر)",
      sources_ph: "https://www.rocketleague.com/status\nhttps://community.psyonix.com/wiki",
      hint_sources: "رابط وجدت منه هذه البيانات — صفحة حالة، توثيق، ويكي. يجعل المراجعة أسرع بكثير.",
      notes: "ملاحظات",
      notes_ph: "أي شيء آخر يجب أن نعرفه…",
      changes: "ما الذي يجب تغييره؟",
      changes_ph: "مثلاً النطاق 185.30.16.0/22 قديم، أو هناك دومين ناقص…",
      blocks_country: "رمز الدولة",
      blocks_country_ph: "IR",
      problem: "ما الخطأ؟",
      problem_ph: "مثلاً بعض النطاقات ناقصة، أو يجب حذف أحد النطاقات…",
      email: "بريدك الإلكتروني (اختياري — فقط إذا أردت رداً)",
      email_ph: "you@example.com",
      send: "إرسال",
      sending: "جارٍ الإرسال…",
      privacy: "لا يُجمع أي شيء سوى الحقول أعلاه. بلا كوكيز، بلا حسابات، بلا تتبّع.",
      err_fill: "بعض الحقول المطلوبة فارغة — تم تمييزها أدناه.",
      err_rule_game: "أضف الاسم مع واحدة على الأقل من: الدومينات، نطاقات IP أو رابط مصدر.",
      err_rule_dns: "أضف اسم الخادم مع عنوان IP واحد على الأقل أو نقطة مشفّرة.",
      ok_sent: "أُرسلت — شكراً لك!",
      ok_sent_sub: "إرسالك في قائمة المراجعة وسيظهر في بناء قاعدة البيانات التالي.",
      ok_saved_t: "لم يتم ربط صندوق استلام بعد، لذا حُفظ إرسالك في هذا المتصفح — لا يضيع شيء. أرسله الآن بإحدى الطرق التالية:",
      ok_net_t: "فشل الإرسال (مشكلة شبكة أو وصول)، لذا حُفظ إرسالك في هذا المتصفح — لا يضيع شيء. أعد المحاولة أو أرسله بإحدى الطرق التالية:",
      ok_copy: "انسخ بصيغة JSON",
      ok_download: "نزّل ملف .json",
      ok_mail: "أرسل بالبريد الإلكتروني",
      copied: "تم النسخ",
      add_another: "إضافة عنصر آخر",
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

  /* switchable kinds shown as tabs; edit / blocks are single-purpose forms */
  const SWITCHABLE = ["game", "service", "dns"];
  const KIND_ICON = { game: "fa-gamepad", service: "fa-globe", dns: "fa-tower-broadcast" };

  /* countries offered as suggestions for the service form */
  const COUNTRY_SUGGEST = ["global", "iran", "russia", "china", "turkey", "germany", "us", "uk", "eu", "india", "uae", "armenia", "azerbaijan", "iraq", "france", "netherlands"];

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

  /* returns null when OK, otherwise an error-string key */
  function validate(p) {
    if (p.kind === "edit") return p.changes ? null : "err_fill";
    if (p.kind === "blocks") {
      if (!/^[A-Z]{2}$/.test(p.country)) return "err_fill";
      return p.problem ? null : "err_fill";
    }
    if (p.kind === "dns") {
      if (!p.name) return "err_fill";
      return (p.ips || []).length + (p.encrypted || []).length > 0 ? null : "err_rule_dns";
    }
    if (!p.name) return "err_fill";
    return (p.domains || []).length + (p.cidrs || []).length + (p.sources || []).length > 0 ? null : "err_rule_game";
  }

  /* ids flagged red on a failed submit, per kind */
  function invalidIds(kind, errKey) {
    if (errKey === "err_rule_game") return ["domains", "cidrs", "sources"].filter((id) => document.getElementById("hqsub-" + id));
    if (errKey === "err_rule_dns") return ["domains", "cidrs"].filter((id) => document.getElementById("hqsub-" + id));
    if (kind === "blocks") return /^[A-Z]{2}$/.test(val("country")) ? ["notes"] : ["country"];
    if (kind === "edit") return ["notes"];
    if (kind === "dns") return ["name"];
    return ["name"];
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

  /* ------------------------------------------------------------ field builders */
  function labelHTML(id, text, required) {
    return `<span>${esc(text)}${required
      ? ` <b class="hqsub-req">${esc(t("req"))}</b>`
      : ` <b class="hqsub-opt">${esc(t("opt"))}</b>`}</span>`;
  }

  function hintHTML(key) {
    if (!key) return "";
    return `<small class="hqsub-hint">${esc(t(key))}</small>`;
  }

  /* field kinds: text | area | combo (text + datalist) */
  function fieldHTML({ id, label, ph, hint, required, type = "text", rows = 3, dir, list, extra = "" }) {
    const ldir = dir ? ` dir="${dir}"` : "";
    let input;
    if (type === "area") {
      input = `<textarea id="hqsub-${id}" rows="${rows}" placeholder="${escAttr(ph || "")}" spellcheck="false"${ldir} ${extra}></textarea>`;
    } else {
      input = `<input id="hqsub-${id}" type="text" placeholder="${escAttr(ph || "")}" autocomplete="off"${ldir} ${list ? `list="hqsub-${list}"` : ""} ${extra}>`;
      if (list) {
        const opts = COUNTRY_SUGGEST.map((c) => `<option value="${esc(c)}"></option>`).join("");
        input += `<datalist id="hqsub-${list}">${opts}</datalist>`;
      }
    }
    return `<label class="hqsub-f" data-fid="${id}">${labelHTML(id, label, required)}${input}${hintHTML(hint)}</label>`;
  }

  const F = {
    name: (req = true) => fieldHTML({ id: "name", label: t("name"), ph: t("name_ph"), required: req }),
    appid: () => fieldHTML({ id: "appid", label: t("appid"), ph: t("appid_ph"), required: false, dir: "ltr", extra: 'inputmode="numeric"' }),
    pkg: () => fieldHTML({ id: "pkg", label: t("pkg"), ph: t("pkg_ph"), hint: "hint_pkg", required: false, dir: "ltr" }),
    country: () => fieldHTML({ id: "country", label: t("country"), ph: t("country_ph"), hint: "hint_country", required: false, dir: "ltr", list: "countries" }),
    domains: () => fieldHTML({ id: "domains", label: t("domains"), ph: t("domains_ph"), hint: "hint_domains", required: false, type: "area" }),
    cidrs: () => fieldHTML({ id: "cidrs", label: t("cidrs"), ph: t("cidrs_ph"), hint: "hint_cidrs", required: false, type: "area", dir: "ltr" }),
    regions: () => fieldHTML({ id: "regions", label: t("regions"), ph: t("regions_ph"), required: false, type: "area" }),
    sources: () => fieldHTML({ id: "sources", label: t("sources"), ph: t("sources_ph"), hint: "hint_sources", required: false, type: "area", rows: 2, dir: "ltr" }),
    notes: () => fieldHTML({ id: "notes", label: t("notes"), ph: t("notes_ph"), required: false, type: "area", rows: 2 }),
    dnsName: () => fieldHTML({ id: "name", label: t("dns_name"), ph: t("dns_name_ph"), required: true }),
    dnsIps: () => fieldHTML({ id: "domains", label: t("dns_ips"), ph: t("dns_ips_ph"), required: false, type: "area", dir: "ltr" }),
    dnsEnc: () => fieldHTML({ id: "cidrs", label: t("dns_enc"), ph: t("dns_enc_ph"), required: false, type: "area", rows: 2, dir: "ltr" }),
    changes: () => fieldHTML({ id: "notes", label: t("changes"), ph: t("changes_ph"), required: true, type: "area", rows: 4 }),
    blocksCountry: () => fieldHTML({ id: "country", label: t("blocks_country"), ph: t("blocks_country_ph"), required: true, dir: "ltr", extra: 'maxlength="2" style="text-transform:uppercase"' }),
    problem: () => fieldHTML({ id: "notes", label: t("problem"), ph: t("problem_ph"), required: true, type: "area", rows: 4 }),
  };

  /* sections per kind → [{ icon, title, fields: [...] }] */
  function sections(kind) {
    if (kind === "game") return [
      { icon: "fa-id-card", title: "sec_identity", fields: [F.name(), F.appid(), F.pkg()] },
      { icon: "fa-network-wired", title: "sec_network", fields: [F.domains(), F.cidrs(), F.regions()] },
      { icon: "fa-clipboard-check", title: "sec_proof", fields: [F.sources(), F.notes()] },
    ];
    if (kind === "service") return [
      { icon: "fa-id-card", title: "sec_identity", fields: [F.name(), F.country()] },
      { icon: "fa-network-wired", title: "sec_network", fields: [F.domains(), F.cidrs()] },
      { icon: "fa-clipboard-check", title: "sec_proof", fields: [F.sources(), F.notes()] },
    ];
    if (kind === "dns") return [
      { icon: "fa-id-card", title: "sec_identity", fields: [F.dnsName()] },
      { icon: "fa-tower-broadcast", title: "sec_endpoints", fields: [F.dnsIps(), F.dnsEnc()] },
      { icon: "fa-clipboard-check", title: "sec_proof", fields: [F.sources(), F.notes()] },
    ];
    if (kind === "edit") return [
      { icon: "fa-id-card", title: "sec_identity", fields: [F.name(), F.appid()] },
      { icon: "fa-pen-to-square", title: "sec_changes", fields: [F.changes()] },
      { icon: "fa-clipboard-check", title: "sec_proof", fields: [F.sources()] },
    ];
    if (kind === "blocks") return [
      { icon: "fa-flag", title: "sec_identity", fields: [F.blocksCountry()] },
      { icon: "fa-triangle-exclamation", title: "sec_problem", fields: [F.problem()] },
      { icon: "fa-clipboard-check", title: "sec_proof", fields: [F.sources()] },
    ];
    return [];
  }

  function bodyHTML(kind) {
    return sections(kind).map((s) => `
      <div class="hqsub-sec">
        <div class="hqsub-sec-h"><i class="fa-solid ${s.icon}" aria-hidden="true"></i><span>${esc(t(s.title))}</span></div>
        ${s.fields.join("")}
      </div>`).join("");
  }

  function switcherHTML(active) {
    const btn = (k) => `
      <button type="button" class="hqsub-tab ${k === active ? "on" : ""}" data-kind="${k}">
        <i class="fa-solid ${KIND_ICON[k]}" aria-hidden="true"></i><span>${esc(t(`type_${k}`))}</span>
      </button>`;
    return `
      <div class="hqsub-tabs" role="tablist" aria-label="${esc(t("type"))}">
        ${SWITCHABLE.map(btn).join("")}
      </div>
      <p class="hqsub-kind-d" id="hqsub-kind-d">${esc(t(`kind_${active}_d`))}</p>`;
  }

  /* ------------------------------------------------------------ modal */
  let overlay = null;
  let openedKind = "game";

  function snapshotValues() {
    const ids = ["name", "appid", "pkg", "country", "domains", "cidrs", "regions", "sources", "notes", "email"];
    const out = {};
    for (const id of ids) {
      const el = document.getElementById("hqsub-" + id);
      if (el) out[id] = el.value;
    }
    return out;
  }

  function restoreValues(v) {
    for (const [id, value] of Object.entries(v)) {
      const el = document.getElementById("hqsub-" + id);
      if (el && value) el.value = value;
    }
  }

  function renderBody(kind, prefill) {
    const body = document.getElementById("hqsub-body");
    if (!body) return;
    const keep = snapshotValues();
    body.innerHTML = bodyHTML(kind);
    const kd = document.getElementById("hqsub-kind-d");
    if (kd) kd.textContent = t(`kind_${kind}_d`);
    restoreValues(keep);
    applyPrefill(prefill);
    clearInvalid();
  }

  function applyPrefill(prefill) {
    if (!prefill) return;
    if (prefill.name) { const el = document.getElementById("hqsub-name"); if (el && !el.value) el.value = prefill.name; }
    if (prefill.appid) { const el = document.getElementById("hqsub-appid"); if (el) el.value = String(prefill.appid); }
    if (prefill.country) { const el = document.getElementById("hqsub-country"); if (el) el.value = prefill.country; }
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
    const hasSwitcher = SWITCHABLE.includes(kind);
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
          ${hasSwitcher ? switcherHTML(kind) : ""}
          <div id="hqsub-body">${bodyHTML(kind)}</div>
          <label class="hqsub-f"><span>${esc(t("email"))} <b class="hqsub-opt">${esc(t("opt"))}</b></span>
            <input id="hqsub-email" type="email" placeholder="${esc(t("email_ph"))}" autocomplete="off" dir="ltr"></label>
          <div class="hqsub-actions">
            <span class="hqsub-privacy">${esc(t("privacy"))}</span>
            <button type="submit" class="hqsub-send"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i>${esc(t("send"))}</button>
          </div>
          <div class="hqsub-msg" id="hqsub-msg" hidden></div>
          <div class="hqsub-fallback" id="hqsub-fallback" hidden>
            <p id="hqsub-fb-t">${esc(t("ok_saved_t"))}</p>
            <textarea id="hqsub-json" rows="6" dir="ltr" readonly spellcheck="false"></textarea>
            <div class="hqsub-fb-btns">
              <button type="button" class="hqsub-fb" id="hqsub-copy"><i class="fa-regular fa-copy" aria-hidden="true"></i>${esc(t("ok_copy"))}</button>
              <button type="button" class="hqsub-fb" id="hqsub-dl"><i class="fa-solid fa-download" aria-hidden="true"></i>${esc(t("ok_download"))}</button>
              <button type="button" class="hqsub-fb" id="hqsub-mail"><i class="fa-regular fa-envelope" aria-hidden="true"></i>${esc(t("ok_mail"))}</button>
            </div>
          </div>
        </form>
      </div>`;

    overlay.querySelector(".hqsub-x").addEventListener("click", close);
    document.getElementById("hqsub-form").addEventListener("submit", onSubmit);
    overlay.querySelectorAll(".hqsub-tab").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.dataset.kind === openedKind) return;
        openedKind = b.dataset.kind;
        overlay.querySelectorAll(".hqsub-tab").forEach((x) => x.classList.toggle("on", x === b));
        renderBody(openedKind, prefill);
      }));
    overlay.addEventListener("input", onInputClearInvalid, true);
    applyPrefill(prefill);
    const first = document.getElementById("hqsub-name") || document.getElementById("hqsub-country");
    setTimeout(() => first?.focus(), 60);
  }

  function showMsg(text, isErr) {
    const m = document.getElementById("hqsub-msg");
    m.hidden = false;
    m.innerHTML = `${isErr ? '<i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> ' : ""}${esc(text)}`;
    m.classList.toggle("err", !!isErr);
    m.classList.toggle("ok", !isErr);
  }

  function markInvalid(ids) {
    clearInvalid();
    for (const id of ids || []) {
      document.querySelector(`.hqsub-f[data-fid="${id}"]`)?.classList.add("hqsub-inv");
    }
    const firstBad = (ids || []).map((id) => document.getElementById("hqsub-" + id)).find(Boolean);
    firstBad?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    firstBad?.focus({ preventScroll: true });
  }

  function clearInvalid() {
    overlay?.querySelectorAll(".hqsub-f.hqsub-inv").forEach((f) => f.classList.remove("hqsub-inv"));
  }

  function onInputClearInvalid() {
    if (overlay?.querySelector(".hqsub-f.hqsub-inv")) clearInvalid();
  }

  function showDone() {
    const form = document.getElementById("hqsub-form");
    form.innerHTML = `
      <div class="hqsub-done">
        <div class="hqsub-done-ico"><i class="fa-solid fa-check" aria-hidden="true"></i></div>
        <h4>${esc(t("ok_sent"))}</h4>
        <p>${esc(t("ok_sent_sub"))}</p>
        <div class="hqsub-done-btns">
          <button type="button" class="hqsub-fb" id="hqsub-again"><i class="fa-solid fa-plus" aria-hidden="true"></i>${esc(t("add_another"))}</button>
          <button type="button" class="hqsub-fb" id="hqsub-done-close"><i class="fa-solid fa-xmark" aria-hidden="true"></i>${esc(t("close"))}</button>
        </div>
      </div>`;
    document.getElementById("hqsub-again").addEventListener("click", () => {
      paintModal(openedKind, null);
    });
    document.getElementById("hqsub-done-close").addEventListener("click", close);
  }

  function openFallback(payload, netErr) {
    const fb = document.getElementById("hqsub-fallback");
    if (!fb) return;
    document.getElementById("hqsub-fb-t").textContent = t(netErr ? "ok_net_t" : "ok_saved_t");
    document.getElementById("hqsub-json").value = JSON.stringify(payload, null, 2);
    document.getElementById("hqsub-copy").addEventListener("click", () => {
      const ta = document.getElementById("hqsub-json");
      navigator.clipboard?.writeText(ta.value).catch(() => {});
      const b = document.getElementById("hqsub-copy");
      b.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i>${esc(t("copied"))}`;
      setTimeout(() => (b.innerHTML = `<i class="fa-regular fa-copy" aria-hidden="true"></i>${esc(t("ok_copy"))}`), 1200);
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

  async function onSubmit(e) {
    e.preventDefault();
    if (document.getElementById("hqsub-hp").value) return; // honeypot → bot
    const kind = openedKind;
    const msgEl = document.getElementById("hqsub-msg");
    if (msgEl) msgEl.hidden = true; // clear any previous result line
    const payload = buildPayload(kind);
    const errKey = validate(payload);
    if (errKey) {
      showMsg(t(errKey), true);
      markInvalid(invalidIds(kind, errKey));
      return;
    }

    const btn = document.querySelector(".hqsub-send");
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin" aria-hidden="true"></i>${esc(t("sending"))}`;
    try {
      const sent = await deliver(payload);
      if (sent) showDone();
      else { saveOutbox(payload); openFallback(payload, false); }
    } catch {
      saveOutbox(payload);
      openFallback(payload, true);
    } finally {
      btn.disabled = false;
      btn.innerHTML = `<i class="fa-solid fa-paper-plane" aria-hidden="true"></i>${esc(t("send"))}`;
    }
  }

  /* ------------------------------------------------------------ api */
  function open(kind = null, prefill = null) {
    openedKind = kind || "game";
    ensureOverlay();
    paintModal(openedKind, prefill);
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
