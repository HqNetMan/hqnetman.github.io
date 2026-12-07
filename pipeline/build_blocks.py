#!/usr/bin/env python3
"""
CountryBlocks pipeline — per-country IP/CIDR lists.

PRIMARY SOURCE (the newest and the most authoritative that exists):
  the five RIR "delegated-extended" statistics files, updated DAILY by the
  registries themselves:
    APNIC   https://ftp.apnic.net/stats/apnic/delegated-apnic-extended-latest
    RIPE    https://ftp.ripe.net/pub/stats/ripencc/delegated-ripencc-extended-latest
    ARIN    https://ftp.arin.net/pub/stats/arin/delegated-arin-extended-latest
    LACNIC  https://ftp.lacnic.net/pub/stats/lacnic/delegated-lacnic-extended-latest
    AFRINIC https://ftp.afrinic.net/pub/stats/afrinic/delegated-afrinic-extended-latest
  These are the same files tools like ipverse/country-ip-blocks derive from —
  here we derive straight from the registries (zero intermediaries).
  File license note: RIR stats files are published for Internet operational /
  research use; attribution is kept in every generated file.

OUTPUT FORMATS per country (generated at build time, never committed):
  blocks/data/countries/{cc}/ipv4.txt      one CIDR per line  (the key format)
  blocks/data/countries/{cc}/ipv6.txt      one CIDR per line
  blocks/data/countries/{cc}/combined.txt  v4 + v6 in one file
  blocks/data/countries/{cc}/ipv4.netset   FireHOL-compatible netset
  blocks/data/countries/{cc}/blocks.json   structured JSON
  blocks/data/index.json                   master index (counts, sizes, links)

Usage:
  python3 pipeline/build_blocks.py                       # all countries
  python3 pipeline/build_blocks.py --countries IR,US,DE  # subset
  python3 pipeline/build_blocks.py --rir apnic,ripencc   # subset of registries
  python3 pipeline/build_blocks.py --refresh             # ignore cache
  python3 pipeline/build_blocks.py --prefetch-only       # just download sources

stdlib only.
"""
import argparse
import ipaddress
import json
import pathlib
import re
import sys
import time
import urllib.request
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parents[1]
BLOCKS = ROOT / "blocks"
RAWCACHE = pathlib.Path(__file__).resolve().parent / "rawcache"

RIRS = {
    "apnic": "https://ftp.apnic.net/stats/apnic/delegated-apnic-extended-latest",
    "ripencc": "https://ftp.ripe.net/pub/stats/ripencc/delegated-ripencc-extended-latest",
    "arin": "https://ftp.arin.net/pub/stats/arin/delegated-arin-extended-latest",
    "lacnic": "https://ftp.lacnic.net/pub/stats/lacnic/delegated-lacnic-extended-latest",
    "afrinic": "https://ftp.afrinic.net/pub/stats/afrinic/delegated-afrinic-extended-latest",
}
TTL_DAYS = 2  # RIR files are regenerated daily — keep them fresh
UA = {"User-Agent": "HqNetMan-CountryBlocks/1.0 (static data pipeline)"}
ACCEPT_STATUS = {"allocated", "assigned"}

WARNINGS = []


def warn(msg: str):
    WARNINGS.append(msg)
    print(f"  [warn] {msg}")


