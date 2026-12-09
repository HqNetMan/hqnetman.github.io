/* ============================================================
   DNSDB i18n — English (default) · فارسی · العربية
   Same engine & language key as the rest of HqNetMan:
   default English, auto-detects the browser language, RTL for fa/ar.
   ============================================================ */
"use strict";

const I18N = (() => {
  const DICTS = {
    /* ---------------------------------------------------------- EN */
    en: {
      site_title: "DNSDB — public DNS resolvers directory, by HqNetMan",
      site_desc: "A free, open directory of public DNS resolvers: Cloudflare, Google, Quad9, AdGuard and Iranian gaming DNS like Shecan, Radar, 403, Electro and Begzar — IPv4/IPv6, DoH/DoT endpoints and copy-ready lists. An HqNetMan project.",
      brand_sub: "an HqNetMan project",
      nav_home: "HqNetMan",
      nav_games: "Games",
      nav_services: "Services",
      nav_blocks: "Country blocks",
      nav_about: "About",
      btn_add: "Add a resolver",
      search_ph: "Search resolvers and IPs…",

      hero_kicker: "HqNetMan · public DNS directory",
      hero_html: 'Which <span class="hl">DNS</span> should your device ask?',
      hero_lead: "A free, open directory of public DNS resolvers — plain IPv4/IPv6, encrypted DoH/DoT endpoints and filter variants, with Iranian gaming DNS included. Copy-ready for phones, PCs, consoles and routers.",
      stat_resolvers: "resolvers",
      stat_ipv4: "IPv4 endpoints",
      stat_ipv6: "IPv6 endpoints",
      stat_encrypted: "DoH / DoT endpoints",
      stat_updated: "Updated {d}",

      feat1_t: "One global directory of DNS servers",
      feat1_d: "Cloudflare and Quad9 next to Shecan, Radar and 403 — with honest notes about who operates what and what it is good for.",
      feat2_t: "Plain and encrypted endpoints",
      feat2_d: "Every resolver lists its IPv4/IPv6 addresses plus its DoH and DoT endpoints — everything you need to configure any device.",
      feat3_t: "Copy and download ready-made",
      feat3_d: "Copy a single IP, copy all endpoints of a resolver, or grab the plain .txt list — one address per line, ready for any setup screen.",
      feat4_t: "Free JSON API",
      feat4_d: "Everything is plain static JSON with open CORS — the whole directory is free for any app, script or router firmware.",
      feat5_t: "Help it grow",
      feat5_d: "Is a resolver missing, or did an operator change addresses? Add it anonymously in a minute — no account needed.",

      mission_t: "Part of the HqNetMan toolkit",
      mission_d: "HqNetMan exists for one goal: helping you understand and improve your network quality. DNSDB covers resolvers; GameNetDB covers games; ServiceNetDB documents services; CountryBlocks lists per-country ranges — all open JSON.",
      mission_link: "HqNetMan home",

      filter_all: "All",
      filter_global: "Global",
      filter_iran: "Iranian",
      filter_gaming: "Gaming",
      filter_adblock: "Ad-blocking",
      filter_family: "Family-safe",
      filter_privacy: "Privacy",
      filter_encrypted: "Encrypted (DoH/DoT)",

      tag_privacy: "privacy",
      tag_no_logging: "no-logging",
      tag_dnssec: "DNSSEC",
      tag_anycast: "anycast",
      tag_gaming: "gaming",
      tag_encrypted: "encrypted",
      tag_malware_block: "malware block",
      tag_adblock: "ad-block",
      tag_family: "family",
      tag_sanctions: "sanctions bypass",

      region_global: "Global",
      region_iran: "Iran",
      region_community: "Community",

      sort_name: "Sort: name",
      sort_endpoints: "Most endpoints",
      results_n: "{n} resolvers found",
      empty_q: "Nothing found — try another term, or",
      empty_q_link: "add the resolver yourself",

      crumb_home: "Home",
      blk_primary_t: "Plain endpoints (port 53)",
      blk_primary_sub: "Classic DNS addresses — set them as primary/secondary DNS in Windows, Android, iOS, console network settings or your router.",
      blk_encrypted_t: "Encrypted endpoints",
      blk_encrypted_sub: "DNS-over-HTTPS and DNS-over-TLS — use them in browsers, modern Android (Private DNS) or dedicated clients.",
      blk_variants_t: "Filter variants",
      blk_variants_n: "{n} variants",
      blk_variants_sub: "Alternate endpoint sets from the same operator: ad-blocking, family-safe, malware-only…",
      no_variant: "This resolver has no filter variants.",
      blk_notes_t: "Notes & privacy",
      copy_all_v4: "Copy all IPv4",
      copy_all_v6: "Copy all IPv6",
      copy_all_enc: "Copy all encrypted",
      open_homepage: "Homepage",
      variant_col: "Variant",
      variant_ipv4: "IPv4",
      variant_ipv6: "IPv6",
      variant_enc: "Encrypted",
      edit_link: "Suggest a correction",
      src_prefix: "Source:",
      updated_line: "Data last updated: {d}",
      endpoints_n: "{n} endpoints",
      privacy_warn_iran: "Iranian resolvers operate under Iranian jurisdiction: queries can be logged. Use them for sanctions bypass and gaming latency — not for privacy.",
      privacy_warn_global: "Global resolvers belong to foreign companies; they see which domains you query. For strong privacy pick a no-logging resolver (Quad9, DNS.SB, AdGuard…).",

      about_t: "About DNSDB",
      about_cards_t: "The short version",
      about_c1_t: "What is this?",
      about_c1_d: "A free, open directory that documents the endpoints of public DNS resolvers — global services and Iranian gaming DNS together — part of HqNetMan, a project about improving network quality.",
      about_c2_t: "What can you do here?",
      about_c2_d: "Find a resolver, compare its plain and encrypted endpoints, and copy or download the addresses for any device: phone, PC, console or router.",
      about_c3_t: "Where does the data come from?",
      about_c3_d: "Each operator's own documentation, kept up to date by the build pipeline and the community. Iranian gaming DNS entries carry explicit privacy notes — they run inside Iran and are subject to its jurisdiction.",
      about_c4_t: "Everything is open data",
      about_c4_d: "The whole directory is plain JSON and plain text with open CORS and no key required — free for any app, script or router firmware.",
      about_c5_t: "Help it grow",
      about_c5_d: "Missing a resolver or an address changed? Send an anonymous submission in a minute — no account needed.",
      dev_t: "Data files (for developers)",
      dev_p: "The site is fully static — these files are the whole API. Any tool can fetch them directly (CORS is open on GitHub Pages).",
      ftr_made: "DNSDB — an HqNetMan project. More network tools are coming.",
      ftr_data: "Endpoints from official provider documentation · Iranian gaming DNS included with privacy notes",

      toast_copied: "Copied ✓",
      load_fail: "Loading the data failed — please refresh the page.",
      resolver_missing: "This resolver is not in the directory yet.",
    },

    /* ---------------------------------------------------------- FA */
    fa: {
      site_title: "DNSDB — راهنمای DNSهای عمومی، از HqNetMan",
      site_desc: "دیتابیسی آزاد و باز از DNSهای عمومی: Cloudflare، گوگل، Quad9، AdGuard و DNSهای گیمینگ ایرانی مثل شکن، رادار، ۴۰۳، الکترو و بگذر — نشانی‌های IPv4/IPv6، اندپوینت‌های DoH/DoT و لیست‌های آمادهٔ کپی. پروژه‌ای از HqNetMan.",
      brand_sub: "پروژه‌ای از HqNetMan",
      nav_home: "HqNetMan",
      nav_games: "بازی‌ها",
      nav_services: "سرویس‌ها",
      nav_blocks: "بازه‌های کشوری",
      nav_about: "درباره",
      btn_add: "افزودن DNS",
      search_ph: "جست‌وجوی DNSها و نشانی‌ها…",

      hero_kicker: "HqNetMan · راهنمای DNSهای عمومی",
      hero_html: 'دستگاه شما باید از <span class="hl">کدام DNS</span> بپرسد؟',
      hero_lead: "دیتابیسی آزاد و باز از DNSهای عمومی — نشانی‌های IPv4/IPv6، اندپوینت‌های رمزنگاری‌شدهٔ DoH/DoT و حالت‌های فیلترینگ، همراه با DNSهای گیمینگ ایرانی. آمادهٔ کپی برای موبایل، کامپیوتر، کنسول و مودم.",
      stat_resolvers: "DNS",
      stat_ipv4: "نشانی IPv4",
      stat_ipv6: "نشانی IPv6",
      stat_encrypted: "اندپوینت DoH / DoT",
      stat_updated: "به‌روزرسانی: {d}",

      feat1_t: "یک فهرست جهانی از سرورهای DNS",
      feat1_d: "Cloudflare و Quad9 در کنار شکن، رادار و ۴۰۳ — با یادداشت‌های صادقانه دربارهٔ اپراتور هر سرویس و کاربرد درستش.",
      feat2_t: "اندپوینت ساده و رمزنگاری‌شده",
      feat2_d: "برای هر DNS، نشانی‌های IPv4/IPv6 و اندپوینت‌های DoH و DoT هر دو فهرست شده‌اند — هر چیزی که برای تنظیم هر دستگاهی لازم دارید.",
      feat3_t: "کپی و دانلود آماده",
      feat3_d: "یک نشانی را کپی کنید، همهٔ اندپوینت‌های یک DNS را با یک کلیک بردارید، یا فایل متنی سادهٔ .txt را بگیرید — هر خط یک نشانی، آمادهٔ هر صفحهٔ تنظیمات.",
      feat4_t: "API رایگان JSON",
      feat4_d: "همه‌چیز JSON و متن سادهٔ استاتیک با CORS باز است — کل دیتابیس آزاد برای هر اپلیکیشن، اسکریپت یا فرم‌ور روتر.",
      feat5_t: "به رشدش کمک کنید",
      feat5_d: "DNSی جا افتاده یا اپراتوری نشانی‌هایش را عوض کرده؟ در یک دقیقه ناشناس ثبتش کنید — بدون نیاز به حساب.",

      mission_t: "بخشی از مجموعهٔ ابزارهای HqNetMan",
      mission_d: "HqNetMan برای یک هدف ساخته شده: کمک به شناخت و بهبود کیفیت شبکهٔ شما. DNSDB حالت‌های DNS را پوشش می‌دهد؛ GameNetDB بازی‌ها را؛ ServiceNetDB سرویس‌ها را؛ CountryBlocks بازه‌های هر کشور را — همه JSON باز.",
      mission_link: "خانهٔ HqNetMan",

      filter_all: "همه",
      filter_global: "خارجی",
      filter_iran: "ایرانی",
      filter_gaming: "گیمینگ",
      filter_adblock: "حذف تبلیغات",
      filter_family: "خانواده",
      filter_privacy: "حریم خصوصی",
      filter_encrypted: "رمزنگاری‌شده (DoH/DoT)",

      tag_privacy: "حریم خصوصی",
      tag_no_logging: "بدون لاگ",
      tag_dnssec: "DNSSEC",
      tag_anycast: "anycast",
      tag_gaming: "گیمینگ",
      tag_encrypted: "رمزنگاری‌شده",
      tag_malware_block: "مقابل بدافزار",
      tag_adblock: "حذف تبلیغ",
      tag_family: "خانواده",
      tag_sanctions: "رفع تحریم",

      region_global: "خارجی",
      region_iran: "ایران",
      region_community: "جامعه",

      sort_name: "مرتب‌سازی: نام",
      sort_endpoints: "بیشترین اندپوینت",
      results_n: "{n} DNS یافت شد",
      empty_q: "چیزی یافت نشد — عبارت دیگری را امتحان کنید یا",
      empty_q_link: "خودتان DNS را اضافه کنید",

      crumb_home: "خانه",
      blk_primary_t: "اندپوینت‌های ساده (پورت ۵۳)",
      blk_primary_sub: "نشانی‌های کلاسیک DNS — در تنظیمات شبکهٔ ویندوز، اندروید، iOS، کنسول یا مودم به‌عنوان DNS اصلی و دوم بگذارید.",
      blk_encrypted_t: "اندپوینت‌های رمزنگاری‌شده",
      blk_encrypted_sub: "DNS-over-HTTPS و DNS-over-TLS — در مرورگرها، اندرویدهای جدید (DNS خصوصی) یا کلاینت‌های اختصاصی استفاده کنید.",
      blk_variants_t: "حالت‌های فیلترینگ",
      blk_variants_n: "{n} حالت",
      blk_variants_sub: "مجموعه‌های نشانی جایگزین از همان اپراتور: حذف تبلیغات، مناسب خانواده، فقط بدافزار…",
      no_variant: "این DNS حالت فیلترینگ جایگزین ندارد.",
      blk_notes_t: "یادداشت و حریم خصوصی",
      copy_all_v4: "کپی همهٔ IPv4",
      copy_all_v6: "کپی همهٔ IPv6",
      copy_all_enc: "کپی همهٔ رمزنگاری‌شده‌ها",
      open_homepage: "صفحهٔ رسمی",
      variant_col: "حالت",
      variant_ipv4: "IPv4",
      variant_ipv6: "IPv6",
      variant_enc: "رمزنگاری‌شده",
      edit_link: "پیشنهاد اصلاح",
      src_prefix: "منبع:",
      updated_line: "آخرین به‌روزرسانی داده‌ها: {d}",
      endpoints_n: "{n} اندپوینت",
      privacy_warn_iran: "DNSهای ایرانی زیر قواعد حکومت ایران کار می‌کنند و درخواست‌ها ممکن است لاگ شود. برای رفع تحریم و کاهش پینگ خوب‌اند — برای حریم خصوصی نه.",
      privacy_warn_global: "DNSهای خارجی متعلق به شرکت‌های خارجی‌اند و دامنه‌های درخواستی شما را می‌بینند. برای حریم خصوصی بیشتر، سراغ DNSهای بدون لاگ بروید (Quad9، DNS.SB، AdGuard…).",

      about_t: "دربارهٔ DNSDB",
      about_cards_t: "خلاصه",
      about_c1_t: "این چیست؟",
      about_c1_d: "دیتابیسی آزاد و باز که اندپوینت‌های DNSهای عمومی را مستند می‌کند — سرویس‌های جهانی و DNSهای گیمینگ ایرانی، کنار هم — ماژول DNS در HqNetMan؛ پروژه‌ای برای بهبود کیفیت شبکه.",
      about_c2_t: "اینجا چه کار می‌توانید بکنید؟",
      about_c2_d: "DNS موردنظر را پیدا کنید؛ اندپوینت‌های ساده و رمزنگاری‌شده‌اش را مقایسه کنید؛ و نشانی‌ها را برای هر دستگاهی — موبایل، کامپیوتر، کنسول یا مودم — کپی یا دانلود کنید.",
      about_c3_t: "داده‌ها از کجا می‌آیند؟",
      about_c3_d: "از مستندات رسمی خود هر اپراتور که بیلد خودکار و جامعه آن‌ها را به‌روز نگه می‌دارد. مدخل DNSهای گیمینگ ایرانی یادداشت حریم خصوصی صریح دارند — داخل ایران اجرا می‌شوند و تابع قواعد آن‌جایند.",
      about_c4_t: "همه‌چیز دادهٔ باز است",
      about_c4_d: "کل دیتابیس JSON و متن ساده با CORS باز است و به کلید هم نیازی ندارد — آزاد برای هر اپلیکیشن، اسکریپت یا فرم‌ور روتر.",
      about_c5_t: "به رشدش کمک کنید",
      about_c5_d: "DNSی جا افتاده یا نشانی‌ای عوض شده؟ در یک دقیقه ثبت ناشناس بفرستید — بدون نیاز به حساب.",
      dev_t: "فایل‌های داده (برای توسعه‌دهندگان)",
      dev_p: "سایت کاملاً استاتیک است و همین فایل‌ها، کل API آن هستند. هر ابزاری می‌تواند مستقیم آن‌ها را بخواند (CORS روی GitHub Pages باز است).",
      ftr_made: "DNSDB — پروژه‌ای از HqNetMan؛ ابزارهای شبکهٔ بیشتری در راه‌اند.",
      ftr_data: "اندپوینت‌ها از مستندات رسمی اپراتورها · DNSهای گیمینگ ایرانی همراه با یادداشت حریم خصوصی",

      toast_copied: "کپی شد ✓",
      load_fail: "بارگذاری داده‌ها ناموفق بود — لطفاً صفحه را دوباره باز کنید.",
      resolver_missing: "این DNS هنوز در دیتابیس نیست.",
    },

    /* ---------------------------------------------------------- AR */
    ar: {
      site_title: "DNSDB — دليل خوادم DNS العامة، من HqNetMan",
      site_desc: "دليل مفتوح ومجاني لخوادم DNS العامة: Cloudflare وGoogle وQuad9 وAdGuard وخدمات DNS الإيرانية للألعاب مثل Shecan وRadar و403 وElectro وBegzar — عناوين IPv4/IPv6 ونقاط DoH/DoT وقوائم جاهزة للنسخ. مشروع من HqNetMan.",
      brand_sub: "مشروع من HqNetMan",
      nav_home: "HqNetMan",
      nav_games: "الألعاب",
      nav_services: "الخدمات",
      nav_blocks: "نطاقات الدول",
      nav_about: "حول الموقع",
      btn_add: "أضف خادم DNS",
      search_ph: "ابحث في خوادم DNS والعناوين…",

      hero_kicker: "HqNetMan · دليل DNS العامة",
      hero_html: 'من <span class="hl">أي DNS</span> يستفسر جهازك؟',
      hero_lead: "دليل مفتوح ومجاني لخوادم DNS العامة — عناوين IPv4/IPv6 ونقاط DoH/DoT المشفّرة ووضعيات الفلترة، مع خدمات DNS الإيرانية للألعاب. جاهز للنسخ إلى الهاتف والحاسوب والكونسول والموجّه.",
      stat_resolvers: "خادم DNS",
      stat_ipv4: "عنوان IPv4",
      stat_ipv6: "عنوان IPv6",
      stat_encrypted: "نقطة DoH / DoT",
      stat_updated: "آخر تحديث: {d}",

      feat1_t: "دليل عالمي واحد لخوادم DNS",
      feat1_d: "Cloudflare وQuad9 بجانب Shecan وRadar و403 — مع ملاحظات صادقة عن مشغّل كل خدمة واستخدامها الصحيح.",
      feat2_t: "نقاط عادية ومشفّرة",
      feat2_d: "يسرد كل خادم عناوينه IPv4/IPv6 مع نقاط DoH وDoT — كل ما تحتاجه لضبط أي جهاز.",
      feat3_t: "نسخ وتنزيل جاهزان",
      feat3_d: "انسخ عنواناً واحداً، أو انسخ كل نقاط الخادم بنقرة واحدة، أو نزّل ملف النص العادي .txt — عنوان في كل سطر، جاهز لأي شاشة إعدادات.",
      feat4_t: "واجهة JSON مجانية",
      feat4_d: "كل شيء ملفات JSON ونصوص ثابتة مع CORS مفتوح — الدليل كله حر لأي تطبيق أو سكربت أو نظام راوتر.",
      feat5_t: "ساهم في نموّه",
      feat5_d: "خادم DNS ناقص أو مشغّل غيّر عناوينه؟ أضفه مجهولاً في دقيقة واحدة — دون الحاجة إلى حساب.",

      mission_t: "جزء من مجموعة أدوات HqNetMan",
      mission_d: "وُجد HqNetMan لهدف واحد: مساعدتك على فهم جودة شبكتك وتحسينها. DNSDB يغطي خوادم DNS، وGameNetDB يغطي الألعاب، وServiceNetDB يوثّق الخدمات، وCountryBlocks يوفّر نطاقات كل دولة — كلها JSON مفتوح.",
      mission_link: "الصفحة الرئيسية لـ HqNetMan",

      filter_all: "الكل",
      filter_global: "عالمية",
      filter_iran: "إيرانية",
      filter_gaming: "الألعاب",
      filter_adblock: "حجب الإعلانات",
      filter_family: "للعائلة",
      filter_privacy: "الخصوصية",
      filter_encrypted: "مشفّرة (DoH/DoT)",

      tag_privacy: "خصوصية",
      tag_no_logging: "بلا سجلّات",
      tag_dnssec: "DNSSEC",
      tag_anycast: "anycast",
      tag_gaming: "الألعاب",
      tag_encrypted: "مشفّر",
      tag_malware_block: "ضد البرمجيات الخبيثة",
      tag_adblock: "حجب الإعلانات",
      tag_family: "للعائلة",
      tag_sanctions: "تجاوز الحظر",

      region_global: "عالمي",
      region_iran: "إيران",
      region_community: "من المجتمع",

      sort_name: "الترتيب: الاسم",
      sort_endpoints: "الأكثر نقاطاً",
      results_n: "عُثر على {n} خادم DNS",
      empty_q: "لا نتائج — جرّب كلمة أخرى أو",
      empty_q_link: "أضف الخادم بنفسك",

      crumb_home: "الرئيسية",
      blk_primary_t: "النقاط العادية (المنفذ 53)",
      blk_primary_sub: "عناوين DNS الكلاسيكية — اجعلها أساسية وثانوية في إعدادات الشبكة على ويندوز وأندرويد وiOS أو الكونسول أو الموجّه.",
      blk_encrypted_t: "النقاط المشفّرة",
      blk_encrypted_sub: "DNS-over-HTTPS وDNS-over-TLS — استخدمها في المتصفحات أو أندرويد الحديث (DNS خاص) أو عملاء مخصصين.",
      blk_variants_t: "وضعيات الفلترة",
      blk_variants_n: "{n} وضعية",
      blk_variants_sub: "مجموعات عناوين بديلة من المشغّل نفسه: حجب الإعلانات، مناسبة للعائلة، ضد البرمجيات الخبيثة فقط…",
      no_variant: "لا توجد وضعيات فلترة بديلة لهذا الخادم.",
      blk_notes_t: "ملاحظات وخصوصية",
      copy_all_v4: "انسخ كل IPv4",
      copy_all_v6: "انسخ كل IPv6",
      copy_all_enc: "انسخ كل النقاط المشفّرة",
      open_homepage: "الموقع الرسمي",
      variant_col: "الوضعية",
      variant_ipv4: "IPv4",
      variant_ipv6: "IPv6",
      variant_enc: "مشفّرة",
      edit_link: "اقترح تصحيحاً",
      src_prefix: "المصدر:",
      updated_line: "آخر تحديث للبيانات: {d}",
      endpoints_n: "{n} نقطة",
      privacy_warn_iran: "خوادم DNS الإيرانية تعمل تحت سلطة إيران وقد تُسجَّل الاستفسارات. ممتازة لتجاوز الحظر وتقليل زمن الاستجابة — لا للخصوصية.",
      privacy_warn_global: "الخوادم العالمية مملوكة لشركات أجنبية وترى النطاقات التي تستفسر عنها. لخصوصية أقوى اختر خادماً بلا سجلّات (Quad9 أو DNS.SB أو AdGuard…).",

      about_t: "حول DNSDB",
      about_cards_t: "الملخص",
      about_c1_t: "ما هذا؟",
      about_c1_d: "دليل مفتوح ومجاني يوثّق نقاط خوادم DNS العامة — الخدمات العالمية وخدمات DNS الإيرانية للألعاب معاً — وحدة DNS ضمن HqNetMan؛ مشروع لتحسين جودة الشبكة.",
      about_c2_t: "ماذا يمكنك أن تفعل هنا؟",
      about_c2_d: "اعثر على الخادم، قارن نقاطه العادية والمشفّرة، وانسخ العناوين أو نزّلها لأي جهاز: هاتف أو حاسوب أو كونسول أو موجّه.",
      about_c3_t: "من أين تأتي البيانات؟",
      about_c3_d: "من توثيق كل مشغّل نفسه، ويحدّثها خط البناء والمجتمع باستمرار. مدخلات خدمات DNS الإيرانية تحمل ملاحظات خصوصية صريحة — فهي تعمل داخل إيران وتخضع لسلطتها.",
      about_c4_t: "كل شيء بيانات مفتوحة",
      about_c4_d: "الدليل كله JSON ونص عادي مع CORS مفتوح ودون أي مفتاح — حر لأي تطبيق أو سكربت أو نظام راوتر.",
      about_c5_t: "ساهم في نموّه",
      about_c5_d: "خادم ناقص أو عنوان تغيّر؟ أرسل مساهمة مجهولة في دقيقة — دون حساب.",
      dev_t: "ملفات البيانات (للمطورين)",
      dev_p: "الموقع ثابت بالكامل — هذه الملفات هي الواجهة كلها. يمكن لأي أداة قراءتها مباشرة (CORS مفتوح على GitHub Pages).",
      ftr_made: "DNSDB — مشروع من HqNetMan؛ المزيد من أدوات الشبكة قادم.",
      ftr_data: "النقاط من توثيق المشغّلين الرسمي · خدمات DNS الإيرانية للألعاب مع ملاحظات الخصوصية",

      toast_copied: "تم النسخ ✓",
      load_fail: "فشل تحميل البيانات — يرجى تحديث الصفحة.",
      resolver_missing: "هذا الخادم ليس في الدليل بعد.",
    },
  };

  const SUPPORTED = ["en", "fa", "ar"];
  const RTL = { fa: "rtl", ar: "rtl", en: "ltr" };
  const KEY = "gdb_lang"; // shared with the rest of HqNetMan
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

  function fmt(str, vars) {
    return String(str || "").replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] !== undefined ? vars[k] : `{${k}}`));
  }

  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(lang === "fa" ? "fa-IR" : lang === "ar" ? "ar" : "en-US",
        { year: "numeric", month: "short", day: "numeric" });
    } catch { return iso || ""; }
  }

  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL[lang];
    document.title = getDict("site_title");
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", getDict("site_desc"));
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = getDict(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = getDict(el.dataset.i18nPh); });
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
      window.dispatchEvent(new CustomEvent("dns:lang"));
    },
    t(key, vars) { return fmt(getDict(key), vars); },
    fmtDate,
    lang: () => lang,
  };
})();

I18N.init();
