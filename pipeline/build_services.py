#!/usr/bin/env python3
"""
ServiceNetDB pipeline.

Builds the static "API" for the Services section from keyless official sources:
  goog.json / cloud.json   -> Google / Google Cloud published ranges
  ip-ranges.amazonaws.com  -> AWS
  Azure Service Tags       -> Microsoft Azure (weekly official file)
  endpoints.office.com     -> Microsoft 365 (official web service)
  api.cloudflare.com /ips  -> Cloudflare
  core.telegram.org        -> Telegram official cidr.txt
  api.github.com/meta      -> GitHub
  openai.com/*.json        -> ChatGPT / GPTBot / OAI-SearchBot published ranges
  RIPEstat announced-prefixes -> networks that publish ranges via their ASN

Outputs (generated at build time, never committed):
  services/data/services.json           lightweight index
  services/data/services/{slug}.json    per-service detail (domains + networks)
  services/data/services/{slug}.txt     one CIDR per line (copy-ready)

Community submissions from pipeline/overrides/user-submissions/*.json
({"services": [...]}) are merged on top of the seed catalog.

stdlib only. Shares pipeline/httpcache/ with build_db.py (same layout),
so repeated builds cost ~zero network calls.
"""
import hashlib
import ipaddress
import json
import pathlib
import re
import sys
import time
import urllib.request
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parents[1]
SERVICES = ROOT / "services"
SEED_FILE = pathlib.Path(__file__).resolve().parent / "seed" / "services.json"
SUBS_DIR = pathlib.Path(__file__).resolve().parent / "overrides" / "user-submissions"
CACHE_DIR = pathlib.Path(__file__).resolve().parent / "httpcache"

TTL = {
    "goog": 2,        # Google publishes fresh files regularly
    "aws": 2,
    "cf-api": 2,
    "gh-meta": 2,
    "openai": 3,
    "azure": 7,       # official weekly cadence
    "m365": 7,        # official weekly cadence
    "telegram": 7,
    "ripestat": 7,
}

UA = {"User-Agent": "HqNetMan-ServiceNetDB/1.0 (static data pipeline)"}
WARNINGS = []
CACHE_STATS = {"hit": 0, "net": 0}


def warn(msg: str):
    WARNINGS.append(msg)
    print(f"  [warn] {msg}")


# ----------------------------------------------------------------- http cache
def _cache_paths(url: str):
    key = hashlib.sha1(url.encode()).hexdigest()[:22]
    return CACHE_DIR / f"{key}.json", CACHE_DIR / f"{key}.body"


def fetch_bytes(url: str, ttl_days: float, force: bool = False) -> bytes:
    """Disk-cached raw fetch (shared cache layout with build_db.py)."""
    meta_p, body_p = _cache_paths(url)
    if not force and meta_p.exists() and body_p.exists():
        try:
            meta = json.loads(meta_p.read_text(encoding="utf-8"))
            if time.time() - meta["ts"] < ttl_days * 86400:
                CACHE_STATS["hit"] += 1
                return body_p.read_bytes()
        except Exception:  # noqa: BLE001
            pass
    last = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=60) as r:
                raw = r.read()
            CACHE_DIR.mkdir(parents=True, exist_ok=True)
            meta_p.write_text(json.dumps({"url": url, "ts": time.time()}), encoding="utf-8")
            body_p.write_bytes(raw)
            CACHE_STATS["net"] += 1
            time.sleep(0.5)
            return raw
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(1.2 * (attempt + 1))
    raise last


def fetch_json(url: str, ttl_days: float, force: bool = False):
    return json.loads(fetch_bytes(url, ttl_days, force).decode("utf-8", "replace"))


def fetch_text(url: str, ttl_days: float, force: bool = False) -> str:
    return fetch_bytes(url, ttl_days, force).decode("utf-8", "replace")


# ----------------------------------------------------------------- ip helpers
def collapse(cidrs: list[str]):
    """Deduplicate + merge overlapping CIDRs. Returns (v4_sorted, v6_sorted)."""
    v4, v6 = [], []
    for c in cidrs:
        try:
            net = ipaddress.ip_network(str(c).strip(), strict=False)
        except ValueError:
            warn(f"skipping invalid CIDR {c!r}")
            continue
        (v4 if net.version == 4 else v6).append(net)
    out = []
    for group in (v4, v6):
        out.append([str(m) for m in ipaddress.collapse_addresses(group)])
    return out[0], out[1]


def split46(ranges: list[str]):
    v4 = [str(r) for r in ranges if ":" not in str(r)]
    v6 = [str(r) for r in ranges if ":" in str(r)]
    return v4, v6


