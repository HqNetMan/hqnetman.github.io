# HqNetMan

پروژه‌ای برای یک هدف: **بهتر شدن کیفیت شبکه‌تان**. HqNetMan ابزارها و دیتابیس‌های آزاد و باز می‌سازد که کمک می‌کنند بفهمید اتصالتان واقعاً با چه سرورهایی حرف می‌زند و چطور بهترش کنید.

این ریپو سایتِ HqNetMan است (GitHub Pages) و همین‌طور میزبان ماژول‌هایش:

| ماژول | وضعیت | مسیر |
|---|---|---|
| **GameNetDB** — دیتابیس بازی‌ها و شبکه سرورشان (دامنه، بازه CIDR، رله POP) — ۳۴۰ بازی، موبایل و PC | فعال | [`gamenetdb/`](gamenetdb/) |
| **ServiceNetDB** — شبکه پشت سرویس‌های معروف (گوگل، تلگرام، Cloudflare، AWS، دیجی‌کالا، بله…) — ۶۰ سرویس | فعال | [`services/`](services/) |
| **CountryBlocks** — لیست IP/CIDR هر کشور، روزانه از پنج رجیستری RIR | فعال | [`blocks/`](blocks/) |
| **DNSDB** — راهنمای DNSهای عمومی: خارجی (Cloudflare، Google، Quad9، AdGuard…) و گیمینگ ایرانی (شکن، رادار، ۴۰۳، الکترو، بگذر…) با IPv4/IPv6 و DoH/DoT | فعال | [`dns/`](dns/) |
| راهنماها و ابزارهای شبکه | به‌زودی | — |

سه‌زبانه: **English (پیش‌فرض) · فارسی · العربية** — زبان به‌صورت خودکار از مرورگر انتخاب می‌شود و با سوییچر بالا قابل تغییر است؛ فارسی/عربی خودکار RTL می‌شوند. انتخاب زبان بین صفحه HqNetMan و GameNetDB مشترک است.

---

## چیزی که تولید می‌شود، در ریپو نیست

ریپو فقط **سورس** است. هر چیزی که خروجی بیلد باشد — JSONهای داده، کاورها، آیکون‌ها، کش HTTP — توسط `pipeline/build_db.py` در زمان اجرای Action ساخته می‌شود، به‌صورت artifact به GitHub Pages می‌رود و **هیچ‌وقت کامیت نمی‌شود** (`.gitignore` این‌ها را نگه می‌دارد).

```
سورس‌ها (کامیت‌شده)                        خروجی بیلد (کامیت نمی‌شود)
├─ index.html                صفحه HqNetMan     ├─ gamenetdb/data/*.json     API استاتیک
├─ gamenetdb/                سایت GameNetDB    ├─ gamenetdb/assets/img/     کاور/آیکون
├─ pipeline/build_db.py      pipeline          └─ (artifact دیپلوی Pages)
├─ pipeline/seed/            لیست کیوری‌شده بازی‌ها
├─ pipeline/overrides/       overrides اپراتور + submissions جامعه (این‌ها سورس‌اند و کامیت می‌شوند)
├─ pipeline/validate.py      اعتبارسنج کامل
└─ .github/                  workflows + فرم‌های Issue
```

## مشارکت جامعه: افزودن و ویرایش بازی‌ها و سرویس‌ها

سه راه برای ثبت داده:

**۱) فرم ناشناس سایت (بدون نیاز به حساب):** دکمهٔ «مشارکت / افزودن / گزارش اصلاح» در هر سه بخش، یک فرم ناشناس باز می‌کند؛ بازدیدکننده فقط فیلدها را پر می‌کند و دکمهٔ ارسال را می‌زند — تمام. هیچ حسابی، حتی گیت‌هاب، لازم نیست.

تنظیم سمت شما فقط «یک مقدار» است — در `assets/js/config.js` یکی از حالت‌ها را انتخاب کنید:

