import csv
import hmac
import json
import os
import re
import sys
import time
import urllib.parse
from collections import deque
from concurrent.futures import ThreadPoolExecutor, as_completed
from urllib.parse import parse_qs, unquote, urldefrag, urljoin, urlparse

# Ensure root directory is in sys.path so modules like supabase_client resolve on Vercel
ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory
import requests
from bs4 import BeautifulSoup
from ddgs import DDGS
import supabase_client
from aeo_check import enrich_with_aeo
from contact_clean import clean_lead_contacts

# Load environment variables from .env if present locally
load_dotenv()

# Initialize Flask app (native Vercel Python entrypoint)
app = Flask(__name__, static_folder="../public")

# Environment configuration
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "").strip()
GOOGLE_CSE_ID = os.getenv("GOOGLE_CSE_ID", "").strip()

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/124.0.0.0 Safari/537.36"
)

HEADERS = {
    "User-Agent": USER_AGENT,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip, deflate",
    "Connection": "keep-alive",
}

EMAIL_REGEX = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
PHONE_CLEAN_REGEX = re.compile(r"(?:\+?91[\s.-]?)?0?\d{2,5}[\s.-]?\d{5,8}\b")

INVALID_EMAIL_EXTENSIONS = (
    ".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp",
    ".bmp", ".tiff", ".ico", ".css", ".js", ".woff", ".woff2"
)
IGNORED_EMAIL_DOMAINS = {
    "example.com", "domain.com", "email.com", "yourdomain.com",
    "sentry.io", "wixpress.com"
}

TITLE_KEYWORD_REGEX = re.compile(
    r"\b(dr\.?|doctor|dds|dmd|dentist|surgeon|specialist|orthodontist|founder|co-founder|owner|ceo|director|president|principal|partner)\b",
    re.IGNORECASE,
)


def parse_rank(item: dict) -> int:
    """Return a stable numeric rank for sorting and duplicate resolution."""
    match = re.search(r"\d+", str(item.get("search_rank", "")))
    return int(match.group(0)) if match else 999999


def normalize_phone_key(phone: str) -> str:
    """Create a comparison key without changing the number shown to the user."""
    digits = re.sub(r"\D", "", phone or "")
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    if len(digits) == 11 and digits.startswith("0") and digits[1] in "6789":
        digits = digits[1:]
    return digits if 7 <= len(digits) <= 15 else ""


def normalize_domain_key(url: str) -> str:
    domain = clean_netloc(urlparse(url or "").netloc)
    return domain if domain and "google." not in domain else ""


def unique_values(*values: str) -> str:
    """Combine semicolon-separated contact values while retaining display text."""
    seen = set()
    items = []
    for value in values:
        for item in str(value or "").split(";"):
            item = item.strip()
            key = item.lower()
            if item and key not in seen:
                seen.add(key)
                items.append(item)
    return "; ".join(items)


def unique_phone_values(*values: str) -> str:
    """Keep one display value per normalized phone number when merging duplicates."""
    seen = set()
    items = []
    for value in values:
        for item in str(value or "").split(";"):
            item = item.strip()
            key = normalize_phone_key(item) or item.lower()
            if item and key not in seen:
                seen.add(key)
                items.append(item)
    return "; ".join(items)


def lead_identity_keys(lead: dict) -> set:
    """Use independent, conservative identifiers to avoid merging different businesses."""
    keys = set()
    domain = normalize_domain_key(lead.get("website", ""))
    if domain:
        keys.add(f"domain:{domain}")
    for number in str(lead.get("phone", "")).split(";"):
        phone_key = normalize_phone_key(number)
        if phone_key:
            keys.add(f"phone:{phone_key}")

    name = re.sub(r"[^a-z0-9]", "", str(lead.get("business_name", "")).lower())
    address = re.sub(r"[^a-z0-9]", "", str(lead.get("address", "")).lower())
    if len(name) >= 6 and len(address) >= 12:
        keys.add(f"name-address:{name[:36]}:{address[:36]}")
    return keys


def merge_duplicate_leads(leads: list) -> list:
    """Merge only leads sharing a domain, phone, or matching name/address fingerprint."""
    merged = []
    key_to_index = {}

    for lead in sorted(leads, key=parse_rank):
        item = dict(lead)
        keys = lead_identity_keys(item)
        matching_indexes = {key_to_index[key] for key in keys if key in key_to_index}
        if not matching_indexes:
            item["duplicate_count"] = int(item.get("duplicate_count") or 1)
            item["merged_ranks"] = str(item.get("search_rank", ""))
            index = len(merged)
            merged.append(item)
            for key in keys:
                key_to_index[key] = index
            continue

        index = min(matching_indexes)
        primary = merged[index]
        primary["duplicate_count"] = int(primary.get("duplicate_count") or 1) + int(item.get("duplicate_count") or 1)
        primary["merged_ranks"] = unique_values(primary.get("merged_ranks", ""), item.get("search_rank", ""))
        primary["phone"] = unique_phone_values(primary.get("phone", ""), item.get("phone", ""))
        for field in ("email", "owner_name_candidates", "contact_page", "about_page", "team_page"):
            primary[field] = unique_values(primary.get(field, ""), item.get(field, ""))
        for field in ("website", "address", "category", "hours_status", "review_rating", "review_count", "review_snippet"):
            if not primary.get(field) and item.get(field):
                primary[field] = item[field]
        for field in ("lead_status", "notes", "tags", "owner"):
            if not primary.get(field) and item.get(field):
                primary[field] = item[field]
        for key in keys | lead_identity_keys(primary):
            key_to_index[key] = index

    return merged


