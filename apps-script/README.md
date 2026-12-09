# HqNetMan Requests API — Google Apps Script backend

این پوشه **بک‌اند فرم‌های ناشناس سایت HqNetMan** است
(`assets/js/hq-submit.js`). بازدیدکننده فقط فرم را پر می‌کند؛ ثبت‌ها در یک
Google Sheet ذخیره می‌شوند و خودتان از طریق همان API لیست می‌گیرید، بررسی می‌کنید
و **تأیید یا رد** می‌کنید.

A simple, secure Google Apps Script **API** that receives the site's anonymous
contribution forms, stores them in a Google Sheet, and lets you review and
accept/reject them.

> **مستندات کامل API: [`API.md`](API.md)** — Full API documentation lives in
> [`API.md`](API.md).

---

## راه‌اندازی (۲ دقیقه)

1. به [script.google.com](https://script.google.com) بروید → **New project** →
   کل محتوای [`Code.gs`](Code.gs) را جای‌گذاری و ذخیره کنید.
2. توکن مدیریت را یک‌بار تنظیم کنید (متغیری که خودتان تعیین می‌کنید):
   - *Project Settings (⚙) → Script Properties →* پراپرتی `API_TOKEN` با یک
     مقدار تصادفی بلند، **یا**
   - اجرای یک‌بارهٔ `setApiToken("یک-راز-بلند")` از ادیتور.
3. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
4. URL پایانی `/exec` را در
   [`assets/js/config.js`](../assets/js/config.js) بگذارید:

   ```js
   SUBMIT_MODE: "url",
   SUBMIT_TO:   "https://script.google.com/macros/s/AKfycb.../exec",
   ```

هیچ کار «راه‌اندازی» دیگری لازم نیست: Google Sheet روی اولین ثبت به‌صورت خودکار
ساخته می‌شود (`SHEET_ID` خودکار در Script Properties ذخیره می‌شود).
هیچ ایمیلی فرستاده نمی‌شود.

## Endpoint ها

| عمومی (بدون توکن) | توضیح |
|---|---|
| `GET ?action=ping` | بررسی سلامت سرویس |
| `POST` با `payload=<json>` | ثبت درخواست (همان چیزی که فرم سایت می‌فرستد) |
| `GET ?action=verify&id=…` | وضعیت یک ثبت (فقط id/kind/status — بدون محتوا) |

| مدیریتی (با `token`) | توضیح |
|---|---|
| `GET ?action=list&token=…` | آخرین ثبت‌ها؛ با `limit`، `status`، `kind` فیلتر می‌شود |
| `GET ?action=get&id=…&token=…` | یک ثبت با محتوای کامل |
| `GET ?action=approve&id=…&token=…` | تأیید ثبت |
| `GET ?action=reject&id=…&token=…` | رد ثبت |
| `GET ?action=stats&token=…` | شمارنده‌ها بر اساس وضعیت و نوع |

## لایه‌های امنیتی

| لایه | توضیح |
|---|---|
| **Honeypot** | فیلد مخفی `_hp` که فقط ربات‌ها پر می‌کنند → دور ریخته می‌شود |
| **Whitelist فیلدها** | فقط فیلدهای تعریف‌شده برای هر `kind` خوانده می‌شود |
| **اعتبارسنجی نوع** | regex سختگیرانه برای دامنه، CIDR، IP، URL، ایمیل، کد کشور |
| **سقف حجم** | کل payload ≤ ۱۲KB، هر آرایه ≤ ۲۴ آیتم |
| **Sanitize** | حذف کاراکترهای کنترلی و فشرده‌سازی فاصله‌ها |
| **Rate limit** | ۱۵۰ ثبت در ساعت برای کل سایت + ۳ ثبت در ساعت برای محتوای تکراری |
| **LockService** | شمارنده‌ها و append ردیف‌ها تحت قفل — بدون race condition |
| **احراز هویت مدیریتی** | `list/get/approve/reject/stats` توکن `API_TOKEN` می‌خواهند |
| **بدون ایمیل** | هیچ اعلان ایمیلی وجود ندارد |

## مالکیت داده

Sheet در حساب خود شماست. Apps Script فقط به همان Sheet دسترسی دارد. برای
انتقال، هر وقت بخواهید می‌توانید Sheet را export کنید.

---

## English quick start

1. Paste [`Code.gs`](Code.gs) into a new project at [script.google.com](https://script.google.com).
2. Set the admin token once (Script Property `API_TOKEN`, or run `setApiToken("...")`).
3. **Deploy → Web app** — Execute as *Me*, access *Anyone*.
4. Paste the `/exec` URL into `assets/js/config.js` → `SUBMIT_TO`
   (keep `SUBMIT_MODE: "url"`).

The sheet is created automatically on the first request — no `setup()` to run,
no e-mail notifications. All admin endpoints (`list`, `get`, `approve`,
`reject`, `stats`) need your token; the site form and the public `verify`
endpoint do not.

**Full documentation: [`API.md`](API.md).**
