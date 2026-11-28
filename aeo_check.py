"""
AEO (Agent Engine Optimization) check + prospect score for scraped leads.

For each lead with a website this fetches the homepage, robots.txt, llms.txt and the sitemap,
and scores 0-100 how well AI answer engines (ChatGPT, Claude, Perplexity, Google AI) and AI agents
can find, read and use the site. This is the app's single AEO engine: the quick check during a scrape,
the "Check AEO" button and the full client report all use it, so scores always agree.

It identifies itself honestly and does not try to get around a site's bot protection: a site that
blocks automated access gets no score, just a note.

prospect_score (0-100): how good an AEO sales prospect the business is
= strong business (reviews, rating) + big AEO gap + reachable through its own published channels.
"""
from __future__ import annotations

import json
import re
import time
from concurrent.futures import ThreadPoolExecutor, wait, FIRST_COMPLETED
from datetime import datetime, timezone
from urllib.parse import urlparse
from urllib.robotparser import RobotFileParser

import requests
from bs4 import BeautifulSoup

USER_AGENT = "Mozilla/5.0 (compatible; WebsiteDetailsScraper-AEO/1.0; AI readiness check)"
TIMEOUT = 8
MAX_WORKERS = 6
import os
# Seconds for a whole batch (keeps scrapes inside serverless time limits); unchecked leads can be
# checked later with "Check AEO". Override with AEO_TIME_BUDGET.
DEFAULT_TIME_BUDGET = float(os.getenv("AEO_TIME_BUDGET", "25"))

# Bots that decide whether a site can be cited or used in AI answers (weight = points out of 25).
SEARCH_BOTS = [
    ("Googlebot", 6, "Google AI Overviews / AI Mode"), ("OAI-SearchBot", 5, "ChatGPT search"),
    ("PerplexityBot", 3, "Perplexity"), ("Bingbot", 3, "Microsoft Copilot / Bing"),
    ("Claude-SearchBot", 3, "Claude search"), ("ChatGPT-User", 2, "ChatGPT fetching on a user's request"),
    ("Claude-User", 2, "Claude fetching on a user's request"), ("Perplexity-User", 1, "Perplexity fetching on a user's request"),
]
ENTITY_TYPES = {"Organization", "LocalBusiness", "Corporation", "Person", "WebSite", "Store", "Restaurant",
                "ProfessionalService", "MedicalBusiness", "MedicalClinic", "Physician", "Dentist",
                "HealthAndBeautyBusiness", "EducationalOrganization", "Bakery", "FoodEstablishment"}
OFFER_TYPES = {"Product", "Service", "Offer", "FAQPage", "Article", "BlogPosting", "HowTo", "Event",
               "SoftwareApplication", "Course", "Review", "AggregateRating", "MedicalProcedure", "Menu"}
NOT_OWN_SITE = re.compile(
    r"(^|\.)(facebook|instagram|linkedin|twitter|x|youtube|justdial|practo|lybrate|sulekha|indiamart|"
    r"zomato|swiggy|google|wa|whatsapp|linktr|business\.site)\.(com|in|me|ee|site)$", re.I)

CATEGORIES = [
    ("access", "AI crawler access", 25, "If AI search bots are blocked, the business can't be cited or recommended."),
    ("render", "Content visible without JavaScript", 20, "Many AI crawlers don't run JavaScript; they only see the raw HTML."),
    ("discovery", "Agent discovery files", 15, "llms.txt and sitemaps help AI agents find the right pages."),
    ("structured", "Structured data & metadata", 15, "Schema.org markup tells machines who the business is and what it offers."),
    ("operability", "Agent operability", 15, "AI browser agents act through real, labelled buttons and form fields."),
    ("content", "Answer-ready content", 10, "AI answers quote clear headings and fresh, dated content."),
]
AEO_FIELDS = ["aeo_score", "aeo_grade", "aeo_top_issue", "aeo_issues", "aeo_checked_at", "prospect_score", "prospect_reason"]


