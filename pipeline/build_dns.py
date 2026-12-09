#!/usr/bin/env python3
"""
DNSDB pipeline.

Validates the curated resolver catalog (pipeline/seed/dns.json) and emits the
static "API" for the DNS section:
  dns/data/dns.json                     lightweight index (stats + resolver list)
  dns/data/resolvers/{slug}.json        per-resolver detail (all endpoints)
  dns/data/resolvers/{slug}.txt         one endpoint per line — copy-ready
  dns/data/all-ipv4.txt                 every unique IPv4 endpoint across the DB

Everything here is keyless static knowledge — no network calls at all, which is
why (unlike games/services/blocks) this module's data is fully deterministic.
Community submissions from pipeline/overrides/user-submissions/*.json
({"dns": [...]}) are merged on top of the seed catalog.

stdlib only.
"""
import ipaddress
import json
import pathlib
import re
import sys
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parents[1]
DNS = ROOT / "dns"
SEED_FILE = pathlib.Path(__file__).resolve().parent / "seed" / "dns.json"
SUBS_DIR = pathlib.Path(__file__).resolve().parent / "overrides" / "user-submissions"

VALID_TAGS = {"privacy", "no-logging", "dnssec", "anycast", "gaming", "encrypted",
              "malware-block", "adblock", "family", "sanctions"}
VALID_REGIONS = {"global", "iran"}
WARNINGS = []


def warn(msg: str):
    WARNINGS.append(msg)
    print(f"  [warn] {msg}")


def load_submissions(resolvers, by_slug):
    """Community DNS submissions: {"dns": [...]} in user-submissions/*.json."""
    if not SUBS_DIR.exists():
        return
    for f in sorted(SUBS_DIR.glob("*.json")):
        try:
            data = json.loads(f.read_text(encoding="utf-8"))
            for r in data.get("dns", []):
                if not r.get("name"):
                    continue
                r.setdefault("region", "community")
                r["submitted_via"] = f.stem
                if r.get("slug") and r["slug"] in by_slug:
                    base = by_slug[r["slug"]]
                    for key in ("ipv4", "ipv6", "doh", "dot"):
                        merged = list(base.get(key) or [])
                        for v in r.get(key) or []:
                            if v not in merged:
                                merged.append(v)
                        base[key] = merged
                    print(f"  [submission] merged into existing resolver {r['slug']}")
                else:
                    resolvers.append(r)
                    if r.get("slug"):
                        by_slug[r["slug"]] = r
                    print(f"  [submission] added resolver {r.get('name')} ({f.name})")
        except Exception as e:  # noqa: BLE001
            warn(f"submission {f.name} parse failed: {e}")