| `SUBMIT_MODE` | مقدار `SUBMIT_TO` | ثبت‌ها کجا می‌رسند |
|---|---|---|
| `"url"` (پیشنهادی) | آدرس Web App اسکریپت Apps Script خودتان، مثل `"https://script.google.com/macros/s/AKfycb.../exec"` | Google Sheet شما — بک‌اند آماده و امن در [`apps-script/`](apps-script/)؛ راه‌اندازی ۵ دقیقه‌ای |
| `"formsubmit"` | فقط ایمیل شما، مثل `"me@gmail.com"` | صندوق ایمیل شما — بدون هیچ ثبت‌نامی؛ اولین ارسال، لینک فعال‌سازی برایتان می‌فرستد |
| `"telegram"` | `"BOT_TOKEN:CHAT_ID"` (یک رشته، جداکننده آخرین `:`) | پیام‌های بات تلگرام شما |
| `"url"` (هر اندپوینت دیگر) | هر اندپوینت POST مثل فرم [formspree.io](https://formspree.io) | داشبورد همان سرویس |
| `""` | — | ارسال از دور خاموش؛ فرم، ثبت‌ها را در مرورگر کاربر نگه می‌دارد (کپی/دانلود/ایمیل) |

### بک‌اند گوگل Apps Script (پیشنهادی)

[`apps-script/Code.gs`](apps-script/Code.gs) یک بک‌اند امن و آماده برای همین فرم‌هاست:
هر ثبت (بازی، سرویس، DNS، اصلاح) به یک Google Sheet شما می‌رسد. امنیتش لایه‌لایه است:
honeypot، whitelist فیلدها با اعتبارسنجی regex، سقف حجم ۱۲KB، و rate limit
(۱۵۰ ثبت/ساعت برای کل سایت + ۳ ثبت/ساعت برای محتوای تکراری) زیر LockService.
راه‌اندازی کامل در [`apps-script/README.md`](apps-script/README.md) — فقط پنج قدم و یک deploy.

**۲) فرم‌های Issue** (اختیاری، برای کاربران گیت‌هاب) در `.github/ISSUE_TEMPLATE/` که ربات به‌طور خودکار پردازش می‌کند:

| فرم | چه کاری می‌کند | لیبل |
|---|---|---|
| [`add-game.yml`](.github/ISSUE_TEMPLATE/add-game.yml) | ثبت دیتای یک بازی که در دیتابیس نیست | `add-game` |
| [`edit-game.yml`](.github/ISSUE_TEMPLATE/edit-game.yml) | ویرایش اطلاعات یک بازی موجود (دکمهٔ «ویرایش» در صفحهٔ هر بازی، فرم ناشناس را از پیش پر می‌کند) | `edit-game` |
| [`add-service.yml`](.github/ISSUE_TEMPLATE/add-service.yml) | ثبت یک سرویس جدید برای بخش سرویس‌ها | `add-service` |

هر سه فرم توسط `.github/workflows/issue-submissions.yml` پردازش می‌شوند: ورودی اعتبارسنجی می‌شود، به‌عنوان سورس در `pipeline/overrides/user-submissions/issue-N.json` کامیت می‌شود و بیلد بعدی آن را ادغام می‌کند؛ نتیجه به‌صورت کامنت روی همان Issue اعلام می‌شود.

آدرس‌های فرم‌ها و اندپوینت ثبت ناشناس در کد یک‌جا تعریف شده‌اند (`assets/js/config.js`)؛ اگر نام ریپو را عوض کردید فقط همان یک خط را تغییر دهید.


## مصرف کلید API تقریباً صفر (کش بین ران‌ها)

چون کش دیگر در گیت نیست، ماندگاری آن را `actions/cache` بر عهده دارد. این سه پوشه بین اجراها ذخیره و بازیابی می‌شوند:

```
pipeline/httpcache        ← پاسخ همه درخواست‌های HTTP با TTL روی دیسک
pipeline/state            ← نام بازی → RAWG id (هرگز دوباره search نمی‌زند)
gamenetdb/assets/img      ← آیکون/کاور فقط یک‌بار دانلود می‌شوند
```

| منبع | TTL کش | کلید می‌خواهد؟ |
|---|---|---|
| RAWG search | ۹۰ روز + state دائمی | بله (`RAWG_API_KEY`) — فقط برای بازی‌های بدون `rawg_id` |
| RAWG detail | ۳۰ روز | بله — فقط وقتی Steam توضیح/کاور/سال را پر نکرده باشد |
| Steam appdetails | ۱۴ روز | نه |
| Valve SDR | ۲ روز | نه |
| RIPEstat / AWS | ۷ روز | نه |

