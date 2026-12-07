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
      l_desc: "HqNetMan builds free, open datasets and handy tools around one goal: better network quality. Start with GameNetDB — the game server network database.",
      brand_sub: "network quality hub",
      nav_projects: "Projects",
      nav_how: "How it works",
      cta_open: "Open GameNetDB",
      cta_browse: "Browse projects",

      hero_kicker: "HqNetMan · network quality hub",
      hero_html: 'Small, open tools that make your <span class="hl">connection</span> better.',
      hero_lead: "HqNetMan builds free, open datasets and practical tools around one goal: better network quality. Four open databases — game servers, online services, country IP lists and public DNS — all searchable, copy-ready and free as JSON.",

      nav_dns: "DNS",
      nav_games: "Games",
      nav_services: "Services",
      nav_blocks: "IP blocks",
      cta_explore: "Explore the databases",
      stat_dbs: "open databases",
      stat_games: "games mapped",
      stat_services: "services mapped",
      stat_resolvers: "DNS resolvers",
      stat_countries: "country IP lists",
      bento_flag: "Flagship",

      proj_t: "Projects",
      p1_badge: "Live",
      p1_d: "Which servers do your games actually use? Domains, CIDR ranges and relay POPs — searchable, copy-ready and free as open JSON.",
      p1_go: "Open the database",
      p2_badge: "Live",
      p2_d: "The networks behind Google, Cloudflare, Telegram, AWS, Netflix and more — domains plus official CIDR ranges in JSON and .txt.",
      p2_go: "Open the database",
      p3_badge: "Live",
      p3_d: "Per-country IP/CIDR lists rebuilt daily from the five RIR registries — plain .txt (one CIDR per line), JSON and netset.",
      p3_go: "Open the lists",
      p4_badge: "Live",
      p4_d: "Public DNS resolvers directory — Cloudflare, Google, Quad9, AdGuard and Iranian gaming DNS (Shecan, Radar, 403, Electro) with IPv4/IPv6 and DoH/DoT endpoints.",
      p4_go: "Open the directory",
      p5_name: "Network guides & tools",
      p5_badge: "Soon",
      p5_d: "Practical diagnostics: latency tests, routing checks and QoS recipes.",

      how_t: "How it works",
      h1_t: "Open data",
      h1_d: "Everything is plain JSON you can use anywhere — apps, scripts, router firmware.",
      h2_t: "Verified sources",
      h2_d: "Official public endpoints and registries only, and every build is validated automatically.",
      h3_t: "Community-driven",
      h3_d: "Something missing or wrong? Add or edit it in a minute — automated checks merge it into the next build.",

      ftr_made: "HqNetMan — improving network quality, one dataset at a time.",
      ftr_data: "GameNetDB uses game data from RAWG.io and Steam. Independent project — not affiliated with Valve, Riot, Mojang, Blizzard or EA.",
    },

    /* ---------------------------------------------------------- FA */
    fa: {
      l_title: "HqNetMan — کیفیت شبکهٔ شما را بهتر می‌کنیم",
      l_desc: "HqNetMan با یک هدف مجموعه‌داده‌های آزاد و باز و ابزارهای کاربردی می‌سازد: کیفیت بهتر شبکه. با GameNetDB، دیتابیس شبکهٔ سرور بازی‌ها، شروع کنید.",
      brand_sub: "مرکز کیفیت شبکه",
      nav_projects: "پروژه‌ها",
      nav_how: "چگونه کار می‌کند",
      cta_open: "رفتن به GameNetDB",
      cta_browse: "مشاهدهٔ پروژه‌ها",

      hero_kicker: "HqNetMan · مرکز کیفیت شبکه",
      hero_html: 'ابزارهای کوچک و بازی که <span class="hl">اتصال</span> شما را بهتر می‌کنند.',
      hero_lead: "HqNetMan با یک هدف مجموعه‌داده‌های آزاد و ابزارهای عملی می‌سازد: کیفیت بهتر شبکه. چهار پایگاه‌دادهٔ باز — سرورهای بازی، سرویس‌های آنلاین، لیست IP کشورها و DNS عمومی — همه با جست‌وجو، آمادهٔ کپی و آزاد در قالب JSON.",

      nav_dns: "دی‌ان‌اس",
      nav_games: "بازی‌ها",
      nav_services: "خدمات",
      nav_blocks: "بلاک‌های IP",
      cta_explore: "مشاهدهٔ دیتابیس‌ها",
      stat_dbs: "پایگاه‌دادهٔ باز",
      stat_games: "بازی نقشه‌برداری‌شده",
      stat_services: "سرویس نقشه‌برداری‌شده",
      stat_resolvers: "ریزولور DNS",
      stat_countries: "لیست IP کشورها",
      bento_flag: "پرچم‌دار",

      proj_t: "پروژه‌ها",
      p1_badge: "فعال",
      p1_d: "بازی‌های شما واقعاً از کدام سرورها استفاده می‌کنند؟ دامنه‌ها، بازه‌های CIDR و رله‌های POP — با جست‌وجو، آمادهٔ کپی و آزاد به‌صورت JSON باز.",
      p1_go: "رفتن به دیتابیس",
      p2_badge: "فعال",
      p2_d: "شبکه‌های پشت گوگل، Cloudflare، تلگرام، AWS، نتفلیکس و بیشتر — دامنه‌ها به‌همراه بازه‌های رسمی CIDR در JSON و .txt.",
      p2_go: "رفتن به دیتابیس",
      p3_badge: "فعال",
      p3_d: "لیست‌های IP/CIDR هر کشور که روزانه از پنج رجیستری RIR بازسازی می‌شود — متنی سادهٔ .txt (هر خط یک CIDR)، JSON و netset.",
      p3_go: "مشاهدهٔ لیست‌ها",
      p4_badge: "فعال",
      p4_d: "راهنمای DNSهای عمومی — Cloudflare، گوگل، Quad9، AdGuard و DNSهای گیمینگ ایرانی (شکن، رادار، ۴۰۳، الکترو) با نشانی‌های IPv4/IPv6 و اندپوینت‌های DoH/DoT.",
      p4_go: "مشاهدهٔ راهنما",
      p5_name: "راهنماها و ابزارهای شبکه",
      p5_badge: "به‌زودی",
      p5_d: "تشخیص کاربردی: سنجش تأخیر، بررسی مسیر و دستورالعمل‌های QoS.",

      how_t: "چگونه کار می‌کند",
      h1_t: "دادهٔ باز",
      h1_d: "همه‌چیز JSON ساده است؛ آزاد برای هر اپلیکیشن، اسکریپت یا فرم‌ور روتر.",
      h2_t: "منابع معتبر",
      h2_d: "فقط اندپوینت‌ها و رجیستری‌های رسمی و عمومی؛ و هر بیلد به‌طور خودکار اعتبارسنجی می‌شود.",
      h3_t: "با کمک جامعه",
      h3_d: "چیزی جا افتاده یا اشتباه است؟ در یک دقیقه اضافه‌اش کنید یا ویرایشش کنید — بررسی خودکار آن را به بیلد بعدی می‌رساند.",

      ftr_made: "HqNetMan — برای بهبود کیفیت شبکه؛ داده به داده.",
      ftr_data: "GameNetDB از دادهٔ بازی RAWG.io و Steam استفاده می‌کند. پروژه‌ای مستقل — وابسته به Valve، Riot، Mojang، Blizzard یا EA نیست.",
    },

    /* ---------------------------------------------------------- AR */
    ar: {
      l_title: "HqNetMan — حسّن جودة شبكتك",
      l_desc: "يبني HqNetMan بيانات مفتوحة ومجانية وأدوات عملية حول هدف واحد: جودة شبكة أفضل. ابدأ بـ GameNetDB، قاعدة بيانات شبكات خوادم الألعاب.",
      brand_sub: "مركز جودة الشبكة",
      nav_projects: "المشاريع",
      nav_how: "كيف يعمل",
      cta_open: "افتح GameNetDB",
      cta_browse: "استعرض المشاريع",

      hero_kicker: "HqNetMan · مركز جودة الشبكة",
      hero_html: 'أدوات صغيرة ومفتوحة تجعل <span class="hl">اتصالك</span> أفضل.',
      hero_lead: "يبني HqNetMan بيانات مفتوحة وأدوات عملية حول هدف واحد: جودة شبكة أفضل. أربع قواعد بيانات مفتوحة — خوادم الألعاب، الخدمات الإلكترونية، قوائم IP للدول وDNS العام — كلها قابلة للبحث وجاهزة للنسخ ومجانية بصيغة JSON.",

      nav_dns: "DNS",
      nav_games: "الألعاب",
      nav_services: "الخدمات",
      nav_blocks: "حجب IP",
      cta_explore: "استكشف قواعد البيانات",
      stat_dbs: "قواعد بيانات مفتوحة",
      stat_games: "لعبة موثّقة",
      stat_services: "خدمة موثّقة",
      stat_resolvers: "مُحلّل DNS",
      stat_countries: "قوائم IP للدول",
      bento_flag: "الرئيسي",

      proj_t: "المشاريع",
      p1_badge: "مباشر",
      p1_d: "ما الخوادم التي تستخدمها ألعابك فعلاً؟ الدومينات ونطاقات CIDR ومُرحّلات POP — قابلة للبحث وجاهزة للنسخ ومجانية بصيغة JSON مفتوحة.",
      p1_go: "افتح قاعدة البيانات",
      p2_badge: "مباشر",
      p2_d: "الشبكات خلف Google وCloudflare وTelegram وAWS وNetflix وغيرها — الدومينات مع نطاقات CIDR الرسمية بصيغتي JSON و.txt.",
      p2_go: "افتح قاعدة البيانات",
      p3_badge: "مباشر",
      p3_d: "قوائم IP/CIDR لكل دولة تُعاد يومياً من السجلات الخمس — نص عادي .txt (نطاق في كل سطر) وJSON وnetset.",
      p3_go: "استعرض القوائم",
      p4_badge: "مباشر",
      p4_d: "دليل خوادم DNS العامة — Cloudflare وGoogle وQuad9 وAdGuard وخدمات DNS الإيرانية للألعاب (Shecan وRadar و403 وElectro) مع عناوين IPv4/IPv6 ونقاط DoH/DoT.",
      p4_go: "استعرض الدليل",
      p5_name: "أدلة وأدوات الشبكة",
      p5_badge: "قريباً",
      p5_d: "تشخيص عملي: اختبارات زمن الاستجابة، فحص المسار، ووصفات QoS.",

      how_t: "كيف يعمل",
      h1_t: "بيانات مفتوحة",
      h1_d: "كل شيء JSON بسيط يمكنك استخدامه في أي مكان — تطبيقات وسكربتات وأنظمة راوتر.",
      h2_t: "مصادر موثّقة",
      h2_d: "المصادر الرسمية العامة فقط، وكل بناء يُفحص تلقائياً.",
      h3_t: "بقيادة المجتمع",
      h3_d: "شيء ناقص أو خاطئ؟ أضفه أو عدّله في دقيقة — تُدمجه الفحوصات التلقائية في البناء التالي.",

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
