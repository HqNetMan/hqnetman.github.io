/* ============================================================
   CountryBlocks i18n — English (default) · فارسی · العربية
   Same engine & language key as the rest of HqNetMan.
   ============================================================ */
"use strict";

const I18N = (() => {
  const DICTS = {
    /* ---------------------------------------------------------- EN */
    en: {
      site_title: "CountryBlocks — per-country IP/CIDR lists, by HqNetMan",
      site_desc: "Free, daily-updated IP/CIDR lists for every country, derived straight from the five RIR delegated statistics files — plain .txt (one CIDR per line), JSON and FireHOL netset. An HqNetMan project.",
      brand_sub: "an HqNetMan project",
      nav_home: "HqNetMan",
      nav_games: "Games",
      nav_services: "Services",
      nav_dns: "DNS",
      nav_about: "About",
      btn_report: "Report a fix",
      report_link: "Something wrong with these ranges?",
      search_ph: "Search a country or code…",

      hero_kicker: "HqNetMan · country IP blocks",
      hero_html: 'Every country, <span class="hl">every CIDR</span>, ready to use.',
      hero_lead: "Per-country IP ranges derived straight from the five regional registries' daily files — the newest and most authoritative source there is — saved in several formats, including plain .txt with one CIDR per line.",
      stat_countries: "countries",
      stat_cidr4: "IPv4 CIDRs",
      stat_cidr6: "IPv6 CIDRs",
      stat_updated: "Updated {d}",

      feat1_t: "Straight from the registries",
      feat1_d: "Built daily from the delegated-extended files of APNIC, RIPE NCC, ARIN, LACNIC and AFRINIC — the same records every serious geo tool starts from. No middlemen, no stale mirrors.",
      feat2_t: "One CIDR per line — .txt first",
      feat2_d: "Every country ships as plain text: ipv4.txt, ipv6.txt and combined.txt — sorted, merged, copy-ready for ipset, nftables, pfSense or any firewall.",
      feat3_t: "Many formats",
      feat3_d: "Besides .txt: structured JSON for programs and a FireHOL-compatible netset — pick whichever your tooling speaks.",
      feat4_t: "Always fresh",
      feat4_d: "The registries update their files every day; our pipeline rebuilds daily and caches smartly, so ranges never go stale.",
      feat5_t: "Use it carefully",
      feat5_d: "Ranges show where space is delegated, not where users sit — great for routing, filtering and analytics; treat geo-blocking with care.",

      mission_t: "Part of the HqNetMan toolkit",
      mission_d: "HqNetMan exists for one goal: helping you understand and improve your network quality. CountryBlocks covers country ranges; GameNetDB covers games; ServiceNetDB covers everyday services — all open data.",
      mission_link: "HqNetMan home",

      sort_name: "Sort: name",
      sort_cidrs: "Most ranges",
      results_n: "{n} countries found",
      empty_q: "No country matches — try the ISO code (e.g. IR, DE, US).",

      crumb_home: "Home",
      count_v4: "IPv4 ranges",
      count_v6: "IPv6 ranges",
      updated_line: "Built: {d}",

      fmt_t: "Download formats",
      fmt_sub: "All files are plain text or JSON, served statically — no key, no rate limit.",
      fmt_txt_v4: "ipv4.txt",
      fmt_txt_v4_d: "one IPv4 CIDR per line — the classic country block list",
      fmt_txt_v6: "ipv6.txt",
      fmt_txt_v6_d: "one IPv6 CIDR per line",
      fmt_txt_all: "combined.txt",
      fmt_txt_all_d: "IPv4 + IPv6 in one file, sorted",
      fmt_netset: "ipv4.netset",
      fmt_netset_d: "FireHOL-compatible netset for ipsets and firehol configs",
      fmt_json: "blocks.json",
      fmt_json_d: "structured JSON (counts + full lists) for programs",
      fmt_download: "Download",
      fmt_copy: "Copy",
      preview_t: "Preview",
      preview_sub: "First lines of {f} — full lists are in the files above.",
      usage_t: "How to use these lists",
      usage1_c: "# iptables / ipset (Linux)",
      usage1_s: "ipset create cn hash:net family inet",
      usage1_l: "curl -s …/ipv4.txt | while read c; do ipset add cn \"$c\"; done",
      usage2_c: "# nftables (Linux)",
      usage2_s: "nft add set inet filter cn \\{ type ipv4_addr; flags interval; \\}",
      usage2_l: "curl -s …/ipv4.txt | nft add element inet filter cn",
      usage3_c: "# pfSense / OPNsense",
      usage3_p: "Firewall → Aliases → import the .txt file (one CIDR per line).",
      usage4_c: "# MikroTik RouterOS",
      usage4_p: "Import as a address-list script, or point a firewall rule at the list.",
      big_list_note: "This list is large ({n} ranges) — download the file instead of copying everything.",
      src_t: "Where the data comes from",
      src_p: "Every range here was extracted from the five RIR \"delegated-extended\" statistics files, which the registries regenerate daily. Only allocated and assigned space is included; overlapping space is merged. These files are published for Internet operational and research use — please attribute the registries.",
      about_t: "About CountryBlocks",
      about_cards_t: "The short version",
      about_c1_t: "What is this?",
      about_c1_d: "A free, open collection of per-country IP/CIDR lists, derived daily from the five regional internet registries — the country module of HqNetMan, a project about improving network quality.",
      about_c2_t: "What can you do here?",
      about_c2_d: "Find any country, preview its ranges and download them in the format your firewall or script needs — plain .txt, JSON or netset.",
      about_c3_t: "How fresh is the data?",
      about_c3_d: "The registries publish their delegation files every day; the pipeline rebuilds daily. Each generated file carries its own build date.",
      about_c4_t: "Everything is open data",
      about_c4_d: "Every list is a static file with open CORS and no key — free for any app, script or router firmware.",
      about_c5_t: "A word of caution",
      about_c5_d: "Country ranges show where IP space is registered, not where it is used. Perfect for routing and filtering rules; be careful with geo-blocking real users.",
      dev_t: "Data files (for developers)",
      dev_p: "The site is fully static — these files are the whole API. Any tool can fetch them directly (CORS is open on GitHub Pages).",
      ftr_made: "CountryBlocks — an HqNetMan project. More network tools are coming.",
      ftr_data: "Derived daily from the delegated statistics of APNIC · RIPE NCC · ARIN · LACNIC · AFRINIC",

      toast_copied: "Copied ✓",
      load_fail: "Loading the data failed — please refresh the page.",
      country_missing: "This country is not in the dataset.",
    },

    /* ---------------------------------------------------------- FA */
    fa: {
      site_title: "CountryBlocks — لیست IP/CIDR هر کشور، از HqNetMan",
      site_desc: "لیست‌های آزاد و روزانهٔ IP/CIDR برای همهٔ کشورها، مستقیم از فایل‌های آمار پنج رجیستری منطقه‌ای — متنی سادهٔ .txt (هر خط یک CIDR)، JSON و netset سازگار با FireHOL. پروژه‌ای از HqNetMan.",
      brand_sub: "پروژه‌ای از HqNetMan",
      nav_home: "HqNetMan",
      nav_games: "بازی‌ها",
      nav_services: "سرویس‌ها",
      nav_dns: "DNS",
      nav_about: "درباره",
      btn_report: "گزارش اصلاح",
      report_link: "در این بازه‌ها اشتباهی هست؟",
      search_ph: "جست‌وجوی کشور یا کد…",

      hero_kicker: "HqNetMan · بازه‌های IP کشورها",
      hero_html: 'هر کشور، <span class="hl">همهٔ بازه‌ها</span>، آمادهٔ استفاده.',
      hero_lead: "بازه‌های IP هر کشور، مستقیم از فایل‌های روزانهٔ پنج رجیستری منطقه‌ای استخراج می‌شود — تازه‌ترین و معتبرترین منبع موجود — و در چند قالب ذخیره می‌شود؛ از جمله متنی سادهٔ .txt با هر خط یک بازهٔ CIDR.",
      stat_countries: "کشور",
      stat_cidr4: "بازهٔ IPv4",
      stat_cidr6: "بازهٔ IPv6",
      stat_updated: "به‌روزرسانی: {d}",

      feat1_t: "مستقیم از رجیستری‌ها",
      feat1_d: "هر روز از فایل‌های delegated-extended پنج رجیستری ساخته می‌شود — APNIC، RIPE NCC، ARIN، LACNIC و AFRINIC — همان رکوردهایی که هر ابزار جدی از آن‌ها شروع می‌کند. بدون واسطه، بدون آینه‌های کهنه.",
      feat2_t: "هر خط یک CIDR — اول .txt",
      feat2_d: "هر کشور به‌صورت متن ساده ارائه می‌شود: ipv4.txt و ipv6.txt و combined.txt — مرتب‌شده و ادغام‌شده، آمادهٔ ipset، nftables، pfSense یا هر فایروال دیگری.",
      feat3_t: "چند قالب مختلف",
      feat3_d: "کنار .txt: فایل JSON ساخت‌یافته برای برنامه‌ها و netset سازگار با FireHOL — هر قالبی که ابزار شما می‌فهمد.",
      feat4_t: "همیشه تازه",
      feat4_d: "رجیستری‌ها فایل‌هایشان را هر روز به‌روز می‌کنند؛ پایپ‌لاین ما روزانه بیلد می‌گیرد و هوشمندانه کش می‌کند، پس بازه‌ها کهنه نمی‌شوند.",
      feat5_t: "با دقت استفاده کنید",
      feat5_d: "بازه‌ها نشان می‌دهند فضا به کجا واگذار شده، نه اینکه کاربران کجا هستند — برای مسیریابی، فیلترینگ و تحلیل عالی‌اند؛ اما بلاک‌کردن جغرافیایی را با احتیاط انجام دهید.",

      mission_t: "بخشی از مجموعهٔ ابزارهای HqNetMan",
      mission_d: "HqNetMan برای یک هدف ساخته شده: کمک به شناخت و بهبود کیفیت شبکهٔ شما. CountryBlocks بازه‌های کشورها را می‌دهد؛ GameNetDB بازی‌ها را پوشش می‌دهد؛ ServiceNetDB سرویس‌های روزمره را — همه دادهٔ باز.",
      mission_link: "خانهٔ HqNetMan",

      sort_name: "مرتب‌سازی: نام",
      sort_cidrs: "بیشترین بازه",
      results_n: "{n} کشور یافت شد",
      empty_q: "کشوری پیدا نشد — کد ISO را امتحان کنید (مثلاً IR، DE، US).",

      crumb_home: "خانه",
      count_v4: "بازهٔ IPv4",
      count_v6: "بازهٔ IPv6",
      updated_line: "بیلد: {d}",

      fmt_t: "قالب‌های دانلود",
      fmt_sub: "همهٔ فایل‌ها متن ساده یا JSON و به‌صورت استاتیک ارائه می‌شوند — بدون کلید، بدون محدودیت.",
      fmt_txt_v4: "ipv4.txt",
      fmt_txt_v4_d: "هر خط یک بازهٔ IPv4 — همان لیست کلاسیک بازه‌های کشور",
      fmt_txt_v6: "ipv6.txt",
      fmt_txt_v6_d: "هر خط یک بازهٔ IPv6",
      fmt_txt_all: "combined.txt",
      fmt_txt_all_d: "IPv4 + IPv6 در یک فایل، مرتب‌شده",
      fmt_netset: "ipv4.netset",
      fmt_netset_d: "netset سازگار با FireHOL برای ipset و تنظیمات firehol",
      fmt_json: "blocks.json",
      fmt_json_d: "JSON ساخت‌یافته (شمارش + لیست کامل) برای برنامه‌ها",
      fmt_download: "دانلود",
      fmt_copy: "کپی",
      preview_t: "پیش‌نمایش",
      preview_sub: "چند خط اول {f} — لیست کامل در فایل‌های بالاست.",
      usage_t: "این لیست‌ها را چطور استفاده کنیم",
      usage1_c: "# iptables / ipset (لینوکس)",
      usage1_s: "ipset create cn hash:net family inet",
      usage1_l: "curl -s …/ipv4.txt | while read c; do ipset add cn \"$c\"; done",
      usage2_c: "# nftables (لینوکس)",
      usage2_s: "nft add set inet filter cn \\{ type ipv4_addr; flags interval; \\}",
      usage2_l: "curl -s …/ipv4.txt | nft add element inet filter cn",
      usage3_c: "# pfSense / OPNsense",
      usage3_p: "Firewall → Aliases → فایل .txt را ایمپورت کنید (هر خط یک بازه).",
      usage4_c: "# میکروتیک RouterOS",
      usage4_p: "به‌صورت address-list ایمپورت کنید یا قانون فایروال را به لیست اشاره دهید.",
      big_list_note: "این لیست بزرگ است ({n} بازه) — به‌جای کپی‌کردن همه‌چیز، فایل را دانلود کنید.",
      src_t: "داده‌ها از کجا می‌آیند",
      src_p: "هر بازهٔ اینجا از پنج فایل آمار \"delegated-extended\" رجیستری‌ها استخراج شده که هر روز توسط خود رجیستری‌ها بازتولید می‌شوند. فقط فضای allocated و assigned آورده شده و فضاهای هم‌پوشان ادغام شده‌اند. این فایل‌ها برای کاربردهای عملیاتی و پژوهشی اینترنت منتشر می‌شوند — لطفاً به رجیستری‌ها ارجاع دهید.",
      about_t: "دربارهٔ CountryBlocks",
      about_cards_t: "خلاصه",
      about_c1_t: "این چیست؟",
      about_c1_d: "مجموعه‌ای آزاد و باز از لیست‌های IP/CIDR هر کشور که روزانه از پنج رجیستری منطقه‌ای ساخته می‌شود — ماژول کشورهای HqNetMan؛ پروژه‌ای برای بهبود کیفیت شبکه.",
      about_c2_t: "اینجا چه کار می‌توانید بکنید؟",
      about_c2_d: "هر کشوری را پیدا کنید، بازه‌هایش را ببینید و در قالبی که فایروال یا اسکریپت شما می‌خواهد دانلود کنید — متنی ساده، JSON یا netset.",
      about_c3_t: "داده‌ها چقدر تازه‌اند؟",
      about_c3_d: "رجیستری‌ها هر روز فایل‌های واگذاری را منتشر می‌کنند و پایپ‌لاین ما روزانه بیلد می‌گیرد. هر فایل تولیدشده، تاریخ بیلد خودش را دارد.",
      about_c4_t: "همه‌چیز دادهٔ باز است",
      about_c4_d: "هر لیست یک فایل استاتیک با CORS باز و بدون کلید است — آزاد برای هر اپلیکیشن، اسکریپت یا فرم‌ور روتر.",
      about_c5_t: "یک هشدار",
      about_c5_d: "بازه‌های کشوری نشان می‌دهند فضا کجا ثبت شده، نه کجا استفاده می‌شود. برای قواعد مسیریابی و فیلترینگ عالی‌اند؛ اما در بلاک‌کردن جغرافیایی کاربران واقعی محتاط باشید.",
      dev_t: "فایل‌های داده (برای توسعه‌دهندگان)",
      dev_p: "سایت کاملاً استاتیک است و همین فایل‌ها، کل API آن هستند. هر ابزاری می‌تواند مستقیم آن‌ها را بخواند (CORS روی GitHub Pages باز است).",
      ftr_made: "CountryBlocks — پروژه‌ای از HqNetMan؛ ابزارهای شبکهٔ بیشتری در راه‌اند.",
      ftr_data: "استخراج روزانه از آمار واگذاری APNIC · RIPE NCC · ARIN · LACNIC · AFRINIC",

      toast_copied: "کپی شد ✓",
      load_fail: "بارگذاری داده‌ها ناموفق بود — لطفاً صفحه را دوباره باز کنید.",
      country_missing: "این کشور در داده‌ها نیست.",
    },

    /* ---------------------------------------------------------- AR */
    ar: {
      site_title: "CountryBlocks — قوائم IP/CIDR لكل دولة، من HqNetMan",
      site_desc: "قوائم IP/CIDR مفتوحة ومحدّثة يومياً لكل دولة، مستخرجة مباشرة من ملفات إحصاءات السجلات الخمسة — نص عادي .txt (نطاق CIDR في كل سطر) وJSON وnetset متوافقة مع FireHOL. مشروع من HqNetMan.",
      brand_sub: "مشروع من HqNetMan",
      nav_home: "HqNetMan",
      nav_games: "الألعاب",
      nav_services: "الخدمات",
      nav_dns: "DNS",
      nav_about: "حول الموقع",
      btn_report: "إبلاغ عن تصحيح",
      report_link: "هل هناك خطأ في هذه النطاقات؟",
      search_ph: "ابحث عن دولة أو رمز…",

      hero_kicker: "HqNetMan · نطاقات الدول",
      hero_html: 'كل دولة، <span class="hl">كل النطاقات</span>، جاهزة للاستخدام.',
      hero_lead: "نطاقات IP لكل دولة مستخرجة مباشرة من الملفات اليومية للسجلات الخمس — أحدث المصادر وأكثرها موثوقية — ومحفوظة بعدة صيغ، بينها النص العادي .txt بنطاق CIDR واحد في كل سطر.",
      stat_countries: "دولة",
      stat_cidr4: "نطاق IPv4",
      stat_cidr6: "نطاق IPv6",
      stat_updated: "آخر تحديث: {d}",

      feat1_t: "مباشرة من السجلات",
      feat1_d: "يُبنى يومياً من ملفات delegated-extended الخمسة — APNIC وRIPE NCC وARIN وLACNIC وAFRINIC — وهي نفس السجلات التي تبدأ منها كل الأدوات الجادة. بلا وسطاء ولا مرايا قديمة.",
      feat2_t: "نطاق في كل سطر — .txt أولاً",
      feat2_d: "كل دولة تُشحن كنص عادي: ipv4.txt وipv6.txt وcombined.txt — مرتّبة ومدموجة وجاهزة لـ ipset أو nftables أو pfSense أو أي جدار ناري.",
      feat3_t: "صيغ متعددة",
      feat3_d: "إلى جانب .txt: ملف JSON منظّم للبرامج وnetset متوافقة مع FireHOL — اختر الصيغة التي تفهمها أدواتك.",
      feat4_t: "طازجة دائماً",
      feat4_d: "السجلات تُحدّث ملفاتها كل يوم، وخط المعالجة لدينا يعيد البناء يومياً ويخزّن بذكاء — فلا قِدَم للنطاقات.",
      feat5_t: "استخدمها بحذر",
      feat5_d: "النطاقات تُظهر أين وُكِّلت المساحة، لا أين يجلس المستخدمون — ممتازة للتوجيه والترشيح والتحليل؛ لكن تعامل مع الحجب الجغرافي بعناية.",

      mission_t: "جزء من مجموعة أدوات HqNetMan",
      mission_d: "وُجد HqNetMan لهدف واحد: مساعدتك على فهم جودة شبكتك وتحسينها. CountryBlocks يغطي نطاقات الدول، وGameNetDB يغطي الألعاب، وServiceNetDB يغطي الخدمات اليومية — كلها بيانات مفتوحة.",
      mission_link: "الصفحة الرئيسية لـ HqNetMan",

      sort_name: "الترتيب: الاسم",
      sort_cidrs: "الأكثر نطاقات",
      results_n: "عُثر على {n} دولة",
      empty_q: "لا توجد دولة مطابقة — جرّب رمز ISO (مثل IR أو DE أو US).",

      crumb_home: "الرئيسية",
      count_v4: "نطاقات IPv4",
      count_v6: "نطاقات IPv6",
      updated_line: "البناء: {d}",

      fmt_t: "صيغ التنزيل",
      fmt_sub: "كل الملفات نص عادي أو JSON ومُقدَّمة ثابتة — بلا مفتاح وبلا حدود.",
      fmt_txt_v4: "ipv4.txt",
      fmt_txt_v4_d: "نطاق IPv4 واحد في كل سطر — قائمة نطاقات الدول الكلاسيكية",
      fmt_txt_v6: "ipv6.txt",
      fmt_txt_v6_d: "نطاق IPv6 واحد في كل سطر",
      fmt_txt_all: "combined.txt",
      fmt_txt_all_d: "IPv4 + IPv6 في ملف واحد، مرتّبة",
      fmt_netset: "ipv4.netset",
      fmt_netset_d: "netset متوافقة مع FireHOL لقوائم ipset وإعدادات firehol",
      fmt_json: "blocks.json",
      fmt_json_d: "JSON منظّم (إحصاءات + القوائم الكاملة) للبرامج",
      fmt_download: "تنزيل",
      fmt_copy: "نسخ",
      preview_t: "معاينة",
      preview_sub: "أول أسطر {f} — القوائم الكاملة في الملفات أعلاه.",
      usage_t: "كيف تستخدم هذه القوائم",
      usage1_c: "# iptables / ipset (لينكس)",
      usage1_s: "ipset create cn hash:net family inet",
      usage1_l: "curl -s …/ipv4.txt | while read c; do ipset add cn \"$c\"; done",
      usage2_c: "# nftables (لينكس)",
      usage2_s: "nft add set inet filter cn \\{ type ipv4_addr; flags interval; \\}",
      usage2_l: "curl -s …/ipv4.txt | nft add element inet filter cn",
      usage3_c: "# pfSense / OPNsense",
      usage3_p: "Firewall → Aliases → استورد ملف .txt (نطاق في كل سطر).",
      usage4_c: "# مايكروتيك RouterOS",
      usage4_p: "استورد القائمة كـ address-list أو وجّه قاعدة الجدار الناري إليها.",
      big_list_note: "هذه القائمة كبيرة ({n} نطاقاً) — نزّل الملف بدلاً من نسخ كل شيء.",
      src_t: "من أين تأتي البيانات",
      src_p: "كل نطاق هنا مستخرج من ملفات \"delegated-extended\" الإحصائية الخمس التي تعيد السجلات توليدها يومياً. شُمِلت فقط المساحات المُخصَّصة (allocated وassigned) ودُمجت المساحات المتداخلة. هذه الملفات منشورة للاستخدام التشغيلي والبحثي للإنترنت — يُرجى الإشارة إلى السجلات.",
      about_t: "حول CountryBlocks",
      about_cards_t: "الخلاصة",
      about_c1_t: "ما هذا الموقع؟",
      about_c1_d: "مجموعة مفتوحة ومجانية من قوائم IP/CIDR لكل دولة تُبنى يومياً من سجلات الإنترنت الإقليمية الخمس — وحدة الدول في مشروع HqNetMan لتحسين جودة الشبكة.",
      about_c2_t: "ماذا يمكنك أن تفعل هنا؟",
      about_c2_d: "اعثر على أي دولة، وعاين نطاقاتها، ونزّلها بالصيغة التي يحتاجها جدارك الناري أو سكربتك — نص عادي أو JSON أو netset.",
      about_c3_t: "ما مدى حداثة البيانات؟",
      about_c3_d: "السجلات تنشر ملفات التفويض كل يوم، وخط المعالجة يعيد البناء يومياً. كل ملف مُولَّد يحمل تاريخ بنائه.",
      about_c4_t: "كل شيء بيانات مفتوحة",
      about_c4_d: "كل قائمة ملف ثابت مع CORS مفتوح وبدون مفتاح — حرة لأي تطبيق أو سكربت أو نظام راوتر.",
      about_c5_t: "كلمة تحذير",
      about_c5_d: "النطاقات الدولية تُظهر أين سُجّلت مساحة العناوين، لا أين تُستخدم. مثالية لقواعد التوجيه والترشيح؛ كن حذراً عند حجب مستخدمين حقيقيين جغرافياً.",
      dev_t: "ملفات البيانات (للمطورين)",
      dev_p: "الموقع ثابت بالكامل، وهذه الملفات هي واجهته البرمجية بأكملها. يمكن لأي أداة قراءتها مباشرة (CORS مفتوح على GitHub Pages).",
      ftr_made: "CountryBlocks — مشروع من HqNetMan؛ المزيد من أدوات الشبكة قادم.",
      ftr_data: "مستخرجة يومياً من إحصاءات التفويض APNIC · RIPE NCC · ARIN · LACNIC · AFRINIC",

      toast_copied: "تم النسخ ✓",
      load_fail: "فشل تحميل البيانات — أعد تحميل الصفحة.",
      country_missing: "هذه الدولة ليست في البيانات.",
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
      window.dispatchEvent(new CustomEvent("cc:lang"));
    },
    get lang() { return lang; },
  };
})();

window.I18N = I18N;