نتیجه: بیلد شبانه معمولاً **صفر** درخواست خارجی می‌زند؛ TTLها فقط بخش‌های منقضی‌شده را تازه می‌کنند. کلید RAWG فقط وقتی مصرف می‌شود که بازی تازه‌ای به seed یا submissions اضافه شده باشد.

سمت کاربر هم کش است: Service Worker (استاتیک کش‌اول، JSON با stale-while-revalidate) + ایندکس در localStorage برای رندر آنی.

## CountryBlocks: بازه‌های هر کشور از مستقیم‌ترین منبع

سه اسکریپت پایپ‌لاین داریم: `build_db.py` (بازی‌ها)، `build_services.py` (سرویس‌ها از فایل‌های رسمی گوگل/تلگرام/AWS/…) و `build_blocks.py` (کشورها از پنج فایل رسمی delegated-extended رجیستری‌ها). اسکریپت کشورها فقط فضای allocated/assigned را می‌خواند، بازه‌های هر کشور را ادغام می‌کند و پنج قالب خروجی می‌دهد: `ipv4.txt` (هر خط یک CIDR — قالب اصلی)، `ipv6.txt`، `combined.txt`، `ipv4.netset` سازگار با FireHOL و `blocks.json`. نمونه: ایران ۱٬۷۵۰ بازهٔ IPv4 + ۵۷۷ بازهٔ IPv6؛ کل دیتاست حدود ۱۹ مگابایت. با `--countries IR,US,DE` زیرمجموعه و با `--refresh` رفرش کامل.

## DNSDB: راهنمای DNSهای عمومی و گیمینگ ایرانی

چهارمین ماژول، [`dns/`](dns/)، کاتالوگ DNSهای عمومی است: ۲۰ رزولور — از Cloudflare و
Google و Quad9 و AdGuard و NextDNS تا DNSهای گیمینگ ایرانی: شکن، رادار گیم، ۴۰۳،
الکترو، بگذر، پیشگامان و شتل. برای هر DNS، نشانی‌های IPv4/IPv6 و اندپوینت‌های
رمزنگاری‌شدهٔ DoH/DoT و حالت‌های فیلترینگ (خانواده/حذف تبلیغ/بدافزار) هر دو فهرست
شده‌اند؛ با دکمهٔ کپی و فایل `.txt` آماده برای مودم و کنسول. نکتهٔ مهم برای مدخل‌های
ایرانی: یادداشت حریم خصوصی صریح — این سرویس‌ها داخل ایران اجرا می‌شوند و لاگ
ممکن است؛ برای رفع تحریم و پینگ خوب‌اند، نه برای ناشناس‌ماندن.

داده‌ها در `pipeline/seed/dns.json` است و `pipeline/build_dns.py` آن را اعتبارسنجی
(فرمت هر IP، یونیک بودن slugها) و خروجی JSON + txt می‌دهد — بدون هیچ درخواست
شبکتی، چون داده‌ها ایستا هستند. فرم ناشناس بخش DNS هم به بک‌اند Apps Script
می‌رود (kind جدید `dns` در `hq-submit.js`).

## راه‌اندازی (۵ دقیقه)

