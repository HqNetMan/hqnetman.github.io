#!/usr/bin/env python3
"""
Process community issue forms ("Add a game" / "Edit game information" /
"Add a service") into seed-format submissions.

Usage:
  apply_issue.py add     <issue-number> <body-file>   (old 2-arg form = add)
  apply_issue.py edit    <issue-number> <body-file>
  apply_issue.py service <issue-number> <body-file>

Input : issue number + file containing the issue body (forms render as "### Label\nvalue")
Output: pipeline/overrides/user-submissions/issue-{num}.json
        - add     : {"games": [ <seed-format entry> ]}     -> merged as a NEW game
        - edit    : {"edits": [ {match, set, append, meta} ]} -> merged INTO the existing game
                    by build_db.py (set = deep-merge, append = list extension)
        - service : {"services": [ {...} ]} -> merged by build_services.py
Prints "OK|..." or "COMMENT|..." for the Action workflow to react on.
"""
import ipaddress
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "pipeline" / "overrides" / "user-submissions"

HOST_RE = re.compile(r"^(?:\*\.)?[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$", re.I)


# ----------------------------------------------------------------------------- parsing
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


def extract_slug(text: str) -> str | None:
    """Accept a bare slug, a site URL, or '#/g/<slug>' — return the clean slug."""
    text = (text or "").strip()
    if not text:
        return None
    m = re.search(r"/g/([A-Za-z0-9-]+)", text)          # ...#/g/counter-strike-2
    if m:
        return m.group(1).lower()
    if "/" in text:                                      # pasted a URL
        text = text.rstrip("/").split("/")[-1]
    text = text.strip().lower()
    text = re.sub(r"^#+\s*", "", text)
    return text if re.fullmatch(r"[a-z0-9][a-z0-9-]*", text) else None


def parse_hosts(text: str):
    hosts = []
    for h in parse_lines(text):
        h = h.lower()
        if not HOST_RE.match(h) or "." not in h:
            raise ValueError(f"bad domain line: {h!r}")
        if h not in hosts:
            hosts.append(h)
    return hosts


# ----------------------------------------------------------------------------- modes
def do_add(num: int, form: dict) -> int:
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
        custom["domains"] = [{"host": h, "kind": "community"} for h in parse_hosts(form.get("server domains"))]
    except ValueError as e:
        print(f"COMMENT|Invalid value found: {e}")
        return 1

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


def do_edit(num: int, form: dict) -> int:
    slug = extract_slug(form.get("game page slug (from the site url)")
                        or form.get("game page slug")
                        or form.get("slug"))
    name = (form.get("game name (as shown on the site)") or form.get("game name") or "").splitlines()
    name = name[0].strip() if name else ""
    appid = (form.get("steam appid (optional)") or form.get("steam appid") or "").strip()

    if not slug and not appid.isdigit():
        print("COMMENT|Could not identify the game — fill in the 'Game page slug' field (or the Steam AppID).")
        return 1

    field = (form.get("what needs to be corrected?") or "").strip().lower()
    corrected = form.get("corrected information") or ""
    sources = parse_lines(form.get("sources / evidence") or form.get("sources") or "")
    notes = form.get("notes (optional)") or ""

    f = field
    if "domain" in f:
        cat = "domains"
    elif "cidr" in f:
        cat = "cidrs"
    elif "region" in f or "pop" in f:
        cat = "pops"
    elif f == "name":
        cat = "name"
    elif "description" in f:
        cat = "description"
    elif "genre" in f:
        cat = "genres"
    else:  # icon / cover / something else -> maintainer only
        cat = "manual"

    edit = {
        "match": {"slug": slug} if slug else {"steam_appid": int(appid)},
        "set": {},
        "append": {},
        "meta": {
            "via": f"issue-{num}",
            "field": field or "unspecified",
            "game_name": name,
            "review": True,
            "notes": notes,
            "sources": sources,
            "raw_correction": corrected[:2000],
        },
    }
    unparseable = False

    try:
        if cat == "domains":
            edit["append"]["servers.domains"] = [{"host": h, "kind": "community"} for h in parse_hosts(corrected)]
        elif cat == "cidrs":
            groups = {}
            for c in parse_cidrs(corrected):
                groups.setdefault(c["org"] or "community submission", []).append(c["cidr"])
            nets = [{
                "asn": "AS0",
                "org": org,
                "kind": "game",
                "cidrs_v4": [c for c in cidrs if ":" not in c],
                "cidrs_v6": [c for c in cidrs if ":" in c],
            } for org, cidrs in groups.items()]
            if nets:
                edit["append"]["servers.networks"] = nets
        elif cat == "pops":
            regions = parse_lines(corrected)
            if regions:
                edit["append"]["servers.pops"] = [{"code": f"r{i+1}", "name": r, "ip": None, "geo": None}
                                                  for i, r in enumerate(regions)]
        elif cat == "name":
            if not name and corrected:
                edit["set"]["name"] = corrected.splitlines()[0].strip()
        elif cat == "description":
            if corrected:
                edit["set"]["description"] = corrected.strip()
        elif cat == "genres":
            gs = parse_lines(corrected) or [g.strip() for g in re.split(r"[,،]", corrected) if g.strip()]
            if gs:
                edit["set"]["genres"] = gs
        else:
            unparseable = True  # e.g. icon/cover — needs a maintainer, keep text only
    except ValueError as e:
        print(f"COMMENT|Invalid value found: {e}")
        return 1

    if not edit["set"] and not edit["append"]:
        if not unparseable and corrected.strip():
            unparseable = True
        if not unparseable:
            print("COMMENT|Nothing to apply — the 'Corrected information' field looks empty.")
            return 1

    OUT.mkdir(parents=True, exist_ok=True)
    dest = OUT / f"issue-{num}.json"
    doc = {
        "$doc": (f"auto-generated edit from issue #{num}; applied by nightly build "
                 f"({'maintainer review required' if unparseable else 'machine-parsed'})"),
        "edits": [edit],
    }
    dest.write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK|wrote {dest.relative_to(ROOT)}")
    return 0


