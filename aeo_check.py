"""
Quick AEO (Agent Engine Optimization) check + prospect score for scraped leads.

For each lead with a website this fetches the homepage, robots.txt, llms.txt and the sitemap,
and scores 0-100 how well AI answer engines (ChatGPT, Claude, Perplexity, Google AI) and AI agents
can find, read and use the site. It mirrors the scoring of the full aeo-audit tool, simplified to
the homepage so it is fast enough to run inside a scrape (also on Vercel).

It identifies itself honestly and does not try to get around a site's bot protection: a site that
blocks automated access gets no score, just a note.

Then it adds a prospect_score (0-100): how good an AEO sales prospect the business is
= strong business (reviews, rating) + big AEO gap + reachable through its own published channels.
"""
from __future__ import annotations

import json
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from urllib.parse import urljoin, urlparse
from urllib.robotparser import RobotFileParser

import requests
from bs4 import BeautifulSoup

USER_AGENT = "Mozilla/5.0 (compatible; WebsiteDetailsScraper-AEO/1.0; AI readiness check)"
TIMEOUT = 8
MAX_WORKERS = 6

# Bots that decide whether a site can be cited or used in AI answers (weight = points out of 25).
SEARCH_BOTS = [
    ("Googlebot", 6), ("OAI-SearchBot", 5), ("PerplexityBot", 3), ("Bingbot", 3),
    ("Claude-SearchBot", 3), ("ChatGPT-User", 2), ("Claude-User", 2), ("Perplexity-User", 1),
]
ENTITY_TYPES = {"Organization", "LocalBusiness", "Corporation", "Person", "WebSite", "Store", "Restaurant",
                "ProfessionalService", "MedicalBusiness", "MedicalClinic", "Physician", "Dentist",
                "HealthAndBeautyBusiness", "EducationalOrganization", "Bakery", "FoodEstablishment"}
OFFER_TYPES = {"Product", "Service", "Offer", "FAQPage", "Article", "BlogPosting", "HowTo", "Event",
               "SoftwareApplication", "Course", "Review", "AggregateRating", "MedicalProcedure", "Menu"}
NOT_OWN_SITE = re.compile(
    r"(^|\.)(facebook|instagram|linkedin|twitter|x|youtube|justdial|practo|lybrate|sulekha|indiamart|"
    r"zomato|swiggy|google|wa|whatsapp|linktr|business\.site)\.(com|in|me|ee|site)$", re.I)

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


