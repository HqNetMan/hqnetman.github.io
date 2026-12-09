/* ============================================================
   HqNetMan — site-wide configuration (single source of truth)
   Loaded by every section (gamenetdb/, services/, blocks/, dns/).

   ┌─────────────────────────────────────────────────────────┐
   │  ANONYMOUS FORM INBOX — set ONE value and you're done.  │
   │  Visitors fill the on-site form and press Send.          │
   │  No account, no name, no sign-up for them — ever.        │
   └─────────────────────────────────────────────────────────┘

   SUBMIT_MODE  what to paste into SUBMIT_TO
   -----------  ------------------------------------------------
   "url"        your Google Apps Script Requests-API URL (RECOMMENDED —
                see apps-script/API.md), e.g.
                "https://script.google.com/macros/s/AKfycb.../exec"
                The API validates, rate-limits and stores every request in a
                Google Sheet; you review/accept/reject it via token-protected
                endpoints. No signup for visitors, no e-mail notifications.
   "formsubmit" your e-mail address, e.g. "you@gmail.com"
                (formsubmit.co — NO signup at all: the first
                submission just emails you an activation link)
   "telegram"   "BOT_TOKEN:CHAT_ID" (single string, e.g.
                "7351234:AAHfk2...:987654321" — split on the
                LAST colon). Messages arrive in your Telegram.
   "url"        any POST endpoint, e.g. a Formspree form
                "https://formspree.io/f/xkdoabce"
   ""           remote sending off; the form keeps entries in
                the visitor's browser (copy / download / email).
   ------------------------------------------------------------ */
"use strict";

window.HQ_CONFIG = {
  /* The GitHub repository this site lives in. Only used for
     metadata links — submissions NEVER require GitHub. */
  REPO: "https://github.com/HqNetMan/hqnetman.github.io",

  /* Anonymous submissions — paste your ONE value here: */
  SUBMIT_MODE: "url",          // "url" (Apps Script) | "formsubmit" | "telegram" | ""
  SUBMIT_TO: "https://script.google.com/macros/s/AKfycbwzQt1tPc-dANgGlHotpi1Zgxu7-SJdrEcYEH97AK6yUkoAQtcA40UpRFeLQWNAJ9fkiA/exec",               // ← paste your Apps Script /exec URL here
                               //   (deploy once via apps-script/README.md).
                               //   While empty, submissions are kept in the
                               //   visitor's browser (offline fallback).
};
