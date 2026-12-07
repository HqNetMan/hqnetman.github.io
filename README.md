# HqNetMan

پروژه‌ای برای یک هدف: **بهتر شدن کیفیت شبکه‌ات**. HqNetMan ابزارها و دیتابیس‌های آزاد و باز می‌سازد که کمک می‌کنند بفهمی اتصالت واقعاً با چه سرورهایی حرف می‌زند و چطور بهترش کنی.

این ریپو سایتِ HqNetMan است (GitHub Pages) و همین‌طور میزبان ماژول‌هایش:

| ماژول | وضعیت | مسیر |
|---|---|---|
| **GameNetDB** — دیتابیس بازی‌ها و شبکه سرورشان (دامنه، CIDR، رله POP) | فعال | [`gamenetdb/`](gamenetdb/) |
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
└─ .github/workflows/        build+deploy · validate · ربات Issue
```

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

سمت کاربر هم کش است: Service Worker (استاتیک کش-اول، JSON با stale-while-revalidate) + ایندکس در localStorage برای رندر آنی.

## راه‌اندازی (۵ دقیقه)

1. این پوشه را به یک ریپوی جدید push کن (پیشنهاد: `HqNetMan/hqnetman`).
2. کلید RAWG (اختیاری): [rawg.io/apidocs](https://rawg.io/apidocs) → ثبت → در ریپو `Settings → Secrets and variables → Actions → New repository secret` با نام `RAWG_API_KEY`. بدون کلید هم بیلد کار می‌کند؛ فقط `rawg_id` تا اولین اجرای با کلید `null` می‌ماند.
3. Pages را روی **GitHub Actions** بگذار: `Settings → Pages → Build and deployment → Source: GitHub Actions`.
4. تمام — هر push به `main` بیلد و دیپلوی می‌شود؛ هر شب `30 3 UTC` بیلد کش-اول اجرا می‌شود. برای رفرش کامل شبکه هم `Actions → Build & deploy site → Run workflow → refresh=true`.

## اجرا و توسعه محلی

```bash
python3 pipeline/build_db.py            # بیلد کش-اول (بدون RAWG_API_KEY هم OK)
python3 pipeline/build_db.py --refresh  # رفرش کامل شبکه
python3 pipeline/validate.py            # اعتبارسنجی
python3 -m http.server 3000             # سایت روی http://localhost:3000
```

## منابع و مجوزها

- داده بازی از [RAWG.io](https://rawg.io) — طبق شرایط RAWG، بک‌لینک RAWG در فوتر سایت حفظ شده است.
- متادیتا/تصاویر: [Steam Store API](https://store.steampowered.com/api/appdetails?appids=730&l=english)؛ رله‌های بازی: [Valve SDR](https://api.steampowered.com/ISteamApps/GetSDRConfig/v1/?appid=730)؛ CIDR: [RIPEstat](https://stat.ripe.net) و [AWS ip-ranges](https://ip-ranges.amazonaws.com/ip-ranges.json)؛ دامنه‌های Battle.net: [BNETDocs](https://bnetdocs.org/servers).
- این پروژه فقط **متادیتای اتصال** (دامنه/CIDR/POP) منتشر می‌کند، نه محتوای ترافیک. کد: MIT (فایل [LICENSE](LICENSE)). داده‌های ساخته‌شده: همان مجوز MIT با ارجاع به منابع بالا.

---
*بیلد شبانه کش-اول (`30 3 * * *`) · اعتبارسنجی روی همه PRها · دیپلوی خودکار Pages · ربات «Add a game» برای submissions جامعه*
