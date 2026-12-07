================================================================================
                        HqNetMan — README (English)
================================================================================

HqNetMan exists for ONE goal: better network quality for you. This repository
is the GitHub Pages site of the project and hosts three open-data sections
plus the landing page that ties them together.

WHAT IS IN THIS REPO
  index.html ................. HqNetMan portal (landing page, links to all sections)
  gamenetdb/ ................. GameNetDB — game server networks (domains, CIDRs, POPs)
  services/ .................. ServiceNetDB — networks behind popular online services
  blocks/ .................... CountryBlocks — per-country IP/CIDR lists
  assets/ .................... shared site config + anonymous submission form
  pipeline/ .................. data pipelines (build_db.py, build_services.py, build_blocks.py)
  .github/ ................... GitHub Actions + issue forms (add game / edit game / add service)

  IMPORTANT: only SOURCES live in the repo. Every generated file (JSON APIs,
  cover images, icons, country block lists, caches) is produced at build time
  by GitHub Actions and deployed to Pages — never committed.

THE THREE SECTIONS
  1) GameNetDB — which servers do your games actually use?
     Search a game, see its domains, CIDR ranges and relay POPs, copy them
     into your firewall/QoS, or test your latency with the ready commands.
  2) ServiceNetDB — the networks behind Google, Cloudflare, Telegram, AWS,
     Netflix and 17+ other services: domains plus official CIDR ranges,
     copy-ready lists in JSON and .txt.
  3) CountryBlocks — IP/CIDR lists for ~240 countries, derived DAILY from the
     five RIR delegated statistics files (APNIC, RIPE NCC, ARIN, LACNIC,
     AFRINIC). Formats per country: ipv4.txt (one CIDR per line!), ipv6.txt,
     combined.txt, FireHOL-compatible ipv4.netset and blocks.json.

ANONYMOUS SUBMISSIONS (no account needed)
  Every section has a "Contribute / Add / Report a fix" button that opens an
  anonymous on-site form: fill the fields, press Send — that's all. Visitors
  NEVER need an account (no GitHub, nothing). You configure ONE value in
  assets/js/config.js:

      SUBMIT_MODE = "formsubmit"  SUBMIT_TO = your e-mail (e.g. "me@gmail.com")
          -> submissions arrive in your inbox. NO signup at all: the very
             first submission just emails you an activation link.
      SUBMIT_MODE = "telegram"    SUBMIT_TO = "BOT_TOKEN:CHAT_ID" (one string,
          split on the LAST colon) -> each submission arrives as a Telegram
          message to your bot.
      SUBMIT_MODE = "url"         SUBMIT_TO = any POST endpoint
          (Formspree form, Google Apps Script web app, your own backend).
      SUBMIT_MODE = ""            -> remote sending off; the form keeps the
          entry in the visitor's browser with copy / download / e-mail
          options — nothing is lost.

  Optionally, GitHub users can also use the issue templates (processed by
  .github/workflows/issue-submissions.yml → validated → committed to
  pipeline/overrides/user-submissions/ → merged in the next build).

API ENDPOINTS (all static JSON/text, open CORS, no key)
  Games:    gamenetdb/data/index.json · gamenetdb/data/games.json
            gamenetdb/data/games/{slug}.json · gamenetdb/data/lookup/by-appid.json
  Services: services/data/services.json · services/data/services/{slug}.json
            services/data/services/{slug}.txt   (one CIDR per line)
  Blocks:   blocks/data/index.json · blocks/data/countries/{CC}/ipv4.txt
            .../ipv6.txt · .../combined.txt · .../ipv4.netset · .../blocks.json

SETUP (5 minutes)
  1) Push this folder to your user Pages repo (HqNetMan/hqnetman.github.io).
     If your repo is named differently, change ONE line: assets/js/config.js → REPO.
  2) Optional: RAWG_API_KEY repository secret (rawg.io/apidocs) for game
     metadata. The build works without it.
  3) Settings → Pages → Build and deployment → Source: GitHub Actions.
  4) Keep Issues enabled for the submission forms.
  5) Every push to main builds and deploys; nightly rebuild runs at 03:30 UTC.

LOCAL RUN
  python3 pipeline/build_db.py            # games (works without any API key)
  python3 pipeline/build_services.py      # services
  python3 pipeline/build_blocks.py        # all countries (~47 MB of RIR files)
  python3 pipeline/build_blocks.py --countries IR,US,DE   # subset
  python3 pipeline/validate.py            # validate games + services
  python3 -m http.server 3000             # http://localhost:3000