def main() -> int:
    now = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    doc = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    resolvers = list(doc.get("resolvers", []))
    by_slug = {}
    for r in resolvers:
        if r.get("slug"):
            by_slug[r["slug"]] = r
    load_submissions(resolvers, by_slug)

    ok = True
    seen_slug = set()
    for i, r in enumerate(resolvers, 1):
        tag = f"[{r.get('slug') or r.get('name', '?')}]"
        slug = r.get("slug") or re.sub(r"[^a-z0-9]+", "-", r["name"].lower()).strip("-")
        r["slug"] = slug
        if slug in seen_slug:
            warn(f"{tag} duplicate slug {slug!r}")
            ok = False
        seen_slug.add(slug)

        for key in ("ipv4", "ipv6", "doh", "dot", "tags"):
            vals = r.get(key)
            if vals is not None and not isinstance(vals, list):
                warn(f"{tag} {key} must be a list")
                ok = False

        for ip in r.get("ipv4", []) + [ip for var in r.get("variants", []) for ip in var.get("ipv4", [])]:
            try:
                if ipaddress.ip_address(ip).version != 4:
                    raise ValueError("not IPv4")
            except ValueError:
                warn(f"{tag} invalid IPv4 {ip!r}")
                ok = False
        for ip in r.get("ipv6", []) + [ip for var in r.get("variants", []) for ip in var.get("ipv6", [])]:
            try:
                if ipaddress.ip_address(ip).version != 6:
                    raise ValueError("not IPv6")
            except ValueError:
                warn(f"{tag} invalid IPv6 {ip!r}")
                ok = False
        for url in r.get("doh", []):
            if not re.match(r"^https://[a-z0-9.-]+", url, re.I):
                warn(f"{tag} suspicious DoH endpoint {url!r}")
                ok = False
        for host in r.get("dot", []):
            if not re.match(r"^[a-z0-9.-]+$", host, re.I):
                warn(f"{tag} suspicious DoT hostname {host!r}")
                ok = False
        for tag_ in r.get("tags", []):
            if tag_ not in VALID_TAGS:
                warn(f"{tag} unknown tag {tag_!r}")
        if r.get("region") not in VALID_REGIONS:
            warn(f"{tag} region {r.get('region')!r} is not standard (global|iran)")

        if not (r.get("ipv4") or r.get("ipv6") or r.get("doh") or r.get("dot")):
            warn(f"{tag} has no endpoints at all")
            ok = False

    if not ok:
        print("DNS seed validation FAILED")
        return 1

    out = []
    totals = {"ipv4": 0, "ipv6": 0, "doh": 0, "dot": 0}
    for r in resolvers:
        rec = {
            "slug": r["slug"],
            "name": r["name"],
            "operator": r.get("operator", ""),
            "region": r.get("region", "global"),
            "tags": r.get("tags", []),
            "summary": r.get("summary", ""),
            "ipv4": r.get("ipv4", []),
            "ipv6": r.get("ipv6", []),
            "doh": r.get("doh", []),
            "dot": r.get("dot", []),
            "variants": r.get("variants", []),
            "homepage": r.get("homepage"),
            "notes": r.get("notes"),
            "sources": r.get("sources", []),
            "updated": now,
            "endpoint_count": len(r.get("ipv4", [])) + len(r.get("ipv6", []))
                              + len(r.get("doh", [])) + len(r.get("dot", [])),
        }
        out.append(rec)
        totals["ipv4"] += len(rec["ipv4"])
        totals["ipv6"] += len(rec["ipv6"])
        totals["doh"] += len(rec["doh"])
        totals["dot"] += len(rec["dot"])

    out.sort(key=lambda r: (r["region"] != "iran", r["name"].lower()))

    DATA = DNS / "data"
    (DATA / "resolvers").mkdir(parents=True, exist_ok=True)
    index = {
        "generated_at": now,
        "stats": {"resolvers": len(out), **totals},
        "resolvers": [{k: r[k] for k in ("slug", "name", "operator", "region", "tags",
                                         "summary", "ipv4", "ipv6", "doh", "dot",
                                         "endpoint_count")} for r in out],
    }
    (DATA / "dns.json").write_text(
        json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    all_v4 = []
    for r in out:
        (DATA / "resolvers" / f"{r['slug']}.json").write_text(
            json.dumps({"generated_at": now, "resolver": r}, ensure_ascii=False,
                       separators=(",", ":")), encoding="utf-8")
        endpoints = r["ipv4"] + r["ipv6"]
        (DATA / "resolvers" / f"{r['slug']}.txt").write_text(
            "\n".join(endpoints) + ("\n" if endpoints else ""), encoding="utf-8")
        all_v4.extend(r["ipv4"])

    seen = set()
    uniq = [ip for ip in all_v4 if not (ip in seen or seen.add(ip))]
    (DATA / "all-ipv4.txt").write_text("\n".join(uniq) + ("\n" if uniq else ""), encoding="utf-8")

    print(json.dumps({"resolvers": len(out), **totals}, indent=2))
    if WARNINGS:
        print(f"\n{len(WARNINGS)} warnings:")
        for w in WARNINGS:
            print(" -", w)
    return 0


if __name__ == "__main__":
    sys.exit(main())
