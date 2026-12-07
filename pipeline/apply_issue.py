#!/usr/bin/env python3
"""
Process an "Add a game" issue (GitHub issue forms) into a seed-format submission.

Input : issue number + file containing the issue body (forms render as "### Label\nvalue")
Output: scripts/overrides/user-submissions/issue-{num}.json
        -> {"games": [ <seed-format entry> ]}, merged automatically by build_db.py
Prints "OK|..." or "COMMENT|..." for the Action workflow to react on.
"""
import ipaddress
import json
import pathlib
import re
import sys
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "pipeline" / "overrides" / "user-submissions"


def parse_form(body: str) -> dict:
    """GitHub issue forms: '### Label' followed by the answer (until next header)."""
    sections = {}
    cur = None
    for line in body.splitlines():
        m = re.match(r"^###\s+(.+?)\s*$", line)
        if m:
            cur = m.group(1).strip().lower()
            sections[cur] = []
        elif cur:
            sections[cur].append(line)
    return {k: "\n".join(v).strip() for k, v in sections.items()}


def parse_cidrs(text: str):
    out = []
    for line in (text or "").splitlines():
        line = line.strip()
        if not line:
            continue
        m = re.match(r"^([0-9a-fA-F:./]+)\s*(?:\(([^)]+)\))?\s*$", line)
        if not m:
            raise ValueError(f"bad CIDR line: {line!r}")
        cidr = m.group(1)
        ipaddress.ip_network(cidr)  # raises if invalid
        out.append({"cidr": cidr, "org": (m.group(2) or "").strip()})
    return out


def parse_lines(text: str):
    return [ln.strip() for ln in (text or "").splitlines() if ln.strip()]


def main() -> int:
    if len(sys.argv) < 3:
        print("usage: apply_issue.py <issue-number> <body-file>")
        return 2
    num, body_path = sys.argv[1], sys.argv[2]
    body = pathlib.Path(body_path).read_text(encoding="utf-8")
    form = parse_form(body)

    name = form.get("game name")
    if not name:
        print("COMMENT|No game name found in the issue body.")
        return 1
    name = name.splitlines()[0].strip()

    entry = {
        "name": name,
        "genres": ["Community"],
        "server_source": "custom",
        "submitted_via": f"issue-{num}",
    }

    appid = (form.get("steam appid (optional)") or form.get("steam appid") or "").strip()
    if appid.isdigit():
        entry["steam_appid"] = int(appid)

    custom = {"status": "community", "pops": [], "ports": [], "networks": [], "domains": [], "sources": []}
    try:
        # group CIDRs by organization
        groups = {}
        for c in parse_cidrs(form.get("cidr ranges")):
            groups.setdefault(c["org"] or "community submission", []).append(c["cidr"])
        for org, cidrs in groups.items():
            custom["networks"].append({
                "asn": "AS0",  # placeholder: ownership not verified yet
                "org": org,
                "kind": "game",
                "cidrs_v4": [c for c in cidrs if ":" not in c],
                "cidrs_v6": [c for c in cidrs if ":" in c],
            })
    except ValueError as e:
        print(f"COMMENT|Invalid CIDR found: {e}")
        return 1

    custom["domains"] = [{"host": h, "kind": "service"} for h in parse_lines(form.get("server domains"))]
    regions = parse_lines(form.get("server regions / pops (optional)"))
    custom["pops"] = [{"code": f"r{i+1}", "name": r, "ip": None, "geo": None} for i, r in enumerate(regions)]
    src = form.get("sources", "")
    if src:
        custom["sources"].append({"type": "issue-reference", "url": f"issue #{num}: {src.splitlines()[0]}"})
    custom["notes"] = f"Community-submitted via issue #{num}. Review by maintainers recommended (CIDR ownership not verified)."
    entry["custom_servers"] = custom

    OUT.mkdir(parents=True, exist_ok=True)
    dest = OUT / f"issue-{num}.json"
    dest.write_text(json.dumps({"$doc": f"auto-generated from issue #{num}; merged by nightly build", "games": [entry]},
                               ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK|wrote {dest.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