SOURCES & LICENSES
  Games: RAWG.io (backlink kept in the site footer) · Steam Store API ·
         Valve SDR · RIPEstat · AWS ip-ranges · BNETDocs.
  Services: official files of Google, AWS, Microsoft Azure, Microsoft 365,
         Cloudflare, Telegram, GitHub, OpenAI · RIPEstat for ASN-derived lists.
  Country blocks: the five RIR delegated-extended statistics files. These are
         published by the registries for Internet operational and research
         use — keep the attribution lines inside the generated files.
  Code: MIT (LICENSE). Generated data: same MIT reference with source credits.

================================================================================
                     HqNetMan — راهنما (فارسی)
================================================================================

HqNetMan برای یک هدف ساخته شده: کیفیت بهتر شبکهٔ شما. این مخزن، سایت GitHub
Pages پروژه است و سه بخش دادهٔ باز به‌همراه صفحهٔ اصلی را میزبانی می‌کند.

محتوای این مخزن
  index.html ................. صفحهٔ اصلی HqNetMan (لینک به همهٔ بخش‌ها)
  gamenetdb/ ................. GameNetDB — شبکهٔ سرور بازی‌ها (دامنه، CIDR، رله‌ها)
  services/ .................. ServiceNetDB — شبکهٔ پشت سرویس‌های معروف آنلاین
  blocks/ .................... CountryBlocks — لیست IP/CIDR هر کشور
  assets/ .................... تنظیمات مشترک سایت + فرم ثبت ناشناس
  pipeline/ .................. پایپ‌لاین‌های داده (سه اسکریپت build_*.py)
  .github/ ................... اکشن‌ها + فرم‌های Issue (افزودن/ویرایش بازی، افزودن سرویس)

  مهم: فقط «سورس‌ها» در مخزن هستند. هر فایل تولیدی (JSONها، کاورها، آیکون‌ها،
  لیست‌های کشوری، کش‌ها) هنگام بیلد توسط GitHub Actions ساخته و به Pages
  می‌رود — هیچ‌وقت کامیت نمی‌شود.

سه بخش سایت
  1) GameNetDB — بازی‌های شما واقعاً از کدام سرورها استفاده می‌کنند؟
     بازی را پیدا کنید؛ دامنه‌ها، بازه‌های CIDR و رله‌ها را ببینید؛ در
     فایروال/QoS کپی کنید یا با دستورهای آماده، تأخیر بسنجید.
  2) ServiceNetDB — شبکه‌های پشت گوگل، Cloudflare، تلگرام، AWS، نتفلیکس و
     بیش از ۱۷ سرویس دیگر: دامنه‌ها به‌همراه بازه‌های رسمی CIDR در JSON و .txt.
  3) CountryBlocks — لیست‌های IP/CIDR برای حدود ۲۴۰ کشور که «هر روز» از فایل‌های
     آمار پنج رجیستری (APNIC، RIPE NCC، ARIN، LACNIC، AFRINIC) ساخته می‌شوند.
     قالب هر کشور: ipv4.txt (هر خط یک CIDR!)، ipv6.txt، combined.txt،
     netset سازگار با FireHOL و blocks.json.

ثبت ناشناس داده (بدون نیاز به حساب)
  هر سه بخش دکمهٔ «مشارکت / افزودن / گزارش اصلاح» دارند که فرم ناشناس داخل سایت
  را باز می‌کند: فیلدها را پر کنید، دکمهٔ ارسال را بزنید — همین. بازدیدکننده
  هیچ حسابی نیاز ندارد (حتی گیت‌هاب، هیچ). شما فقط «یک مقدار» در
  assets/js/config.js تنظیم می‌کنید:

      SUBMIT_MODE = "formsubmit"   SUBMIT_TO = ایمیل شما (مثل "me@gmail.com")
          -> ثبت‌ها به صندوق ایمیل شما می‌رسند. هیچ ثبت‌نامی لازم نیست:
             اولین ارسال فقط یک لینک فعال‌سازی برایتان ایمیل می‌کند.
      SUBMIT_MODE = "telegram"     SUBMIT_TO = "BOT_TOKEN:CHAT_ID" (یک رشته،
          جداکننده آخرین ':') -> هر ثبت به‌صورت پیام تلگرام به بات شما می‌رسد.
      SUBMIT_MODE = "url"          SUBMIT_TO = هر اندپوینت POST
          (فرم Formspree، وب‌اپ Google Apps Script، بک‌اند خودتان).
      SUBMIT_MODE = ""             -> ارسال از دور خاموش؛ فرم ثبت‌ها را در
          مرورگر کاربر نگه می‌دارد (کپی / دانلود / ایمیل) — هیچ چیزی نمی‌پرد.

  اختیاری: کاربران گیت‌هاب می‌توانند از فرم‌های Issue هم استفاده کنند
  (پردازش خودکار با issue-submissions.yml → اعتبارسنجی → کامیت در
  pipeline/overrides/user-submissions/ → ادغام در بیلد بعدی).

