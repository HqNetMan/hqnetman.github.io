/* ============================================================
   ServiceNetDB i18n — English (default) · فارسی · العربية
   Same engine & language key as the rest of HqNetMan:
   default English, auto-detects the browser language, RTL for fa/ar.
   ============================================================ */
"use strict";

const I18N = (() => {
  const DICTS = {
    /* ---------------------------------------------------------- EN */
    en: {
      site_title: "ServiceNetDB — service networks (domains & CIDR ranges), by HqNetMan",
      site_desc: "A free, open database of the server networks behind popular online services: Google, Cloudflare, Telegram, AWS, Netflix and more — domains, CIDR ranges and copy-ready lists. An HqNetMan project.",
      brand_sub: "an HqNetMan project",
      nav_home: "HqNetMan",
      nav_games: "Games",
      nav_blocks: "Country blocks",
      nav_dns: "DNS",
      nav_about: "About",
      btn_add: "Add a service",
      search_ph: "Search services and domains…",

      hero_kicker: "HqNetMan · service-network database",
      hero_html: 'Which networks do your <span class="hl">services</span> run on?',
      hero_lead: "A free, open database of the server networks behind popular online services — domains, official CIDR ranges and copy-ready lists for your firewall, QoS or monitoring.",
      stat_services: "services",
      stat_cidrs: "CIDR ranges",
      stat_domains: "domains",
      stat_updated: "Updated {d}",

      feat1_t: "The whole service at a glance",
      feat1_d: "Every entry shows the service's domains and its published server ranges together — no more digging through vendor wikis.",
      feat2_t: "Official sources only",
      feat2_d: "Ranges come straight from what each provider publishes itself — Google's goog.json, Telegram's cidr.txt, GitHub's meta, RIPEstat — refreshed continuously.",
      feat3_t: "Copy and download ready-made",
      feat3_d: "Copy a single range, copy all IPv4/IPv6 in one click, or grab the plain .txt list — one CIDR per line, ready for any firewall.",
      feat4_t: "Free JSON API",
      feat4_d: "Everything is plain static JSON with open CORS — the whole database is free for any app, script or router firmware.",
      feat5_t: "Help it grow",
      feat5_d: "Is a service missing, or did a provider add ranges? Add it anonymously in a minute — no account needed.",

      mission_t: "Part of the HqNetMan toolkit",
      mission_d: "HqNetMan exists for one goal: helping you understand and improve your network quality. ServiceNetDB documents everyday services; GameNetDB covers games; CountryBlocks lists per-country ranges — all open JSON.",
      mission_link: "HqNetMan home",

      filter_all: "All",
      cat_web: "Web",
      cat_cloud: "Cloud & infra",
      cat_messaging: "Messaging",
      cat_social: "Social",
      cat_ai: "AI",
      cat_streaming: "Streaming",
      cat_gaming: "Gaming",
      cat_dev: "Dev tools",
      cat_community: "Community",
      cat_iran: "Iranian services",

      country_prefix: "Country:",
      country_global: "Global",
      country_iran: "Iran",
      country_us: "USA",
      country_ru: "Russia",
      country_cn: "China",
      country_jp: "Japan",
      country_kr: "South Korea",
      country_se: "Sweden",
      country_ch: "Switzerland",
      country_fr: "France",
      country_gb: "United Kingdom",
      country_au: "Australia",
      country_nz: "New Zealand",
      country_sa: "Saudi Arabia",
      country_ae: "UAE",
      country_nl: "Netherlands",
      country_de: "Germany",

      sort_name: "Sort: name",
      sort_cidrs: "Most ranges",
      sort_domains: "Most domains",
      results_n: "{n} services found",
      empty_q: "Nothing found — try another term, or",
      empty_q_link: "add the service yourself",

      status_official: "Official ranges",
      status_partial: "ASN-derived",
      status_domains_only: "Domains only",

      crumb_home: "Home",
      blk_dom_t: "Domains",
      blk_dom_n: "{n} domains",
      blk_dom_sub: "What the service (and its clients) actually talk to — wildcards cover whole families of hosts.",
      blk_net_t: "Networks & CIDR ranges",
      blk_net_n: "{n} networks",
      blk_net_sub: "Published ranges, grouped by owner or service area. Paste them into your firewall or QoS rules.",
      kind_official: "Official",
      kind_derived: "ASN-derived",
      kind_community: "Community",
      no_cidr: "This service does not publish public CIDR ranges. You can help:",
      add_link: "add its data",
      edit_link: "Suggest a correction",
      download_txt: "Download .txt",
      download_txt_note: "One CIDR per line (IPv4 first, then IPv6) — copy-ready for ipset, nftables or any firewall.",
      copy_all_v4: "Copy all IPv4",
      copy_all_v6: "Copy all IPv6",
      net_n: "{n} CIDR",
      dom_cdn: "CDN",
      dom_service: "Service",
      dom_community: "Community",
      src_prefix: "Source:",
      updated_line: "Data last updated: {d}",

      about_t: "About ServiceNetDB",
      about_cards_t: "The short version",
      about_c1_t: "What is this?",
      about_c1_d: "A free, open database that documents which networks popular online services run on — the services module of HqNetMan, a project about improving network quality.",
      about_c2_t: "What can you do here?",
      about_c2_d: "Find a service, see its domains and server ranges side by side, and copy or download them for your firewall, QoS or monitoring.",
      about_c3_t: "Where does the data come from?",
      about_c3_d: "Only what providers publish themselves — Google, AWS, Azure, Microsoft 365, Cloudflare, Telegram, GitHub, OpenAI — plus ranges each network announces publicly (RIPEstat). Services that publish nothing are marked as such.",
      about_c4_t: "Everything is open data",
      about_c4_d: "The whole database is plain JSON and plain text with open CORS and no key required — free for any app, script or router firmware.",
      about_c5_t: "Help it grow",
      about_c5_d: "Missing a service, or a provider changed its ranges? Send an anonymous submission in a minute — no account needed — or use the GitHub form.",
      dev_t: "Data files (for developers)",
      dev_p: "The site is fully static — these files are the whole API. Any tool can fetch them directly (CORS is open on GitHub Pages).",
      ftr_made: "ServiceNetDB — an HqNetMan project. More network tools are coming.",
      ftr_data: "Ranges from Google, AWS, Azure, Microsoft 365, Cloudflare, Telegram, GitHub and OpenAI official files · ASNs via RIPEstat",

      toast_copied: "Copied ✓",
      load_fail: "Loading the data failed — please refresh the page.",
      service_missing: "This service is not in the database yet.",
    },

    /* ---------------------------------------------------------- FA */
    fa: {
      site_title: "ServiceNetDB — شبکهٔ سرویس‌ها (دامنه و بازهٔ CIDR)، از HqNetMan",
      site_desc: "دیتابیسِ آزاد و بازِ شبکهٔ سرورهای پشت سرویس‌های محبوب آنلاین: گوگل، Cloudflare، تلگرام، AWS، نتفلیکس و… — دامنه‌ها، بازه‌های CIDR و لیست‌های آمادهٔ کپی. پروژه‌ای از HqNetMan.",
      brand_sub: "پروژه‌ای از HqNetMan",
      nav_home: "HqNetMan",
      nav_games: "بازی‌ها",
      nav_blocks: "بازه‌های کشوری",
      nav_dns: "DNS",
      nav_about: "درباره",
      btn_add: "افزودن سرویس",
      search_ph: "جست‌وجوی سرویس‌ها و دامنه‌ها…",

      hero_kicker: "HqNetMan · دیتابیس شبکهٔ سرویس‌ها",
      hero_html: 'سرویس‌های شما روی <span class="hl">کدام شبکه‌ها</span> اجرا می‌شوند؟',
      hero_lead: "دیتابیسی آزاد و باز از شبکهٔ سرورهای پشت سرویس‌های محبوب آنلاین — دامنه‌ها، بازه‌های رسمی CIDR و لیست‌های آمادهٔ کپی برای فایروال، QoS یا پایش شما.",
      stat_services: "سرویس",
      stat_cidrs: "بازهٔ CIDR",
      stat_domains: "دامنه",
      stat_updated: "به‌روزرسانی: {d}",

      feat1_t: "هر سرویس، یک‌جا",
      feat1_d: "هر مدخل، دامنه‌های سرویس و بازه‌های منتشرشدهٔ سرورش را کنار هم نشان می‌دهد — دیگر نیازی به گشتن میان ویکی‌های ارائه‌دهنده‌ها نیست.",
      feat2_t: "فقط منابع رسمی",
      feat2_d: "بازه‌ها مستقیم از چیزی می‌آیند که خود ارائه‌دهنده منتشر می‌کند — goog.json گوگل، cidr.txt تلگرام، meta گیت‌هاب، RIPEstat — و پیوسته تازه می‌شوند.",
      feat3_t: "کپی و دانلود آماده",
      feat3_d: "یک بازه را کپی کنید، همهٔ IPv4/IPv6 را با یک کلیک بردارید، یا فایل متنی سادهٔ .txt را بگیرید — هر خط یک بازهٔ CIDR، آمادهٔ هر فایروال.",
      feat4_t: "API رایگان JSON",
      feat4_d: "همه‌چیز JSON و متن سادهٔ استاتیک با CORS باز است — کل دیتابیس آزاد برای هر اپلیکیشن، اسکریپت یا فرم‌ور روتر.",
      feat5_t: "به رشدش کمک کنید",
      feat5_d: "سرویسی جا افتاده یا ارائه‌دهنده‌ای بازه‌های تازه‌ای اضافه کرده؟ در یک دقیقه ناشناس ثبتش کنید — بدون نیاز به حساب.",

      mission_t: "بخشی از مجموعهٔ ابزارهای HqNetMan",
      mission_d: "HqNetMan برای یک هدف ساخته شده: کمک به شناخت و بهبود کیفیت شبکهٔ شما. ServiceNetDB سرویس‌های روزمره را مستند می‌کند؛ GameNetDB بازی‌ها را پوشش می‌دهد؛ CountryBlocks بازه‌های هر کشور را می‌دهد — همه JSON باز.",
      mission_link: "خانهٔ HqNetMan",

      filter_all: "همه",
      cat_web: "وب",
      cat_cloud: "ابر و زیرساخت",
      cat_messaging: "پیام‌رسان",
      cat_social: "شبکهٔ اجتماعی",
      cat_ai: "هوش مصنوعی",
      cat_streaming: "استریم",
      cat_gaming: "بازی",
      cat_dev: "ابزار توسعه",
      cat_community: "جامعه",
      cat_iran: "سرویس‌های ایرانی",

      country_prefix: "کشور:",
      country_global: "جهانی",
      country_iran: "ایران",
      country_us: "آمریکا",
      country_ru: "روسیه",
      country_cn: "چین",
      country_jp: "ژاپن",
      country_kr: "کرهٔ جنوبی",
      country_se: "سوئد",
      country_ch: "سوئیس",
      country_fr: "فرانسه",
      country_gb: "بریتانیا",
      country_au: "استرالیا",
      country_nz: "نیوزیلند",
      country_sa: "عربستان",
      country_ae: "امارات",
      country_nl: "هلند",
      country_de: "آلمان",

      sort_name: "مرتب‌سازی: نام",
      sort_cidrs: "بیشترین بازه",
      sort_domains: "بیشترین دامنه",
      results_n: "{n} سرویس یافت شد",
      empty_q: "چیزی یافت نشد — عبارت دیگری را امتحان کنید یا",
      empty_q_link: "خودتان سرویس را اضافه کنید",

      status_official: "بازهٔ رسمی",
      status_partial: "برگرفته از ASN",
      status_domains_only: "فقط دامنه",

      crumb_home: "خانه",
      blk_dom_t: "دامنه‌ها",
      blk_dom_n: "{n} دامنه",
      blk_dom_sub: "سرویس و کلاینت‌هایش واقعاً با چه چیزهایی حرف می‌زنند — الگوهای ستاره‌دار، یک خانوادهٔ کامل از میزبان‌ها را پوشش می‌دهند.",
      blk_net_t: "شبکه‌ها و بازه‌های CIDR",
      blk_net_n: "{n} شبکه",
      blk_net_sub: "بازه‌های منتشرشده، گروه‌بندی‌شده بر اساس دارنده یا حوزهٔ سرویس. در قواعد فایروال یا QoS خود بگذارید.",
      kind_official: "رسمی",
      kind_derived: "برگرفته از ASN",
      kind_community: "جامعه",
      no_cidr: "این سرویس بازهٔ CIDR عمومی منتشر نمی‌کند. می‌توانید کمک کنید:",
      add_link: "داده‌هایش را اضافه کنید",
      edit_link: "پیشنهاد اصلاح",
      download_txt: "دانلود .txt",
      download_txt_note: "هر خط یک بازهٔ CIDR (اول IPv4، بعد IPv6) — آمادهٔ ipset، nftables یا هر فایروال دیگری.",
      copy_all_v4: "کپی همهٔ IPv4",
      copy_all_v6: "کپی همهٔ IPv6",
      net_n: "{n} بازه",
      dom_cdn: "CDN",
      dom_service: "سرویس",
      dom_community: "جامعه",
      src_prefix: "منبع:",
      updated_line: "آخرین به‌روزرسانی داده‌ها: {d}",

      about_t: "دربارهٔ ServiceNetDB",
      about_cards_t: "خلاصه",
      about_c1_t: "این چیست؟",
      about_c1_d: "دیتابیسی آزاد و باز که مستند می‌کند سرویس‌های محبوب آنلاین روی کدام شبکه‌ها اجرا می‌شوند — ماژول سرویس‌های HqNetMan؛ پروژه‌ای برای بهبود کیفیت شبکه.",
      about_c2_t: "اینجا چه کار می‌توانید بکنید؟",
      about_c2_d: "سرویس را پیدا کنید؛ دامنه‌ها و بازه‌های سرورش را کنار هم ببینید؛ و برای فایروال، QoS یا پایش، کپی یا دانلودشان کنید.",
      about_c3_t: "داده‌ها از کجا می‌آیند؟",
      about_c3_d: "فقط از چیزهایی که خود ارائه‌دهنده‌ها منتشر می‌کنند — گوگل، AWS، Azure، مایکروسافت ۳۶۵، Cloudflare، تلگرام، گیت‌هاب، OpenAI — به‌علاوهٔ بازه‌هایی که هر شبکه آشکارا اعلان می‌کند (RIPEstat). سرویس‌هایی که چیزی منتشر نمی‌کنند، همان‌طور علامت خورده‌اند.",
      about_c4_t: "همه‌چیز دادهٔ باز است",
      about_c4_d: "کل دیتابیس JSON و متن ساده با CORS باز است و به کلید هم نیازی ندارد — آزاد برای هر اپلیکیشن، اسکریپت یا فرم‌ور روتر.",
      about_c5_t: "به رشدش کمک کنید",
      about_c5_d: "سرویسی جا افتاده یا ارائه‌دهنده‌ای بازه‌هایش را عوض کرده؟ در یک دقیقه ثبت ناشناس بفرستید — بدون حساب — یا از فرم گیت‌هاب استفاده کنید.",
      dev_t: "فایل‌های داده (برای توسعه‌دهندگان)",
      dev_p: "سایت کاملاً استاتیک است و همین فایل‌ها، کل API آن هستند. هر ابزاری می‌تواند مستقیم آن‌ها را بخواند (CORS روی GitHub Pages باز است).",
      ftr_made: "ServiceNetDB — پروژه‌ای از HqNetMan؛ ابزارهای شبکهٔ بیشتری در راه‌اند.",
      ftr_data: "بازه‌ها از فایل‌های رسمی گوگل، AWS، Azure، مایکروسافت ۳۶۵، Cloudflare، تلگرام، گیت‌هاب و OpenAI · ASNها از RIPEstat",

      toast_copied: "کپی شد ✓",
      load_fail: "بارگذاری داده‌ها ناموفق بود — لطفاً صفحه را دوباره باز کنید.",
      service_missing: "این سرویس هنوز در دیتابیس نیست.",
    },

    /* ---------------------------------------------------------- AR */
    ar: {
      site_title: "ServiceNetDB — شبكات الخدمات (الدومينات ونطاقات CIDR)، من HqNetMan",
      site_desc: "قاعدة بيانات مفتوحة ومجانية لشبكات الخوادم خلف الخدمات الإلكترونية الشهيرة: Google وCloudflare وTelegram وAWS وNetflix وغيرها — الدومينات ونطاقات CIDR وقوائم جاهزة للنسخ. مشروع من HqNetMan.",
      brand_sub: "مشروع من HqNetMan",
      nav_home: "HqNetMan",
      nav_games: "الألعاب",
      nav_blocks: "نطاقات الدول",
      nav_dns: "DNS",
      nav_about: "حول الموقع",
      btn_add: "أضف خدمة",
      search_ph: "ابحث في الخدمات والدومينات…",

      hero_kicker: "HqNetMan · قاعدة بيانات شبكات الخدمات",
      hero_html: 'على <span class="hl">أي شبكات</span> تعمل خدماتك؟',
      hero_lead: "قاعدة بيانات مفتوحة ومجانية لشبكات الخوادم خلف الخدمات الإلكترونية الشهيرة — الدومينات ونطاقات CIDR الرسمية وقوائم جاهزة للنسخ إلى الجدار الناري أو QoS أو أدوات المراقبة.",
      stat_services: "خدمة",
      stat_cidrs: "نطاق CIDR",
      stat_domains: "دومين",
      stat_updated: "آخر تحديث: {d}",

      feat1_t: "الخدمة كلها في مكان واحد",
      feat1_d: "يُظهر كل مُدخل دومينات الخدمة ونطاقات خوادمها المنشورة معاً — لا حاجة بعد اليوم للبحث في ويكيكلات مزودي الخدمة.",
      feat2_t: "من المصادر الرسمية فقط",
      feat2_d: "النطاقات تأتي مباشرة مما ينشره كل مزوّد بنفسه — goog.json من Google وcidr.txt من Telegram وmeta من GitHub وRIPEstat — وتُحدَّث باستمرار.",
      feat3_t: "نسخ وتنزيل جاهزان",
      feat3_d: "انسخ نطاقاً واحداً، أو انسخ كل IPv4/IPv6 بنقرة واحدة، أو نزّل ملف النص العادي .txt — نطاق CIDR في كل سطر، جاهز لأي جدار ناري.",
      feat4_t: "واجهة JSON مجانية",
      feat4_d: "كل شيء ملفات JSON ونصوص ثابتة مع CORS مفتوح — قاعدة البيانات كلها حرة لأي تطبيق أو سكربت أو نظام راوتر.",
      feat5_t: "ساهم في نموّها",
      feat5_d: "خدمة ناقصة أو مزوّد أضاف نطاقات جديدة؟ أضفها مجهولاً في دقيقة واحدة — دون الحاجة إلى حساب.",

      mission_t: "جزء من مجموعة أدوات HqNetMan",
      mission_d: "وُجد HqNetMan لهدف واحد: مساعدتك على فهم جودة شبكتك وتحسينها. ServiceNetDB يوثّق الخدمات اليومية، وGameNetDB يغطي الألعاب، وCountryBlocks يوفّر نطاقات كل دولة — كلها JSON مفتوح.",
      mission_link: "الصفحة الرئيسية لـ HqNetMan",

      filter_all: "الكل",
      cat_web: "الويب",
      cat_cloud: "سحابية وبنية تحتية",
      cat_messaging: "المراسلة",
      cat_social: "اجتماعية",
      cat_ai: "ذكاء اصطناعي",
      cat_streaming: "البثّ",
      cat_gaming: "الألعاب",
      cat_dev: "أدوات التطوير",
      cat_community: "من المجتمع",
      cat_iran: "الخدمات الإيرانية",

      country_prefix: "الدولة:",
      country_global: "عالمية",
      country_iran: "إيران",
      country_us: "أمريكا",
      country_ru: "روسيا",
      country_cn: "الصين",
      country_jp: "اليابان",
      country_kr: "كوريا الجنوبية",
      country_se: "السويد",
      country_ch: "سويسرا",
      country_fr: "فرنسا",
      country_gb: "المملكة المتحدة",
      country_au: "أستراليا",
      country_nz: "نيوزيلندا",
      country_sa: "السعودية",
      country_ae: "الإمارات",
      country_nl: "هولندا",
      country_de: "ألمانيا",

      sort_name: "الترتيب: الاسم",
      sort_cidrs: "الأكثر نطاقات",
      sort_domains: "الأكثر دومينات",
      results_n: "عُثر على {n} خدمة",
      empty_q: "لا نتائج — جرّب كلمة أخرى أو",
      empty_q_link: "أضف الخدمة بنفسك",

      status_official: "نطاقات رسمية",
      status_partial: "مشتق من ASN",
      status_domains_only: "دومينات فقط",

      crumb_home: "الرئيسية",
      blk_dom_t: "الدومينات",
      blk_dom_n: "{n} دومين",
      blk_dom_sub: "ما تتحدث معه الخدمة وعملاؤها فعلاً — الأنماط النجمية تغطي عائلات كاملة من المضيفين.",
      blk_net_t: "الشبكات ونطاقات CIDR",
      blk_net_n: "{n} شبكات",
      blk_net_sub: "النطاقات المنشورة، مصنّفة حسب المالك أو مجال الخدمة. ضعها في قواعد الجدار الناري أو QoS.",
      kind_official: "رسمي",
      kind_derived: "مشتق من ASN",
      kind_community: "من المجتمع",
      no_cidr: "لا تنشر هذه الخدمة نطاقات CIDR عامة. يمكنك المساعدة:",
      add_link: "أضف بياناتها",
      edit_link: "اقترح تصحيحاً",
      download_txt: "نزّل .txt",
      download_txt_note: "نطاق CIDR واحد في كل سطر (IPv4 أولاً ثم IPv6) — جاهز لـ ipset أو nftables أو أي جدار ناري.",
      copy_all_v4: "انسخ كل IPv4",
      copy_all_v6: "انسخ كل IPv6",
      net_n: "{n} نطاق",
      dom_cdn: "CDN",
      dom_service: "خدمة",
      dom_community: "من المجتمع",
      src_prefix: "المصدر:",
      updated_line: "آخر تحديث للبيانات: {d}",

      about_t: "حول ServiceNetDB",
      about_cards_t: "الخلاصة",
      about_c1_t: "ما هذا الموقع؟",
      about_c1_d: "قاعدة بيانات مفتوحة توثّق الشبكات التي تعمل عليها الخدمات الإلكترونية الشهيرة — وحدة الخدمات في مشروع HqNetMan لتحسين جودة الشبكة.",
      about_c2_t: "ماذا يمكنك أن تفعل هنا؟",
      about_c2_d: "اعثر على الخدمة، وشاهد دوميناتها ونطاقات خوادمها جنباً إلى جنب، وانسخها أو نزّلها لجدارك الناري أو QoS أو أدوات المراقبة.",
      about_c3_t: "من أين تأتي البيانات؟",
      about_c3_d: "فقط مما ينشره المزوّدون بأنفسهم — Google وAWS وAzure وMicrosoft 365 وCloudflare وTelegram وGitHub وOpenAI — إضافة إلى النطاقات التي يعلنها كل شبكة علناً (RIPEstat). والخدمات التي لا تنشر شيئاً موسومة بذلك.",
      about_c4_t: "كل شيء بيانات مفتوحة",
      about_c4_d: "قاعدة البيانات كلها JSON ونصوص بسيطة مع CORS مفتوح وبدون أي مفتاح — حرة لأي تطبيق أو سكربت أو نظام راوتر.",
      about_c5_t: "ساهم في نموّها",
      about_c5_d: "خدمة ناقصة أو مزوّد غيّر نطاقاته؟ أرسل مساهمة مجهولة في دقيقة — دون حساب — أو استخدم نموذج GitHub.",
      dev_t: "ملفات البيانات (للمطورين)",
      dev_p: "الموقع ثابت بالكامل، وهذه الملفات هي واجهته البرمجية بأكملها. يمكن لأي أداة قراءتها مباشرة (CORS مفتوح على GitHub Pages).",
      ftr_made: "ServiceNetDB — مشروع من HqNetMan؛ المزيد من أدوات الشبكة قادم.",
      ftr_data: "النطاقات من الملفات الرسمية لـ Google وAWS وAzure وMicrosoft 365 وCloudflare وTelegram وGitHub وOpenAI ·ASNs عبر RIPEstat",

      toast_copied: "تم النسخ ✓",
      load_fail: "فشل تحميل البيانات — أعد تحميل الصفحة.",
      service_missing: "هذه الخدمة ليست في قاعدة البيانات بعد.",
    },
  };

  const SUPPORTED = ["en", "fa", "ar"];
  const RTL = { fa: "rtl", ar: "rtl", en: "ltr" };
  const LOCALE = { en: "en-US", fa: "fa-IR", ar: "ar" };
  let lang = "en";

  function detect() {
    try {
      const saved = localStorage.getItem("gdb_lang");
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
    document.title = getDict("site_title");
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", getDict("site_desc"));
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = getDict(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = getDict(el.dataset.i18nPh); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", getDict(el.dataset.i18nAria)); });
    document.querySelectorAll(".lang-sw button").forEach((b) => {
      b.classList.toggle("on", b.dataset.lang === lang);
      b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false");
    });
  }

  function t(key, vars) {
    let s = getDict(key);
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
    return s;
  }

  function fmtDate(d, withTime) {
    const dd = d instanceof Date ? d : new Date(d);
    if (Number.isNaN(dd.getTime())) return "—";
    try {
      return withTime ? dd.toLocaleString(LOCALE[lang]) : dd.toLocaleDateString(LOCALE[lang]);
    } catch { return dd.toISOString().slice(0, 10); }
  }

  return {
    init() { lang = detect(); apply(); },
    t, fmtDate,
    set(l) {
      if (!SUPPORTED.includes(l)) l = "en";
      lang = l;
      try { localStorage.setItem("gdb_lang", l); } catch { /* ignore */ }
      apply();
      window.dispatchEvent(new CustomEvent("svc:lang"));
    },
    get lang() { return lang; },
  };
})();

window.I18N = I18N;