# ----------------------------------------------------------------- countries
# ISO 3166-1 alpha-2 → English name (standard public code list)
COUNTRY_NAMES = {
    "AD": "Andorra", "AE": "United Arab Emirates", "AF": "Afghanistan", "AG": "Antigua and Barbuda",
    "AI": "Anguilla", "AL": "Albania", "AM": "Armenia", "AO": "Angola", "AQ": "Antarctica",
    "AR": "Argentina", "AS": "American Samoa", "AT": "Austria", "AU": "Australia", "AW": "Aruba",
    "AX": "Åland Islands", "AZ": "Azerbaijan", "BA": "Bosnia and Herzegovina", "BB": "Barbados",
    "BD": "Bangladesh", "BE": "Belgium", "BF": "Burkina Faso", "BG": "Bulgaria", "BH": "Bahrain",
    "BI": "Burundi", "BJ": "Benin", "BL": "Saint Barthélemy", "BM": "Bermuda", "BN": "Brunei",
    "BO": "Bolivia", "BQ": "Bonaire, Sint Eustatius and Saba", "BR": "Brazil", "BS": "Bahamas",
    "BT": "Bhutan", "BV": "Bouvet Island", "BW": "Botswana", "BY": "Belarus", "BZ": "Belize",
    "CA": "Canada", "CC": "Cocos (Keeling) Islands", "CD": "DR Congo", "CF": "Central African Republic",
    "CG": "Congo", "CH": "Switzerland", "CI": "Côte d'Ivoire", "CK": "Cook Islands", "CL": "Chile",
    "CM": "Cameroon", "CN": "China", "CO": "Colombia", "CR": "Costa Rica", "CU": "Cuba",
    "CV": "Cabo Verde", "CW": "Curaçao", "CX": "Christmas Island", "CY": "Cyprus", "CZ": "Czechia",
    "DE": "Germany", "DJ": "Djibouti", "DK": "Denmark", "DM": "Dominica", "DO": "Dominican Republic",
    "DZ": "Algeria", "EC": "Ecuador", "EE": "Estonia", "EG": "Egypt", "EH": "Western Sahara",
    "ER": "Eritrea", "ES": "Spain", "ET": "Ethiopia", "EU": "European Union (historic RIPE allocations)",
    "FI": "Finland", "FJ": "Fiji", "FK": "Falkland Islands", "FM": "Micronesia", "FO": "Faroe Islands",
    "FR": "France", "GA": "Gabon", "GB": "United Kingdom", "GD": "Grenada", "GE": "Georgia",
    "GF": "French Guiana", "GG": "Guernsey", "GH": "Ghana", "GI": "Gibraltar", "GL": "Greenland",
    "GM": "Gambia", "GN": "Guinea", "GP": "Guadeloupe", "GQ": "Equatorial Guinea", "GR": "Greece",
    "GS": "South Georgia and the South Sandwich Islands", "GT": "Guatemala", "GU": "Guam",
    "GW": "Guinea-Bissau", "GY": "Guyana", "HK": "Hong Kong", "HM": "Heard Island and McDonald Islands",
    "HN": "Honduras", "HR": "Croatia", "HT": "Haiti", "HU": "Hungary", "ID": "Indonesia",
    "IE": "Ireland", "IL": "Israel", "IM": "Isle of Man", "IN": "India", "IO": "British Indian Ocean Territory",
    "IQ": "Iraq", "IR": "Iran", "IS": "Iceland", "IT": "Italy", "JE": "Jersey", "JM": "Jamaica",
    "JO": "Jordan", "JP": "Japan", "KE": "Kenya", "KG": "Kyrgyzstan", "KH": "Cambodia",
    "KI": "Kiribati", "KM": "Comoros", "KN": "Saint Kitts and Nevis", "KP": "North Korea",
    "KR": "South Korea", "KW": "Kuwait", "KY": "Cayman Islands", "KZ": "Kazakhstan", "LA": "Laos",
    "LB": "Lebanon", "LC": "Saint Lucia", "LI": "Liechtenstein", "LK": "Sri Lanka", "LR": "Liberia",
    "LS": "Lesotho", "LT": "Lithuania", "LU": "Luxembourg", "LV": "Latvia", "LY": "Libya",
    "MA": "Morocco", "MC": "Monaco", "MD": "Moldova", "ME": "Montenegro", "MF": "Saint Martin",
    "MG": "Madagascar", "MH": "Marshall Islands", "MK": "North Macedonia", "ML": "Mali",
    "MM": "Myanmar", "MN": "Mongolia", "MO": "Macao", "MP": "Northern Mariana Islands",
    "MQ": "Martinique", "MR": "Mauritania", "MS": "Montserrat", "MT": "Malta", "MU": "Mauritius",
    "MV": "Maldives", "MW": "Malawi", "MX": "Mexico", "MY": "Malaysia", "MZ": "Mozambique",
    "NA": "Namibia", "NC": "New Caledonia", "NE": "Niger", "NF": "Norfolk Island", "NG": "Nigeria",
    "NI": "Nicaragua", "NL": "Netherlands", "NO": "Norway", "NP": "Nepal", "NR": "Nauru",
    "NU": "Niue", "NZ": "New Zealand", "OM": "Oman", "PA": "Panama", "PE": "Peru", "PF": "French Polynesia",
    "PG": "Papua New Guinea", "PH": "Philippines", "PK": "Pakistan", "PL": "Poland", "PM": "Saint Pierre and Miquelon",
    "PN": "Pitcairn", "PR": "Puerto Rico", "PS": "Palestine", "PT": "Portugal", "PW": "Palau",
    "PY": "Paraguay", "QA": "Qatar", "RE": "Réunion", "RO": "Romania", "RS": "Serbia",
    "RU": "Russia", "RW": "Rwanda", "SA": "Saudi Arabia", "SB": "Solomon Islands", "SC": "Seychelles",
    "SD": "Sudan", "SE": "Sweden", "SG": "Singapore", "SH": "Saint Helena", "SI": "Slovenia",
    "SJ": "Svalbard and Jan Mayen", "SK": "Slovakia", "SL": "Sierra Leone", "SM": "San Marino",
    "SN": "Senegal", "SO": "Somalia", "SR": "Suriname", "SS": "South Sudan", "ST": "São Tomé and Príncipe",
    "SV": "El Salvador", "SX": "Sint Maarten", "SY": "Syria", "SZ": "Eswatini", "TC": "Turks and Caicos Islands",
    "TD": "Chad", "TF": "French Southern Territories", "TG": "Togo", "TH": "Thailand", "TJ": "Tajikistan",
    "TK": "Tokelau", "TL": "Timor-Leste", "TM": "Turkmenistan", "TN": "Tunisia", "TO": "Tonga",
    "TR": "Türkiye", "TT": "Trinidad and Tobago", "TV": "Tuvalu", "TW": "Taiwan", "TZ": "Tanzania",
    "UA": "Ukraine", "UG": "Uganda", "UM": "US Minor Outlying Islands", "US": "United States",
    "UY": "Uruguay", "UZ": "Uzbekistan", "VA": "Holy See (Vatican)", "VC": "Saint Vincent and the Grenadines",
    "VE": "Venezuela", "VG": "British Virgin Islands", "VI": "US Virgin Islands", "VN": "Vietnam",
    "VU": "Vanuatu", "WF": "Wallis and Futuna", "WS": "Samoa", "YE": "Yemen", "YT": "Mayotte",
    "ZA": "South Africa", "ZM": "Zambia", "ZW": "Zimbabwe",
}