اندپوینت‌های API (همه JSON/متن استاتیک، CORS باز، بدون کلید)
  بازی‌ها:    gamenetdb/data/index.json · gamenetdb/data/games.json
             gamenetdb/data/games/{slug}.json · gamenetdb/data/lookup/by-appid.json
  سرویس‌ها:  services/data/services.json · services/data/services/{slug}.json
             services/data/services/{slug}.txt   (هر خط یک CIDR)
  کشورها:    blocks/data/index.json · blocks/data/countries/{CC}/ipv4.txt
             .../ipv6.txt · .../combined.txt · .../ipv4.netset · .../blocks.json

راه‌اندازی (۵ دقیقه)
  ۱) این پوشه را در ریپوی Pages خودتان بریزید (HqNetMan/hqnetman.github.io).
     اگر نام ریپو چیز دیگری است، فقط «یک خط» را عوض کنید: assets/js/config.js → REPO.
  ۲) اختیاری: Secret با نام RAWG_API_KEY (rawg.io/apidocs) برای متادیتای بازی‌ها.
     بیلد بدون کلید هم کار می‌کند.
  ۳) Settings → Pages → Build and deployment → Source: GitHub Actions.
  ۴) Issues ریپو فعال بماند تا فرم‌های ثبت کار کنند.
  ۵) هر push به main بیلد و دیپلوی می‌شود؛ بیلد شبانه ساعت ۰۳:۳۰ UTC است.

اجرای محلی
  python3 pipeline/build_db.py            # بازی‌ها (بدون هیچ کلید API هم OK)
  python3 pipeline/build_services.py      # سرویس‌ها
  python3 pipeline/build_blocks.py        # همهٔ کشورها (حدود ۴۷ مگابایت فایل RIR)
  python3 pipeline/build_blocks.py --countries IR,US,DE   # زیرمجموعه
  python3 pipeline/validate.py            # اعتبارسنجی بازی‌ها + سرویس‌ها
  python3 -m http.server 3000             # http://localhost:3000

منابع و مجوزها
  بازی‌ها: RAWG.io (بک‌لینک در فوتر حفظ شده) · Steam Store API · Valve SDR ·
          RIPEstat · AWS ip-ranges · BNETDocs.
  سرویس‌ها: فایل‌های رسمی گوگل، AWS، Azure، مایکروسافت ۳۶۵، Cloudflare، تلگرام،
          گیت‌هاب و OpenAI · RIPEstat برای لیست‌های ASN-محور.
  بازه‌های کشوری: پنج فایل آمار delegated-extended رجیستری‌ها. این فایل‌ها برای
          استفادهٔ عملیاتی و پژوهشی اینترنت منتشر می‌شوند — خط‌های ارجاع داخل
          فایل‌های تولیدی را نگه دارید.
  کد: MIT (فایل LICENSE). داده‌های تولیدی: همان مجوز MIT با ذکر منابع.

================================================================================
                        HqNetMan — دليل الاستخدام (العربية)
================================================================================

وُجد HqNetMan لهدف واحد: جودة شبكة أفضل لك. هذا المستودع هو موقع GitHub Pages
للمشروع ويستضيف ثلاثة أقسام بيانات مفتوحة مع الصفحة الرئيسية التي تربطها.

محتوى المستودع
  index.html ................. بوابة HqNetMan (الصفحة الرئيسية وروابط الأقسام)
  gamenetdb/ ................. GameNetDB — شبكات خوادم الألعاب (دومينات، CIDR، مُرحّلات)
  services/ .................. ServiceNetDB — الشبكات خلف الخدمات الإلكترونية الشهيرة
  blocks/ .................... CountryBlocks — قوائم IP/CIDR لكل دولة
  assets/ .................... إعدادات الموقع المشتركة + نموذج الإرسال المجهول
  pipeline/ .................. خطوط معالجة البيانات (ثلاثة سكربتات build_*.py)
  .github/ ................... إجراءات GitHub + نماذج الإبلاغ (إضافة/تعديل لعبة، إضافة خدمة)

  مهم: المستودع يحوي «المصادر» فقط. كل ملف مُولَّد (واجهات JSON، صور الأغلفة،
  الأيقونات، قوائم الدول، الذاكرة المؤقتة) يُبنى وقت التشغيل بواسطة GitHub
  Actions ويُنشر على Pages — ولا يُرفع إلى المستودع أبداً.