def add_lead_intelligence(leads: list) -> list:
    """Attach explainable score, confidence, and provenance metadata for the UI/export."""
    intelligent_leads = []
    for lead in merge_duplicate_leads(leads):
        item = dict(lead)
        clean_lead_contacts(item)  # normalize + de-duplicate phones/emails (contact_clean.py)
        score = 0
        if item.get("business_name") and item.get("address"):
            score += 10
        if item.get("website"):
            score += 10
        if item.get("phone"):
            score += 20
        if item.get("email"):
            score += 30
        if item.get("owner_name_candidates"):
            score += 10
        if item.get("contact_page") or item.get("about_page") or item.get("team_page"):
            score += 5
        if item.get("review_rating"):
            score += 5
        try:
            review_count = int(re.sub(r"\D", "", str(item.get("review_count", ""))) or 0)
            if review_count >= 50:
                score += 5
        except ValueError:
            pass
        if int(item.get("pages_checked") or 0) > 0:
            score += 5

        sources = []
        status = str(item.get("status", "")).lower()
        if item.get("google_maps_directions") or "places" in status or "google_places" in status:
            sources.append("Google Maps")
        if "web_discovery" in status:
            sources.append("Web search")
        if int(item.get("pages_checked") or 0) > 0 or item.get("email") or item.get("owner_name_candidates"):
            sources.append("Website crawl")
        if not sources:
            sources.append("Search result")

        if score >= 65 and (item.get("email") or item.get("phone")):
            confidence = "High"
        elif score >= 35:
            confidence = "Medium"
        else:
            confidence = "Low"

        item["lead_score"] = min(score, 100)
        item["data_confidence"] = confidence
        item["data_sources"] = "; ".join(sources)
        item["duplicate_count"] = int(item.get("duplicate_count") or 1)
        item["merged_ranks"] = item.get("merged_ranks") or str(item.get("search_rank", ""))

        # Lead Workspace fields
        item["lead_status"] = item.get("lead_status") or "New"
        item["notes"] = item.get("notes") or ""
        item["tags"] = item.get("tags") or ""
        item["owner"] = item.get("owner") or ""
        item["identity_key"] = item.get("identity_key") or supabase_client.generate_identity_key(item)

        intelligent_leads.append(item)

    return sorted(intelligent_leads, key=parse_rank)


def clean_netloc(netloc: str) -> str:
    netloc = netloc.lower().split(":")[0]
    if netloc.startswith("www."):
        netloc = netloc[4:]
    return netloc


def same_domain(base: str, url: str) -> bool:
    b = clean_netloc(urlparse(base).netloc)
    u = clean_netloc(urlparse(url).netloc)
    return b == u or u.endswith("." + b)


def extract_emails(soup: BeautifulSoup) -> set:
    found = set()
    for a in soup.find_all("a", href=True):
        href = str(a.get("href") or "")
        if href.startswith("mailto:"):
            addr = href[7:].split("?")[0].strip().lower()
            if addr and "@" in addr:
                found.add(addr)
    for text in soup.stripped_strings:
        for match in EMAIL_REGEX.findall(text):
            m = match.strip().lower()
            if not any(m.endswith(ext) for ext in INVALID_EMAIL_EXTENSIONS):
                domain = m.split("@")[-1]
                if domain not in IGNORED_EMAIL_DOMAINS:
                    found.add(m)
    return found


def extract_phones(soup: BeautifulSoup) -> set:
    found = set()
    for a in soup.find_all("a", href=True):
        href = str(a.get("href") or "")
        if href.startswith("tel:"):
            tel = href[4:].strip()
            digits = re.sub(r"\D", "", tel)
            if 7 <= len(digits) <= 15:
                found.add(tel)
    return found


def extract_name_candidates(soup: BeautifulSoup) -> list:
    candidates = []
    for tag in soup.find_all(["h1", "h2", "h3", "h4"]):
        t = tag.get_text(" ", strip=True)
        if 4 < len(t) < 65 and TITLE_KEYWORD_REGEX.search(t):
            candidates.append(t)
            if len(candidates) >= 5:
                break
    return candidates


