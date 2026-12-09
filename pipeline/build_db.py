#!/usr/bin/env python3
"""
GameNetDB data pipeline.

Merges game metadata from:
  - RAWG API          (MAIN id, if RAWG_API_KEY is set)
  - Steam Store API   (SECONDARY id: steam_appid + icons/covers + description, keyless)
and network/server data from:
  - Valve SDR config  (live POPs + relay IPs, keyless)
  - RIPEstat          (announced CIDR prefixes per ASN, keyless)
  - AWS ip-ranges     (official region CIDRs, keyless)
  - curated verified sources (Riot wiki IPs, BNETDocs domains)
plus operator overrides from scripts/overrides/overrides.json.

Outputs static JSON "API":
  data/games.json            full database
  data/index.json            lightweight search index
  data/games/{slug}.json     per-game detail
  data/lookup/by-appid.json  steam_appid -> slug
Images cached to assets/img/{covers,icons}/.

API-key frugality + speed (by design):
  - every HTTP response is cached on disk in pipeline/httpcache/ with a TTL
    (TTLs below). The folder is gitignored but PERSISTS between CI runs via
    actions/cache, so a warm build replays it and spends ~zero API calls.
  - per-game enrichment runs on a 10-thread pool with per-host rate limiters
    (steam-api 2 req/s, rawg/ripe ~7 req/s), so even a fully cold build with
    ~1000 fetches finishes in minutes instead of 30+.
  - a hard network time budget (default 20 min, --budget / GDB_BUDGET_MIN)
    guarantees the build ALWAYS completes: past the budget it uses stale cache
    or seed defaults and reports what was skipped.
  - stale-if-error: an expired cache entry beats a failed request.
  - RAWG is only queried for games whose rawg_id is still unknown, and the
    resolved id is persisted to pipeline/state/rawg-ids.json (never
    re-searched, saved incrementally so partial progress survives cancels).
  - images are only downloaded when the file does not exist yet.
  - run `python3 pipeline/build_db.py --refresh` to force a full network
    refresh; `--limit N` builds only the first N games (smoke test).

stdlib only -> runs anywhere (GitHub Actions, local).
"""
import concurrent.futures
import hashlib
import ipaddress
import json
import os
import pathlib
import re
import socket
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import unicodedata
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parents[1]          # repo root (HqNetMan)
GDB = ROOT / "gamenetdb"                                   # the GameNetDB site folder
SEED_FILE = pathlib.Path(__file__).resolve().parent / "seed" / "games.json"
OVERRIDES_FILE = pathlib.Path(__file__).resolve().parent / "overrides" / "overrides.json"
STATE_DIR = pathlib.Path(__file__).resolve().parent / "state"
RAWG_STATE_FILE = STATE_DIR / "rawg-ids.json"
CACHE_DIR = pathlib.Path(__file__).resolve().parent / "httpcache"
IMG = GDB / "assets" / "img"                               # generated -> gitignored, produced by the build
DATA = GDB / "data"                                        # generated -> gitignored, produced by the build

# TTLs (days) per source class — tuned so a nightly build makes ~0 calls.
TTL = {
    "steam": 14,      # appdetails (keyless)
    "sdr": 2,         # Valve SDR config (keyless, changes with POP updates)
    "ripestat": 7,    # announced prefixes per ASN
    "aws": 7,         # AWS ip-ranges.json
    "rawg_search": 90,# RAWG search: name -> id mapping is stable
    "rawg_detail": 30,# RAWG game detail
}

UA = {"User-Agent": "GameNetDB-static-builder/1.1 (github-pages data pipeline)"}
WARNINGS = []
CACHE_STATS = {"hit": 0, "fresh": 0, "net": 0}

socket.setdefaulttimeout(20)   # backstop: also covers DNS, which urlopen's timeout does not

WORKERS = 10                       # concurrent per-game enrichment threads
_STATS_LOCK = threading.Lock()
_PRINT_LOCK = threading.Lock()
_STATE_LOCK = threading.Lock()
_PARTNER_LOCK = threading.Lock()   # serialize relay-partner ASN resolution (rare, cached)
_DEADLINE: float | None = None     # monotonic time budget for ALL network work
_NET_OFF_HIT = False               # latched when the budget runs out (final summary)


class NetOff(Exception):
    """Time budget exhausted -> callers fall back to cache / seed defaults."""


def _net_allowed() -> bool:
    global _NET_OFF_HIT
    if _DEADLINE is not None and time.monotonic() >= _DEADLINE:
        _NET_OFF_HIT = True
        return False
    return True


# Per-host-class politeness: minimum seconds between two network hits of the
# same class, SHARED across all worker threads (a real rate limit, and far
# cheaper than the old per-call sleeps which slowed the serial build ~2x).
_NET_TAGS = (
    ("steam-api", 0.50, ("store.steampowered.com/api",)),
    ("steam-cdn", 0.10, ("steamstatic", "steamcommunity")),
    ("rawg",      0.15, ("api.rawg.io",)),
    ("ripe",      0.15, ("stat.ripe.net",)),
    ("valve-api", 0.15, ("api.steampowered.com",)),
    ("aws",       0.10, ("ip-ranges.amazonaws.com",)),
)
_tag_last: dict[str, float] = {}
_lim_lock = threading.Lock()


def _politeness(url: str):
    """Reserve the next free time slot for this host class, then sleep to it."""
    tag, wait = "other", 0.10
    for t, interval, needles in _NET_TAGS:
        if any(n in url for n in needles):
            tag, wait = t, interval
            break
    with _lim_lock:
        now = time.monotonic()
        start = max(_tag_last.get(tag, 0.0), now)
        _tag_last[tag] = start + wait
    delay = start - time.monotonic()
    if delay > 0:
        time.sleep(delay)

# ----------------------------------------------------------------------------- http
def _stat(kind: str):
    with _STATS_LOCK:
        CACHE_STATS[kind] += 1


def _raw_http(url: str, timeout: int = 15):
    _politeness(url)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def _cache_path(url: str):
    key = hashlib.sha1(url.encode()).hexdigest()[:22]
    return CACHE_DIR / f"{key}.json", CACHE_DIR / f"{key}.body"


