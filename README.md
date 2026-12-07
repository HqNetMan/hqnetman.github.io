# HqNetMan

پروژه‌ای برای یک هدف: **بهتر شدن کیفیت شبکه‌تان**. HqNetMan ابزارها و دیتابیس‌های آزاد و باز می‌سازد که کمک می‌کنند بفهمید اتصالتان واقعاً با چه سرورهایی حرف می‌زند و چطور بهترش کنید.

این ریپو سایتِ HqNetMan است (GitHub Pages) و همین‌طور میزبان ماژول‌هایش:

| ماژول | وضعیت | مسیر |
|---|---|---|
| **GameNetDB** — دیتابیس بازی‌ها و شبکه سرورشان (دامنه، بازه CIDR، رله POP) | فعال | [`gamenetdb/`](gamenetdb/) |
| دیتابیس سرویس‌ها | به‌زودی | — |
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

## مشارکت جامعه: افزودن و ویرایش بازی‌ها

دو فرم Issue در `.github/ISSUE_TEMPLATE/` داریم که ربات به‌طور خودکار پردازش می‌کند:

| فرم | چه کاری می‌کند | لیبل |
|---|---|---|
| [`add-game.yml`](.github/ISSUE_TEMPLATE/add-game.yml) | ثبت دیتای یک بازی که در دیتابیس نیست (دامنه، بازه CIDR، ریجن) | `add-game` |
| [`edit-game.yml`](.github/ISSUE_TEMPLATE/edit-game.yml) | ویرایش اطلاعات یک بازی موجود — با دکمهٔ «ویرایش اطلاعات این بازی» در صفحهٔ هر بازی، فیلدها از پیش پر می‌شوند | `edit-game` |

هر دو فرم توسط `.github/workflows/issue-add-game.yml` پردازش می‌شوند: ورودی اعتبارسنجی می‌شود (CIDR و دامنه)، به‌عنوان سورس در `pipeline/overrides/user-submissions/issue-N.json` کامیت می‌شود و بیلد بعدی آن را ادغام می‌کند؛ نتیجه به‌صورت کامنت روی همان Issue اعلام می‌شود. سهم جامعه با تگ منبع `community-edit` در همان صفحهٔ بازی مشخص است.

آدرس‌های فرم‌ها در کد یک‌جا تعریف شده‌اند (`REPO` در `gamenetdb/assets/js/app.js`)؛ اگر نام ریپو را عوض کردید فقط همان یک خط را تغییر دهید.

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

## راه‌اندازی (۵ دقیقه)

1. این پوشه را در ریپوی خودتان بریزید. ریپوی فعال همین پروژه `HqNetMan/hqnetman.github.io` است (صفحهٔ کاربر GitHub Pages) — اگر از صفر می‌سازید، هر نامی می‌توانید بگذارید؛ فقط خط `REPO` را مطابق آن تغییر دهید.
2. کلید RAWG (اختیاری): [rawg.io/apidocs](https://rawg.io/apidocs) → ثبت → در ریپو `Settings → Secrets and variables → Actions → New repository secret` با نام `RAWG_API_KEY`. بدون کلید هم بیلد کار می‌کند؛ فقط `rawg_id` تا اولین اجرای با کلید `null` می‌ماند.
3. Pages را روی **GitHub Actions** بگذارید: `Settings → Pages → Build and deployment → Source: GitHub Actions`.
4. مطمئن شوید Issues ریپو فعال است تا فرم‌های «افزودن/ویرایش بازی» کار کنند (`Settings → General → Features → Issues`).
5. تمام — هر push به `main` بیلد و دیپلوی می‌شود؛ هر شب `30 3 UTC` بیلد کش‌اول اجرا می‌شود. برای رفرش کامل شبکه هم `Actions → Build & deploy site → Run workflow → refresh=true`.

## اجرا و توسعه محلی

```bash
python3 pipeline/build_db.py            # بیلد کش‌اول (بدون RAWG_API_KEY هم OK)
python3 pipeline/build_db.py --refresh  # رفرش کامل شبکه
python3 pipeline/validate.py            # اعتبارسنجی
python3 -m http.server 3000             # سایت روی http://localhost:3000
```

## منابع و مجوزها

- داده بازی از [RAWG.io](https://rawg.io) — طبق شرایط RAWG، بک‌لینک RAWG در فوتر سایت حفظ شده است.
- متادیتا/تصاویر: [Steam Store API](https://store.steampowered.com/api/appdetails?appids=730&l=english)؛ رله‌های بازی: [Valve SDR](https://api.steampowered.com/ISteamApps/GetSDRConfig/v1/?appid=730)؛ بازه‌های CIDR: [RIPEstat](https://stat.ripe.net) و [AWS ip-ranges](https://ip-ranges.amazonaws.com/ip-ranges.json)؛ دامنه‌های Battle.net: [BNETDocs](https://bnetdocs.org/servers).
- این پروژه فقط **متادیتای اتصال** (دامنه/CIDR/POP) منتشر می‌کند، نه محتوای ترافیک. کد: MIT (فایل [LICENSE](LICENSE)). داده‌های ساخته‌شده: همان مجوز MIT با ارجاع به منابع بالا.

---
*بیلد شبانه کش‌اول (`30 3 * * *`) · اعتبارسنجی روی همه PRها · دیپلوی خودکار Pages · ربات «افزودن/ویرایش بازی» برای submissions جامعه*