def crawl_site(target_info: dict) -> dict:
    url = (target_info.get("website") or "").strip()
    result = dict(target_info)
    if not url or not url.startswith("http"):
        result["status"] = "places_only"
        return result

    session = requests.Session()
    session.headers.update(HEADERS)
    visited = set()
    queue = deque([url])
    emails = set()
    phones = set()
    if target_info.get("phone"):
        for p in str(target_info["phone"]).split(";"):
            p_clean = p.strip()
            if p_clean:
                phones.add(p_clean)
    names = []
    contact_page = target_info.get("contact_page", "")
    about_page = target_info.get("about_page", "")
    team_page = target_info.get("team_page", "")
    pages_checked = 0

    while queue and pages_checked < 4:
        curr = queue.popleft()
        if curr in visited:
            continue
        visited.add(curr)

        try:
            resp = session.get(curr, timeout=5)
            if resp.status_code != 200 or "text/html" not in resp.headers.get("content-type", ""):
                continue
            pages_checked += 1
            soup = BeautifulSoup(resp.text, "html.parser")
            emails.update(extract_emails(soup))
            phones.update(extract_phones(soup))
            names.extend(extract_name_candidates(soup))

            for a in soup.find_all("a", href=True):
                href = str(a.get("href") or "").strip()
                if not href or href.startswith(("#", "mailto:", "tel:", "javascript:")):
                    continue
                abs_url = urldefrag(urljoin(curr, href))[0]
                if abs_url not in visited and same_domain(url, abs_url):
                    path = urlparse(abs_url).path.lower()
                    if not contact_page and any(k in path for k in ["contact", "get-in-touch"]):
                        contact_page = abs_url
                    if not about_page and any(k in path for k in ["about", "our-story"]):
                        about_page = abs_url
                    if not team_page and any(k in path for k in ["team", "doctor", "specialist", "staff"]):
                        team_page = abs_url
                    if any(k in path for k in ["contact", "about", "team", "doctor"]):
                        queue.append(abs_url)
        except Exception:
            continue

    result["email"] = "; ".join(sorted(emails))
    result["phone"] = "; ".join(sorted(phones))
    result["owner_name_candidates"] = "; ".join(list(dict.fromkeys(names))[:4])
    result["contact_page"] = contact_page
    result["about_page"] = about_page
    result["team_page"] = team_page
    result["pages_checked"] = pages_checked
    result["status"] = "success" if pages_checked > 0 else "site_unreachable"
    return result



def search_google_places_api(query: str, max_results: int = 30) -> tuple:
    """
    Search official Google Places API (New) for authentic local business listings.
    Returns (places_list, status_message).
    """
    api_key = os.getenv("GOOGLE_PLACES_API_KEY", "").strip() or os.getenv("GOOGLE_API_KEY", "").strip() or GOOGLE_API_KEY
    if not api_key:
        return [], "NO_API_KEY"

    url = "https://places.googleapis.com/v1/places:searchText"
    headers = {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": api_key,
        "X-Goog-FieldMask": (
            "places.displayName,places.formattedAddress,places.rating,"
            "places.userRatingCount,places.nationalPhoneNumber,places.internationalPhoneNumber,"
            "places.websiteUri,places.googleMapsUri,places.currentOpeningHours,places.primaryTypeDisplayName,"
            "nextPageToken"
        ),
    }

    discovered = []
    page_token = None

    while len(discovered) < max_results:
        fetch_size = min(max_results - len(discovered), 20)
        body = {
            "textQuery": query,
            "pageSize": fetch_size,
        }
        if page_token:
            body["pageToken"] = page_token

        try:
            resp = requests.post(url, headers=headers, json=body, timeout=12)
            if resp.status_code == 403:
                data = resp.json()
                msg = data.get("error", {}).get("message", "Permission denied")
                return [], f"API_KEY_DISABLED: {msg}"
            if resp.status_code != 200:
                return [], f"API_HTTP_{resp.status_code}"

            data = resp.json()
            places = data.get("places", [])
            if not places:
                break

            for p in places:
                name = (p.get("displayName") or {}).get("text", "")
                if not name:
                    continue

                rating = p.get("rating", "")
                rating_str = f"{rating:.1f}" if isinstance(rating, (int, float)) else str(rating or "")
                reviews = str(p.get("userRatingCount") or "")
                phone = p.get("nationalPhoneNumber") or p.get("internationalPhoneNumber") or ""
                address = p.get("formattedAddress") or ""
                website = p.get("websiteUri") or ""
                maps_url = p.get("googleMapsUri") or ""

                hours_info = p.get("currentOpeningHours") or {}
                open_now = hours_info.get("openNow")
                hours_status = "Open now" if open_now is True else ("Closed" if open_now is False else "Operational")

                type_info = p.get("primaryTypeDisplayName") or {}
                category = type_info.get("text") or "Healthcare / Business"

                rank_num = len(discovered) + 1
                discovered.append({
                    "search_rank": f"#{rank_num}",
                    "business_name": name,
                    "category": category,
                    "review_rating": rating_str,
                    "review_count": reviews,
                    "phone": phone,
                    "address": address,
                    "hours_status": hours_status,
                    "website": website,
                    "keyword": query,
                    "review_snippet": "",
                    "google_maps_directions": maps_url,
                    "contact_page": "",
                    "about_page": "",
                    "team_page": "",
                    "owner_name_candidates": "",
                    "email": "",
                    "pages_checked": 0,
                    "status": "google_places_official",
                })
                if len(discovered) >= max_results:
                    break

            page_token = data.get("nextPageToken")
            if not page_token:
                break
            time.sleep(1.0)
        except Exception as e:
            return discovered, f"EXCEPTION: {str(e)}"

    return discovered, "OK"