def _redact(url: str) -> str:
    """Never let an API key end up in a cache file that gets committed."""
    return re.sub(r"([?&])key=[^&]*", r"\1key=***", url)


# one lock per cache key: concurrent workers deduplicate identical fetches
# (e.g. ten threads all wanting the AS32590 prefix list -> exactly one fetch)
_url_locks: dict[str, threading.Lock] = {}
_url_locks_guard = threading.Lock()


def _url_lock(url: str) -> threading.Lock:
    key = hashlib.sha1(url.encode()).hexdigest()[:22]
    with _url_locks_guard:
        return _url_locks.setdefault(key, threading.Lock())


def _read_cache(url: str):
    """Return (payload, age_seconds) or (None, None); corrupt entries are ignored."""
    meta_p, body_p = _cache_path(url)
    if not (meta_p.exists() and body_p.exists()):
        return None, None
    try:
        meta = json.loads(meta_p.read_text(encoding="utf-8"))
        age = time.time() - meta["ts"]
        return json.loads(body_p.read_text(encoding="utf-8")), age
    except Exception:  # noqa: BLE001
        return None, None


def _net_fetch_json(url: str, attempts: int = 3):
    """JSON fetch with BOUNDED, rate-limit-aware retries (the old code could
    spend 4 x 30 s timeouts per URL; this fails fast and honors Retry-After).
    403/404 fail fast, 429/503 honor Retry-After (capped at 30 s)."""
    last_err = None
    for attempt in range(attempts):
        if not _net_allowed():
            raise NetOff()
        try:
            raw = _raw_http(url)
            _stat("net")
            return json.loads(raw)   # parse BEFORE caching: error pages are never cached
        except NetOff:
            raise
        except urllib.error.HTTPError as e:
            last_err = e
            if e.code in (403, 404):
                raise
            if e.code in (429, 503):
                ra = e.headers.get("Retry-After") if e.headers else None
                try:
                    delay = min(float(ra), 30.0) if ra else 2.0 * (attempt + 1)
                except ValueError:
                    delay = 2.0 * (attempt + 1)
                time.sleep(delay)
            else:
                time.sleep(1.0 * (attempt + 1))
        except Exception as e:  # noqa: BLE001
            last_err = e
            time.sleep(1.0 * (attempt + 1))
    raise last_err if last_err else RuntimeError(f"fetch failed: {url}")


def get_cached(url: str, ttl_days: float, force: bool = False, fetch_url: str | None = None):
    """Disk-cached JSON fetch with TTL, stale-if-error and a hard time budget.
    `url` doubles as the cache key (pass a key-free variant for RAWG so key
    rotation doesn't bust the cache); the real request goes to `fetch_url`.
    The cache persists between CI runs via actions/cache (the folder itself is
    gitignored), so nightly builds mostly run with ZERO external calls."""
    net_url = fetch_url or url
    payload, age = _read_cache(url)
    if payload is not None and not force and age < ttl_days * 86400:
        _stat("hit" if age > 60 else "fresh")
        return payload
    lock = _url_lock(url)
    with lock:
        payload, age = _read_cache(url)          # another thread may have fetched it
        if payload is not None and not force and age < ttl_days * 86400:
            _stat("hit" if age > 60 else "fresh")
            return payload
        try:
            data = _net_fetch_json(net_url)
            CACHE_DIR.mkdir(parents=True, exist_ok=True)
            meta_p, body_p = _cache_path(url)
            meta_p.write_text(json.dumps({"url": _redact(net_url), "ts": time.time()}), encoding="utf-8")
            body_p.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            return data
        except NetOff:
            if payload is not None:              # budget gone -> degraded mode uses stale data
                return payload
            raise
        except Exception:
            if payload is not None:              # stale-if-error: expired cache beats a hard failure
                warn(f"stale-if-error: using {age / 86400:.0f}d-old cache for {urllib.parse.urlsplit(net_url).netloc}")
                return payload
            raise


def get(url: str, ttl_days: float = 7, force: bool = False, cache_url: str | None = None):
    """Cached fetch with retry, stale-if-error and budget awareness. `cache_url`:
    key-free variant used as the cache key so an API key rotation or absence
    doesn't invalidate the cache."""
    return get_cached(cache_url or url, ttl_days, force=force, fetch_url=url)


def download(url: str, dest: pathlib.Path, force: bool = False) -> str | None:
    """Download binary asset once; kept in the build tree / CI cache (never
    committed). Path returned is relative to gamenetdb/ — what the site fetches."""
    if dest.exists() and dest.stat().st_size > 800 and not force:
        return str(dest.relative_to(GDB)).replace("\\", "/")
    if not _net_allowed():
        return None
    try:
        data = _raw_http(url)
        if len(data) < 800:  # tiny response -> probably an error page
            return None
        dest.parent.mkdir(parents=True, exist_ok=True)  # CI/local: dirs are generated, not committed
        dest.write_bytes(data)
        _stat("net")
        return str(dest.relative_to(GDB)).replace("\\", "/")
    except NetOff:
        return None
    except Exception as e:  # noqa: BLE001
        WARNINGS.append(f"image download failed {url}: {e}")
        return None


def warn(msg: str):
    with _PRINT_LOCK:
        WARNINGS.append(msg)
        print(f"  [warn] {msg}", flush=True)


# ----------------------------------------------------------------------------- utils
def slugify(name: str) -> str:
    s = re.sub(r"[™®©]", "", name)
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()
    return s or "game"


def strip_html(html: str) -> str:
    txt = re.sub(r"<[^>]+>", " ", html or "")
    txt = re.sub(r"\s+", " ", txt).strip()
    txt = txt.replace("&amp;", "&").replace("&#39;", "'").replace("&quot;", '"')
    return txt


_ORPHAN_CACHE = {}  # '/24 net' -> {'asn','org','v4','v6'} or None


def _lookup_asn(ip: str) -> str | None:
    try:
        d = get(f"https://stat.ripe.net/data/network-info/data.json?resource={ip}")
        asns = (d.get("data") or {}).get("asns") or []
        return f"AS{asns[0]}" if asns else None
    except Exception as e:  # noqa: BLE001
        warn(f"network-info lookup failed for {ip}: {e}")
        return None