def _get(session: requests.Session, url: str) -> requests.Response | None:
    try:
        return session.get(url, timeout=TIMEOUT, allow_redirects=True)
    except requests.RequestException:
        return None


def _is_html(resp: requests.Response) -> bool:
    ctype = resp.headers.get("content-type", "").lower()
    return "html" in ctype or resp.text.lstrip()[:15].lower().startswith(("<!doctype", "<html"))


def _collect_schema(node, types: set, dates: list):
    if isinstance(node, list):
        for n in node:
            _collect_schema(n, types, dates)
        return
    if not isinstance(node, dict):
        return
    t = node.get("@type")
    for v in (t if isinstance(t, list) else [t] if t else []):
        types.add(str(v))
    for k in ("dateModified", "datePublished"):
        if node.get(k):
            dates.append(str(node[k]))
    for k in ("@graph", "mainEntity", "itemListElement", "offers", "publisher", "author"):
        if node.get(k):
            _collect_schema(node[k], types, dates)


def _has_name(tag) -> bool:
    if (tag.get("aria-label") or tag.get("aria-labelledby") or tag.get("title") or "").strip():
        return True
    if tag.get_text(strip=True):
        return True
    if any((img.get("alt") or "").strip() for img in tag.find_all("img")):
        return True
    return bool(tag.find("title"))  # <svg><title>


def _is_private_host(host: str) -> bool:
    """True for localhost / private / link-local (cloud metadata) addresses: never fetch those from the server."""
    import ipaddress
    import socket
    try:
        infos = socket.getaddrinfo(host, None)
    except OSError:
        return False  # unresolvable: the fetch will fail and be reported as unreachable
    for info in infos:
        try:
            ip = ipaddress.ip_address(info[4][0])
        except ValueError:
            continue
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
            return True
    return False


def _grade(total: int) -> str:
    return "A" if total >= 85 else "B" if total >= 70 else "C" if total >= 55 else "D" if total >= 40 else "F"


def _no_score(note: str, kind: str, url: str = "") -> dict:
    return {"ok": False, "kind": kind, "url": url, "note": note, "score": None, "grade": "", "checks": [], "facts": {},
            "checked_at": datetime.now(timezone.utc).isoformat(timespec="seconds")}