def search_web_fallback(query: str, max_results: int = 30) -> list:
    """Fallback search using live web discovery when Places API is not active."""
    discovered = []
    seen = set()

    variations = [
        query,
        f"{query} contact clinic",
        f"{query} address phone",
        f"best {query}",
        f"top {query} directory",
        f"{query} clinic locations",
        f"{query} appointments",
        f"{query} reviews list",
    ]
    for q in variations:
        if len(discovered) >= max_results:
            break
        try:
            results = DDGS().text(q, max_results=30)
            for item in (results or []):
                href = item.get("href", "")
                title = item.get("title", "")
                body = item.get("body", "")
                domain = clean_netloc(urlparse(href).netloc)
                if not domain or domain in seen or any(x in domain for x in ["youtube", "facebook", "twitter", "instagram", "wikipedia"]):
                    continue
                seen.add(domain)

                m_phone = PHONE_CLEAN_REGEX.search(body)
                phone = m_phone.group(0) if m_phone else ""

                # Extract rating ONLY if genuine in snippet, do not fabricate ratings
                m_rate = re.search(r"(\b[3-5]\.\d\b)\s*(?:stars?|★)?", body)
                rating = m_rate.group(1) if m_rate else ""

                clean_name = re.split(r"[-|:·]", title)[0].strip() or title
                rank = len(discovered) + 1
                discovered.append({
                    "search_rank": f"#{rank}",
                    "business_name": clean_name,
                    "category": "Clinic / Healthcare",
                    "review_rating": rating,
                    "review_count": "",
                    "phone": phone,
                    "address": body[:90] + "..." if len(body) > 90 else body,
                    "hours_status": "Operational",
                    "website": href,
                    "keyword": query,
                    "review_snippet": body[:120] if body else "",
                    "google_maps_directions": f"https://www.google.com/maps/search/{urllib.parse.quote(clean_name)}",
                    "contact_page": "",
                    "about_page": "",
                    "team_page": "",
                    "owner_name_candidates": "",
                    "email": "",
                    "pages_checked": 0,
                    "status": "web_discovery",
                })
                if len(discovered) >= max_results:
                    break
        except Exception:
            continue

    return discovered


def is_local_env():
    """Check if running on local developer machine vs cloud deployment (Vercel)."""
    return not bool(os.getenv("VERCEL") or os.getenv("AWS_LAMBDA_FUNCTION_NAME"))


def find_business_website(name: str, query: str) -> str:
    """Auto-discover official website for a Google Places listing if missing."""
    if not name:
        return ""
    try:
        clean_name = re.split(r"[-|:·]", name)[0].strip()
        search_term = f"{clean_name} official website"
        results = list(DDGS().text(search_term, max_results=3))
        for r in results:
            href = r.get("href", "")
            if href and "google.com" not in href and not any(x in href.lower() for x in [
                "facebook.com", "instagram.com", "youtube.com", "zomato.com", "swiggy.com",
                "justdial.com", "indiamart.com", "sulekha.com", "practo.com", "lybrate.com",
                "wikipedia.org", "twitter.com", "x.com", "linkedin.com"
            ]):
                return href
    except Exception:
        pass
    return ""


def run_local_scraper(query: str, max_results: int, mode: str = "places", min_rating: float = 0.0, max_rating: float = 0.0, run_aeo: bool = True) -> list:
    """Connect UI directly to scraper.py when running locally."""
    try:
        import sys
        sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
        import scraper

        fetch_count = min(int(max_results * 1.5) + 5, 200) if (min_rating > 0.0 or max_rating > 0.0) else max_results

        if mode == "web":
            print(f"[Local UI] Calling scraper.py (Web Search Engine) for: '{query}' ({fetch_count} entries)...", flush=True)
            targets = scraper.search_keyword_leads(query, max_results=fetch_count)
        else:
            print(f"[Local UI] Calling scraper.py (Google Places Engine) for: '{query}' ({fetch_count} places, max_rating={max_rating})...", flush=True)
            targets = scraper.search_google_places(
                query,
                max_results=fetch_count,
                min_rating=min_rating,
                max_rating=max_rating,
            )

        if not targets:
            print(f"[Local UI] scraper.py returned 0 results for mode='{mode}', falling back...", flush=True)
            return []

        def _enrich_single(t):
            if not t.get("website"):
                try:
                    discovered_web = find_business_website(t.get("business_name", ""), query)
                    if discovered_web:
                        t["website"] = discovered_web
                except Exception:
                    pass
            item = scraper.scrape_site(t)
            if not item.get("linkedin"):
                try:
                    bname = item.get("business_name") or t.get("business_name", "")
                    loc = item.get("address") or query
                    li = scraper.find_business_linkedin(bname, loc)
                    if li:
                        item["linkedin"] = li
                except Exception:
                    pass
            return item

        enriched = []
        with ThreadPoolExecutor(max_workers=6) as executor:
            futures = {executor.submit(_enrich_single, t): t for t in targets}
            for f in as_completed(futures):
                try:
                    enriched.append(f.result())
                except Exception:
                    enriched.append(futures[f])

        # Filter enriched items by rating after crawl if requested
        if min_rating > 0.0 or max_rating > 0.0:
            filtered_enriched = []
            for item in enriched:
                r_val = None
                try:
                    r_str = item.get("review_rating") or ""
                    if r_str:
                        r_val = float(r_str)
                except Exception:
                    pass
                if r_val is not None:
                    if min_rating > 0.0 and r_val < min_rating:
                        continue
                    if max_rating > 0.0 and r_val >= max_rating:
                        continue
                filtered_enriched.append(item)
            enriched = filtered_enriched

        enriched.sort(key=lambda r: scraper.parse_rank_num(r.get("search_rank", "")))
        final_leads = with_aeo(add_lead_intelligence(enriched)[:max_results], run_aeo)

        # Auto-save to CSV on disk matching CLI output format
        try:
            output_filename = scraper.sanitize_filename(query)
            output_filepath = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", output_filename))
            scraper.sort_and_save_csv(output_filepath, final_leads)
            print(f"[Local UI] Saved {len(final_leads)} leads to '{output_filename}'", flush=True)
        except Exception as save_err:
            print(f"[Local UI] Warning: Could not auto-save CSV to disk: {save_err}", flush=True)

        return final_leads
    except Exception as e:
        print(f"[Local UI] Error in local scraper.py: {e}", flush=True)
        return []