def resolve_partner_networks(orphan_ips: list[str]) -> tuple[list[dict], list[str]]:
    """Resolve the origin ASN of relay IPs outside the primary ASN. Keep only the
    announced prefixes that actually contain observed relays (no whole-CDN noise).
    Returns (partner network entries, still-unresolved IPs)."""
    with _PARTNER_LOCK:                       # thread-safe: called from worker pool
        return _resolve_partner_networks(orphan_ips)


def _resolve_partner_networks(orphan_ips: list[str]) -> tuple[list[dict], list[str]]:
    by_net24 = {}
    for ip in orphan_ips:
        try:
            a = ipaddress.ip_address(ip)
            if ":" in str(a):
                continue
            net24 = str(ipaddress.ip_network(f"{ip}/24", strict=False).network_address)
            by_net24.setdefault(net24, []).append(ip)
        except ValueError:
            continue
    partners: dict[str, dict] = {}
    for net24, ips in by_net24.items():
        if net24 not in _ORPHAN_CACHE:
            asn = _lookup_asn(f"{net24.rsplit('.', 1)[0]}.1")
            entry = None
            if asn:
                try:
                    holder = (get(f"https://stat.ripe.net/data/as-overview/data.json?resource={asn}").get("data") or {}).get("holder") or "partner host"
                except Exception:  # noqa: BLE001
                    holder = "partner host"
                v4, v6 = fetch_asn_prefixes(asn)
                entry = {"asn": asn, "org": holder, "v4": v4, "v6": v6}
            _ORPHAN_CACHE[net24] = entry
        entry = _ORPHAN_CACHE[net24]
        if not entry:
            continue
        # keep only prefixes that contain one of the observed relay IPs
        relevant = [p for p in entry["v4"] + entry["v6"] if ip_in_any(ips[0], [p])]
        if not relevant:
            continue
        e = partners.setdefault(entry["asn"], {"asn": entry["asn"], "org": entry["org"], "kind": "partner", "cidrs_v4": [], "cidrs_v6": []})
        for p in relevant:
            (e["cidrs_v6"] if ":" in p else e["cidrs_v4"]).append(p)
    for e in partners.values():
        e["cidrs_v4"].sort(key=lambda x: (int(ipaddress.ip_network(x).network_address), ipaddress.ip_network(x).prefixlen))
        e["cidrs_v6"].sort()
    # verify each orphan now falls inside some partner prefixes
    remaining = []
    for ip in orphan_ips:
        try:
            ipaddress.ip_address(ip)
        except ValueError:
            continue
        covered = any(ip_in_any(ip, e["cidrs_v4"] + e["cidrs_v6"]) for e in partners.values())
        if not covered:
            remaining.append(ip)
    return list(partners.values()), sorted(set(remaining))


def fetch_asn_prefixes(asn: str, force: bool = False):
    """RIPEstat announced prefixes -> (ipv4_list, ipv6_list). Cached 7 days."""
    d = get(f"https://stat.ripe.net/data/announced-prefixes/data.json?resource={asn}", TTL["ripestat"], force)
    prefixes = [p["prefix"] for p in d.get("data", {}).get("prefixes", [])]
    v4 = sorted([p for p in prefixes if ":" not in p], key=lambda x: (int(ipaddress.ip_network(x).network_address), ipaddress.ip_network(x).prefixlen))
    v6 = sorted([p for p in prefixes if ":" in p])
    return v4, v6


def ip_in_any(ip: str, nets: list[str]) -> bool:
    try:
        a = ipaddress.ip_address(ip)
        return any(a in ipaddress.ip_network(n) for n in nets)
    except ValueError:
        return False


def merge_port_ranges(pairs):
    if not pairs:
        return []
    pairs = sorted(pairs)
    out = [list(pairs[0])]
    for lo, hi in pairs[1:]:
        if lo <= out[-1][1] + 1:
            out[-1][1] = max(out[-1][1], hi)
        else:
            out.append([lo, hi])
    return out


# ----------------------------------------------------------------------------- sources
def steam_appdetails(appid: int, force: bool = False) -> dict | None:
    try:
        d = get(f"https://store.steampowered.com/api/appdetails?appids={appid}&l=english", TTL["steam"], force)
        node = (d or {}).get(str(appid), {})
        if not node.get("success"):
            return None
        return node.get("data") or {}
    except Exception as e:  # noqa: BLE001
        warn(f"steam appdetails {appid} failed: {e}")
        return None


def steam_images(appid: int, meta: dict, rec: dict, force: bool = False):
    header = meta.get("header_image") or f"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{appid}/header.jpg"
    cover = download(header, IMG / "covers" / f"{appid}.jpg", force)
    rec["cover"] = cover or header
    # capsules live in the non-hashed path: .../apps/{appid}/capsule_231x87.jpg
    # (unlisted Valve apps have no capsule -> fall back to the header image)
    capsule = f"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{appid}/capsule_231x87.jpg"
    icon = download(capsule, IMG / "icons" / f"{appid}.jpg", force)
    if not icon:
        # no second network hit: reuse the cover bytes we already downloaded
        local = IMG / "covers" / f"{appid}.jpg"
        if local.exists() and local.stat().st_size > 800:
            dest = IMG / "icons" / f"{appid}.jpg"
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(local.read_bytes())
            icon = str(dest.relative_to(GDB)).replace("\\", "/")
        else:
            icon = download(header, IMG / "icons" / f"{appid}.jpg", force)
    rec["icon"] = icon or capsule


def valve_sdr(appid: int, force: bool = False) -> dict | None:
    try:
        return get(f"https://api.steampowered.com/ISteamApps/GetSDRConfig/v1/?appid={appid}", TTL["sdr"], force)
    except Exception as e:  # noqa: BLE001
        warn(f"Valve SDR appid={appid} unavailable: {e}")
        return None