# ----------------------------------------------------------------- download
def download_rir(name: str, url: str, force: bool = False) -> pathlib.Path | None:
    dest = RAWCACHE / f"delegated-{name}.txt"
    meta = RAWCACHE / f"delegated-{name}.meta.json"
    if (not force and dest.exists() and meta.exists()
            and time.time() - json.loads(meta.read_text(encoding="utf-8"))["ts"] < TTL_DAYS * 86400):
        return dest
    for attempt in range(3):
        try:
            print(f"  [net] downloading {name} delegated-extended …")
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=180) as r:
                total = 0
                dest.parent.mkdir(parents=True, exist_ok=True)
                tmp = dest.with_suffix(".part")
                with open(tmp, "wb") as fh:
                    while True:
                        chunk = r.read(1 << 20)
                        if not chunk:
                            break
                        fh.write(chunk)
                        total += len(chunk)
            tmp.replace(dest)
            meta.write_text(json.dumps({"url": url, "ts": time.time(), "bytes": total}), encoding="utf-8")
            print(f"  [ok] {name}: {total / 1e6:.1f} MB")
            return dest
        except Exception as e:  # noqa: BLE001
            warn(f"download {name} attempt {attempt + 1} failed: {e}")
            time.sleep(2 * (attempt + 1))
    return None


# ----------------------------------------------------------------- parsing
def parse_rir(path: pathlib.Path, registry: str, buckets: dict):
    """Parse one RIR file into per-country IPv4/IPv6 buckets.

    Handles both the standard NRO exchange layout
      registry|cc|type|start|value|date|status[|opaque]
    and the RIPE/ARIN "extended" layouts that prepend their legacy columns —
    we locate the type token and read cc / start / value / status relative to it.
    """
    types = {"ipv4", "ipv6"}
    n4 = n6 = 0
    with open(path, "r", encoding="utf-8", errors="replace") as fh:
        for line in fh:
            if not line or line[0] in "#\n":
                continue
            f = line.rstrip("\n").split("|")
            if len(f) < 7:
                continue
            ti = None
            for i, tok in enumerate(f[:12]):
                if tok in types:
                    ti = i
                    break
            if ti is None or ti < 1:
                continue
            cc = f[ti - 1].strip().upper()
            if not re.fullmatch(r"[A-Z]{2}", cc):
                continue
            status = f[ti + 4].strip().lower() if len(f) > ti + 4 else ""
            if status not in ACCEPT_STATUS:
                continue
            start_s, val_s = f[ti + 1].strip(), f[ti + 2].strip()
            b4, b6 = buckets.setdefault(cc, ([], []))
            try:
                if f[ti] == "ipv4":
                    val = int(val_s)
                    if val <= 0:
                        continue
                    first = ipaddress.ip_address(start_s)
                    if first.version != 4:
                        continue
                    last = first + val - 1
                    b4.extend(ipaddress.summarize_address_range(first, last))
                    n4 += 1
                else:
                    plen = int(val_s)
                    net = ipaddress.ip_network(f"{start_s}/{plen}", strict=False)
                    if net.version != 6:
                        continue
                    b6.append(net)
                    n6 += 1
            except (ValueError, TypeError):
                continue
    print(f"  [ok] {registry}: {n4} IPv4 + {n6} IPv6 records parsed")