def with_aeo(leads: list, run_aeo: bool) -> list:
    """Add the quick AEO check + prospect score to leads (see aeo_check.py)."""
    if not run_aeo or not leads:
        return leads
    try:
        return enrich_with_aeo(leads)
    except Exception as e:  # never lose a scrape because the AEO step failed
        print(f"[AEO] check failed: {e}", flush=True)
        return leads


def discover_places(query: str, max_results: int = 30, mode: str = "places", min_rating: float = 0.0, max_rating: float = 0.0, run_aeo: bool = True) -> tuple:
    # 1. Local mode: connect UI directly to scraper.py
    if is_local_env():
        local_leads = run_local_scraper(query, max_results=max_results, mode=mode, min_rating=min_rating, max_rating=max_rating, run_aeo=run_aeo)
        if local_leads:
            return local_leads, {
                "source": f"scraper_py_{mode}",
                "api_status": f"Connected to local scraper.py ({mode.capitalize()} Mode)",
            }

    # 2. Deployment mode (Vercel)
    if mode == "web":
        places = search_web_fallback(query, max_results=max_results)
        api_status = "Web Discovery Active"
    else:
        places, api_status = search_google_places_api(query, max_results=max_results)
        if not places:
            places = search_web_fallback(query, max_results=max_results)

    # Filter by rating if requested
    if min_rating > 0.0 or max_rating > 0.0:
        filtered_places = []
        for p in places:
            r_val = None
            try:
                if p.get("review_rating"):
                    r_val = float(p["review_rating"])
            except Exception:
                pass
            if r_val is not None:
                if min_rating > 0.0 and r_val < min_rating:
                    continue
                if max_rating > 0.0 and r_val >= max_rating:
                    continue
            filtered_places.append(p)
        places = filtered_places

    meta = {
        "source": "google_places_official" if (mode == "places" and "OK" in api_status) else "web_fallback",
        "api_status": api_status,
    }

    # 3. Parallel crawl websites for direct emails & doctor names
    enriched = []
    with ThreadPoolExecutor(max_workers=5) as executor:
        futures = {executor.submit(crawl_site, d): d for d in places}
        for f in as_completed(futures):
            try:
                enriched.append(f.result())
            except Exception:
                enriched.append(futures[f])

    return with_aeo(add_lead_intelligence(enriched)[:max_results], run_aeo), meta


# ---------------------------------------------------------------------------
# Security: password gate + CORS allowlist
# ---------------------------------------------------------------------------
# Routes under /api/ that stay public (no secrets, no DB writes).
PUBLIC_API_PATHS = {"/api", "/api/health"}


def _is_vercel() -> bool:
    return bool(
        os.getenv("VERCEL") == "1"
        or os.getenv("VERCEL_ENV")
        or os.getenv("VERCEL_URL")
    )


@app.before_request
def require_app_password():
    """
    Every /api/* request must send header `X-App-Token: <APP_PASSWORD>`.
    - APP_PASSWORD set      -> enforced everywhere.
    - APP_PASSWORD missing  -> blocked on Vercel (fail closed), allowed locally for dev.
    """
    path = request.path.rstrip("/") or "/"
    if not path.startswith("/api") or path in PUBLIC_API_PATHS:
        return None
    if request.method == "OPTIONS":
        return None

    expected = (os.getenv("APP_PASSWORD") or "").strip()
    if not expected:
        if _is_vercel():
            return jsonify({
                "success": False,
                "error": "Server misconfigured: APP_PASSWORD is not set. API is locked.",
            }), 503
        return None  # local dev without a password

    provided = (request.headers.get("X-App-Token") or "").strip()
    if not provided or not hmac.compare_digest(provided.encode(), expected.encode()):
        return jsonify({"success": False, "auth_required": True, "error": "Unauthorized"}), 401
    return None