def build_valve_servers(appid: int, note: str | None, force: bool = False) -> dict:
    sdr = valve_sdr(appid, force)
    pops = []
    port_pairs = []
    relays_all = []
    if sdr:
        for code, p in (sdr.get("pops") or {}).items():
            geo = p.get("geo") or []
            pops.append({
                "code": code,
                "name": p.get("desc", code),
                "geo": [round(float(geo[1]), 2), round(float(geo[0]), 2)] if len(geo) == 2 else None,
                "relays": [r["ipv4"] for r in (p.get("relays") or []) if r.get("ipv4")],
            })
            for r in p.get("relays") or []:
                if r.get("ipv4") and r.get("port_range"):
                    port_pairs.append(tuple(r["port_range"]))
                    relays_all.append(r["ipv4"])
    v4, v6 = fetch_asn_prefixes("AS32590", force)
    primary = {"asn": "AS32590", "org": "Valve Corporation", "kind": "relay", "cidrs_v4": v4, "cidrs_v6": v6}
    networks = [primary]
    orphan = [ip for ip in relays_all if not ip_in_any(ip, v4 + v6)]
    if orphan:
        partners, still = resolve_partner_networks(orphan)
        networks.extend(partners)
        if still:
            warn(f"appid {appid}: {len(still)} relay IPs unattributed (kept in pops)")
        else:
            print(f"  [ok] {len(orphan)} partner-hosted relays resolved to {len(partners)} partner ASNs")
    return {
        "status": "public",
        "updated": None,  # filled by caller
        "pops": pops,
        "ports": merge_port_ranges(port_pairs),
        "networks": networks,
        "domains": [
            {"host": "api.steampowered.com", "kind": "service", "note": "Steam Web/API services"},
            {"host": "*.steamcontent.com", "kind": "cdn", "note": "content/download CDN"},
        ],
        "notes": note or "Live Steam Datagram Relay (SDR) config: POPs, relay IPs and ports as used by the game client. CIDRs are Valve's announced AS32590 prefixes (RIPEstat).",
        "sources": [
            {"type": "valve-sdr-api", "url": f"https://api.steampowered.com/ISteamApps/GetSDRConfig/v1/?appid={appid}"},
            {"type": "ripestat", "url": "https://stat.ripe.net/data/announced-prefixes/data.json?resource=AS32590"},
        ],
    }


RIOT_REGION_IPS = [  # verified: wiki.leagueoflegends.com/en-us/Servers
    {"code": "na", "name": "North America (NA1)", "ip": "104.160.131.3"},
    {"code": "euw", "name": "Europe West (EUW1)", "ip": "104.160.141.3"},
    {"code": "eune", "name": "Europe Nordic & East (EUN1)", "ip": "104.160.142.3"},
    {"code": "lan", "name": "Latin America North (LA1)", "ip": "104.160.136.3"},
    {"code": "br", "name": "Brazil (BR1)", "ip": "104.160.152.3"},
    {"code": "oce", "name": "Oceania (OC1)", "ip": "104.160.156.1"},
]


def build_riot_servers(is_valorant: bool, note: str | None, force: bool = False) -> dict:
    v4, v6 = fetch_asn_prefixes("AS6507", force)
    if is_valorant:
        pops = [{"code": c, "name": n, "ip": None, "geo": None} for c, n in [
            ("na", "North America"), ("eu", "Europe"), ("latam", "LATAM"), ("br", "Brazil"),
            ("ap", "Asia-Pacific"), ("kr", "Korea")]]
        note = note or "Shared Riot backbone (AS6507). Riot publishes regions but not relay IPs for VALORANT."
        status = "partial"
        sources = [
            {"type": "riot-server-select", "url": "https://support.riotgames.com/en-us/valorant/support-tools/server-select"},
            {"type": "ripestat", "url": "https://stat.ripe.net/data/announced-prefixes/data.json?resource=AS6507"},
        ]
    else:
        pops = [{"code": r["code"], "name": r["name"], "ip": r["ip"], "geo": None} for r in RIOT_REGION_IPS]
        note = note or "Region game-server IPs published by the community LoL wiki; CIDRs are Riot's announced AS6507 prefixes (RIPEstat)."
        status = "partial"
        sources = [
            {"type": "community-wiki", "url": "https://wiki.leagueoflegends.com/en-us/Servers"},
            {"type": "ripestat", "url": "https://stat.ripe.net/data/announced-prefixes/data.json?resource=AS6507"},
        ]
    return {
        "status": status,
        "updated": None,
        "pops": pops,
        "ports": [],
        "networks": [{"asn": "AS6507", "org": "Riot Games, Inc.", "kind": "relay", "cidrs_v4": v4, "cidrs_v6": v6}],
        "domains": [{"host": "api.riotgames.com", "kind": "service", "note": "Riot client/API services"}],
        "notes": note,
        "sources": sources,
    }


BLIZZARD_DOMAINS = [  # verified: bnetdocs.org/servers
    {"host": "us.actual.battle.net", "kind": "service", "port": 1119, "note": "game service (US)"},
    {"host": "eu.actual.battle.net", "kind": "service", "port": 1119, "note": "game service (EU)"},
    {"host": "kr.actual.battle.net", "kind": "service", "port": 1119, "note": "game service (KR)"},
    {"host": "prod.actual.battle.net", "kind": "service", "port": 1119, "note": "game service (region-agnostic)"},
    {"host": "us.patch.battle.net", "kind": "service", "port": 1119, "note": "patch service"},
    {"host": "eu.patch.battle.net", "kind": "service", "port": 1119, "note": "patch service"},
    {"host": "api.blizzard.com", "kind": "service", "port": 443, "note": "Blizzard API"},
]


def build_blizzard_servers(note: str | None, force: bool = False) -> dict:
    v4, v6 = fetch_asn_prefixes("AS57976", force)
    return {
        "status": "partial",
        "updated": None,
        "pops": [],
        "ports": [],
        "networks": [{"asn": "AS57976", "org": "Blizzard Entertainment, Inc.", "kind": "game",
                      "cidrs_v4": v4, "cidrs_v6": v6}],
        "domains": BLIZZARD_DOMAINS,
        "notes": note or "CIDRs are Blizzard's announced AS57976 prefixes (RIPEstat); service domains and ports from the public BNETDocs list.",
        "sources": [
            {"type": "bnetdocs", "url": "https://bnetdocs.org/servers"},
            {"type": "ripestat", "url": "https://stat.ripe.net/data/announced-prefixes/data.json?resource=AS57976"},
        ],
    }