def check_site(website: str) -> dict:
    """Quick AEO check of one website. Returns the aeo_* fields (score empty when it cannot be checked)."""
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    out = {"aeo_score": "", "aeo_grade": "", "aeo_top_issue": "", "aeo_issues": "", "aeo_checked_at": now}
    url = (website or "").strip()
    if not url:
        out["aeo_top_issue"] = "No website"
        return out
    if not re.match(r"^https?://", url, re.I):
        url = "https://" + url
    host = (urlparse(url).hostname or "").lower().removeprefix("www.")
    if not host:
        out["aeo_top_issue"] = "Invalid website URL"
        return out
    if NOT_OWN_SITE.search(host):
        out["aeo_top_issue"] = f"No own website (listing/social page on {host})"
        return out

    session = requests.Session()
    session.headers.update({"User-Agent": USER_AGENT, "Accept": "text/html,application/xhtml+xml,*/*;q=0.8"})
    home = _get(session, url)
    if home is None:
        out["aeo_top_issue"] = "Website unreachable"
        return out
    if home.status_code in (401, 403, 429, 503):
        out["aeo_top_issue"] = f"Site blocks automated access (HTTP {home.status_code}); check manually"
        return out
    if home.status_code >= 400 or not _is_html(home):
        out["aeo_top_issue"] = f"Homepage not usable (HTTP {home.status_code})"
        return out

    origin = f"{urlparse(home.url).scheme}://{urlparse(home.url).netloc}"
    soup = BeautifulSoup(home.text, "html.parser")
    issues: list[tuple[int, str]] = []  # (points lost, message)
    score = 0.0

    # --- AI crawler access (25) ---
    robots_resp = _get(session, origin + "/robots.txt")
    robots_txt = robots_resp.text if robots_resp is not None and robots_resp.ok and not _is_html(robots_resp) else ""
    rp = RobotFileParser()
    rp.parse(robots_txt.splitlines())
    path = urlparse(home.url).path or "/"
    blocked = []
    for bot, weight in SEARCH_BOTS:
        if rp.can_fetch(bot, path):
            score += weight
        else:
            blocked.append((bot, weight))
    if blocked:
        issues.append((sum(w for _, w in blocked), f"robots.txt blocks AI search bots: {', '.join(b for b, _ in blocked)}"))

    # --- Structured data & metadata (15), read before scripts are stripped ---
    types, dates = set(), []
    for tag in soup.find_all("script", type="application/ld+json"):
        try:
            _collect_schema(json.loads(tag.string or tag.get_text() or "null"), types, dates)
        except (ValueError, TypeError):
            pass
    for tag in soup.find_all(attrs={"itemtype": True}):
        types.add(str(tag["itemtype"]).rstrip("/").split("/")[-1])
    if types:
        score += 4
    else:
        issues.append((4, "No Schema.org structured data"))
    if types & ENTITY_TYPES:
        score += 4
    else:
        issues.append((4, "No business identity markup (Organization/LocalBusiness)"))
    if types & OFFER_TYPES:
        score += 2
    else:
        issues.append((2, "No markup for services, FAQs or products"))
    title = (soup.title.get_text(strip=True) if soup.title else "")
    if 10 <= len(title) <= 70:
        score += 2
    else:
        issues.append((2, "Missing or poorly sized page title"))
    desc = soup.find("meta", attrs={"name": "description"})
    if desc and len((desc.get("content") or "").strip()) >= 50:
        score += 2
    else:
        issues.append((2, "Missing meta description"))
    html_tag = soup.find("html")
    if html_tag is not None and html_tag.get("lang") and soup.find("link", rel="canonical"):
        score += 1

    # --- Agent operability (15) ---
    semantic = {"a", "button", "input", "select", "textarea", "summary", "label", "option", "details"}
    fake = [t for t in soup.find_all(attrs={"onclick": True}) if t.name not in semantic and not t.get("role")]
    if not fake:
        score += 4
    else:
        score += 2 if len(fake) <= 3 else 0
        issues.append((4 if len(fake) > 3 else 2, f"{len(fake)} clickable elements are not real buttons/links"))
    buttons = soup.find_all(["button"]) + soup.find_all(attrs={"role": "button"})
    unnamed = [b for b in buttons if not _has_name(b)]
    if not unnamed:
        score += 4
    else:
        score += 2 if len(unnamed) <= 3 else 0
        issues.append((4 if len(unnamed) > 3 else 2, f"{len(unnamed)} buttons have no name for AI agents"))
    fields = [f for f in soup.find_all(["input", "select", "textarea"])
              if not (f.name == "input" and (f.get("type") or "text").lower() in {"hidden", "submit", "button", "image", "reset"})]
    labelled_ids = {lab.get("for") for lab in soup.find_all("label") if lab.get("for")}
    unlabeled = [f for f in fields if not (f.get("aria-label") or f.get("aria-labelledby") or f.get("title")
                                           or (f.get("id") and f.get("id") in labelled_ids) or f.find_parent("label"))]
    if not fields or not unlabeled:
        score += 4
    else:
        score += 2 if len(unlabeled) / len(fields) <= 0.25 else 0
        issues.append((4, f"{len(unlabeled)} of {len(fields)} form fields have no label"))
    imgs = soup.find_all("img")
    no_alt = [i for i in imgs if i.get("alt") is None]
    if not imgs or len(no_alt) / len(imgs) <= 0.1:
        score += 3
    else:
        issues.append((3, f"{len(no_alt)} of {len(imgs)} images have no alt text"))

    # --- Answer-ready content (10) ---
    h1s = soup.find_all("h1")
    if len(h1s) == 1:
        score += 4
    else:
        issues.append((4, "No single clear H1 heading" if not h1s else f"{len(h1s)} H1 headings"))
    if len(soup.find_all(["h2", "h3"])) >= 2:
        score += 3
    else:
        issues.append((3, "Little heading structure for AI to quote from"))
    if dates or soup.find("time", attrs={"datetime": True}) or soup.find("meta", attrs={"property": "article:modified_time"}) \
            or home.headers.get("last-modified"):
        score += 3
    else:
        issues.append((3, "No freshness signals (update dates)"))

    # --- Content visible without JavaScript (20) ---
    app_root = any((n := soup.select_one(sel)) is not None and len(n.get_text(strip=True)) < 20
                   for sel in ("#root", "#__next", "#app", "#__nuxt"))
    for t in soup(["script", "style", "noscript", "template", "svg", "iframe"]):
        t.decompose()
    body = soup.body or soup
    words = len(body.get_text(" ", strip=True).split())
    if words >= 150:
        score += 20
    elif words >= 50:
        score += 10
        issues.append((10, f"Only {words} words visible without JavaScript"))
    else:
        issues.append((20, f"Homepage nearly empty without JavaScript ({words} words)" + ("; looks like a JS app shell" if app_root else "")))

    # --- Agent discovery files (15) ---
    llms = _get(session, origin + "/llms.txt")
    if llms is not None and llms.ok and not _is_html(llms) and re.search(r"^#\s+\S", llms.text, re.M):
        score += 6
    else:
        issues.append((6, "No llms.txt"))
    robots_sitemaps = re.findall(r"(?im)^\s*sitemap:\s*(\S+)", robots_txt)
    if robots_sitemaps:
        score += 3
    sitemap_ok = False
    for sm in (robots_sitemaps[:1] or [origin + "/sitemap.xml"]):
        r = _get(session, sm)
        if r is not None and r.ok and re.search(r"<(urlset|sitemapindex)[\s>]", r.text, re.I):
            sitemap_ok = True
    if sitemap_ok:
        score += 6
    else:
        issues.append((6, "No XML sitemap"))

    total = int(round(min(score, 100)))
    issues.sort(key=lambda i: -i[0])
    out.update({
        "aeo_score": total,
        "aeo_grade": "A" if total >= 85 else "B" if total >= 70 else "C" if total >= 55 else "D" if total >= 40 else "F",
        "aeo_top_issue": issues[0][1] if issues else "",
        "aeo_issues": "; ".join(msg for _, msg in issues[:4]),
    })
    return out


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
        gap = 10  # unknown (blocked or unreachable)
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


def enrich_with_aeo(leads: list, max_workers: int = MAX_WORKERS) -> list:
    """Add aeo_* fields and prospect_score/prospect_reason to every lead (in place) and return the list."""
    if not leads:
        return leads
    unique_sites = {}
    for lead in leads:
        site = (lead.get("website") or "").strip()
        unique_sites.setdefault(site, None)
    with ThreadPoolExecutor(max_workers=max_workers) as pool:
        results = dict(zip(unique_sites, pool.map(check_site, unique_sites)))
    for lead in leads:
        lead.update(results.get((lead.get("website") or "").strip(), {}))
        lead["prospect_score"], lead["prospect_reason"] = prospect_score(lead)
    return leads


if __name__ == "__main__":
    import sys
    for site in sys.argv[1:] or ["https://www.drmalaymehta.com/"]:
        r = check_site(site)
        print(f"{site}: {r['aeo_score']} {r['aeo_grade']} | {r['aeo_top_issue']}\n    {r['aeo_issues']}")