1. این پوشه را در ریپوی خودتان بریزید. ریپوی فعال همین پروژه `HqNetMan/hqnetman.github.io` است (صفحهٔ کاربر GitHub Pages) — اگر از صفر می‌سازید، هر نامی می‌توانید بگذارید؛ فقط خط `REPO` را مطابق آن تغییر دهید.
2. کلید RAWG (اختیاری): [rawg.io/apidocs](https://rawg.io/apidocs) → ثبت → در ریپو `Settings → Secrets and variables → Actions → New repository secret` با نام `RAWG_API_KEY`. بدون کلید هم بیلد کار می‌کند؛ فقط `rawg_id` تا اولین اجرای با کلید `null` می‌ماند.
3. Pages را روی **GitHub Actions** بگذارید: `Settings → Pages → Build and deployment → Source: GitHub Actions`.
4. مطمئن شوید Issues ریپو فعال است تا فرم‌های «افزودن/ویرایش بازی» کار کنند (`Settings → General → Features → Issues`).
5. تمام — هر push به `main` بیلد و دیپلوی می‌شود؛ هر شب `30 3 UTC` بیلد کش‌اول اجرا می‌شود. برای رفرش کامل شبکه هم `Actions → Build & deploy site → Run workflow → refresh=true`.

## جست‌وجوی پیشرفته (الگوها)

هر چهار بخش (بازی‌ها، سرویس‌ها، DNS، بلاک‌های IP) از یک موتور جست‌وجوی مشترک
(`assets/js/hq-search.js`) استفاده می‌کنند. نحؤ الگوها:

| الگو | کار |
|---|---|
| `counter strike` | هر دو واژه باید باشند (AND) |
| `"call of duty"` | عبارت دقیق |
| `-online` | حذف نتایج دارای این واژه |
| `-"grand theft"` | حذف نتایج دارای این عبارت |
| `pubg\|fortnite` | یکی از این دو کافی است (OR، قابل زنجیره) |
| `platform:windows` | فیلتر فیلد — بازی‌ها: `platform`، `appid`، `rawg`، `status`، `genre` |
| `country:iran` | سرویس‌ها: `cat`، `country`، `status` |
| `region:iran tag:gaming` | DNS: `region`، `tag`، `operator` |
| `cc:de` | بلاک‌ها: `cc` |
| `-genre:action` | فیلتر منفی (استثنا) |

- غلط تایپی خودکار بخشیده می‌شود (Damerau-Levenshtein روی ایندکس تری‌گرام؛
  `coutner striek` هم Counter-Strike را می‌یابد) و نتایج «فازی» برچسب می‌خورند.
- امتیازدهی لایه‌ای: تطابق کامل نام › شروع نام › واژهٔ دقیق › شروع واژه ›
  زیررشتهٔ نام › هر فیلد دیگر؛ گره خوردن امتیازها با محبوبیت می‌شکند.
- نرمال‌سازی: ارقام فارسی/عربی، «ي/ی» و «ك/ک»، اکسان‌ها و ZWNJ —
  «پوکمون»، «Pokémon» و «pokemon» همه یک نتیجه می‌دهند.
- در ۵۴٬۰۰۰ بازی: ساخت ایندکس زیر ۲۰۰ms و هر جست‌وجو زیر ۱۵ms.
- نتایج به دسته‌های ۶۰تایی رندر می‌شوند (دکمهٔ «نمایش بیشتر») تا ۵۴هزار کارت
  یک‌جا DOM را نکُشد. نوار نتایج زمان جست‌وجو و شمار کل را نشان می‌دهد.
- دکمهٔ «؟» داخل کادر جست‌وجو همین راهنما را در خود سایت باز می‌کند؛
  منوی پیشنهاد با ↑/↓/Enter/Esc کار می‌کند و واژه‌های منطبق را هایلایت می‌کند.

## اجرا و توسعه محلی

```bash
python3 pipeline/build_db.py            # بیلد کش‌اول (بدون RAWG_API_KEY هم OK)
python3 pipeline/build_db.py --refresh  # رفرش کامل شبکه
python3 pipeline/build_services.py      # دیتابیس سرویس‌ها
python3 pipeline/build_dns.py           # راهنمای DNSها (کاملاً آفلاین)
python3 pipeline/validate.py            # اعتبارسنجی همهٔ بخش‌ها
python3 -m http.server 3000             # سایت روی http://localhost:3000
```

## منابع و مجوزها

- داده بازی از [RAWG.io](https://rawg.io) — طبق شرایط RAWG، بک‌لینک RAWG در فوتر سایت حفظ شده است.
- متادیتا/تصاویر: [Steam Store API](https://store.steampowered.com/api/appdetails?appids=730&l=english)؛ رله‌های بازی: [Valve SDR](https://api.steampowered.com/ISteamApps/GetSDRConfig/v1/?appid=730)؛ بازه‌های CIDR: [RIPEstat](https://stat.ripe.net) و [AWS ip-ranges](https://ip-ranges.amazonaws.com/ip-ranges.json)؛ دامنه‌های Battle.net: [BNETDocs](https://bnetdocs.org/servers).
- این پروژه فقط **متادیتای اتصال** (دامنه/CIDR/POP) منتشر می‌کند، نه محتوای ترافیک. کد: MIT (فایل [LICENSE](LICENSE)). داده‌های ساخته‌شده: همان مجوز MIT با ارجاع به منابع بالا.

---
*بیلد شبانه کش‌اول (`30 3 * * *`) · اعتبارسنجی روی همه PRها · دیپلوی خودکار Pages · ربات «افزودن/ویرایش بازی» برای submissions جامعه*