PUBG_AWS_REGIONS = ["us-east-1", "us-east-2", "us-west-1", "us-west-2", "eu-west-1", "eu-west-2",
                    "eu-central-1", "ap-northeast-1", "ap-northeast-2", "ap-southeast-1",
                    "ap-southeast-2", "ap-south-1", "sa-east-1"]
AWS_REGION_LABELS = {
    "us-east-1": "US East (Virginia)", "us-east-2": "US East (Ohio)", "us-west-1": "US West (N. California)",
    "us-west-2": "US West (Oregon)", "eu-west-1": "EU (Ireland)", "eu-west-2": "EU (London)",
    "eu-central-1": "EU (Frankfurt)", "ap-northeast-1": "Asia (Tokyo)", "ap-northeast-2": "Asia (Seoul)",
    "ap-southeast-1": "Asia (Singapore)", "ap-southeast-2": "Asia (Sydney)", "ap-south-1": "Asia (Mumbai)",
    "sa-east-1": "South America (Sao Paulo)",
}


def build_aws_servers(note: str | None, force: bool = False) -> dict:
    d = get("https://ip-ranges.amazonaws.com/ip-ranges.json", TTL["aws"], force)
    by_region = {}
    for p in d.get("prefixes", []):
        if p.get("service") == "EC2" and p.get("region") in PUBG_AWS_REGIONS:
            by_region.setdefault(p["region"], []).append(p["ip_prefix"])
    networks = []
    for region in PUBG_AWS_REGIONS:
        cidrs = sorted(by_region.get(region, []), key=lambda x: (int(ipaddress.ip_network(x).network_address), ipaddress.ip_network(x).prefixlen))
        if cidrs:
            networks.append({"asn": "AS16509", "org": "Amazon.com, Inc.", "kind": "cloud-host",
                             "region": region, "region_label": AWS_REGION_LABELS.get(region, region),
                             "cidrs_v4": cidrs, "cidrs_v6": []})
    return {
        "status": "partial",
        "updated": None,
        "pops": [],
        "ports": [],
        "networks": networks,
        "domains": [{"host": "pubg.com", "kind": "service", "note": "official service domain"}],
        "notes": note or "PUBG live servers run on AWS EC2. CIDRs are the official AWS ip-ranges for each region (not PUBG-exclusive). Region set follows community-verified server lists.",
        "sources": [
            {"type": "aws-ip-ranges", "url": "https://ip-ranges.amazonaws.com/ip-ranges.json"},
            {"type": "community-gist", "url": "https://gist.github.com/kirankotari/938cb9452caca2d6c312be91a39e9f79"},
        ],
    }


def build_private_servers(note: str | None, org: str) -> dict:
    return {
        "status": "private",
        "updated": None,
        "pops": [],
        "ports": [],
        "networks": [],
        "domains": [],
        "notes": note or f"{org} does not publish game server IPs/CIDRs. Measure latency in-game via region/data-center select.",
        "sources": [],
    }


def build_community_servers(note: str | None, extra_domains: list | None) -> dict:
    return {
        "status": "community",
        "updated": None,
        "pops": [],
        "ports": [],
        "networks": [],
        "domains": extra_domains or [],
        "notes": note or "Gameplay servers are community-hosted; browse directories (BattleMetrics/GameTracker) for server addresses.",
        "sources": [],
    }


def build_custom_servers(custom: dict | None, via: str | None) -> dict:
    """Server data supplied inline by a community submission / operator (seed entry: custom_servers)."""
    custom = custom or {}
    return {
        "status": custom.get("status", "community"),
        "updated": None,
        "pops": custom.get("pops", []),
        "ports": custom.get("ports", []),
        "networks": custom.get("networks", []),
        "domains": custom.get("domains", []),
        "notes": custom.get("notes"),
        "sources": custom.get("sources", []),
    }


MINECRAFT_DOMAINS = [  # official Mojang services (docs.mojang.com / help.mojang.com) + well-known community server
    {"host": "sessionserver.mojang.com", "kind": "service", "port": 443, "note": "session/auth"},
    {"host": "api.mojang.com", "kind": "service", "port": 443, "note": "Mojang API"},
    {"host": "mc.hypixel.net", "kind": "community", "port": 25565, "note": "example large community server"},
]


# ----------------------------------------------------------------------------- RAWG
_RAWG_CLAIMS: dict[int, str] = {}   # rawg_id -> game name that owns it (this run)


def load_rawg_state() -> dict:
    """Persisted name -> RAWG id map: a game is searched in RAWG ONCE, ever."""
    if RAWG_STATE_FILE.exists():
        try:
            return json.loads(RAWG_STATE_FILE.read_text(encoding="utf-8"))
        except Exception:  # noqa: BLE001
            pass
    return {}


def save_rawg_state(state: dict):
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    RAWG_STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=1), encoding="utf-8")


def rawg_resolve(name: str, key: str, state: dict, force: bool = False) -> dict | None:
    """RAWG search, cached on disk (90d) AND persisted in state (forever).
    Zero API calls for any game already resolved in a previous run.

    Uniqueness guarantee (validate.py: 'rawg_ids are unique'): every RAWG id is
    claimed by exactly ONE game for this run. Franchise variants in the seed
    ('PUBG: BATTLEGROUNDS' / 'PUBG Mobile' / 'PUBG: NEW STATE', the 11 Call of
    Duty entries...) used to collide because the old code fell back to
    results[0]. Now: a state hit whose id is claimed by another game is
    discarded and re-searched; candidates already claimed are skipped (exact
    slug match still preferred, but only among unclaimed ids)."""
    hit_state = state.get(name)
    if hit_state and not force:
        with _STATE_LOCK:
            owner = _RAWG_CLAIMS.get(hit_state.get("id"))
            if owner is None:
                _RAWG_CLAIMS[hit_state.get("id")] = name
            hit_ok = owner is None or owner == name
        if hit_ok:
            _stat("hit")
            return hit_state
        warn(f"rawg_id {hit_state.get('id')} already claimed by '{owner}' "
             f"-> re-searching '{name}' for a unique entry")
    try:
        q = urllib.parse.quote(name)
        url = f"https://api.rawg.io/api/games?key={key}&search={q}&page_size=10"
        cache_url = f"https://api.rawg.io/api/games?search={q}&page_size=10"  # key-free cache key
        d = get(url, TTL["rawg_search"], force, cache_url=cache_url)
        results = d.get("results") or []
        if not results:
            return None
        want = slugify(name)
        exact = [r for r in results if r.get("slug") == want or slugify(r.get("name", "")) == want]
        ordered = exact + [r for r in results if r not in exact]
        with _STATE_LOCK:                     # atomic pick + claim (worker pool safe)
            pick = next((r for r in ordered
                         if r.get("id") is not None
                         and _RAWG_CLAIMS.get(r["id"]) in (None, name)), None)
            if pick is not None:
                _RAWG_CLAIMS[pick["id"]] = name
                state[name] = {"id": pick.get("id"), "slug": pick.get("slug")}
        if pick is None:
            warn(f"no unique RAWG entry left for '{name}' "
                 f"({len(results)} results, all claimed) -> game keeps seed identity")
            return None
        return pick
    except Exception as e:  # noqa: BLE001
        warn(f"RAWG search '{name}' failed: {e}")
        return None