الأقسام الثلاثة
  1) GameNetDB — ما الخوادم التي تستخدمها ألعابك فعلاً؟
     ابحث عن اللعبة، وشاهد الدومينات ونطاقات CIDR والمُرحّلات، انسخها إلى
     جدارك الناري أو QoS، واختبر زمن الاستجابة بالأوامر الجاهزة.
  2) ServiceNetDB — الشبكات خلف Google وCloudflare وTelegram وAWS وNetflix
     وأكثر من 17 خدمة أخرى: الدومينات مع نطاقات CIDR الرسمية بصيغتي JSON و.txt.
  3) CountryBlocks — قوائم IP/CIDR لنحو 240 دولة، تُبنى «يومياً» من ملفات
     إحصاءات السجلات الخمسة (APNIC وRIPE NCC وARIN وLACNIC وAFRINIC).
     صيغ كل دولة: ipv4.txt (نطاق CIDR في كل سطر!) وipv6.txt وcombined.txt
     وnetset متوافقة مع FireHOL وblocks.json.

الإرسال المجهول (دون حساب)
  لكل قسم زر «ساهم / أضف / إبلاغ عن تصحيح» يفتح نموذجاً مجهولاً داخل الموقع:
  املأ الحقول واضغط إرسال — هذا كل شيء. الزائر لا يحتاج أي حساب إطلاقاً
  (لا GitHub ولا غيره). أنت تضبط قيمة واحدة فقط في assets/js/config.js:

      SUBMIT_MODE = "formsubmit"   SUBMIT_TO = بريدك (مثل "me@gmail.com")
          -> تصلك الإرسالات إلى صندوق بريدك. بلا أي تسجيل: أول إرسال فقط
             يكتب لك رسالة تفعيل.
      SUBMIT_MODE = "telegram"     SUBMIT_TO = "BOT_TOKEN:CHAT_ID" (سلسلة
          واحدة، الفاصل آخر ':') -> كل إرسال يصلك رسالة على تيليجرام بوتك.
      SUBMIT_MODE = "url"          SUBMIT_TO = أي رابط POST
          (نموذج Formspree، تطبيق Google Apps Script، خادمك الخاص).
      SUBMIT_MODE = ""             -> الإرسال البعيد متوقف؛ يحفظ النموذج
          الإدخال في متصفح الزائر (نسخ / تنزيل / بريد) — لا يضيع شيء.

  اختياري: مستخدمو GitHub يمكنهم استخدام نماذج الإبلاغ أيضاً (تُعالج
  تلقائياً بواسطة issue-submissions.yml → فحص → رفع إلى
  pipeline/overrides/user-submissions/ → دمج في البناء التالي).

واجهات API (كلها JSON/نص ثابت، CORS مفتوح، بلا مفتاح)
  الألعاب:    gamenetdb/data/index.json · gamenetdb/data/games.json
              gamenetdb/data/games/{slug}.json · gamenetdb/data/lookup/by-appid.json
  الخدمات:    services/data/services.json · services/data/services/{slug}.json
              services/data/services/{slug}.txt   (نطاق CIDR في كل سطر)
  الدول:      blocks/data/index.json · blocks/data/countries/{CC}/ipv4.txt
              .../ipv6.txt · .../combined.txt · .../ipv4.netset · .../blocks.json

الإعداد (5 دقائق)
  1) ارفع هذا المجلد إلى مستودع Pages الخاص بك (HqNetMan/hqnetman.github.io).
     إن كان اسم مستودعك مختلفاً، غيّر سطراً واحداً فقط: assets/js/config.js → REPO.
  2) اختياري: سر RAWG_API_KEY (rawg.io/apidocs) لبيانات الألعاب. البناء يعمل
     بدون مفتاح أيضاً.
  3) Settings → Pages → Build and deployment → Source: GitHub Actions.
  4) أبقِ الإبلاغات (Issues) مفعّلة لعمل نماذج الإرسال.
  5) كل رفع إلى main يبني وينشر؛ والبناء الليلي على الساعة 03:30 UTC.

التشغيل المحلي
  python3 pipeline/build_db.py            # الألعاب (تعمل بلا أي مفتاح API)
  python3 pipeline/build_services.py      # الخدمات
  python3 pipeline/build_blocks.py        # كل الدول (~47 ميغابايت من ملفات RIR)
  python3 pipeline/build_blocks.py --countries IR,US,DE   # مجموعة فرعية
  python3 pipeline/validate.py            # فحص الألعاب والخدمات
  python3 -m http.server 3000             # http://localhost:3000

المصادر والتراخيص
  الألعاب: RAWG.io (الرابط محفوظ في تذييل الموقع) · Steam Store API · Valve SDR ·
           RIPEstat · AWS ip-ranges · BNETDocs.
  الخدمات: الملفات الرسمية لـ Google وAWS وAzure وMicrosoft 365 وCloudflare و
           Telegram وGitHub وOpenAI · RIPEstat لقوائم ASN.
  نطاقات الدول: ملفات delegated-extended الإحصائية الخمس. تنشرها السجلات
           للاستخدام التشغيلي والبحثي للإنترنت — أبقِ أسطر الإشارة داخل الملفات المولدة.
  الكود: MIT (ملف LICENSE). البيانات المولدة: رخصة MIT نفسها مع ذكر المصادر.