def do_service(num: int, form: dict) -> int:
    name = form.get("service name")
    if not name:
        print("COMMENT|No service name found in the issue body.")
        return 1
    name = name.splitlines()[0].strip()
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "service"
    category = (form.get("category") or "web").strip().lower().splitlines()[0]
    if category not in ("web", "cloud", "messaging", "social", "ai", "streaming", "gaming", "dev"):
        category = "web"

    sv = {
        "name": name,
        "slug": slug,
        "category": category,
        "summary": f"Community-submitted service (issue #{num}).",
        "domains": [],
        "networks": [],
        "sources": [],
        "submitted_via": f"issue-{num}",
    }
    try:
        for h in parse_hosts(form.get("service domains")):
            sv["domains"].append({"host": h, "kind": "community"})
        groups = {}
        for c in parse_cidrs(form.get("cidr ranges")):
            groups.setdefault(c["org"] or "community submission", []).append(c["cidr"])
        for org, cidrs in groups.items():
            sv["networks"].append({
                "label": org,
                "org": org,
                "asn": None,
                "kind": "community",
                "cidrs_v4": [c for c in cidrs if ":" not in c],
                "cidrs_v6": [c for c in cidrs if ":" in c],
            })
    except ValueError as e:
        print(f"COMMENT|Invalid value found: {e}")
        return 1
    src = form.get("sources", "")
    if src:
        sv["sources"].append({"type": "issue-reference", "url": f"issue #{num}: {src.splitlines()[0]}"})
    sv["fetch_note"] = f"Community-submitted via issue #{num}. Review by maintainers recommended (CIDR ownership not verified)."

    OUT.mkdir(parents=True, exist_ok=True)
    dest = OUT / f"issue-{num}.json"
    dest.write_text(json.dumps({"$doc": f"auto-generated from issue #{num}; merged by build_services.py", "services": [sv]},
                               ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK|wrote {dest.relative_to(ROOT)}")
    return 0


def main() -> int:
    argv = sys.argv[1:]
    # backward compatible: apply_issue.py <num> <body> == add
    if len(argv) == 2 and argv[0].isdigit():
        mode, num, body_path = "add", int(argv[0]), argv[1]
    elif len(argv) == 3 and argv[1].isdigit():
        mode, num, body_path = argv[0].lower(), int(argv[1]), argv[2]
        if mode not in ("add", "edit", "service"):
            print(f"usage: apply_issue.py [add|edit|service] <issue-number> <body-file> (unknown mode {mode!r})")
            return 2
    else:
        print("usage: apply_issue.py [add|edit|service] <issue-number> <body-file>")
        return 2

    body = pathlib.Path(body_path).read_text(encoding="utf-8")
    form = parse_form(body)
    if mode == "add":
        return do_add(num, form)
    if mode == "edit":
        return do_edit(num, form)
    return do_service(num, form)


if __name__ == "__main__":
    sys.exit(main())