def rawg_detail(rawg_id: int, key: str, force: bool = False) -> dict | None:
    try:
        url = f"https://api.rawg.io/api/games/{rawg_id}?key={key}"
        cache_url = f"https://api.rawg.io/api/games/{rawg_id}"  # key-free cache key
        return get(url, TTL["rawg_detail"], force, cache_url=cache_url)
    except Exception as e:  # noqa: BLE001
        warn(f"RAWG detail {rawg_id} failed: {e}")
        return None


# ----------------------------------------------------------------------------- overrides
def deep_merge(base: dict, patch: dict) -> dict:
    for k, v in patch.items():
        if isinstance(v, dict) and isinstance(base.get(k), dict):
            deep_merge(base[k], v)
        else:
            base[k] = v
    return base


def apply_overrides(games: list[dict]) -> list[dict]:
    if not OVERRIDES_FILE.exists():
        return games
    try:
        ov = json.loads(OVERRIDES_FILE.read_text(encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        warn(f"overrides parse failed: {e}")
        return games
    for patch in ov.get("games", []):
        match = patch.get("match") or {}
        target = None
        for g in games:
            if match.get("slug") and g["slug"] == match["slug"]:
                target = g
            elif match.get("steam_appid") and g.get("steam_appid") == match["steam_appid"]:
                target = g
            elif match.get("rawg_id") and g.get("rawg_id") == match["rawg_id"]:
                target = g
        if not target:
            warn(f"override matched nothing: {match}")
            continue
        body = {k: v for k, v in patch.items() if k not in ("match",)}
        cover_url = body.pop("cover_url", None)
        icon_url = body.pop("icon_url", None)
        if cover_url:
            p = download(cover_url, IMG / "covers" / f"{target['slug']}.jpg")
            if p:
                target["cover"] = p
        if icon_url:
            p = download(icon_url, IMG / "icons" / f"{target['slug']}.jpg")
            if p:
                target["icon"] = p
        deep_merge(target, body)
        target.setdefault("sources", []).append({"type": "operator-override", "url": "scripts/overrides/overrides.json"})
        print(f"  [override] applied to {target['slug']}")
    return games


def load_seed() -> tuple[list[dict], list[dict]]:
    """Seed games + community submissions from pipeline/overrides/user-submissions/*.json.
    Submission files carry either {"games": [...]} (new games) or {"edits": [...]} (patches)."""
    seed = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    games = list(seed.get("games", []))
    edits: list[dict] = []
    subs_dir = pathlib.Path(__file__).resolve().parent / "overrides" / "user-submissions"
    if subs_dir.exists():
        for f in sorted(subs_dir.glob("*.json")):
            try:
                data = json.loads(f.read_text(encoding="utf-8"))
                for entry in data.get("games", []):
                    entry.setdefault("server_source", "custom")
                    games.append(entry)
                    print(f"  [submission] merged {entry.get('name')} ({f.name})")
                for e in data.get("edits", []):
                    edits.append(e)
                    print(f"  [submission] queued edit for {e.get('match')} ({f.name})")
            except Exception as e:  # noqa: BLE001
                warn(f"submission {f.name} parse failed: {e}")
    return games, edits


# ----------------------------------------------------------------------------- main
def match_game(games: list[dict], match: dict) -> dict | None:
    for g in games:
        if match.get("slug") and g["slug"] == match["slug"]:
            return g
        if match.get("steam_appid") and g.get("steam_appid") == match["steam_appid"]:
            return g
        if match.get("rawg_id") and g.get("rawg_id") == match["rawg_id"]:
            return g
    return None


def dedupe_rawg_ids(games: list[dict]) -> list[dict]:
    """Final safety net for validate.py ('rawg_ids are unique'): at most one game
    keeps any given RAWG id. Keeper = the game whose name matches the RAWG slug,
    else the first alphabetically (games arrive sorted -> deterministic). Losers
    keep their seed identity without a RAWG id (they still have Steam/seed data).
    Catches collisions that slipped through via operator overrides or state files
    written by an older, buggy run."""
    groups: dict[int, list[dict]] = {}
    for g in games:
        rid = g.get("rawg_id")
        if rid:
            groups.setdefault(rid, []).append(g)
    for rid, group in groups.items():
        if len(group) < 2:
            continue
        keeper = next((g for g in group if g.get("rawg_slug")
                       and slugify(g["name"]) == g["rawg_slug"]), group[0])
        for g in group:
            if g is not keeper:
                warn(f"duplicate rawg_id {rid}: keeping '{keeper['name']}' "
                     f"(rawg_slug={keeper.get('rawg_slug')}), clearing '{g['name']}'")
                g["rawg_id"] = None
                g["rawg_slug"] = None
    return games


def apply_edits(games: list[dict], edits: list[dict]) -> list[dict]:
    """Community corrections from the 'Edit game information' issue form.
    Each edit: match (slug/appid) + set (deep-merged) + append (list extensions)."""
    if not edits:
        return games
    for e in edits:
        target = match_game(games, e.get("match") or {})
        if not target:
            warn(f"community edit matched nothing: {e.get('match')}")
            continue
        deep_merge(target, e.get("set") or {})
        for path, items in (e.get("append") or {}).items():
            node = target
            keys = path.split(".")
            for k in keys[:-1]:
                nxt = node.get(k)
                if not isinstance(nxt, dict):
                    nxt = {}
                    node[k] = nxt
                node = nxt
            lst = node.setdefault(keys[-1], [])
            if not isinstance(lst, list):
                warn(f"community edit: {path} is not a list")
                continue
            hosts = {d.get("host") for d in lst if isinstance(d, dict)} if keys[-1] == "domains" else None
            for it in items:
                if hosts is not None and isinstance(it, dict) and it.get("host") in hosts:
                    continue  # already documented
                lst.append(it)
        via = (e.get("meta") or {}).get("via") or "community-edit"
        target.setdefault("sources", []).append({"type": "community-edit", "url": via})
        sv = target.get("servers") or {}
        if isinstance(sv, dict):
            note = f"Community correction queued via {via} (pending maintainer review)."
            sv["notes"] = ((sv.get("notes") or "") + " " + note).strip()
        print(f"  [edit] applied to {target['slug']} ({via})")
    return games


def _parse_args() -> tuple[bool, int | None, float]:
    """--refresh | --limit N (smoke runs) | --budget MIN (network time budget;
    default: env GDB_BUDGET_MIN, else 20 minutes)."""
    refresh = "--refresh" in sys.argv
    limit = budget = None
    argv = sys.argv[1:]
    for i, a in enumerate(argv):
        if a == "--limit" and i + 1 < len(argv):
            limit = int(argv[i + 1])
        elif a == "--budget" and i + 1 < len(argv):
            budget = float(argv[i + 1])
    if budget is None:
        try:
            budget = float(os.environ.get("GDB_BUDGET_MIN", "20"))
        except ValueError:
            budget = 20.0
    return refresh, limit, budget


def _skeleton(s: dict, slug: str, now: str) -> dict:
    name = s["name"]
    return {
        "schema_version": 1,
        "slug": slug,
        "rawg_id": None,
        "rawg_slug": None,
        "steam_appid": s.get("steam_appid"),
        "name": name,
        "aliases": s.get("aliases", []),
        "genres": s.get("genres", []),
        "platforms": s.get("platforms", ["PC"]),
        "package_name": s.get("package_name", {}),
        "release_year": None,
        "icon": None,
        "cover": None,
        "description": s.get("description"),
        "servers": None,
        "sources": [],
    }


def build_game_record(s: dict, slug: str, rawg_key: str, rawg_state: dict, force: bool, now: str) -> dict:
    """All per-game network enrichment. Runs INSIDE the worker pool; every
    network helper already catches its own errors, so this mostly cannot throw."""
    name = s["name"]
    rec = _skeleton(s, slug, now)

    # Steam (secondary id + assets + description)
    if rec["steam_appid"]:
        meta = steam_appdetails(rec["steam_appid"], force)
        if meta:
            rec["name"] = meta.get("name", name)
            rec["description"] = rec.get("description") or strip_html(meta.get("short_description", ""))[:600]
            if not rec["description"]:
                rec["description"] = strip_html(meta.get("detailed_description", ""))[:600]
            rd = (meta.get("release_date") or {}).get("date", "")
            m = re.search(r"(19|20)\d{2}", rd or "")
            rec["release_year"] = int(m.group(0)) if m else None
            rec["genres"] = rec.get("genres") or [g.get("description", "") for g in meta.get("genres", []) if g.get("description")]
            rec["sources"].append({"type": "steam-store-api", "url": f"https://store.steampowered.com/api/appdetails?appids={rec['steam_appid']}"})
            steam_images(rec["steam_appid"], meta, rec, force)
        else:
            warn(f"steam has no data for appid {rec['steam_appid']} -> add overrides entry if needed")

    # RAWG (main id) — frugal: search ONCE per game (state), detail only if
    # Steam could not fill description/cover/release. Quota stays ~0.
    if rawg_key:
        hit = rawg_resolve(name, rawg_key, rawg_state, force)
        if hit:
            rec["rawg_id"] = hit.get("id")
            rec["rawg_slug"] = hit.get("slug")
            rec["sources"].append({"type": "rawg-api", "url": "https://rawg.io/apidocs"})
            needs_detail = (not rec.get("description") or not rec.get("cover")
                            or not rec.get("release_year") or rec.get("platforms") == ["PC"])
            if needs_detail or force:
                det = rawg_detail(hit["id"], rawg_key, force)
                if det:
                    if not rec.get("description"):
                        rec["description"] = strip_html(det.get("description_raw", ""))[:600]
                    rec["release_year"] = rec.get("release_year") or (int(det["released"][:4]) if det.get("released") else None)
                    rawg_genres = [g.get("name") for g in det.get("genres", []) if g.get("name")]
                    if rawg_genres:
                        rec["genres"] = rec["genres"] or rawg_genres
                    if not rec.get("cover") and det.get("background_image"):
                        p = download(det["background_image"], IMG / "covers" / f"rawg-{hit['id']}.jpg")
                        rec["cover"] = p or det["background_image"]
                    plats = [pl.get("platform", {}).get("name") for pl in det.get("platforms", []) if pl.get("platform", {}).get("name")]
                    if plats:
                        rec["platforms"] = plats[:6]

    # server/network data
    src = s.get("server_source", "none")
    note = s.get("server_note")
    try:
        if src == "valve-sdr" and rec["steam_appid"]:
            rec["servers"] = build_valve_servers(rec["steam_appid"], note, force)
        elif src == "riot":
            rec["servers"] = build_riot_servers(is_valorant="valorant" in name.lower(), note=note, force=force)
        elif src == "blizzard":
            rec["servers"] = build_blizzard_servers(note, force)
        elif src == "aws":
            rec["servers"] = build_aws_servers(note, force)
        elif src == "private":
            rec["servers"] = build_private_servers(note, org="Publisher")
        elif src == "community":
            rec["servers"] = build_community_servers(note, MINECRAFT_DOMAINS if "minecraft" in name.lower() else [])
        elif src == "custom":
            rec["servers"] = build_custom_servers(s.get("custom_servers"), s.get("submitted_via"))
        else:
            rec["servers"] = {"status": "unknown", "updated": None, "pops": [], "ports": [],
                              "networks": [], "domains": [], "notes": "no server data configured", "sources": []}
    except NetOff:
        warn(f"{slug}: time budget exhausted -> server data skipped (retry build later)")
        rec["servers"] = {"status": "unknown", "updated": None, "pops": [], "ports": [],
                          "networks": [], "domains": [], "notes": "network budget exhausted; rebuild to fetch", "sources": []}
    rec["servers"]["updated"] = now
    return rec


def _build_game_safe(s: dict, slug: str, rawg_key: str, rawg_state: dict, force: bool, now: str) -> dict:
    """Worker wrapper: a broken game NEVER kills the build — keep the skeleton."""
    try:
        return build_game_record(s, slug, rawg_key, rawg_state, force, now)
    except Exception as e:  # noqa: BLE001
        warn(f"'{s.get('name')}' enrichment failed ({e}) -> seed skeleton kept")
        rec = _skeleton(s, slug, now)
        rec["servers"] = {"status": "unknown", "updated": now, "pops": [], "ports": [],
                          "networks": [], "domains": [], "notes": f"enrichment failed: {e}", "sources": []}
        return rec


def main():
    global _DEADLINE
    force, limit, budget = _parse_args()
    seed_games, seed_edits = load_seed()
    if limit:
        seed_games = seed_games[:limit]
    rawg_key = os.environ.get("RAWG_API_KEY", "").strip()
    rawg_state = load_rawg_state()
    now = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")

    # serial pre-pass: assign unique slugs up-front (pure CPU, deterministic order)
    tasks = []
    used_slugs = set()
    for s in seed_games:
        base = slugify(s["name"])
        slug, n = base, 2
        while slug in used_slugs:
            slug = f"{base}-{n}"
            n += 1
        used_slugs.add(slug)
        tasks.append((s, slug))

    t0 = time.monotonic()
    _DEADLINE = t0 + budget * 60
    print(f"building {len(tasks)} games · {WORKERS} workers · network budget {budget:.0f} min "
          f"(RAWG key: {'yes' if rawg_key else 'not set'}, mode: {'REFRESH' if force else 'cache-first'})",
          flush=True)

    games: list[dict | None] = [None] * len(tasks)
    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futs = {
            pool.submit(_build_game_safe, s, slug, rawg_key, rawg_state, force, now): i
            for i, (s, slug) in enumerate(tasks)
        }
        done = 0
        for fut in concurrent.futures.as_completed(futs):
            i = futs[fut]
            games[i] = fut.result()
            done += 1
            el = time.monotonic() - t0
            left = max(el / done * (len(tasks) - done), 0)
            print(f"[{done}/{len(tasks)}] {games[i]['name']} "
                  f"({el:.0f}s elapsed, ~{left:.0f}s left)", flush=True)
            if done % 25 == 0 and rawg_key:      # persist RAWG-id progress incrementally
                with _STATE_LOCK:
                    save_rawg_state(dict(rawg_state))

    games = [g for g in games if g]
    if rawg_key:
        with _STATE_LOCK:
            save_rawg_state(dict(rawg_state))

    games = apply_overrides(games)
    games = apply_edits(games, seed_edits)
    games.sort(key=lambda g: g["name"].lower())
    games = dedupe_rawg_ids(games)          # validate.py: rawg_ids must be unique

    # counts
    def counts(rec):
        sv = rec.get("servers") or {}
        cidrs = sum(len(n.get("cidrs_v4", [])) + len(n.get("cidrs_v6", [])) for n in sv.get("networks", []))
        return {"cidr_count": cidrs, "pop_count": len(sv.get("pops", [])),
                "domain_count": len(sv.get("domains", [])), "status": sv.get("status", "unknown")}

    for g in games:
        g["counts"] = counts(g)

    stats = {
        "games": len(games),
        "cidrs": sum(g["counts"]["cidr_count"] for g in games),
        "pops": sum(g["counts"]["pop_count"] for g in games),
        "domains": sum(g["counts"]["domain_count"] for g in games),
        "with_steam_id": sum(1 for g in games if g.get("steam_appid")),
        "with_rawg_id": sum(1 for g in games if g.get("rawg_id")),
        "generated_at": now,
        "build_seconds": round(time.monotonic() - t0),
    }

    # write outputs
    DATA.mkdir(exist_ok=True)
    (DATA / "games.json").write_text(json.dumps({
        "schema_version": 1, "generated_at": now, "stats": stats, "games": games,
    }, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    index = {"generated_at": now, "games": [{
        "slug": g["slug"], "rawg_id": g["rawg_id"], "steam_appid": g["steam_appid"],
        "name": g["name"], "aliases": g["aliases"], "genres": g["genres"],
        "package_name": g.get("package_name") or {},
        "status": (g.get("servers") or {}).get("status", "unknown"),
        "icon": g["icon"], "cover": g["cover"], "release_year": g["release_year"],
        **g["counts"],
    } for g in games]}
    (DATA / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    (DATA / "games").mkdir(exist_ok=True)
    for g in games:
        (DATA / "games" / f"{g['slug']}.json").write_text(json.dumps({
            "generated_at": now, "game": g,
        }, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    (DATA / "lookup").mkdir(exist_ok=True)
    (DATA / "lookup" / "by-appid.json").write_text(json.dumps(
        {str(g["steam_appid"]): g["slug"] for g in games if g.get("steam_appid")},
        ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    print(json.dumps(stats, indent=2))
    budget_spent = time.monotonic() - t0
    print(f"\nfinished in {budget_spent:.0f}s (network budget was {budget:.0f} min)"
          + ("  <- BUDGET HIT: some network work was skipped/stale; rerun to complete" if _NET_OFF_HIT else ""))
    print(f"cache: {CACHE_STATS['hit']} hits · {CACHE_STATS['fresh']} fresh-writes ·"
          f" {CACHE_STATS['net']} network calls"
          + ("" if CACHE_STATS["net"] else "  <- zero external calls this run"))
    if WARNINGS:
        print(f"\n{len(WARNINGS)} warnings:")
        for w in WARNINGS:
            print(" -", w)
    return 0


if __name__ == "__main__":
    sys.exit(main())
