/* ============================================================
   GameNetDB i18n — English (default) · العربية · فارسی
   - default language: English
   - auto: browser language (if site supports it), else English
   - manual choice persisted in localStorage ("gdb_lang")
   - Arabic & Persian flip the whole UI to RTL automatically
   ============================================================ */
"use strict";

const I18N = (() => {
  const DICTS = {
    /* ---------------------------------------------------------- EN */
    en: {
      site_title: "GameNetDB — game server domains & CIDR ranges, by HqNetMan",
      site_desc: "Free open database of online games and the server networks they use: domains, CIDR ranges and POP relays. Copy them into your firewall, QoS or monitoring — by HqNetMan.",
      brand_sub: "HqNetMan project",
      nav_about: "About",
      nav_add: "Add a game",
      search_ph: "Search game, alias or AppID…",

      hero_kicker: "HqNetMan · game-network database",
      hero_html: 'Which servers does your <span class="hl">game</span> really use?',
      hero_lead: "A free, open database of online games and the server networks they actually use — domains, CIDR ranges and relay POPs.",
      stat_games: "games",
      stat_cidrs: "CIDR ranges",
      stat_pops: "relay POPs",
      stat_updated: "Updated {d}",

      feat1_t: "Find your game",
      feat1_d: "Search by name, alias or AppID. Every game gets a unique ID (RAWG + Steam), icon, cover and a short description.",
      feat2_t: "See its real server network",
      feat2_d: "Domains and CIDR ranges grouped by network (ASN), regions and relay POPs — not random single IPs, the ranges that actually matter.",
      feat3_t: "Use it on your network",
      feat3_d: "One-click copy of ranges into firewall rules, router QoS or monitoring.",
      feat4_t: "Test your real route",
      feat4_d: "Ready-made ping / tcping commands next to every relay and region.",
      feat5_t: "Free open JSON API",
      feat5_d: "The whole database is static JSON — index, per-game files, lookup tables. Free for any app, script or router firmware.",
      feat6_t: "Improve the database",
      feat6_d: "A game or range missing? Add it in one minute — submissions are checked automatically and merged into the next update.",

      mission_t: "Part of the HqNetMan toolkit",
      mission_d: "HqNetMan helps you understand and improve your network quality. GameNetDB is its game module — a services database and more tools are on the way.",
      mission_link: "HqNetMan home",

      filter_all: "All",
      sort_name: "Sort: name",
      sort_pops: "Most POPs",
      sort_cidrs: "Most CIDRs",
      results_n: "{n} games in results",
      empty_q: "Nothing found — try another term, or",
      empty_q_link: "submit the game data",

      status_public: "Public",
      status_partial: "Partial",
      status_private: "Private",
      status_community: "Community",
      status_unknown: "Unknown",

      kind_relay: "Relay",
      kind_game: "Game server",
      kind_cloud: "Cloud host",
      kind_partner: "Partner",

      crumb_home: "Home",
      blk_net_t: "Networks & CIDR ranges",
      blk_net_n: "{n} networks",
      ports_prefix: "Relay ports:",
      blk_net_sub: "Use the ranges in firewall / QoS rules, or test your route directly with the ready commands.",
      blk_pop_t: "Points of presence (POPs)",
      blk_pop_n: "{n} POPs",
      blk_pop_sub: "Ready latency-test commands next to each relay — run them in a terminal.",
      blk_dom_t: "Domains",
      no_cidr: "No public CIDR ranges are published for this game yet. You can help:",
      copy: "Copy",
      copy_cidr: "Copy CIDR",
      copy_all_v4: "Copy all IPv4",
      copy_all_v6: "Copy all IPv6",
      copy_cmd: "Copy command",
      cidr_n: "{n} CIDR",
      net_n: "{n} CIDR",
      relays_n: "{n} relays",
      dom_service: "Service",
      dom_cdn: "CDN",
      dom_community: "Community",
      src_prefix: "Source:",
      updated_line: "Data last updated: {d}",
      add_link: "Add its data",

      about_t: "About GameNetDB",
      about_cards_t: "The short version",
      about_c1_t: "What is this?",
      about_c1_d: "A free, open database of online games and the server networks behind them — the game module of the HqNetMan network-quality toolkit.",
      about_c2_t: "What can I do here?",
      about_c2_d: "Find your game, copy server domains and CIDR ranges into firewall / QoS / monitoring, and run ready latency tests per region.",
      about_c3_t: "Where does the data come from?",
      about_c3_d: "Official public sources only — Valve's relay network, RIPEstat, AWS ip-ranges, Steam & RAWG metadata, verified community references. Game info from RAWG.io.",
      about_c4_t: "Everything is open data",
      about_c4_d: "The whole database is plain JSON with open CORS — free for any app, script or router firmware.",
      about_c5_t: "Help it grow",
      about_c5_d: "Missing a game or better ranges? The Add-a-game form takes one minute; submissions are checked automatically.",
      about_t4: "The whole database is open data (JSON)",
      about_p4: "Every page here reads plain JSON files — free for any app, script or router firmware to use.",
      about_dev_link: "See the data files",
      dev_t: "Data files (for developers)",
      dev_p: "The site is fully static — these JSON files are the whole API. Any tool can fetch them directly (CORS is open on GitHub Pages).",
      ftr_made: "GameNetDB — an HqNetMan project. More network tools are coming.",
      ftr_data: "Game data from RAWG.io · metadata from Steam · relays from Valve · CIDRs from RIPEstat & AWS · domains from BNETDocs",

      toast_copied: "Copied ✓",
      load_fail: "Loading data failed — refresh the page.",
      game_missing: "This game is not in the database yet.",
    },

    /* ---------------------------------------------------------- FA */
    fa: {
      site_title: "GameNetDB — دامنه‌ها و رنج‌های CIDR سرورهای بازی، از HqNetMan",
      site_desc: "دیتابیس آزاد و باز بازی‌های آنلاین و شبکه‌های سرورشان: دامنه‌ها، رنج‌های CIDR و رله‌های POP. برای فایروال، QoS روتر یا مانیتورینگ — پروژه HqNetMan.",
      brand_sub: "پروژه HqNetMan",
      nav_about: "درباره",
      nav_add: "افزودن بازی",
      search_ph: "جستجوی بازی، نام مستعار یا AppID…",

      hero_kicker: "HqNetMan · دیتابیس شبکه بازی‌ها",
      hero_html: 'بازی‌ات واقعاً به <span class="hl">کدام سرورها</span> وصل می‌شود؟',
      hero_lead: "دیتابیسی آزاد و باز از بازی‌های آنلاین و شبکه‌ی سرورهایی که واقعاً استفاده می‌کنند — دامنه‌ها، رنج‌های CIDR و رله‌های POP.",
      stat_games: "بازی",
      stat_cidrs: "رنج CIDR",
      stat_pops: "رله POP",
      stat_updated: "به‌روزرسانی: {d}",

      feat1_t: "بازی‌ات را پیدا کن",
      feat1_d: "با نام، نام مستعار یا AppID جستجو کن. هر بازی یک شناسه یکتا (RAWG + استیم)، آیکون، کاور و توضیح کوتاه دارد.",
      feat2_t: "شبکه واقعی سرورها را ببین",
      feat2_d: "دامنه‌ها و رنج‌های CIDR گروه‌بندی‌شده بر اساس شبکه (ASN)، ریجن‌ها و رله‌های POP — نه IPهای پراکنده؛ رنج‌هایی که واقعاً مهم‌اند.",
      feat3_t: "روی شبکه‌ات استفاده کن",
      feat3_d: "کپی با یک کلیک برای قواعد فایروال، QoS روتر یا مانیتورینگ.",
      feat4_t: "مسیر واقعی‌ات را تست کن",
      feat4_d: "دستورهای آماده ping و tcping کنار هر رله و هر ریجن.",
      feat5_t: "API متن‌باز JSON",
      feat5_d: "کل دیتابیس فایل‌های JSON استاتیک است — ایندکس، فایل هر بازی، جدول‌های lookup. آزاد برای هر اپ، اسکریپت یا فرمور روتر.",
      feat6_t: "دیتابیس را بهتر کن",
      feat6_d: "بازی یا رنجی جا افتاده؟ در یک دقیقه ثبتش کن — ثبت‌ها خودکار بررسی می‌شوند و در به‌روزرسانی بعدی اضافه می‌شوند.",

      mission_t: "بخشی از جعبه‌ابزار HqNetMan",
      mission_d: "HqNetMan کمک می‌کند کیفیت شبکه‌ات را بهتر بفهمی و بالا ببری. GameNetDB ماژول بازی‌های آن است — دیتابیس سرویس‌ها و ابزارهای بیشتر در راه است.",
      mission_link: "خانه HqNetMan",

      filter_all: "همه",
      sort_name: "مرتب‌سازی: نام",
      sort_pops: "بیشترین POP",
      sort_cidrs: "بیشترین CIDR",
      results_n: "{n} بازی در نتایج",
      empty_q: "چیزی پیدا نشد — عبارت دیگری امتحان کن یا",
      empty_q_link: "دیتای بازی را ثبت کن",

      status_public: "عمومی",
      status_partial: "جزئی",
      status_private: "خصوصی",
      status_community: "جامعه",
      status_unknown: "نامشخص",

      kind_relay: "رله",
      kind_game: "گیم‌سرور",
      kind_cloud: "میزبان ابری",
      kind_partner: "شریک",

      crumb_home: "خانه",
      blk_net_t: "شبکه‌ها و رنج‌های CIDR",
      blk_net_n: "{n} شبکه",
      ports_prefix: "پورت‌های رله:",
      blk_net_sub: "رنج‌ها را در قواعد فایروال / QoS بگذار یا مسیرت را مستقیم با دستورهای آماده تست کن.",
      blk_pop_t: "نقاط حضور (POP)",
      blk_pop_n: "{n} نقطه",
      blk_pop_sub: "دستور تست تأخیر آماده کنار هر رله — در ترمینال اجرا کن.",
      blk_dom_t: "دامنه‌ها",
      no_cidr: "هنوز رنج CIDR عمومی برای این بازی منتشر نشده. تو می‌توانی کمک کنی:",
      copy: "کپی",
      copy_cidr: "کپی CIDR",
      copy_all_v4: "کپی همه IPv4",
      copy_all_v6: "کپی همه IPv6",
      copy_cmd: "کپی دستور",
      cidr_n: "{n} CIDR",
      net_n: "{n} CIDR",
      relays_n: "{n} رله",
      dom_service: "سرویس",
      dom_cdn: "CDN",
      dom_community: "جامعه",
      src_prefix: "منبع:",
      updated_line: "آخرین به‌روزرسانی داده: {d}",
      add_link: "ثبت دیتای آن",

      about_t: "درباره GameNetDB",
      about_cards_t: "خلاصه",
      about_c1_t: "این چیست؟",
      about_c1_d: "دیتابیسی آزاد و باز از بازی‌های آنلاین و شبکه‌های سرورِ پشت آن‌ها — ماژول بازیِ جعبه‌ابزار HqNetMan برای کیفیت شبکه.",
      about_c2_t: "اینجا چه کار می‌شود کرد؟",
      about_c2_d: "بازی‌ات را پیدا کن؛ دامنه‌ها و رنج‌های CIDR را در فایروال / QoS / مانیتورینگ کپی کن؛ با دستورهای آماده، تأخیر هر ریجن را بسنج.",
      about_c3_t: "داده‌ها از کجا می‌آیند؟",
      about_c3_d: "فقط منابع رسمی و عمومی — شبکه رله Valve، RIPEstat، رنج‌های رسمی AWS، متادیتای Steam و RAWG و ارجاع‌های تأییدشده جامعه. اطلاعات بازی‌ها از RAWG.io.",
      about_c4_t: "همه‌چیز داده باز است",
      about_c4_d: "کل دیتابیس JSON ساده با CORS باز — آزاد برای هر اپ، اسکریپت یا فرمور روتر.",
      about_c5_t: "به رشدش کمک کن",
      about_c5_d: "بازی یا رنج بهتری سراغ داری؟ فرم «افزودن بازی» فقط یک دقیقه کار دارد؛ ثبت‌ها خودکار بررسی می‌شوند.",
      about_t4: "کل دیتابیس، داده باز است (JSON)",
      about_p4: "همه صفحات همین سایت از فایل‌های JSON ساده می‌خوانند — برای هر اپ، اسکریپت یا فرمور روتری آزاد است.",
      about_dev_link: "مشاهده فایل‌های داده",
      dev_t: "فایل‌های داده (ویژه توسعه‌دهندگان)",
      dev_p: "سایت کاملاً استاتیک است — همین فایل‌های JSON کل API هستند. هر ابزاری می‌تواند مستقیم بخواند (CORS روی GitHub Pages باز است).",
      ftr_made: "GameNetDB — یک پروژه HqNetMan. ابزارهای شبکه‌ای بیشتر در راه‌اند.",
      ftr_data: "داده بازی از RAWG.io · متادیتا از Steam · رله‌ها از Valve · CIDR از RIPEstat و AWS · دامنه‌ها از BNETDocs",

      toast_copied: "کپی شد ✓",
      load_fail: "بارگذاری داده ناموفق بود — صفحه را نوسازی کن.",
      game_missing: "این بازی هنوز در دیتابیس نیست.",
    },

    /* ---------------------------------------------------------- AR */
    ar: {
      site_title: "GameNetDB — نطاقات دومين و CIDR لخوادم الألعاب، من HqNetMan",
      site_desc: "قاعدة بيانات مفتوحة ومجانية للألعاب الإلكترونية وشبكات خوادمها: الدومينات ونطاقات CIDR ومُرحّلات POP. لاستخدامها في الجدار الناري أو QoS الراوتر أو المراقبة — مشروع HqNetMan.",
      brand_sub: "مشروع HqNetMan",
      nav_about: "حول",
      nav_add: "إضافة لعبة",
      search_ph: "ابحث عن لعبة أو اسم بديل أو AppID…",

      hero_kicker: "HqNetMan · قاعدة بيانات شبكات الألعاب",
      hero_html: 'إلى أي <span class="hl">خوادم</span> تتصل لعبتك فعلاً؟',
      hero_lead: "قاعدة بيانات مفتوحة ومجانية للألعاب الإلكترونية وشبكات الخوادم التي تستخدمها فعلاً — الدومينات ونطاقات CIDR ومُرحّلات POP.",
      stat_games: "لعبة",
      stat_cidrs: "نطاق CIDR",
      stat_pops: "مُرحّل POP",
      stat_updated: "آخر تحديث: {d}",

      feat1_t: "اعثر على لعبتك",
      feat1_d: "ابحث بالاسم أو الاسم البديل أو AppID. لكل لعبة مُعرِّف فريد (RAWG + Steam) وأيقونة وغلاف ووصف قصير.",
      feat2_t: "شاهد شبكة الخوادم الحقيقية",
      feat2_d: "دومينات ونطاقات CIDR مجمّعة حسب الشبكة (ASN) والمناطق ومُرحّلات POP — لا عناوين IP متفرقة، بل النطاقات المهمة فعلاً.",
      feat3_t: "استخدمها على شبكتك",
      feat3_d: "نسخة بضغطة واحدة إلى قواعد الجدار الناري أو QoS الراوتر أو المراقبة.",
      feat4_t: "اختبر مسارك الحقيقي",
      feat4_d: "أوامر ping و tcping جاهزة بجانب كل مُرحّل وكل منطقة.",
      feat5_t: "API مفتوحة بصيغة JSON",
      feat5_d: "قاعدة البيانات كلها ملفات JSON ثابتة — فهرس، ملف لكل لعبة، جداول بحث. حرة لأي تطبيق أو سكربت أو نظام راوتر.",
      feat6_t: "طوّر قاعدة البيانات",
      feat6_d: "لعبة أو نطاق ناقص؟ أضِفه في دقيقة واحدة — تُفحص الإضافات تلقائياً وتُدمج في التحديث القادم.",

      mission_t: "جزء من مجموعة أدوات HqNetMan",
      mission_d: "يساعدك HqNetMan على فهم جودة شبكتك وتحسينها. GameNetDB هو وحدة الألعاب فيه — قاعدة بيانات الخدمات ومزيد من الأدوات قادمة.",
      mission_link: "صفحة HqNetMan",

      filter_all: "الكل",
      sort_name: "الترتيب: الاسم",
      sort_pops: "الأكثر POP",
      sort_cidrs: "الأكثر CIDR",
      results_n: "{n} لعبة في النتائج",
      empty_q: "لا نتائج — جرّب كلمة أخرى أو",
      empty_q_link: "أرسل بيانات اللعبة",

      status_public: "عام",
      status_partial: "جزئي",
      status_private: "خاص",
      status_community: "المجتمع",
      status_unknown: "غير معروف",

      kind_relay: "مُرحّل",
      kind_game: "خادم لعب",
      kind_cloud: "استضافة سحابية",
      kind_partner: "شريك",

      crumb_home: "الرئيسية",
      blk_net_t: "الشبكات ونطاقات CIDR",
      blk_net_n: "{n} شبكة",
      ports_prefix: "منافذ المُرحّلات:",
      blk_net_sub: "استخدم النطاقات في قواعد الجدار الناري / QoS، أو اختبر مسارك مباشرة بالأوامر الجاهزة.",
      blk_pop_t: "نقاط الحضور (POP)",
      blk_pop_n: "{n} نقطة",
      blk_pop_sub: "أوامر اختبار الاستجابة جاهزة بجانب كل مُرحّل — شغّلها في الطرفية.",
      blk_dom_t: "الدومينات",
      no_cidr: "لا توجد نطاقات CIDR عامة منشورة لهذه اللعبة بعد. يمكنك المساعدة:",
      copy: "نسخ",
      copy_cidr: "نسخ CIDR",
      copy_all_v4: "نسخ كل IPv4",
      copy_all_v6: "نسخ كل IPv6",
      copy_cmd: "نسخ الأمر",
      cidr_n: "{n} CIDR",
      net_n: "{n} CIDR",
      relays_n: "{n} مُرحّل",
      dom_service: "خدمة",
      dom_cdn: "CDN",
      dom_community: "المجتمع",
      src_prefix: "المصدر:",
      updated_line: "آخر تحديث للبيانات: {d}",
      add_link: "أضف بياناتها",

      about_t: "حول GameNetDB",
      about_cards_t: "النسخة المختصرة",
      about_c1_t: "ما هذا؟",
      about_c1_d: "قاعدة بيانات مفتوحة للألعاب الإلكترونية وشبكات الخوادم خلفها — وحدة الألعاب في مجموعة أدوات HqNetMan لجودة الشبكة.",
      about_c2_t: "ماذا يمكنني أن أفعل هنا؟",
      about_c2_d: "اعثر على لعبتك، وانسخ الدومينات ونطاقات CIDR إلى الجدار الناري أو QoS أو المراقبة، وشغّل اختبارات الاستجابة الجاهزة لكل منطقة.",
      about_c3_t: "من أين تأتي البيانات؟",
      about_c3_d: "من المصادر الرسمية العامة فقط — شبكة مُرحّلات Valve، RIPEstat، نطاقات AWS الرسمية، بيانات Steam و RAWG، ومراجع موثوقة من المجتمع. معلومات الألعاب من RAWG.io.",
      about_c4_t: "كل شيء بيانات مفتوحة",
      about_c4_d: "قاعدة البيانات كلها JSON بسيط مع CORS مفتوح — حرة لأي تطبيق أو سكربت أو نظام راوتر.",
      about_c5_t: "ساعد في نموّها",
      about_c5_d: "لعبة غير مغطاة أو نطاقات أفضل؟ نموذج «إضافة لعبة» يستغرق دقيقة واحدة؛ تُفحص الإضافات تلقائياً.",
      about_t4: "قاعدة البيانات كلها بيانات مفتوحة (JSON)",
      about_p4: "كل صفحات الموقع تقرأ ملفات JSON بسيطة — مجانية لأي تطبيق أو سكربت أو نظام راوتر.",
      about_dev_link: "عرض ملفات البيانات",
      dev_t: "ملفات البيانات (للمطورين)",
      dev_p: "الموقع ثابت بالكامل — هذه الملفات JSON هي الـ API بأكمله. أي أداة يمكنها قراءتها مباشرة (CORS مفتوح على GitHub Pages).",
      ftr_made: "GameNetDB — مشروع من HqNetMan. المزيد من أدوات الشبكة قادم.",
      ftr_data: "بيانات الألعاب من RAWG.io · البيانات الوصفية من Steam · المُرحّلات من Valve · نطاقات CIDR من RIPEstat و AWS · الدومينات من BNETDocs",

      toast_copied: "تم النسخ ✓",
      load_fail: "فشل تحميل البيانات — حدّث الصفحة.",
      game_missing: "هذه اللعبة ليست في قاعدة البيانات بعد.",
    },
  };

  const SUPPORTED = ["en", "fa", "ar"];
  const RTL = { fa: "rtl", ar: "rtl", en: "ltr" };
  const LOCALE = { en: "en-US", fa: "fa-IR", ar: "ar" };
  let lang = "en";

  function detect() {
    // 1) manual choice
    const saved = localStorage.getItem("gdb_lang");
    if (saved && SUPPORTED.includes(saved)) return saved;
    // 2) browser language, else English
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
    document.title = getDict("site_title");
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", getDict("site_desc"));
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = getDict(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = getDict(el.dataset.i18nPh); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", getDict(el.dataset.i18nAria)); });
  }

  function t(key, vars) {
    let s = getDict(key);
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
    return s;
  }

  function set(l, persist = true) {
    if (!SUPPORTED.includes(l)) l = "en";
    lang = l;
    if (persist) localStorage.setItem("gdb_lang", l);
    apply();
    document.querySelectorAll(".lang-sw button").forEach((b) => {
      b.classList.toggle("on", b.dataset.lang === l);
      b.setAttribute("aria-pressed", b.dataset.lang === l ? "true" : "false");
    });
    window.dispatchEvent(new CustomEvent("gdb:lang"));
  }

  function fmtDate(d, withTime) {
    const dd = d instanceof Date ? d : new Date(d);
    if (Number.isNaN(dd.getTime())) return "—";
    try {
      return withTime ? dd.toLocaleString(LOCALE[lang]) : dd.toLocaleDateString(LOCALE[lang]);
    } catch { return dd.toISOString().slice(0, 10); }
  }

  return {
    init() { lang = detect(); set(lang, false); },
    t, set, fmtDate,
    get lang() { return lang; },
    get dir() { return RTL[lang]; },
    refreshStatic() { apply(); },
  };
})();
window.I18N = I18N;
