# HqNetMan Requests API

`apps-script/Code.gs` is a small **JSON API** deployed as a Google Apps Script
Web App. It receives the site's anonymous contribution form, stores every
request in a Google Sheet, and gives you private endpoints to **list, verify,
approve or reject** them.

No setup ceremony — the backing sheet is created automatically on the first
request. No e-mail notifications anywhere.

---

## One-time setup

1. Open [script.google.com](https://script.google.com) → **New project** →
   paste `Code.gs` → Save.
2. Set your **token** (one of the two — see "The token" below):
   - edit the `API_TOKEN` **variable** at the top of `Code.gs` (simplest), **or**
   - *Project Settings (⚙) → Script Properties → add* `API_TOKEN` = a long
     random string (overrides the variable, no redeploy needed to rotate).
3. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Copy the `/exec` URL into `assets/js/config.js`:

   ```js
   SUBMIT_MODE: "url",
   SUBMIT_TO:   "https://script.google.com/macros/s/AKfycb.../exec",
   ```

The Google Sheet is created lazily on the first submission
(`SHEET_ID` is stored in Script Properties automatically).

---

## Endpoints

Base: `https://script.google.com/macros/s/…/exec`

### Public — no token

| Endpoint | Description |
|---|---|
| `GET ?action=ping` | Health check. Returns service info + version. |
| `POST` (form body) with `payload=<json>` | Submit a request. This is what the site form calls. Honeypot `_hp`, validation, rate limits apply. |
| `GET ?action=verify&id=s…` | Status of one request. Returns **only** `id`, `kind`, `status`, `received` — never the content. |

## The token

The admin token is a secret **you choose**. Two ways to set it:

1. **Variable (simplest):** open `Code.gs`, edit the `API_TOKEN` variable at
   the very top, save, then **Deploy → Manage deployments → ✏ → New version**.
2. **Script Property (no redeploy needed):** *Project Settings (⚙) → Script
   Properties →* `API_TOKEN` = a long random string — or run
   `setApiToken("a-long-random-secret")` once from the editor. This **overrides**
   the variable.

If neither is set, admin endpoints answer `token_not_configured` (with a `hint`
field explaining the fix). The token never ships in the frontend; call these
endpoints from curl, a browser, your Sheets, or a private tool.

---

### Admin — require `token`

| Endpoint | Description |
|---|---|
| `GET ?action=list&token=…` | Newest requests. Optional filters: `limit` (1–100, default 20), `status` (`NEW` / `APPROVED` / `REJECTED`), `kind` (`game` / `service` / `dns` / `edit` / `blocks`). |
| `GET ?action=get&id=s…&token=…` | One request with its full sanitized payload. |
| `GET ?action=approve&id=s…&token=…` | Mark a request `APPROVED`. |
| `GET ?action=reject&id=s…&token=…` | Mark a request `REJECTED`. |
| `GET ?action=stats&token=…` | Counts by status and kind. |

All admin endpoints also accept `POST` with a JSON body:

```json
{"action": "approve", "id": "sabc123", "token": "YOUR_TOKEN"}
```

---

## Request kinds & accepted fields

Every submission is one of five `kind` values. Unknown fields are ignored,
strings are sanitized, arrays are capped.

| kind | required | optional |
|---|---|---|
| `game` | `name` | `steam_appid`, **`package_name`** (Android package id *or* Windows process name — e.g. `com.tencent.tmgp.pubgmhd`, `cs2.exe`), `domains[]`, `cidrs[]`, `regions[]`, `sources[]`, `notes`, `reply_email` |
| `service` | `name` | **`country`** (what country this service belongs to — `iran`, `global`, `ru`, …), `domains[]`, `cidrs[]`, `sources[]`, `notes`, `reply_email` |
| `dns` | `name` | `ips[]`, `encrypted[]`, `sources[]`, `notes`, `reply_email` |
| `edit` | `game`, `changes` | `steam_appid`, `sources[]`, `reply_email` |
| `blocks` | `country`, `problem` | `sources[]`, `reply_email` |

Caps: payload ≤ 12 KB · arrays ≤ 24 items · per-field length caps enforced.

---

## Workflow

```
visitor submits form ──► row appended (Status = NEW)
                                    │
   curl "?action=list&token=…&status=NEW"
                                    │
        ┌── good ──► approve?id=… ──► APPROVED ──► merge into seed,
        │                                        next pipeline build ships it
        └── bad  ──► reject?id=…  ──► REJECTED
```

`?action=verify&id=…` is the public link you can give a submitter who wants to
know whether their request was reviewed.

---

## Cheat sheet

```bash
URL="https://script.google.com/macros/s/XXXX/exec"
TOKEN="your-secret"

# health
curl "$URL?action=ping"

# submit (same POST the site form sends)
curl -X POST -d 'payload={"kind":"game","name":"Test Game","package_name":"cs2.exe"}' "$URL"
# → {"ok":true,"id":"smfy…","verify":"append ?action=verify&id=smfy…"}

# check status publicly
curl "$URL?action=verify&id=smfy…"
# → {"ok":true,"id":"smfy…","kind":"game","status":"NEW","received":"…"}

# review queue — latest 20 NEW requests
curl "$URL?action=list&token=$TOKEN&status=NEW&limit=20"

# one request in full
curl "$URL?action=get&id=smfy…&token=$TOKEN"

# accept / not accept
curl "$URL?action=approve&id=smfy…&token=$TOKEN"
curl "$URL?action=reject&id=smfy…&token=$TOKEN"

# counters
curl "$URL?action=stats&token=$TOKEN"
```

## Error codes

| error | meaning |
|---|---|
| `token_not_configured` | No token set — add the `API_TOKEN` variable or Script Property (the response includes a `hint`). |
| `unauthorized` | Wrong token (the response includes a `hint` with the correct URL shape). |
| `unknown_action` / `unknown_kind` / `unknown_id` | Bad action / kind / id. |
| `missing_payload`, `payload_not_json`, `payload_not_object` | Malformed submission body. |
| `payload_too_large` | Over the 12 KB cap. |
| `missing:<field>` | A required field is empty. |
| `bad_item:<field>`, `not_array:<field>`, `too_many:<field>` | Array validation failed. |
| `bad_int`, `bad_email`, `bad_country` | Scalar validation failed. |
| `rate_global`, `rate_fingerprint` | Hourly rate limit hit (150/h site-wide, 3/h same content). |
| `internal_error` | Something unexpected — check the Apps Script executions log. |

## Security layers

| Layer | Detail |
|---|---|
| Honeypot | hidden `_hp` field — bots dropped silently |
| Whitelist | only the fields defined per `kind` are read |
| Validation | strict regex for domain / CIDR / IP / URL / e-mail / country code |
| Size caps | 12 KB payload, 24 items per array, per-string caps |
| Sanitize | control chars stripped, whitespace collapsed |
| Rate limit | 150/h whole site + 3/h identical content (SHA-256 fingerprint), under LockService |
| Admin auth | `list/get/approve/reject/stats` require your `API_TOKEN` |
| Public verify | returns status only — no content leaks |
| No e-mail | nothing is mailed anywhere, no `NOTIFY_EMAIL` support |