@app.route("/api/auth/check", methods=["GET", "POST"])
def auth_check():
    """Reaching this handler means the before_request gate accepted the token."""
    return jsonify({
        "success": True,
        "password_required": bool((os.getenv("APP_PASSWORD") or "").strip()),
    })


@app.after_request
def add_cors_headers(response):
    """
    The frontend is served from the same origin, so no CORS headers are needed.
    Only echo the Origin back if it's explicitly listed in ALLOWED_ORIGINS
    (comma-separated), e.g. ALLOWED_ORIGINS=https://myapp.vercel.app
    """
    origin = request.headers.get("Origin", "")
    allowed = {o.strip().rstrip("/") for o in (os.getenv("ALLOWED_ORIGINS") or "").split(",") if o.strip()}
    if origin and origin.rstrip("/") in allowed:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PATCH, DELETE, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, X-App-Token"
    return response


@app.route("/api/health", methods=["GET"])
@app.route("/api", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "google_api_configured": bool(os.getenv("GOOGLE_API_KEY", "") or GOOGLE_API_KEY),
        "supabase_configured": supabase_client.is_configured(),
        "timestamp": int(time.time()),
    })


@app.route("/api/supabase/status", methods=["GET"])
def supabase_status():
    table = request.args.get("table", "").strip() or None
    status = supabase_client.test_connection(table=table)
    return jsonify(status)


@app.route("/api/supabase/save", methods=["POST"])
def supabase_save():
    data = request.get_json(silent=True) or {}
    leads = data.get("leads", [])
    query = data.get("query", "").strip()
    table = data.get("table", "").strip() or None
    result = supabase_client.upsert_leads(leads, query=query, table=table)
    status_code = 200 if result.get("success") else 400
    return jsonify(result), status_code


@app.route("/api/supabase/leads", methods=["GET"])
def supabase_leads():
    query = request.args.get("q", "").strip() or request.args.get("query", "").strip()
    keyword = request.args.get("keyword", "").strip()
    limit = int(request.args.get("limit", 500))
    min_score = int(request.args.get("min_score", 0))
    lead_status = request.args.get("lead_status", "").strip() or request.args.get("status", "").strip()
    table = request.args.get("table", "").strip() or None
    leads = supabase_client.fetch_saved_leads(
        query=query, keyword=keyword, limit=limit, min_score=min_score, lead_status=lead_status, table=table
    )
    # Leads saved before contact cleanup existed still hold messy phones/emails; clean them on the way out.
    for lead in leads:
        if isinstance(lead, dict):
            clean_lead_contacts(lead)
    cfg = supabase_client.get_supabase_config(table_override=table)
    return jsonify({
        "count": len(leads),
        "table": cfg["table"],
        "env": cfg["env"],
        "keyword": keyword,
        "leads": leads,
    })


@app.route("/api/supabase/searches", methods=["GET"])
def supabase_searches():
    """Return distinct saved search tables from Supabase to view separately without collision."""
    table = request.args.get("table", "").strip() or None
    searches = supabase_client.get_saved_searches(table=table)
    cfg = supabase_client.get_supabase_config(table_override=table)
    return jsonify({
        "success": True,
        "table": cfg["table"],
        "searches": searches,
    })


@app.route("/api/leads/update", methods=["POST", "PATCH"])
def update_lead():
    """Update workspace fields (lead_status, notes, tags, owner, linkedin) for a single lead."""
    data = request.get_json(silent=True) or {}
    identity_key = data.get("identity_key", "").strip()
    if not identity_key:
        return jsonify({"success": False, "error": "Missing identity_key parameter"}), 400

    table = data.get("table", "").strip() or None
    updates = {}
    if "lead_status" in data:
        updates["lead_status"] = str(data["lead_status"]).strip()
    if "notes" in data:
        updates["notes"] = str(data["notes"]).strip()
    if "tags" in data:
        updates["tags"] = str(data["tags"]).strip()
    if "owner" in data:
        updates["owner"] = str(data["owner"]).strip()
    if "linkedin" in data:
        updates["linkedin"] = str(data["linkedin"]).strip()

    if not updates:
        return jsonify({"success": False, "error": "No workspace fields provided to update"}), 400

    if supabase_client.is_configured():
        result = supabase_client.update_lead_workspace(identity_key, updates, table=table)
        if result.get("success"):
            return jsonify(result), 200
        return jsonify({
            "success": True,
            "lead": {"identity_key": identity_key, **updates},
            "supabase_synced": False,
            "warning": result.get("error"),
            "table": result.get("table"),
        }), 200

    return jsonify({
        "success": True,
        "lead": {"identity_key": identity_key, **updates},
        "message": "Lead updated locally (Supabase not configured)",
    })


AEO_CHECK_MAX = 20  # leads per "Check AEO" click, so one request stays inside serverless time limits


