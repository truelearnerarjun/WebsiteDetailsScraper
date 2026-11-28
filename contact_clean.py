"""
Normalize and de-duplicate the phone numbers and emails a crawl collects.

Websites list the same number in many formats (+91 98765 43210, 098765 43210, 9876543210, tel: links)
and pages contain digit runs that only look like phones (years "2020-2021", PIN codes, dates, IDs).
This turns the raw "; "-joined strings into a short, clean, de-duplicated list.
"""
from __future__ import annotations

import re

SEP = re.compile(r"\s*[;,|/\n]\s*(?=[+\d(])")
YEAR_RANGE = re.compile(r"^\s*(19|20)\d{2}\s*[-–—to ]+\s*(19|20)?\d{2}\s*$")
DATE_LIKE = re.compile(r"^\s*\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}\s*$")
MAX_PHONES = 4
MAX_EMAILS = 3
JUNK_EMAIL = re.compile(r"(example\.|domain\.|yourmail|youremail|email@|test@|noreply|no-reply|sentry|wixpress|"
                        r"\.(png|jpe?g|gif|webp|svg)$)", re.I)


def normalize_phone(raw: str, default_cc: str = "91") -> str | None:
    """Return one canonical phone string, or None if it isn't a real phone number."""
    if not raw:
        return None
    s = re.sub(r"^tel:", "", str(raw).strip(), flags=re.I)
    s = re.sub(r"[‎‏‪-‮﻿]", "", s)
    if YEAR_RANGE.match(s) or DATE_LIKE.match(s):
        return None
    has_plus = s.startswith("+")
    digits = re.sub(r"\D", "", s)

    if default_cc == "91":
        if re.match(r"^(0091|091|\+?91)?1800\d{6,7}$", digits) or re.match(r"^1800\d{6,7}$", digits):
            tf = digits[digits.index("1800"):]
            return f"{tf[:4]} {tf[4:]}"  # Indian toll-free
        # Indian numbers: 10 national digits. Mobiles start with 6-9; landlines start 1-5 (area code + number).
        national = None
        if len(digits) == 10:
            national = digits
        elif len(digits) == 11 and digits.startswith("0"):
            national = digits[1:]
        elif len(digits) == 12 and digits.startswith("91"):
            national = digits[2:]
        elif len(digits) == 13 and digits.startswith("091"):
            national = digits[3:]
        elif 11 <= len(digits) <= 13 and digits[-10] in "6789" and not (has_plus and not digits.startswith(("91", "0"))
                                                                     and len(digits) == 11):
            # Mistyped country code on the site (e.g. "+19 9119559955"): keep the valid 10-digit mobile.
            national = digits[-10:]
        if national and national[0] != "0" and len(set(national)) > 2:
            if national[0] in "6789":
                return f"+91 {national[:5]} {national[5:]}"
            return f"+91 {national}"
        if has_plus and not digits.startswith("91") and 8 <= len(digits) <= 15 and not digits.startswith("1" * 3):
            return "+" + digits  # a genuine foreign number
        if digits.startswith("1800") and 10 <= len(digits) <= 11:
            return f"{digits[:4]} {digits[4:]}"  # Indian toll-free
        return None

    # Other countries: keep international numbers with a sane length.
    if 8 <= len(digits) <= 15 and has_plus:
        return "+" + digits
    return digits if 7 <= len(digits) <= 15 else None


def clean_phones(value, default_cc: str = "91", limit: int = MAX_PHONES) -> str:
    """'a; b; c' (or a list) -> de-duplicated canonical numbers joined with '; '."""
    items = value if isinstance(value, (list, tuple, set)) else SEP.split(str(value or ""))
    out, seen = [], set()
    for raw in items:
        norm = normalize_phone(raw, default_cc)
        if not norm:
            continue
        key = re.sub(r"\D", "", norm)[-10:]
        if key in seen:
            continue
        seen.add(key)
        out.append(norm)
        if len(out) >= limit:
            break
    return "; ".join(out)


def _domain(url: str) -> str:
    m = re.search(r"^(?:https?://)?(?:www\.)?([^/:?#]+)", str(url or "").strip(), re.I)
    return m.group(1).lower() if m else ""


def clean_emails(value, website: str = "", limit: int = MAX_EMAILS) -> str:
    """De-duplicate emails (case-insensitive), drop placeholders/junk, put the business's own domain first."""
    items = value if isinstance(value, (list, tuple, set)) else re.split(r"[;,\s]+", str(value or ""))
    site = _domain(website)
    site_root = site.split(".")[0] if site else ""
    seen, emails = set(), []
    for raw in items:
        e = str(raw).strip().strip(".").lower()
        if "@" not in e or e in seen or JUNK_EMAIL.search(e):
            continue
        seen.add(e)
        emails.append(e)
    # Own-domain addresses first (info@clinic.com for clinic.com), then same brand on another TLD, then the rest.
    def rank(e: str) -> int:
        d = e.split("@", 1)[1]
        if site and (d == site or d.endswith("." + site)):
            return 0
        if site_root and d.split(".")[0] == site_root:
            return 1
        return 2
    emails.sort(key=rank)
    return "; ".join(emails[:limit])


def clean_lead_contacts(lead: dict) -> dict:
    """Normalize a lead's phone and email fields in place and return it."""
    if lead.get("phone"):
        lead["phone"] = clean_phones(lead["phone"])
    if lead.get("email"):
        lead["email"] = clean_emails(lead["email"], lead.get("website", ""))
    return lead


if __name__ == "__main__":
    samples = [
        "+19 9119559955; +91 91195 5995; +91 9119559955; +919119559955; 091195 59955",
        "0804806021; 08048060216; 081528 71827; 2020-2021",
        "+91 9987158061; 099871 58061; 9987158061",
        "098928 11033", "022 2789 1234", "1800 123 4567", "400703", "+1 415 555 0134",
    ]
    for s in samples:
        print(f"{s!r:80} -> {clean_phones(s)!r}")
    print(clean_emails("info@drmitalikerure.com; INFO@drmitalikerure.com; info@drmitalikerure.in; abc@example.com",
                       "https://drmitalikerure.com/"))