def netset_text(cc: str, name: str, cidrs: list[str], now: str) -> str:
    out = [
        f"# {name} ({cc}) — IPv4 ranges",
        f"# Generated by HqNetMan CountryBlocks on {now}",
        "# Source: RIR delegated-extended statistics (APNIC, RIPE, ARIN, LACNIC, AFRINIC)",
        "# Format: FireHOL netset — one CIDR per line, comments start with #",
        "",
    ]
    return "\n".join(out + cidrs) + "\n"


# ----------------------------------------------------------------- main
def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    ap.add_argument("--countries", default="", help="comma list of ISO codes; empty = all")
    ap.add_argument("--rir", default="", help="comma subset of registries to use (default all)")
    ap.add_argument("--refresh", action="store_true", help="ignore the download cache")
    ap.add_argument("--prefetch-only", action="store_true", help="only download source files")
    args = ap.parse_args()

    now = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    use_rirs = [r for r in (args.rir.split(",") if args.rir else RIRS) if r in RIRS]

    files = {}
    for name in use_rirs:
        p = download_rir(name, RIRS[name], args.refresh)
        if p:
            files[name] = p
    if args.prefetch_only:
        print(f"prefetch done: {len(files)}/{len(use_rirs)} files cached")
        return 0
    if not files:
        print("FATAL: no RIR file could be downloaded")
        return 1

    want = {c.strip().upper() for c in args.countries.split(",") if c.strip()}

    buckets: dict[str, tuple[list, list]] = {}
    t0 = time.time()
    for registry, path in files.items():
        try:
            parse_rir(path, registry, buckets)
        except Exception as e:  # noqa: BLE001
            warn(f"parse {registry} failed: {e}")

    DATA = BLOCKS / "data"
    (DATA / "countries").mkdir(parents=True, exist_ok=True)

    countries = []
    codes = sorted(buckets.keys())
    for cc in codes:
        if want and cc not in want:
            continue
        v4_nets, v6_nets = buckets[cc]
        v4 = [str(n) for n in ipaddress.collapse_addresses(v4_nets)]
        v6 = [str(n) for n in ipaddress.collapse_addresses(sorted(v6_nets))]
        name = COUNTRY_NAMES.get(cc, f"ISO {cc}")
        cdir = DATA / "countries" / cc
        cdir.mkdir(parents=True, exist_ok=True)

        (cdir / "ipv4.txt").write_text("\n".join(v4) + ("\n" if v4 else ""), encoding="utf-8")
        (cdir / "ipv6.txt").write_text("\n".join(v6) + ("\n" if v6 else ""), encoding="utf-8")
        (cdir / "combined.txt").write_text("\n".join(v4 + v6) + ("\n" if (v4 or v6) else ""), encoding="utf-8")
        (cdir / "ipv4.netset").write_text(netset_text(cc, name, v4, now), encoding="utf-8")
        (cdir / "blocks.json").write_text(json.dumps({
            "country": cc, "name": name, "generated_at": now,
            "source": "RIR delegated-extended statistics",
            "counts": {"ipv4": len(v4), "ipv6": len(v6)},
            "ipv4": v4, "ipv6": v6,
        }, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

        countries.append({
            "cc": cc, "name": name,
            "counts": {"ipv4": len(v4), "ipv6": len(v6)},
            "files": {
                "ipv4_txt": (DATA / "countries" / cc / "ipv4.txt").stat().st_size,
                "ipv6_txt": (DATA / "countries" / cc / "ipv6.txt").stat().st_size,
                "combined_txt": (DATA / "countries" / cc / "combined.txt").stat().st_size,
                "ipv4_netset": (DATA / "countries" / cc / "ipv4.netset").stat().st_size,
                "blocks_json": (DATA / "countries" / cc / "blocks.json").stat().st_size,
            },
        })

    countries.sort(key=lambda c: c["name"].lower())
    index = {
        "generated_at": now,
        "source": {
            "type": "RIR delegated-extended statistics (updated daily by the registries)",
            "registries_used": list(files.keys()),
            "urls": {k: RIRS[k] for k in files},
            "license_note": ("Country lists are derived from the five RIR delegated statistics files; "
                             "use them for network operations, research and security. Attribute the RIRs."),
        },
        "formats": ["ipv4.txt", "ipv6.txt", "combined.txt", "ipv4.netset", "blocks.json"],
        "countries": countries,
    }
    (DATA / "index.json").write_text(
        json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    tot4 = sum(c["counts"]["ipv4"] for c in countries)
    tot6 = sum(c["counts"]["ipv6"] for c in countries)
    print(json.dumps({"countries": len(countries), "cidr_v4": tot4, "cidr_v6": tot6,
                      "seconds": round(time.time() - t0, 1)}, indent=2))
    if WARNINGS:
        print(f"\n{len(WARNINGS)} warnings:")
        for w in WARNINGS:
            print(" -", w)
    return 0


if __name__ == "__main__":
    sys.exit(main())