@app.route("/api/aeo/check", methods=["POST"])
def aeo_check_leads():
    """Run the AEO check + prospect score on leads (e.g. ones saved before the check existed)."""
    data = request.get_json(silent=True) or {}
    leads = [l for l in (data.get("leads") or []) if isinstance(l, dict)][:AEO_CHECK_MAX]
    if not leads:
        return jsonify({"success": False, "error": "No leads given"}), 400
    work = [dict(l) for l in leads]
    enrich_with_aeo(work)
    fields = ["identity_key", "website", "aeo_score", "aeo_grade", "aeo_top_issue", "aeo_issues", "aeo_checked_at",
              "prospect_score", "prospect_reason"]
    return jsonify({"success": True, "count": len(work), "limit": AEO_CHECK_MAX,
                    "leads": [{k: l.get(k, "") for k in fields} for l in work]})


@app.route("/api/aeo/report", methods=["POST"])
def aeo_report_for_lead():
    """Full client report (HTML) + fix files for one lead, plus refreshed aeo/prospect fields."""
    from aeo_check import audit_site, result_to_fields, prospect_score
    from aeo_report import build_fix_files, render_report
    lead = (request.get_json(silent=True) or {}).get("lead") or {}
    if not isinstance(lead, dict) or not (lead.get("website") or "").strip():
        return jsonify({"success": False, "error": "This lead has no website to audit."}), 400
    result = audit_site(lead["website"])
    fix_files = build_fix_files(result, lead)
    fields = result_to_fields(result)
    scored = {**lead, **fields}
    fields["prospect_score"], fields["prospect_reason"] = prospect_score(scored)
    return jsonify({"success": True, "html": render_report(result, lead, fix_files), "fix_files": fix_files,
                    "fields": fields, "audited": bool(result.get("ok"))})


@app.route("/api/leads/add", methods=["POST"])
def add_lead():
    """Add a custom/manual lead, format it, compute score, and sync with Supabase if configured."""
    data = request.get_json(silent=True) or {}
    lead_input = data.get("lead") or data
    if not isinstance(lead_input, dict):
        return jsonify({"success": False, "error": "Invalid lead data"}), 400

    business_name = str(lead_input.get("business_name") or "").strip()
    if not business_name:
        return jsonify({"success": False, "error": "Business name is required"}), 400

    table = data.get("table", "").strip() or None
    query = data.get("query", "").strip() or "Manual Leads"

    lead = dict(lead_input)
    lead["business_name"] = business_name
    lead["search_rank"] = lead.get("search_rank") or "Custom"
    lead["status"] = lead.get("status") or "manual"
    lead["data_sources"] = lead.get("data_sources") or "Manual Entry"
    lead["data_confidence"] = lead.get("data_confidence") or "High"
    lead["keyword"] = query

    # Compute intelligence and score
    intelligent_leads = add_lead_intelligence([lead])
    intelligent_lead = intelligent_leads[0] if intelligent_leads else lead

    # Format for schema compliance and generate deterministic identity_key
    formatted_lead = supabase_client.format_lead_for_supabase(intelligent_lead, query=query)

    supabase_synced = False
    warning = None
    if supabase_client.is_configured():
        save_res = supabase_client.upsert_leads([formatted_lead], query=query, table=table)
        supabase_synced = bool(save_res.get("success"))
        if not supabase_synced:
            warning = save_res.get("error")

    return jsonify({
        "success": True,
        "lead": formatted_lead,
        "supabase_synced": supabase_synced,
        "warning": warning,
        "message": f"Lead '{business_name}' added successfully"
    }), 201


@app.route("/api/leads/delete", methods=["POST", "DELETE"])
def delete_lead_endpoint():
    """Delete one or multiple leads from Supabase permanently."""
    data = request.get_json(silent=True) or {}
    identity_key = data.get("identity_key", "").strip()
    identity_keys = data.get("identity_keys", [])
    table = data.get("table", "").strip() or None

    if not identity_key and not identity_keys:
        return jsonify({"success": False, "error": "Missing identity_key or identity_keys parameter"}), 400

    if supabase_client.is_configured():
        if identity_keys and isinstance(identity_keys, list):
            res = supabase_client.delete_leads(identity_keys, table=table)
        else:
            res = supabase_client.delete_lead(identity_key, table=table)

        status_code = 200 if res.get("success") else 400
        return jsonify(res), status_code

    count = len(identity_keys) if identity_keys else 1
    return jsonify({
        "success": True,
        "deleted_count": count,
        "supabase_synced": False,
        "message": "Lead(s) deleted locally (Supabase not configured)",
    }), 200


@app.route("/api/tables/delete", methods=["POST", "DELETE"])
def delete_table_endpoint():
    """Delete an entire table/category search from Supabase permanently."""
    data = request.get_json(silent=True) or {}
    keyword = data.get("keyword", "").strip() or request.args.get("keyword", "").strip()
    table = data.get("table", "").strip() or None

    if not keyword:
        return jsonify({"success": False, "error": "Missing 'keyword' (table name) parameter"}), 400

    if supabase_client.is_configured():
        res = supabase_client.delete_table(keyword, table=table)
        status_code = 200 if res.get("success") else 400
        return jsonify(res), status_code

    return jsonify({
        "success": True,
        "keyword": keyword,
        "supabase_synced": False,
        "message": f"Table '{keyword}' deleted locally (Supabase not configured)",
    }), 200