def sort46(v4: list[str], v6: list[str]):
    v4 = sorted(set(v4), key=lambda x: (int(ipaddress.ip_network(x).network_address),
                                        ipaddress.ip_network(x).prefixlen))
    return v4, sorted(set(v6))


# ----------------------------------------------------------------- fetchers
def f_goog(url: str, label: str, force: bool, org: str, asn: str | None):
    d = fetch_json(url, TTL["goog"], force)
    ranges = []
    for p in d.get("prefixes", []):
        if p.get("ipv4Prefix"):
            ranges.append(p["ipv4Prefix"])
        if p.get("ipv6Prefix"):
            ranges.append(p["ipv6Prefix"])
    v4, v6 = sort46(*split46(ranges))
    return [{"label": label, "org": org, "asn": asn, "kind": "official", "cidrs_v4": v4, "cidrs_v6": v6}]


def f_aws(url: str, label: str, force: bool):
    d = fetch_json(url, TTL["aws"], force)
    ranges = [p["ip_prefix"] for p in d.get("prefixes", []) if p.get("ip_prefix")]
    ranges += [p["ipv6_prefix"] for p in d.get("ipv6_prefixes", []) if p.get("ipv6_prefix")]
    v4, v6 = collapse(ranges)
    return [{"label": label, "org": "Amazon.com, Inc.", "asn": "AS16509", "kind": "official",
             "cidrs_v4": v4, "cidrs_v6": v6}]


def f_cf(url: str, label: str, force: bool):
    d = fetch_json(url, TTL["cf-api"], force).get("result", {})
    v4, v6 = sort46(d.get("ipv4_cidrs", []), d.get("ipv6_cidrs", []))
    return [{"label": label, "org": "Cloudflare, Inc.", "asn": "AS13335", "kind": "official",
             "cidrs_v4": v4, "cidrs_v6": v6}]


def f_telegram(url: str, label: str, force: bool):
    text = fetch_text(url, TTL["telegram"], force)
    lines = [ln.strip() for ln in text.splitlines()
             if ln.strip() and not ln.strip().startswith("#")]
    v4, v6 = collapse(lines)
    return [{"label": label, "org": "Telegram Messenger Inc.", "asn": None, "kind": "official",
             "cidrs_v4": v4, "cidrs_v6": v6}]


def f_ghmeta(url: str, label: str, force: bool):
    d = fetch_json(url, TTL["gh-meta"], force)
    nets = []
    for key in ("hooks", "web", "api", "git", "pages", "actions", "packages"):
        ranges = d.get(key) or []
        if not ranges:
            continue
        v4, v6 = sort46(*split46(ranges))
        nets.append({"label": f"GitHub · {key}", "org": "GitHub, Inc.", "asn": None,
                     "kind": "official", "cidrs_v4": v4, "cidrs_v6": v6})
    return nets


def f_openai(cfg: dict, force: bool):
    nets = []
    for f in cfg.get("files", []):
        try:
            d = fetch_json(f["url"], TTL["openai"], force)
            # OpenAI publishes Google-style files: {"prefixes": [{"ipv4Prefix": "...",
            # "ipv6Prefix": "..."}]} — accept plain string entries as well.
            ranges = []
            for p in d.get("prefixes", []):
                if isinstance(p, str):
                    ranges.append(p)
                    continue
                if p.get("ipv4Prefix"):
                    ranges.append(p["ipv4Prefix"])
                if p.get("ipv6Prefix"):
                    ranges.append(p["ipv6Prefix"])
            v4, v6 = sort46(*split46(ranges))
            if v4 or v6:
                nets.append({"label": f["label"], "org": "OpenAI OpCo, LLC", "asn": None,
                             "kind": "official", "cidrs_v4": v4, "cidrs_v6": v6})
        except Exception as e:  # noqa: BLE001
            warn(f"openai file {f['url']} failed: {e}")
    return nets


def f_asn(cfg: dict, force: bool):
    asn = cfg["asn"]
    d = fetch_json(cfg["url"], TTL["ripestat"], force)
    prefixes = [p["prefix"] for p in (d.get("data", {}) or {}).get("prefixes", [])]
    v4, v6 = sort46(*split46(prefixes))
    return [{"label": cfg.get("label") or asn, "org": cfg.get("org") or asn, "asn": asn,
             "kind": "derived", "cidrs_v4": v4, "cidrs_v6": v6}]


