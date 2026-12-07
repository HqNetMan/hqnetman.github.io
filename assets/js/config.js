/* ============================================================
   HqNetMan — site-wide configuration (single source of truth)
   Loaded by every section (gamenetdb/, services/, blocks/).
   ============================================================ */
"use strict";

window.HQ_CONFIG = {
  /* The GitHub repository this site lives in.
     ALL "add / edit / contribute" links are built from this one value —
     if you ever rename the repo, change only this line. */
  REPO: "https://github.com/HqNetMan/hqnetman.github.io",

  /* Anonymous submissions — no account, no name, no sign-up.
     Paste a form endpoint here and the on-site "Contribute" form posts to it
     directly. Recommended free option: https://formspree.io
       1) create a free account (owner only — visitors never need one),
       2) create a form, copy its endpoint (looks like "https://formspree.io/f/xkdoabce"),
       3) paste it below. Submissions arrive in your inbox / dashboard.
     Any endpoint that accepts a plain HTTP POST of form fields works too
     (e.g. a Google Apps Script web app).
     Leave "" to disable remote sending — the form then offers
     copy-as-JSON / download / e-mail fallbacks instead. */
  FORM_ENDPOINT: "",
};