def audit_site(website: str) -> dict:
    """
    Full AEO check of one website.
    Returns {"ok", "kind", "url", "score", "grade", "checks": [...], "facts": {...}, "note", "checked_at"}.
    kind: "scored" | "no_website" | "listing" | "blocked" | "unreachable" | "not_html" | "invalid".
    """
    url = (website or "").strip()
    if not url:
        return _no_score("No website", "no_website")
    if not re.match(r"^https?://", url, re.I):
        url = "https://" + url
    host = (urlparse(url).hostname or "").lower().removeprefix("www.")
    if not host:
        return _no_score("Invalid website URL", "invalid", url)
    if NOT_OWN_SITE.search(host):
        return _no_score(f"No own website (listing/social page on {host})", "listing", url)
    if _is_private_host(host):
        return _no_score("Website points to a private/internal address; not checked", "invalid", url)

    session = requests.Session()
    session.headers.update({"User-Agent": USER_AGENT, "Accept": "text/html,application/xhtml+xml,*/*;q=0.8"})
    home = _get(session, url)
    if home is None:
        return _no_score("Website unreachable", "unreachable", url)
    if home.status_code in (401, 403, 429, 503):
        return _no_score(f"Site blocks automated access (HTTP {home.status_code}); check manually", "blocked", url)
    if home.status_code >= 400 or not _is_html(home):
        return _no_score(f"Homepage not usable (HTTP {home.status_code})", "not_html", url)

    final = urlparse(home.url)
    origin = f"{final.scheme}://{final.netloc}"
    soup = BeautifulSoup(home.text, "html.parser")
    checks: list[dict] = []

    def add(cat, label, max_pts, pts, detail, fix=""):
        pts = max(0.0, min(float(max_pts), float(pts)))
        status = "pass" if pts >= max_pts else ("fail" if pts == 0 else "warn")
        checks.append({"category": cat, "label": label, "max": max_pts, "points": pts, "status": status,
                       "detail": detail, "fix": "" if status == "pass" else fix})

    # --- AI crawler access (25) ---
    robots_resp = _get(session, origin + "/robots.txt")
    robots_txt = robots_resp.text if robots_resp is not None and robots_resp.ok and not _is_html(robots_resp) else ""
    rp = RobotFileParser()
    rp.parse(robots_txt.splitlines())
    path = final.path or "/"
    blocked = []
    for bot, weight, owner in SEARCH_BOTS:
        allowed = rp.can_fetch(bot, path)
        if not allowed:
            blocked.append(bot)
        add("access", f"{bot} can crawl", weight, weight if allowed else 0,
            f"{'Allowed' if allowed else 'BLOCKED by robots.txt'} ({owner}).",
            f"Add to robots.txt:\nUser-agent: {bot}\nAllow: /")

    # --- Structured data & metadata (15) ---
    types, dates = set(), []
    for tag in soup.find_all("script", type="application/ld+json"):
        try:
            _collect_schema(json.loads(tag.string or tag.get_text() or "null"), types, dates)
        except (ValueError, TypeError):
            pass
    for tag in soup.find_all(attrs={"itemtype": True}):
        types.add(str(tag["itemtype"]).rstrip("/").split("/")[-1])
    add("structured", "Schema.org structured data", 4, 4 if types else 0,
        f"Types found: {', '.join(sorted(types))}." if types else "No Schema.org structured data",
        "Add JSON-LD structured data to the homepage (a starter is in the fix files).")
    add("structured", "Business identity markup", 4, 4 if types & ENTITY_TYPES else 0,
        "Organization/LocalBusiness markup present." if types & ENTITY_TYPES else "No business identity markup (Organization/LocalBusiness)",
        "Add Organization or LocalBusiness JSON-LD with name, address, phone, opening hours and official profiles.")
    add("structured", "Services / FAQ / product markup", 2, 2 if types & OFFER_TYPES else 0,
        ", ".join(sorted(types & OFFER_TYPES)) or "No markup for services, FAQs or products",
        "Mark up what the business offers: Service, FAQPage, Product/Offer with prices.")
    title = soup.title.get_text(strip=True) if soup.title else ""
    add("structured", "Page title", 2, 2 if 10 <= len(title) <= 70 else 0,
        f'"{title[:80]}"' if title else "Missing or poorly sized page title",
        "Give the homepage a clear 10-70 character title naming the business and what it does.")
    desc_tag = soup.find("meta", attrs={"name": "description"})
    desc = str(desc_tag.get("content") or "").strip() if desc_tag else ""
    add("structured", "Meta description", 2, 2 if len(desc) >= 50 else 0,
        f'"{desc[:120]}"' if desc else "Missing meta description",
        "Write a meta description that says plainly what the business offers and where.")
    html_tag = soup.find("html")
    lang_canon = bool(html_tag is not None and html_tag.get("lang") and soup.find("link", rel="canonical"))
    add("structured", "Language & canonical URL", 1, 1 if lang_canon else 0,
        "Present." if lang_canon else "Missing lang attribute or canonical link",
        'Set <html lang="en"> and a <link rel="canonical"> on every page.')

    # --- Agent operability (15) ---
    semantic = {"a", "button", "input", "select", "textarea", "summary", "label", "option", "details"}
    fake = [t for t in soup.find_all(attrs={"onclick": True}) if t.name not in semantic and not t.get("role")]
    add("operability", "Clickable elements are real buttons/links", 4, 4 if not fake else (2 if len(fake) <= 3 else 0),
        f"{len(fake)} clickable elements are not real buttons/links" if fake else "No fake clickable elements.",
        "Replace <div onclick> with real <button> or <a href> elements.")
    buttons = soup.find_all(["button"]) + soup.find_all(attrs={"role": "button"})
    unnamed = [b for b in buttons if not _has_name(b)]
    add("operability", "Buttons have names", 4, 4 if not unnamed else (2 if len(unnamed) <= 3 else 0),
        f"{len(unnamed)} buttons have no name for AI agents" if unnamed else "All buttons have names.",
        'Give icon-only buttons an aria-label, e.g. aria-label="Book appointment".')
    fields = [f for f in soup.find_all(["input", "select", "textarea"])
              if not (f.name == "input" and (f.get("type") or "text").lower() in {"hidden", "submit", "button", "image", "reset"})]
    labelled_ids = {lab.get("for") for lab in soup.find_all("label") if lab.get("for")}
    unlabeled = [f for f in fields if not (f.get("aria-label") or f.get("aria-labelledby") or f.get("title")
                                           or (f.get("id") and f.get("id") in labelled_ids) or f.find_parent("label"))]
    if not fields or not unlabeled:
        add("operability", "Form fields have labels", 4, 4, "All form fields are labelled." if fields else "No form fields on the homepage.")
    else:
        add("operability", "Form fields have labels", 4, 2 if len(unlabeled) / len(fields) <= 0.25 else 0,
            f"{len(unlabeled)} of {len(fields)} form fields have no label",
            'Connect every field to a <label for="..."> or add aria-label. A placeholder alone is not a label.')
    imgs = soup.find_all("img")
    no_alt = [i for i in imgs if i.get("alt") is None]
    add("operability", "Images have alt text", 3, 3 if not imgs or len(no_alt) / len(imgs) <= 0.1 else 0,
        f"{len(no_alt)} of {len(imgs)} images have no alt text" if no_alt else "Images have alt text.",
        "Add alt text describing each meaningful image.")

    # --- Answer-ready content (10) ---
    h1s = soup.find_all("h1")
    add("content", "One clear H1 heading", 4, 4 if len(h1s) == 1 else 0,
        f'"{h1s[0].get_text(strip=True)[:80]}"' if len(h1s) == 1 else ("No single clear H1 heading" if not h1s else f"{len(h1s)} H1 headings"),
        "Use exactly one <h1> that states what the business is and where.")
    h23 = len(soup.find_all(["h2", "h3"]))
    add("content", "Heading structure", 3, 3 if h23 >= 2 else 0,
        f"{h23} section headings." if h23 >= 2 else "Little heading structure for AI to quote from",
        "Break the page into H2/H3 sections (services, prices, location, FAQs).")
    fresh = bool(dates or soup.find("time", attrs={"datetime": True})
                 or soup.find("meta", attrs={"property": "article:modified_time"}) or home.headers.get("last-modified"))
    add("content", "Freshness signals", 3, 3 if fresh else 0,
        "Update dates found." if fresh else "No freshness signals (update dates)",
        "Show a 'last updated' date and add dateModified to the JSON-LD; refresh key pages regularly.")

    # --- Content visible without JavaScript (20) ---
    app_root = any((n := soup.select_one(sel)) is not None and len(n.get_text(strip=True)) < 20
                   for sel in ("#root", "#__next", "#app", "#__nuxt"))
    for t in soup(["script", "style", "noscript", "template", "svg", "iframe"]):
        t.decompose()
    words = len((soup.body or soup).get_text(" ", strip=True).split())
    if words >= 150:
        add("render", "Text visible without JavaScript", 20, 20, f"{words} words visible in the raw HTML.")
    elif words >= 50:
        add("render", "Text visible without JavaScript", 20, 10, f"Only {words} words visible without JavaScript",
            "Render the main content on the server so AI crawlers can read it.")
    else:
        add("render", "Text visible without JavaScript", 20, 0,
            f"Homepage nearly empty without JavaScript ({words} words)" + ("; looks like a JS app shell" if app_root else ""),
            "Render the main content on the server (SSR/prerendering); most AI crawlers don't run JavaScript.")

    # --- Agent discovery files (15) ---
    llms = _get(session, origin + "/llms.txt")
    has_llms = bool(llms is not None and llms.ok and not _is_html(llms) and re.search(r"^#\s+\S", llms.text, re.M))
    add("discovery", "llms.txt", 6, 6 if has_llms else 0, "Found." if has_llms else "No llms.txt",
        "Publish /llms.txt: a short Markdown index of the key pages (a draft is in the fix files).")
    robots_sitemaps = re.findall(r"(?im)^\s*sitemap:\s*(\S+)", robots_txt)
    add("discovery", "Sitemap listed in robots.txt", 3, 3 if robots_sitemaps else 0,
        robots_sitemaps[0] if robots_sitemaps else "robots.txt has no Sitemap line",
        "Add 'Sitemap: https://yoursite/sitemap.xml' to robots.txt.")
    sitemap_ok = False
    for sm in (robots_sitemaps[:1] or [origin + "/sitemap.xml"]):
        r = _get(session, sm)
        if r is not None and r.ok and re.search(r"<(urlset|sitemapindex)[\s>]", r.text, re.I):
            sitemap_ok = True
    add("discovery", "XML sitemap", 6, 6 if sitemap_ok else 0, "Found." if sitemap_ok else "No XML sitemap",
        "Generate an XML sitemap of all pages.")

    total = int(round(min(sum(c["points"] for c in checks), 100)))
    og_name = soup.find("meta", attrs={"property": "og:site_name"})
    return {
        "ok": True, "kind": "scored", "url": home.url, "origin": origin, "score": total, "grade": _grade(total),
        "checks": checks, "note": "",
        "facts": {"title": title, "description": desc, "site_name": str(og_name.get("content") or "").strip() if og_name else "",
                  "blocked_bots": blocked, "schema_types": sorted(types), "words": words, "has_llms": has_llms,
                  "sitemap": sitemap_ok, "robots_found": bool(robots_txt)},
        "checked_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }


def ranked_issues(result: dict) -> list[str]:
    """Failed/partial check details, biggest point loss first."""
    failed = [c for c in result.get("checks", []) if c["status"] != "pass"]
    # Group the 8 bot checks into one issue, as the score loss is what matters.
    bots = [c for c in failed if c["category"] == "access"]
    rest = [c for c in failed if c["category"] != "access"]
    items = [(c["max"] - c["points"], c["detail"]) for c in rest]
    if bots:
        items.append((sum(c["max"] - c["points"] for c in bots),
                      "robots.txt blocks AI search bots: " + ", ".join(c["label"].replace(" can crawl", "") for c in bots)))
    items.sort(key=lambda x: -x[0])
    return [d for _, d in items]


def result_to_fields(result: dict) -> dict:
    """The aeo_* lead fields from an audit result."""
    if not result.get("ok"):
        return {"aeo_score": "", "aeo_grade": "", "aeo_top_issue": result.get("note", ""), "aeo_issues": "",
                "aeo_checked_at": result.get("checked_at", "")}
    issues = ranked_issues(result)
    return {"aeo_score": result["score"], "aeo_grade": result["grade"], "aeo_top_issue": issues[0] if issues else "",
            "aeo_issues": "; ".join(issues[:4]), "aeo_checked_at": result["checked_at"]}


def check_site(website: str) -> dict:
    """Quick AEO check of one website: the aeo_* lead fields (score empty when it can't be checked)."""
    return result_to_fields(audit_site(website))


def _int(value) -> int:
    try:
        return int(re.sub(r"\D", "", str(value or "")) or 0)
    except ValueError:
        return 0


def prospect_score(lead: dict) -> tuple[int, str]:
    """0-100: strong business + big AEO gap + reachable through published channels."""
    reasons = []
    reviews = _int(lead.get("review_count"))
    try:
        rating = float(str(lead.get("review_rating") or 0))
    except ValueError:
        rating = 0.0
    # Strong business (0-35): it has customers and a reputation worth protecting.
    strength = (20 if reviews >= 500 else 14 if reviews >= 100 else 8 if reviews >= 25 else 4 if reviews else 0)
    strength += (15 if rating >= 4.5 else 10 if rating >= 4.0 else 5 if rating else 0)
    if reviews:
        reasons.append(f"{reviews:,} reviews" + (f", rated {rating:.1f}" if rating else ""))

    # AEO gap (0-45): how much the website holds them back with AI search and agents.
    aeo = lead.get("aeo_score")
    top = str(lead.get("aeo_top_issue") or "")
    ai_ready = False
    if isinstance(aeo, (int, float)) or str(aeo).isdigit():
        aeo = int(aeo)
        gap = round(max(0.0, min(1.0, (90 - aeo) / 50)) * 45)
        ai_ready = aeo >= 85
        reasons.append(f"AEO {aeo}/100" + (" (already AI-ready)" if ai_ready else ""))
    elif top.startswith(("No website", "No own website")):
        gap = 30
        reasons.append("no own website")
    else:
        gap = 10  # unknown (blocked, unreachable or not checked in time)
        if top:
            reasons.append("AEO not checked")

    # Reachable (0-20) through channels the business publishes itself.
    reach = (10 if lead.get("email") else 0) + (6 if lead.get("contact_page") else 0) + (4 if lead.get("website") else 0)
    if lead.get("email"):
        reasons.append("business email published")
    elif lead.get("contact_page"):
        reasons.append("contact page")

    total = strength + gap + reach
    if ai_ready:
        total = min(total, 45)  # technically fine already: pitch AI-answer tracking, not fixes
    return min(100, total), "; ".join(reasons)


def enrich_with_aeo(leads: list, max_workers: int = MAX_WORKERS, time_budget: float = DEFAULT_TIME_BUDGET) -> list:
    """
    Add aeo_* fields and prospect_score/prospect_reason to every lead (in place) and return the list.
    Stops waiting after `time_budget` seconds so a big search can't hang; leads not reached are marked
    "AEO not checked yet (time limit)" and can be checked later with the "Check AEO" button.
    """
    if not leads:
        return leads
    sites = list(dict.fromkeys((lead.get("website") or "").strip() for lead in leads))
    results: dict[str, dict] = {}
    deadline = time.monotonic() + time_budget
    pool = ThreadPoolExecutor(max_workers=max_workers)
    try:
        futures = {pool.submit(check_site, s): s for s in sites}
        pending = set(futures)
        while pending and time.monotonic() < deadline:
            done, pending = wait(pending, timeout=max(0.1, deadline - time.monotonic()), return_when=FIRST_COMPLETED)
            for f in done:
                try:
                    results[futures[f]] = f.result()
                except Exception as e:  # one bad site must not break the batch
                    results[futures[f]] = {"aeo_score": "", "aeo_grade": "", "aeo_top_issue": f"AEO check failed: {e}"[:120],
                                           "aeo_issues": "", "aeo_checked_at": ""}
        for f in pending:
            f.cancel()
    finally:
        pool.shutdown(wait=False, cancel_futures=True)
    for lead in leads:
        site = (lead.get("website") or "").strip()
        lead.update(results.get(site) or {"aeo_score": "", "aeo_grade": "", "aeo_issues": "", "aeo_checked_at": "",
                                         "aeo_top_issue": "AEO not checked yet (time limit)"})
        lead["prospect_score"], lead["prospect_reason"] = prospect_score(lead)
    return leads


if __name__ == "__main__":
    import sys
    for site in sys.argv[1:] or ["https://www.drmalaymehta.com/"]:
        r = check_site(site)
        print(f"{site}: {r['aeo_score']} {r['aeo_grade']} | {r['aeo_top_issue']}\n    {r['aeo_issues']}")
