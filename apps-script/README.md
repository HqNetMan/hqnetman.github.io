# باک اندپوینت Google Apps Script — دریافت فرم‌های ناشناس سایت

این پوشه یک **بک‌اند ساده و امن** برای فرم مشارکت ناشناس سایت HqNetMan است
(`assets/js/hq-submit.js`). بازدیدکننده فقط فرم را پر می‌کند؛ ارسال به Google Sheet
شما می‌رسد — بدون حساب، بدون توکن در کد فرانت‌اند، بدون افشای ایمیل.

A simple, secure Google Apps Script backend that receives the site's anonymous
contribution forms and stores them in a Google Sheet.

---

## چرا Apps Script؟

| نیاز | راه‌حل این پوشه |
|---|---|
| فرم ناشناس، بدون ثبت‌نام برای بازدیدکننده | Web App با دسترسی «Anyone» — فقط یک POST |
| امنیت در برابر ربات‌ها و اسپم | honeypot + اعتبارسنجی سختگیرانه + rate limit |
| ذخیرهٔ تمام ثبت‌ها | یک Google Sheet مرتب با ستون وضعیت |
| بدون کلید و توکن در کد فرانت | تنها URL اسکریپت در `config.js` می‌آید |

## راه‌اندازی (۵ دقیقه)

1. به [script.google.com](https://script.google.com) بروید → **New project** → کل
   محتوای [`Code.gs`](Code.gs) را جای‌گذاری و ذخیره کنید.
2. تابع `setup` را **یک بار** از ادیتور اجرا کنید (مجوز می‌خواهد). این کار:
   - یک Google Sheet به نام «HqNetMan submissions» می‌سازد؛
   - شناسه‌اش را در Script Properties ذخیره می‌کند؛
   - آدرس Sheet را در Log چاپ می‌کند.
3. **Deploy → New deployment → Web app** با این تنظیمات:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. URL پایان `/exec` را کپی کنید و در
   [`assets/js/config.js`](../assets/js/config.js) بگذارید:

   ```js
   SUBMIT_MODE: "url",
   SUBMIT_TO:   "https://script.google.com/macros/s/AKfycb.../exec",
   ```

5. تمام! از این به بعد هر فرم بازی/سرویس/DNS/اصلاح که بازدیدکننده‌ها می‌فرستند،
   به‌صورت یک ردیف جدید در Sheet ذخیره می‌شود (ستون Status = `NEW`).
   بعد از بررسی، آن را `MERGED` یا `SPAM` کنید.

### اختیاری: ایمیل اطلاع‌رسانی

در ادیتور اسکریپت، این را یک بار اجرا کنید:

```js
setNotifyEmail("you@example.com");
```

از آن پس برای هر ثبت، یک ایمیل کوتاه می‌گیرید (به سهمیهٔ روزانهٔ MailApp احترام
می‌گذارد؛ ردیف‌ها حتی اگر ایمیل ناموفق باشد ذخیره می‌شوند).

### تست سریع

```bash
curl -X POST -d 'payload={"kind":"dns","name":"Test DNS","ips":["1.2.3.4"]}' \
  "https://script.google.com/macros/s/XXXX/exec"
# {"ok":true,"id":"s..."}
```

---

## لایه‌های امنیتی

| لایه | توضیح |
|---|---|
| **Honeypot** | فیلد مخفی `_hp` که فقط ربات‌ها پر می‌کنند → بی‌سروصدا دور ریخته می‌شود |
| **Whitelist فیلدها** | فقط فیلدهای تعریف‌شده برای هر `kind` خوانده می‌شوند؛ بقیه نادیده گرفته می‌شوند |
| **اعتبارسنجی نوع** | regex سختگیرانه برای دامنه، CIDR، IP، URL، ایمیل، کد کشور |
| **سقف حجم** | کل payload ≤ ۱۲KB، هر آرایه ≤ ۲۴ آیتم، هر رشته سقف دارد |
| **Sanitize** | حذف کاراکترهای کنترلی و فشرده‌سازی فاصله‌ها |
| **Rate limit** | سقف ۱۵۰ ثبت در ساعت برای کل سایت + ۳ ثبت در ساعت برای محتوای تکراری (هَش SHA-256) |
| **LockService** | شمارنده‌ها و append ردیف‌ها تحت قفل — بدون race condition |
| **بدون اسرار در کلاینت** | هیچ توکنی در کد فرانت نیست؛ فقط URL اسکریپت |

## مالکیت داده

Sheet در حساب خود شماست. Apps Script فقط به همان Sheet دسترسی دارد (دسترسی اسکوپ
اسکریپت). برای انتقال، هر وقت بخواهید می‌توانید Sheet را export کنید.

## پیکربندی (بالای Code.gs)

| پارامتر | پیش‌فرض | معنی |
|---|---|---|
| `MAX_JSON_CHARS` | 12000 | سقف حجم JSON ورودی |
| `GLOBAL_HOUR_CAP` | 150 | سقف ثبت در ساعت برای کل سایت |
| `FINGERPRINT_HOURLY_CAP` | 3 | سقف ثبت محتوای تکراری در ساعت |
| `NOTIFY_EMAIL` | — | (Script Properties) ایمیل اطلاع‌رسانی |

---

## English quick start

1. Paste [`Code.gs`](Code.gs) into a new project at [script.google.com](https://script.google.com).
2. Run the `setup` function once (creates the "Submissions" Google Sheet).
3. **Deploy → Web app** — Execute as *Me*, access *Anyone*.
4. Paste the `/exec` URL into `assets/js/config.js` → `SUBMIT_TO`
   (keep `SUBMIT_MODE: "url"`).
5. Submissions (games, services, DNS resolvers, corrections, country reports)
   appear as rows in the sheet with `Status = NEW`.

Security: honeypot + strict per-kind field whitelist and regex validation +
12 KB payload cap + per-fingerprint (3/h) and global (150/h) rate limits +
LockService for counters. No secrets live in the frontend.
