/* ============================================================
   HqNetMan landing i18n — English (default) · فارسی · العربية
   - shares the "gdb_lang" localStorage key with GameNetDB,
     so the whole site follows one language choice
   - default: English; auto-selects the browser language when
     the site supports it; RTL for fa/ar is automatic
   ============================================================ */
"use strict";

const HQ_I18N = (() => {
  const DICTS = {
    /* ---------------------------------------------------------- EN */
    en: {
      l_title: "HqNetMan — improve your network quality",
      l_desc: "HqNetMan builds free, open datasets and helpers around one goal: better network quality. Start with GameNetDB — the game server network database.",
      brand_sub: "network quality hub",
      nav_projects: "Projects",
      nav_how: "How it works",
      cta_open: "Open GameNetDB",
      cta_browse: "Browse the projects",

      hero_kicker: "HqNetMan · network quality hub",
      hero_html: 'Small open tools that make your <span class="hl">connection</span> better.',
      hero_lead: "HqNetMan builds free, open datasets and helpers around one goal: better network quality. Start with the game server database — more modules are coming.",

      proj_t: "Projects",
      p1_badge: "Live",
      p1_d: "Which servers do your games really use? Domains, CIDR ranges and relay POPs — searchable, copy-ready, free JSON.",
      p1_go: "Open the database",
      p2_name: "Services database",
      p2_badge: "Soon",
      p2_d: "The server networks behind popular online services — same treatment as games.",
      p3_name: "Network guides & tools",
      p3_badge: "Soon",
      p3_d: "Practical diagnostics: latency tests, routing checks, QoS recipes.",

      how_t: "How it works",
      h1_t: "Open data",
      h1_d: "Everything is plain JSON you can use anywhere — apps, scripts, router firmware.",
      h2_t: "Verified sources",
      h2_d: "Official public endpoints and registries only; every build is validated automatically.",
      h3_t: "Community-driven",
      h3_d: "Something missing? Submit it in a minute — automated checks merge it into the next build.",

      ftr_made: "HqNetMan — improving network quality, one dataset at a time.",
      ftr_data: "GameNetDB uses game data from RAWG.io and Steam. Independent project — not affiliated with Valve, Riot, Mojang, Blizzard or EA.",
    },

    /* ---------------------------------------------------------- FA */
    fa: {
      l_title: "HqNetMan — کیفیت شبکه‌ات را بهتر کن",
      l_desc: "HqNetMan با یک هدف ابزار و دیتای آزاد می‌سازد: کیفیت بهتر شبکه. از GameNetDB شروع کن — دیتابیس شبکه سرور بازی‌ها.",
      brand_sub: "مرکز کیفیت شبکه",
      nav_projects: "پروژه‌ها",
      nav_how: "چطور کار می‌کند",
      cta_open: "رفتن به GameNetDB",
      cta_browse: "دیدن پروژه‌ها",

      hero_kicker: "HqNetMan · مرکز کیفیت شبکه",
      hero_html: 'ابزارهای باز و کوچکی که <span class="hl">اتصال</span> تو را بهتر می‌کنند.',
      hero_lead: "HqNetMan با یک هدف ابزار و دیتای آزاد می‌سازد: کیفیت بهتر شبکه. از دیتابیس شبکه سرور بازی‌ها شروع کن — ماژول‌های بعدی در راه‌اند.",

      proj_t: "پروژه‌ها",
      p1_badge: "فعال",
      p1_d: "بازی‌هایت واقعاً به کدام سرورها وصل می‌شوند؟ دامنه‌ها، رنج‌های CIDR و رله‌های POP — قابل جستجو، آماده کپی، JSON آزاد.",
      p1_go: "رفتن به دیتابیس",
      p2_name: "دیتابیس سرویس‌ها",
      p2_badge: "به‌زودی",
      p2_d: "شبکه سرورهای سرویس‌های محبوب آنلاین — با همان حال‌وهوای بازی‌ها.",
      p3_name: "راهنماها و ابزارهای شبکه",
      p3_badge: "به‌زودی",
      p3_d: "تشخیص عملی: تست تأخیر، بررسی مسیر، دستورکارهای QoS.",

      how_t: "چطور کار می‌کند",
      h1_t: "داده باز",
      h1_d: "همه‌چیز JSON ساده است؛ برای هر اپ، اسکریپت یا فرمور روتری آزاد.",
      h2_t: "منابع تأییدشده",
      h2_d: "فقط اندپوینت‌ها و رجیستری‌های رسمی؛ هر بیلد خودکار اعتبارسنجی می‌شود.",
      h3_t: "مبتنی بر جامعه",
      h3_d: "چیزی جا افتاده؟ در یک دقیقه ثبت کن — بررسی خودکار و ادغام در بیلد بعدی.",

      ftr_made: "HqNetMan — برای کیفیت بهتر شبکه، دیتا به دیتا.",
      ftr_data: "GameNetDB از داده بازی RAWG.io و Steam استفاده می‌کند. پروژه مستقل — وابسته به Valve، Riot، Mojang، Blizzard یا EA نیست.",
    },

    /* ---------------------------------------------------------- AR */
    ar: {
      l_title: "HqNetMan — حسّن جودة شبكتك",
      l_desc: "يبني HqNetMan بيانات وأدوات مفتوحة ومجانية حول هدف واحد: جودة شبكة أفضل. ابدأ بـ GameNetDB — قاعدة بيانات شبكات خوادم الألعاب.",
      brand_sub: "مركز جودة الشبكة",
      nav_projects: "المشاريع",
      nav_how: "كيف يعمل",
      cta_open: "افتح GameNetDB",
      cta_browse: "استعرض المشاريع",

      hero_kicker: "HqNetMan · مركز جودة الشبكة",
      hero_html: 'أدوات مفتوحة وصغيرة تجعل <span class="hl">اتصالك</span> أفضل.',
      hero_lead: "يبني HqNetMan بيانات وأدوات مفتوحة حول هدف واحد: جودة شبكة أفضل. ابدأ بقاعدة بيانات شبكات خوادم الألعاب — وحدات أكثر قادمة.",

      proj_t: "المشاريع",
      p1_badge: "مباشر",
      p1_d: "إلى أي خوادم تتصل ألعابك فعلاً؟ الدومينات ونطاقات CIDR ومُرحّلات POP — قابلة للبحث وجاهزة للنسخ وJSON حرة.",
      p1_go: "افتح قاعدة البيانات",
      p2_name: "قاعدة بيانات الخدمات",
      p2_badge: "قريبًا",
      p2_d: "شبكات الخوادم خلف الخدمات الإلكترونية الشهيرة — بنفس الأسلوب.",
      p3_name: "أدلة وأدوات الشبكة",
      p3_badge: "قريبًا",
      p3_d: "تشخيص عملي: اختبارات الاستجابة، فحص المسار، وصفات QoS.",

      how_t: "كيف يعمل",
      h1_t: "بيانات مفتوحة",
      h1_d: "كل شيء JSON بسيط يمكنك استخدامه في أي مكان — تطبيقات وسكربتات وأنظمة راوتر.",
      h2_t: "مصادر موثوقة",
      h2_d: "النقاط النهائية والسجلات الرسمية فقط؛ وكل بناء يُفحص تلقائياً.",
      h3_t: "مجتمعي",
      h3_d: "شيء ناقص؟ أرسله في دقيقة — تُفحص الإضافات تلقائياً وتُدمج في البناء القادم.",

      ftr_made: "HqNetMan — جودة شبكة أفضل، مجموعة بيانات تلو الأخرى.",
      ftr_data: "يستخدم GameNetDB بيانات الألعاب من RAWG.io و Steam. مشروع مستقل — غير تابع لـ Valve أو Riot أو Mojang أو Blizzard أو EA.",
    },
  };

  const SUPPORTED = ["en", "fa", "ar"];
  const RTL = { fa: "rtl", ar: "rtl", en: "ltr" };
  const KEY = "gdb_lang"; // shared with GameNetDB
  let lang = "en";

  function detect() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch { /* private mode */ }
    for (const cand of navigator.languages || [navigator.language || ""]) {
      const l = (cand || "").toLowerCase().slice(0, 2);
      if (SUPPORTED.includes(l)) return l;
    }
    return "en";
  }

  function getDict(k) {
    return (DICTS[lang] && DICTS[lang][k]) ?? DICTS.en[k] ?? "";
  }

  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL[lang];
    document.title = getDict("l_title");
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", getDict("l_desc"));
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = getDict(el.dataset.i18n); });
    document.querySelectorAll(".lang-sw button").forEach((b) => {
      b.classList.toggle("on", b.dataset.lang === lang);
      b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false");
    });
  }

  return {
    init() { lang = detect(); apply(); },
    set(l) {
      if (!SUPPORTED.includes(l)) l = "en";
      lang = l;
      try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
      apply();
    },
  };
})();

HQ_I18N.init();
document.querySelectorAll(".lang-sw button").forEach((b) =>
  b.addEventListener("click", () => HQ_I18N.set(b.dataset.lang)));