def f_azure(cfg: dict, force: bool):
    """Discover the current ServiceTags_Public_*.json URL from the download page."""
    nets = []
    try:
        page = fetch_text(cfg["url"], TTL["azure"], force)
        m = re.search(r"https://download\.microsoft\.com/[^\"'<> ]+?ServiceTags_Public_[^\"'<> ]+?\.json",
                      page)
        if not m:
            raise RuntimeError("ServiceTags file URL not found on download page")
        d = fetch_json(m.group(0), TTL["azure"], force)
        tags = cfg.get("tags") or ["AzureCloud"]
        groups = {}
        for v in d.get("values", []):
            name = v.get("name") or ""
            if not any(name == t or name.startswith(t + ".") for t in tags):
                continue
            pref = (v.get("properties") or {}).get("addressPrefixes") or []
            if pref:
                groups.setdefault(name, []).extend(pref)
        for name in sorted(groups):
            v4, v6 = collapse(groups[name])
            nets.append({"label": name, "org": "Microsoft Corporation", "asn": None,
                         "kind": "official", "cidrs_v4": v4, "cidrs_v6": v6})
    except Exception as e:  # noqa: BLE001
        warn(f"azure service tags failed: {e}")
    return nets


def f_m365(url: str, force: bool):
    try:
        d = fetch_json(url, TTL["m365"], force)
        groups = {}
        for e in d:
            area = e.get("serviceArea") or "Common"
            groups.setdefault(area, []).extend(e.get("ips") or [])
        area_names = {"Exchange": "Exchange Online", "SharePoint": "SharePoint / OneDrive",
                      "Skype": "Microsoft Teams", "Common": "Microsoft 365 common"}
        nets = []
        for area in sorted(groups):
            v4, v6 = collapse(groups[area])
            if not v4 and not v6:
                continue
            nets.append({"label": area_names.get(area, area), "org": "Microsoft Corporation",
                         "asn": None, "kind": "official", "cidrs_v4": v4, "cidrs_v6": v6})
        return nets
    except Exception as e:  # noqa: BLE001
        warn(f"m365 endpoints failed: {e}")
        return []


def build_networks(seed: dict, force: bool):
    fetch = seed.get("fetch")
    if not fetch:
        return []
    fmt = fetch.get("format")
    url = fetch.get("url", "")
    try:
        if fmt == "goog":
            is_cloud = "cloud.json" in url
            return f_goog(url, fetch.get("label", "official ranges"), force, "Google LLC",
                          "AS396982" if is_cloud else "AS15169")
        if fmt == "aws":
            return f_aws(url, fetch.get("label", "AWS official ip-ranges"), force)
        if fmt == "cf-api":
            return f_cf(url, fetch.get("label", "Cloudflare official ranges"), force)
        if fmt == "telegram-txt":
            return f_telegram(url, fetch.get("label", "Telegram official cidr.txt"), force)
        if fmt == "gh-meta":
            return f_ghmeta(url, fetch.get("label", "GitHub official meta"), force)
        if fmt == "openai":
            return f_openai(fetch, force)
        if fmt == "asn":
            return f_asn(fetch, force)
        if fmt == "azure-tags":
            return f_azure(fetch, force)
        if fmt == "m365":
            return f_m365(url, force)
        warn(f"unknown fetch format {fmt!r} for {seed.get('slug')}")
    except Exception as e:  # noqa: BLE001
        warn(f"fetch failed for {seed.get('slug')} ({fmt}): {e}")
    return []


# ----------------------------------------------------------------- community
def load_submissions():
    """Community service submissions: {"services": [...]} in user-submissions/*.json."""
    extras = []
    if SUBS_DIR.exists():
        for f in sorted(SUBS_DIR.glob("*.json")):
            try:
                data = json.loads(f.read_text(encoding="utf-8"))
                for sv in data.get("services", []):
                    sv.setdefault("category", "web")
                    sv.setdefault("country", "global")
                    sv["submitted_via"] = f.stem
                    extras.append(sv)
                    print(f"  [submission] service {sv.get('name')} ({f.name})")
            except Exception as e:  # noqa: BLE001
                warn(f"submission {f.name} parse failed: {e}")
    return extras