@app.route("/api/leads/assign-table", methods=["POST"])
def assign_leads_to_table():
    """Assign or move selected leads to a specific table/search category."""
    data = request.get_json(silent=True) or {}
    leads = data.get("leads", [])
    target_table = data.get("target_table", "").strip() or data.get("query", "").strip()
    table = data.get("table", "").strip() or None

    if not target_table:
        return jsonify({"success": False, "error": "target_table is required"}), 400
    if not leads:
        return jsonify({"success": False, "error": "No leads provided to assign"}), 400

    updated_leads = []
    for l in leads:
        item = dict(l)
        item["keyword"] = target_table
        updated_leads.append(item)

    if supabase_client.is_configured():
        res = supabase_client.upsert_leads(updated_leads, query=target_table, table=table)
        status_code = 200 if res.get("success") else 400
        return jsonify({
            "success": res.get("success", False),
            "count": len(updated_leads),
            "target_table": target_table,
            "supabase_synced": True,
            "message": f"Added {len(updated_leads)} lead(s) to table '{target_table}'",
        }), status_code

    return jsonify({
        "success": True,
        "count": len(updated_leads),
        "target_table": target_table,
        "supabase_synced": False,
        "message": f"Added {len(updated_leads)} lead(s) to table '{target_table}' locally (Supabase not configured)",
    }), 200


@app.route("/api/supabase/schema", methods=["GET"])
def supabase_schema():
    schema_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "supabase_schema.sql"))
    if os.path.exists(schema_path):
        with open(schema_path, "r", encoding="utf-8") as f:
            return f.read(), 200, {"Content-Type": "text/plain; charset=utf-8"}
    return "-- Schema file not found", 404


@app.route("/api/scrape", methods=["GET", "POST"])
def scrape_endpoint():
    query = ""
    count = 15
    mode = "places"
    min_rating = 0.0
    max_rating = 0.0
    auto_save_supabase = False
    run_aeo = os.getenv("AEO_CHECK", "1") != "0"

    if request.method == "POST":
        data = request.get_json(silent=True) or {}
        query = data.get("query", "").strip()
        count = int(data.get("count", 15))
        mode = data.get("mode", "places").strip().lower()
        auto_save_supabase = bool(data.get("auto_save_supabase"))
        if "aeo" in data:
            run_aeo = run_aeo and str(data.get("aeo")).lower() not in ("0", "false", "no")
        try:
            min_rating = float(data.get("min_rating", 0.0) or 0.0)
        except (ValueError, TypeError):
            pass
        try:
            max_rating = float(data.get("max_rating", 0.0) or 0.0)
        except (ValueError, TypeError):
            pass
    else:
        query = request.args.get("q", "").strip() or request.args.get("query", "").strip()
        count = int(request.args.get("n", 15) or request.args.get("count", 15))
        mode = request.args.get("mode", "places").strip().lower()
        auto_save_supabase = request.args.get("auto_save_supabase", "").lower() in ("true", "1", "yes")
        if "aeo" in request.args:
            run_aeo = run_aeo and request.args.get("aeo", "").lower() not in ("0", "false", "no")
        try:
            min_rating = float(request.args.get("min_rating", 0.0) or 0.0)
        except (ValueError, TypeError):
            pass
        try:
            max_rating = float(request.args.get("max_rating", 0.0) or 0.0)
        except (ValueError, TypeError):
            pass

    count = max(1, min(count, 200))
    if mode not in ("places", "web"):
        mode = "places"

    if not query:
        return jsonify({"error": "Missing 'query' or 'q' parameter"}), 400

    leads, meta = discover_places(query, max_results=count, mode=mode, min_rating=min_rating, max_rating=max_rating, run_aeo=run_aeo)

    # Supabase auto-sync if configured or requested
    cfg = supabase_client.get_supabase_config()
    if (auto_save_supabase or cfg["auto_sync"]) and supabase_client.is_configured() and leads:
        try:
            sync_res = supabase_client.upsert_leads(leads, query=query)
            meta["supabase_synced"] = sync_res.get("success", False)
            meta["supabase_saved_count"] = sync_res.get("count", 0)
        except Exception as sync_err:
            print(f"[Supabase] Auto-sync error: {sync_err}", flush=True)

    return jsonify({
        "query": query,
        "count": len(leads),
        "source": meta.get("source"),
        "api_status": meta.get("api_status"),
        "supabase_synced": meta.get("supabase_synced", False),
        "leads": leads,
    })


# Fallback for root / and static assets when running server.py locally
@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_static(path):
    public_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public"))
    if path != "" and os.path.exists(os.path.join(public_dir, path)):
        return send_from_directory(public_dir, path)
    return send_from_directory(public_dir, "index.html")


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5050, debug=True)
