/* ============================================================
   GameNetDB i18n — English (default) · فارسی · العربية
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
      site_title: "GameNetDB — game server networks (domains & CIDR ranges), by HqNetMan",
      site_desc: "A free, open database of online games and the server networks they actually use: domains, CIDR ranges and relay POPs — ready to copy into your firewall, QoS or monitoring. An HqNetMan project.",
      brand_sub: "an HqNetMan project",
      nav_about: "About",
      nav_add: "Add a game",
      nav_services: "Services",
      nav_blocks: "Country blocks",
      nav_dns: "DNS",
      btn_contribute: "Contribute",
      anon_cta: "Contribute anonymously — no account needed. Add game data in about a minute.",
      anon_cta_link: "Open the anonymous form",
      search_ph: "Search by game, alias or AppID…",

      hero_kicker: "HqNetMan · game-network database",
      hero_html: 'Which servers does your <span class="hl">game</span> actually use?',
      hero_lead: "A free, open database of online games and the exact server networks behind them — domains, CIDR ranges and relay locations, ready to copy.",
      stat_games: "games",
      stat_cidrs: "CIDR ranges",
      stat_pops: "relay POPs",
      stat_updated: "Updated {d}",

      feat1_t: "Find any game",
      feat1_d: "Search by name, alias or AppID. Every game carries a unique ID (RAWG + Steam), an icon, a cover and a short description.",
      feat2_t: "See the real server network",
      feat2_d: "Domains and CIDR ranges grouped by network owner (ASN), plus regions and relay POPs — the ranges that actually matter, not scattered single IPs.",
      feat3_t: "Use it on your own network",
      feat3_d: "Copy ranges in one click into firewall rules, router QoS or monitoring dashboards.",
      feat4_t: "Test your real route",
      feat4_d: "Ready-made ping and tcping commands sit next to every relay and region — paste them into any terminal.",
      feat5_t: "Free JSON API",
      feat5_d: "The whole database is plain, static JSON — index, per-game files and lookup tables — free for any app, script or router firmware.",
      feat6_t: "Help it grow",
      feat6_d: "Missing a game or a range? Add a new game or edit an existing one in about a minute — submissions are validated automatically and merged into the next update.",

      mission_t: "Part of the HqNetMan toolkit",
      mission_d: "HqNetMan exists for one goal: helping you understand and improve your network quality. GameNetDB is its game module — the Services section documents everyday services and CountryBlocks lists per-country IP ranges.",
      mission_link: "HqNetMan home",

      filter_all: "All",
      sort_name: "Sort: name",
      sort_pops: "Most POPs",
      sort_cidrs: "Most ranges",
      results_n: "{n} games found",
      empty_q: "Nothing found — try another term, or",
      empty_q_link: "add the game yourself",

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
      blk_pack_t: "Package name",
      blk_pack_sub: "The app identifier for firewall, DPI and monitoring tools — Android package id, Windows process name, or the web hostname.",
      blk_net_t: "Networks & CIDR ranges",
      blk_net_n: "{n} networks",
      ports_prefix: "Relay ports:",
      blk_net_sub: "Paste the ranges into your firewall or QoS rules, or test your route right away with the ready-made commands.",
      blk_pop_t: "Points of presence (POPs)",
      blk_pop_n: "{n} POPs",
      blk_pop_sub: "Each POP comes with a ready latency-test command — run it in any terminal.",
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
      add_link: "add its data",
      edit_link: "Edit this game's info",

      about_t: "About GameNetDB",
      about_cards_t: "The short version",
      about_c1_t: "What is this?",
      about_c1_d: "A free, open database that documents which servers online games actually use — the game module of HqNetMan, a project about improving network quality.",
      about_c2_t: "What can you do here?",
      about_c2_d: "Find a game, copy its server domains and CIDR ranges into your firewall, QoS or monitoring, and check your latency to each region with the ready commands.",
      about_c3_t: "Where does the data come from?",
      about_c3_d: "Official public sources only — Valve's relay network, RIPEstat, AWS ip-ranges, Steam and RAWG metadata, plus verified community references with links. Game info from RAWG.io.",
      about_c4_t: "Everything is open data",
      about_c4_d: "The whole database is plain JSON with open CORS and no key required — free for any app, script or router firmware.",
      about_c5_t: "Help it grow",
      about_c5_d: "Found a mistake or a missing game? Add a new game or edit an existing one — both take about a minute, and every submission is validated automatically.",
      about_t4: "The whole database is open data (JSON)",
      about_p4: "Every page here reads plain JSON files — free for any app, script or router firmware to use.",
      about_dev_link: "See the data files",
      dev_t: "Data files (for developers)",
      dev_p: "The site is fully static — these JSON files are the whole API. Any tool can fetch them directly (CORS is open on GitHub Pages).",
      ftr_made: "GameNetDB — an HqNetMan project. More network tools are coming.",
      ftr_data: "Game data from RAWG.io · metadata from Steam · relays from Valve · CIDRs from RIPEstat & AWS · Battle.net domains from BNETDocs",

      toast_copied: "Copied ✓",
      load_fail: "Loading the data failed — please refresh the page.",
      game_missing: "This game is not in the database yet.",
    },

    /* ---------------------------------------------------------- FA */
    fa: {
      site_title: "GameNetDB — شبکهٔ سرورهای بازی‌ها (دامنه و بازهٔ CIDR)، از HqNetMan",
      site_desc: "دیتابیسِ آزاد و بازِ بازی‌های آنلاین و شبکهٔ سرورهایی که واقعاً استفاده می‌کنند: دامنه‌ها، بازه‌های CIDR و رله‌های POP — آمادهٔ کپی در فایروال، QoS روتر یا ابزار پایش. پروژه‌ای از HqNetMan.",
      brand_sub: "پروژه‌ای از HqNetMan",
      nav_about: "درباره",
      nav_add: "افزودن بازی",
      nav_services: "سرویس‌ها",
      nav_blocks: "بازه‌های کشوری",
      nav_dns: "DNS",
      btn_contribute: "مشارکت",
      anon_cta: "مشارکت ناشناس — بدون نیاز به حساب. ثبت دادهٔ بازی در حدود یک دقیقه انجام می‌شود.",
      anon_cta_link: "بازکردن فرم ناشناس",
      search_ph: "جست‌وجوی بازی، نام مستعار یا AppID…",

      hero_kicker: "HqNetMan · دیتابیس شبکهٔ بازی‌ها",
      hero_html: 'بازی شما واقعاً به <span class="hl">کدام سرورها</span> وصل می‌شود؟',
      hero_lead: "دیتابیسی آزاد و باز از بازی‌های آنلاین و شبکهٔ دقیق سرورهایی که پشت آن‌هاست — دامنه‌ها، بازه‌های CIDR و محل رله‌ها؛ آمادهٔ کپی.",
      stat_games: "بازی",
      stat_cidrs: "بازهٔ CIDR",
      stat_pops: "رلهٔ POP",
      stat_updated: "به‌روزرسانی: {d}",

      feat1_t: "هر بازی را پیدا کنید",
      feat1_d: "با نام، نام مستعار یا AppID جست‌وجو کنید. هر بازی شناسهٔ یکتا (RAWG و Steam)، آیکون، کاور و توضیح کوتاه دارد.",
      feat2_t: "شبکهٔ واقعی سرورها را ببینید",
      feat2_d: "دامنه‌ها و بازه‌های CIDR گروه‌بندی‌شده بر اساس دارندهٔ شبکه (ASN)، به‌همراه ریجن‌ها و رله‌های POP — بازه‌هایی که واقعاً مهم‌اند، نه IPهای پراکنده.",
      feat3_t: "روی شبکهٔ خودتان استفاده کنید",
      feat3_d: "بازه‌ها را با یک کلیک در قواعد فایروال، QoS روتر یا سامانهٔ پایش کپی کنید.",
      feat4_t: "مسیر واقعی خود را بسنجید",
      feat4_d: "کنار هر رله و هر ریجن، دستور آمادهٔ ping و tcping قرار دارد — کافی است آن را در ترمینال اجرا کنید.",
      feat5_t: "API رایگان JSON",
      feat5_d: "کل دیتابیس JSON ساده و استاتیک است — ایندکس، فایل هر بازی و جدول‌های lookup — آزاد برای هر اپلیکیشن، اسکریپت یا فرم‌ور روتر.",
      feat6_t: "به رشد آن کمک کنید",
      feat6_d: "بازی یا بازه‌ای جا افتاده؟ در حدود یک دقیقه بازی جدیدی اضافه کنید یا اطلاعات یک بازی موجود را ویرایش کنید — هر ثبت به‌طور خودکار بررسی و در به‌روزرسانی بعدی ادغام می‌شود.",

      mission_t: "بخشی از مجموعهٔ ابزارهای HqNetMan",
      mission_d: "HqNetMan برای یک هدف ساخته شده: کمک به شناخت و بهبود کیفیت شبکهٔ شما. GameNetDB ماژول بازیِ آن است؛ بخش سرویس‌ها، سرویس‌های روزمره را مستند می‌کند و CountryBlocks بازه‌های IP هر کشور را می‌دهد.",
      mission_link: "خانهٔ HqNetMan",

      filter_all: "همه",
      sort_name: "مرتب‌سازی: نام",
      sort_pops: "بیشترین POP",
      sort_cidrs: "بیشترین بازه",
      results_n: "{n} بازی یافت شد",
      empty_q: "چیزی یافت نشد — عبارت دیگری را امتحان کنید یا",
      empty_q_link: "خودتان بازی را اضافه کنید",

      status_public: "عمومی",
      status_partial: "جزئی",
      status_private: "خصوصی",
      status_community: "جامعه",
      status_unknown: "نامشخص",

      kind_relay: "رله",
      kind_game: "سرور بازی",
      kind_cloud: "میزبان ابری",
      kind_partner: "همکار",

      crumb_home: "خانه",
      blk_pack_t: "نام پکیج",
      blk_pack_sub: "شناسهٔ برنامه برای ابزارهای فایروال، DPI و مانیتورینگ — نام پکیج اندروید، نام پروسهٔ ویندوز یا دامنهٔ نسخهٔ وب.",
      blk_net_t: "شبکه‌ها و بازه‌های CIDR",
      blk_net_n: "{n} شبکه",
      ports_prefix: "پورت‌های رله:",
      blk_net_sub: "بازه‌ها را در قواعد فایروال یا QoS بگذارید، یا همین حالا مسیر خود را با دستورهای آماده بسنجید.",
      blk_pop_t: "نقاط حضور (POP)",
      blk_pop_n: "{n} نقطه",
      blk_pop_sub: "هر نقطه یک دستور آمادهٔ سنجش تأخیر دارد — در هر ترمینالی اجرا کنید.",
      blk_dom_t: "دامنه‌ها",
      no_cidr: "هنوز بازهٔ CIDR عمومی برای این بازی منتشر نشده است. می‌توانید کمک کنید:",
      copy: "کپی",
      copy_cidr: "کپی بازه",
      copy_all_v4: "کپی همهٔ IPv4",
      copy_all_v6: "کپی همهٔ IPv6",
      copy_cmd: "کپی دستور",
      cidr_n: "{n} بازه",
      net_n: "{n} بازه",
      relays_n: "{n} رله",
      dom_service: "سرویس",
      dom_cdn: "CDN",
      dom_community: "جامعه",
      src_prefix: "منبع:",
      updated_line: "آخرین به‌روزرسانی داده‌ها: {d}",
      add_link: "داده‌هایش را اضافه کنید",
      edit_link: "ویرایش اطلاعات این بازی",

      about_t: "دربارهٔ GameNetDB",
      about_cards_t: "خلاصه",
      about_c1_t: "این چیست؟",
      about_c1_d: "دیتابیسی آزاد و باز که مستند می‌کند بازی‌های آنلاین واقعاً از کدام سرورها استفاده می‌کنند — ماژول بازیِ HqNetMan؛ پروژه‌ای برای بهبود کیفیت شبکه.",
      about_c2_t: "اینجا چه کار می‌توانید بکنید؟",
      about_c2_d: "بازی‌تان را پیدا کنید؛ دامنه‌ها و بازه‌های CIDR سرورش را در فایروال، QoS یا ابزار پایش کپی کنید؛ و با دستورهای آماده، تأخیر خود را تا هر ریجن بسنجید.",
      about_c3_t: "داده‌ها از کجا می‌آیند؟",
      about_c3_d: "فقط از منابع رسمی و عمومی — شبکهٔ رلهٔ Valve، RIPEstat، بازه‌های رسمی AWS، متادیتای Steam و RAWG، و ارجاع‌های تأییدشدهٔ جامعه با لینک. اطلاعات بازی‌ها از RAWG.io.",
      about_c4_t: "همه‌چیز دادهٔ باز است",
      about_c4_d: "کل دیتابیس JSON ساده با CORS باز است و به کلید هم نیازی ندارد — آزاد برای هر اپلیکیشن، اسکریپت یا فرم‌ور روتر.",
      about_c5_t: "به رشدش کمک کنید",
      about_c5_d: "اشتباهی پیدا کرده‌اید یا بازی‌ای جا افتاده؟ بازی جدیدی اضافه کنید یا اطلاعات یک بازی موجود را ویرایش کنید — هر دو در حدود یک دقیقه انجام می‌شوند و هر ثبت به‌طور خودکار بررسی می‌شود.",
      about_t4: "کل دیتابیس، دادهٔ باز است (JSON)",
      about_p4: "همهٔ صفحات این سایت از فایل‌های JSON ساده می‌خوانند — آزاد برای هر اپلیکیشن، اسکریپت یا فرم‌ور روتر.",
      about_dev_link: "مشاهدهٔ فایل‌های داده",
      dev_t: "فایل‌های داده (برای توسعه‌دهندگان)",
      dev_p: "سایت کاملاً استاتیک است و همین فایل‌های JSON، کل API آن هستند. هر ابزاری می‌تواند مستقیم آن‌ها را بخواند (CORS روی GitHub Pages باز است).",
      ftr_made: "GameNetDB — پروژه‌ای از HqNetMan؛ ابزارهای شبکهٔ بیشتری در راه‌اند.",
      ftr_data: "دادهٔ بازی‌ها از RAWG.io · متادیتا از Steam · رله‌ها از Valve · بازه‌های CIDR از RIPEstat و AWS · دامنه‌های Battle.net از BNETDocs",

      toast_copied: "کپی شد ✓",
      load_fail: "بارگذاری داده‌ها ناموفق بود — لطفاً صفحه را دوباره باز کنید.",
      game_missing: "این بازی هنوز در دیتابیس نیست.",
    },

    /* ---------------------------------------------------------- AR */
    ar: {
      site_title: "GameNetDB — شبكات خوادم الألعاب (الدومينات ونطاقات CIDR)، من HqNetMan",
      site_desc: "قاعدة بيانات مفتوحة ومجانية توثّق الألعاب الإلكترونية وشبكات الخوادم التي تستخدمها فعلاً: الدومينات ونطاقات CIDR ومُرحّلات POP — جاهزة للنسخ إلى الجدار الناري أو QoS الراوتر أو أدوات المراقبة. مشروع من HqNetMan.",
      brand_sub: "مشروع من HqNetMan",
      nav_about: "حول الموقع",
      nav_add: "أضف لعبة",
      nav_services: "الخدمات",
      nav_blocks: "نطاقات الدول",
      nav_dns: "DNS",
      btn_contribute: "ساهم",
      anon_cta: "ساهم مجهولاً — دون الحاجة إلى حساب. إضافة بيانات لعبة تستغرق نحو دقيقة.",
      anon_cta_link: "افتح النموذج المجهول",
      search_ph: "ابحث باسم اللعبة أو الاسم البديل أو AppID…",

      hero_kicker: "HqNetMan · قاعدة بيانات شبكات الألعاب",
      hero_html: 'ما <span class="hl">الخوادم</span> التي تتصل بها لعبتك فعلاً؟',
      hero_lead: "قاعدة بيانات مفتوحة ومجانية للألعاب الإلكترونية وشبكات الخوادم التي تقف خلفها بالضبط — الدومينات ونطاقات CIDR ومواقع المُرحّلات، جاهزة للنسخ.",
      stat_games: "لعبة",
      stat_cidrs: "نطاق CIDR",
      stat_pops: "مُرحّل POP",
      stat_updated: "آخر تحديث: {d}",

      feat1_t: "اعثر على أي لعبة",
      feat1_d: "ابحث بالاسم أو الاسم البديل أو AppID. لكل لعبة مُعرِّف فريد (RAWG وSteam) وأيقونة وغلاف ووصف موجز.",
      feat2_t: "اطّلع على شبكة الخوادم الحقيقية",
      feat2_d: "دومينات ونطاقات CIDR مصنّفة حسب مالك الشبكة (ASN)، مع المناطق ومُرحّلات POP — النطاقات المهمة فعلاً، لا عناوين IP متفرقة.",
      feat3_t: "استخدمها على شبكتك",
      feat3_d: "انسخ النطاقات بضغطة واحدة إلى قواعد الجدار الناري أو QoS الراوتر أو لوحات المراقبة.",
      feat4_t: "اختبر مسارك الفعلي",
      feat4_d: "بجانب كل مُرحّل ومنطقة ستجد أوامر ping وtcping جاهزة — انسخها وشغّلها في أي طرفية.",
      feat5_t: "واجهة JSON مجانية",
      feat5_d: "قاعدة البيانات كلها ملفات JSON ثابتة وبسيطة — فهرس وملف لكل لعبة وجداول بحث — حرة لأي تطبيق أو سكربت أو نظام راوتر.",
      feat6_t: "ساهم في نموّها",
      feat6_d: "لعبة أو نطاق ناقص؟ أضف لعبة جديدة أو عدّل معلومات لعبة موجودة في نحو دقيقة واحدة — تُفحص كل مساهمة تلقائياً وتُدمج في التحديث التالي.",

      mission_t: "جزء من مجموعة أدوات HqNetMan",
      mission_d: "وُجد HqNetMan لهدف واحد: مساعدتك على فهم جودة شبكتك وتحسينها. GameNetDB هو وحدة الألعاب فيه؛ قسم الخدمات يوثّق الخدمات اليومية، وCountryBlocks يوفّر نطاقات IP كل دولة.",
      mission_link: "الصفحة الرئيسية لـ HqNetMan",

      filter_all: "الكل",
      sort_name: "الترتيب: الاسم",
      sort_pops: "الأكثر مُرحّلات",
      sort_cidrs: "الأكثر نطاقات",
      results_n: "عُثر على {n} لعبة",
      empty_q: "لا نتائج — جرّب كلمة أخرى أو",
      empty_q_link: "أضف اللعبة بنفسك",

      status_public: "عام",
      status_partial: "جزئي",
      status_private: "خاص",
      status_community: "من المجتمع",
      status_unknown: "غير معروف",

      kind_relay: "مُرحّل",
      kind_game: "خادم لعب",
      kind_cloud: "استضافة سحابية",
      kind_partner: "شريك",

      crumb_home: "الرئيسية",
      blk_pack_t: "اسم الحزمة",
      blk_pack_sub: "معرّف التطبيق لأدوات الجدار الناري وDPI والمراقبة — اسم حزمة أندرويد أو اسم العملية في ويندوز أو نطاق نسخة الويب.",
      blk_net_t: "الشبكات ونطاقات CIDR",
      blk_net_n: "{n} شبكات",
      ports_prefix: "منافذ المُرحّلات:",
      blk_net_sub: "ضع النطاقات في قواعد الجدار الناري أو QoS، أو اختبر مسارك فوراً بالأوامر الجاهزة.",
      blk_pop_t: "نقاط الحضور (POP)",
      blk_pop_n: "{n} نقاط",
      blk_pop_sub: "مع كل نقطة أمر جاهز لاختبار زمن الاستجابة — شغّله في أي طرفية.",
      blk_dom_t: "الدومينات",
      no_cidr: "لا توجد نطاقات CIDR عامة منشورة لهذه اللعبة بعد. يمكنك المساعدة:",
      copy: "نسخ",
      copy_cidr: "نسخ النطاق",
      copy_all_v4: "نسخ كل IPv4",
      copy_all_v6: "نسخ كل IPv6",
      copy_cmd: "نسخ الأمر",
      cidr_n: "{n} نطاق",
      net_n: "{n} نطاق",
      relays_n: "{n} مُرحّل",
      dom_service: "خدمة",
      dom_cdn: "CDN",
      dom_community: "المجتمع",
      src_prefix: "المصدر:",
      updated_line: "آخر تحديث للبيانات: {d}",
      add_link: "أضف بياناتها",
      edit_link: "عدّل معلومات هذه اللعبة",

      about_t: "حول GameNetDB",
      about_cards_t: "الخلاصة",
      about_c1_t: "ما هذا الموقع؟",
      about_c1_d: "قاعدة بيانات مفتوحة توثّق الخوادم التي تستخدمها الألعاب الإلكترونية فعلاً — وحدة الألعاب في مشروع HqNetMan لتحسين جودة الشبكة.",
      about_c2_t: "ماذا يمكنك أن تفعل هنا؟",
      about_c2_d: "اعثر على لعبتك، وانسخ دومينات الخوادم ونطاقات CIDR إلى الجدار الناري أو QoS أو أدوات المراقبة، واختبر زمن استجابتك لكل منطقة بالأوامر الجاهزة.",
      about_c3_t: "من أين تأتي البيانات؟",
      about_c3_d: "من المصادر الرسمية العامة فقط — شبكة مُرحّلات Valve، وRIPEstat، ونطاقات AWS الرسمية، وبيانات Steam وRAWG الوصفية، ومراجع موثّقة من المجتمع مع روابط. معلومات الألعاب من RAWG.io.",
      about_c4_t: "كل شيء بيانات مفتوحة",
      about_c4_d: "قاعدة البيانات كلها JSON بسيط مع CORS مفتوح وبدون أي مفتاح — حرة لأي تطبيق أو سكربت أو نظام راوتر.",
      about_c5_t: "ساهم في نموّها",
      about_c5_d: "وجدت خطأً أو لعبة ناقصة؟ أضف لعبة جديدة أو عدّل معلومات لعبة موجودة — كلاهما يستغرق نحو دقيقة، وتُفحص كل مساهمة تلقائياً.",
      about_t4: "قاعدة البيانات كلها بيانات مفتوحة (JSON)",
      about_p4: "كل صفحات الموقع تقرأ ملفات JSON بسيطة — حرة لأي تطبيق أو سكربت أو نظام راوتر.",
      about_dev_link: "اطّلع على ملفات البيانات",
      dev_t: "ملفات البيانات (للمطورين)",
      dev_p: "الموقع ثابت بالكامل، وهذه الملفات JSON هي واجهته البرمجية بأكملها. يمكن لأي أداة قراءتها مباشرة (CORS مفتوح على GitHub Pages).",
      ftr_made: "GameNetDB — مشروع من HqNetMan؛ المزيد من أدوات الشبكة قادم.",
      ftr_data: "بيانات الألعاب من RAWG.io · البيانات الوصفية من Steam · المُرحّلات من Valve · نطاقات CIDR من RIPEstat وAWS · دومينات Battle.net من BNETDocs",

      toast_copied: "تم النسخ ✓",
      load_fail: "فشل تحميل البيانات — أعد تحميل الصفحة.",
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