# ----------------------------------------------------------------- main
def main() -> int:
    force = "--refresh" in sys.argv
    now = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")

    seed_doc = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    entries = list(seed_doc.get("services", []))
    by_slug = {e.get("slug"): e for e in entries if e.get("slug")}

    for sv in load_submissions():
        slug = sv.get("slug")
        if slug and slug in by_slug:
            base = by_slug[slug]
            base.setdefault("domains", []).extend(sv.get("domains", []))
            base.setdefault("extra_networks", []).extend(sv.get("networks", []))
            base.setdefault("sources", []).append({"type": "community-submission",
                                                   "url": sv.get("submitted_via", "user")})
            print(f"  [submission] merged into existing service {slug}")
        else:
            entries.append(sv)
            if slug:
                by_slug[slug] = sv

    out_services = []
    totals = {"cidrs": 0, "domains": 0, "networks": 0}
    print(f"building {len(entries)} services (mode: {'REFRESH' if force else 'cache-first'})")

    for i, s in enumerate(entries, 1):
        slug = s.get("slug") or re.sub(r"[^a-z0-9]+", "-", s["name"].lower()).strip("-")
        print(f"[{i}/{len(entries)}] {s['name']}")

        domains = []
        seen = set()
        for d in s.get("domains", []):
            host = (d.get("host") or "").strip().lower()
            if not host or host in seen:
                continue
            seen.add(host)
            domains.append({"host": host, "kind": d.get("kind", "service"), "note": d.get("note")})

        networks = build_networks(s, force)
        for n in s.get("extra_networks", []):  # community-supplied networks
            v4, v6 = sort46(n.get("cidrs_v4", []), n.get("cidrs_v6", []))
            networks.append({"label": n.get("org", "community"), "org": n.get("org", "community"),
                             "asn": n.get("asn"), "kind": "community", "cidrs_v4": v4, "cidrs_v6": v6})

        cidr_count = sum(len(n["cidrs_v4"]) + len(n["cidrs_v6"]) for n in networks)
        networks = [n for n in networks if n["cidrs_v4"] or n["cidrs_v6"]]  # drop empty fetches
        status = s.get("status") or ("official" if any(n["kind"] == "official" for n in networks)
                                     else ("partial" if networks else "domains-only"))

        sources = list(s.get("sources", []))
        fetch_cfg = s.get("fetch") or {}
        if fetch_cfg.get("url"):
            sources.append({"type": "official-ranges", "url": fetch_cfg["url"]})
        if s.get("fetch_note"):
            sources.append({"type": "note", "url": ""})

        rec = {
            "schema_version": 1,
            "slug": slug,
            "name": s["name"],
            "category": s.get("category", "web"),
            "country": s.get("country", "global"),
            "summary": s.get("summary", ""),
            "status": status,
            "domains": domains,
            "networks": networks,
            "notes": s.get("fetch_note") or fetch_cfg.get("note") or None,
            "sources": sources,
            "updated": now,
            "cidr_count": cidr_count,
            "domain_count": len(domains),
            "counts": {"cidr_count": cidr_count, "domain_count": len(domains),
                       "network_count": len(networks)},
        }
        out_services.append(rec)
        totals["cidrs"] += cidr_count
        totals["domains"] += len(domains)
        totals["networks"] += len(networks)

    out_services.sort(key=lambda s: s["name"].lower())

    DATA = SERVICES / "data"
    (DATA / "services").mkdir(parents=True, exist_ok=True)
    index = {
        "generated_at": now,
        "stats": {"services": len(out_services), "cidrs": totals["cidrs"],
                  "domains": totals["domains"], "networks": totals["networks"]},
        "services": [{
            "slug": s["slug"], "name": s["name"], "category": s["category"],
            "country": s.get("country", "global"),
            "summary": s["summary"], "status": s["status"], "icon": None,
            **s["counts"],
        } for s in out_services],
    }
    (DATA / "services.json").write_text(
        json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    for s in out_services:
        (DATA / "services" / f"{s['slug']}.json").write_text(
            json.dumps({"generated_at": now, "service": s}, ensure_ascii=False,
                       separators=(",", ":")), encoding="utf-8")
        # copy-ready plain text: one CIDR per line (v4 first, then v6)
        lines = [c for n in s["networks"] for c in n["cidrs_v4"]]
        lines += [c for n in s["networks"] for c in n["cidrs_v6"]]
        (DATA / "services" / f"{s['slug']}.txt").write_text(
            "\n".join(lines) + ("\n" if lines else ""), encoding="utf-8")

    stats = {"services": len(out_services), "cidrs": totals["cidrs"],
             "domains": totals["domains"], "networks": totals["networks"]}
    print(json.dumps(stats, indent=2))
    print(f"cache: {CACHE_STATS['hit']} hits · {CACHE_STATS['net']} network calls")
    if WARNINGS:
        print(f"\n{len(WARNINGS)} warnings:")
        for w in WARNINGS:
            print(" -", w)
    return 0


if __name__ == "__main__":
    sys.exit(main())
