"""
Supabase client module for WebsiteDetailsScraper.
Communicates directly with the Supabase PostgREST API using standard HTTP requests.
No heavy third-party SDK required — 100% compatible with both local Flask and Vercel serverless.
"""
import os
import re
import time
from urllib.parse import urlparse, quote
import requests
from dotenv import load_dotenv

# Ensure environment variables are loaded
load_dotenv()


def get_allowed_tables() -> set:
    """
    Tables a client request is allowed to target via the `table` parameter.
    Defaults to the two built-in tables plus SUPABASE_TABLE; extend with
    SUPABASE_ALLOWED_TABLES (comma-separated) if you add more.
    """
    allowed = {"leads", "leads_local"}
    configured = (os.getenv("SUPABASE_TABLE") or "").strip()
    if configured:
        allowed.add(configured)
    extra = os.getenv("SUPABASE_ALLOWED_TABLES") or ""
    allowed.update(t.strip() for t in extra.split(",") if t.strip())
    return allowed


def get_supabase_config(table_override: str | None = None) -> dict:
    """
    Return configured Supabase settings from environment.
    Automatically separates environments:
    - Production (Vercel): defaults to 'leads'
    - Local development (server.py): defaults to 'leads_local'
    Explicit SUPABASE_TABLE environment variable or table_override takes precedence.
    """
    url = (os.getenv("SUPABASE_URL") or "").strip().rstrip("/")
    key = (
        os.getenv("SUPABASE_KEY")
        or os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        or os.getenv("SUPABASE_ANON_KEY")
        or ""
    ).strip()

    is_vercel = (
        os.getenv("VERCEL") == "1"
        or bool(os.getenv("VERCEL_ENV"))
        or bool(os.getenv("VERCEL_URL"))
        or bool(os.getenv("VERCEL_REGION"))
    )
    env = (os.getenv("APP_ENV") or ("production" if is_vercel else "local")).strip().lower()
    is_local = (env in ("local", "dev", "development") and not is_vercel)

    if table_override and table_override.strip() and table_override.strip() in get_allowed_tables():
        table = table_override.strip()
    else:
        configured = (os.getenv("SUPABASE_TABLE") or "").strip()
        if is_vercel:
            # On Vercel (Production), strictly default to 'leads'.
            # Even if local .env with SUPABASE_TABLE=leads_local was copied into Vercel settings,
            # protect production by using 'leads' unless a custom production table is specified.
            if configured and configured.lower() not in ("leads_local", "leads_dev"):
                table = configured
            else:
                table = "leads"
        else:
            # Local development environment defaults to 'leads_local'
            table = configured if configured else "leads_local"

    auto_sync = os.getenv("SUPABASE_AUTO_SYNC", "").strip().lower() in (
        "true", "1", "yes", "on"
    )
    return {
        "url": url,
        "key": key,
        "table": table,
        "env": "production" if is_vercel else "local",
        "is_local": is_local,
        "auto_sync": auto_sync,
    }


def is_configured() -> bool:
    """Check if minimum required Supabase credentials are present."""
    cfg = get_supabase_config()
    return bool(cfg["url"] and cfg["key"])


def get_headers(key: str) -> dict:
    """Construct standard Supabase REST request headers."""
    return {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }


def generate_identity_key(lead: dict) -> str:
    """
    Generate a deterministic identity key for deduplication and conflict-free upserts.
    Priority:
    1. Canonical website domain (e.g., 'domain:apollodental.com')
    2. Normalized phone number (e.g., 'phone:9820011223')
    3. Business name + address fingerprint (e.g., 'name-address:drbhor:sec11ghansoli')
    """
    # 1. Domain
    website = str(lead.get("website") or "").strip()
    if website:
        netloc = urlparse(website).netloc.lower().split(":")[0]
        if netloc.startswith("www."):
            netloc = netloc[4:]
        if netloc and "google." not in netloc and "." in netloc:
            return f"domain:{netloc}"

    # 2. Normalized Phone
    phone = str(lead.get("phone") or "")
    for part in phone.split(";"):
        digits = re.sub(r"\D", "", part)
        if len(digits) == 12 and digits.startswith("91"):
            digits = digits[2:]
        if len(digits) == 11 and digits.startswith("0") and digits[1] in "6789":
            digits = digits[1:]
        if 7 <= len(digits) <= 15:
            return f"phone:{digits}"

    # 3. Name + Address Fingerprint
    name = re.sub(r"[^a-z0-9]", "", str(lead.get("business_name") or "").lower())
    address = re.sub(r"[^a-z0-9]", "", str(lead.get("address") or "").lower())
    if name:
        return f"name-address:{name[:36]}:{address[:36]}"

    # Fallback unique key
    rank = str(lead.get("search_rank") or "N/A").strip()
    return f"fallback:{rank}:{time.time()}"


# Columns added by the AEO feature (supabase_migrations/2026-11-28_aeo_prospect.sql).
# If a table does not have them yet, saves still work: they are dropped and the user is told to migrate.
AEO_COLUMNS = ("aeo_score", "aeo_grade", "aeo_top_issue", "aeo_issues", "aeo_checked_at", "prospect_score", "prospect_reason")


def _int_or_none(value):
    try:
        return int(value) if str(value).strip() != "" else None
    except (ValueError, TypeError):
        return None


def format_lead_for_supabase(lead: dict, query: str = "") -> dict:
    """Format and sanitize lead dict into clean PostgreSQL column types."""
    # Convert rating to float or None
    rating = None
    try:
        r_str = str(lead.get("review_rating") or "").strip()
        if r_str:
            rating = float(r_str)
    except (ValueError, TypeError):
        rating = None

    # Lead score (0 - 100)
    score = 0
    try:
        score = int(lead.get("lead_score", 0) or 0)
    except (ValueError, TypeError):
        score = 0

    # Pages checked
    pages_checked = 0
    try:
        pages_checked = int(lead.get("pages_checked", 0) or 0)
    except (ValueError, TypeError):
        pages_checked = 0

    # Duplicate count
    duplicate_count = 1
    try:
        duplicate_count = int(lead.get("duplicate_count", 1) or 1)
    except (ValueError, TypeError):
        duplicate_count = 1

    return {
        "identity_key": generate_identity_key(lead),
        "search_rank": str(lead.get("search_rank") or "").strip(),
        "keyword": str(query or lead.get("keyword") or "").strip(),
        "business_name": str(lead.get("business_name") or "Unknown").strip(),
        "category": str(lead.get("category") or "").strip(),
        "review_rating": rating,
        "review_count": str(lead.get("review_count") or "").strip(),
        "hours_status": str(lead.get("hours_status") or "").strip(),
        "address": str(lead.get("address") or "").strip(),
        "google_maps_directions": str(lead.get("google_maps_directions") or "").strip(),
        "phone": str(lead.get("phone") or "").strip(),
        "website": str(lead.get("website") or "").strip(),
        "linkedin": str(lead.get("linkedin") or "").strip(),
        "email": str(lead.get("email") or "").strip(),
        "contact_page": str(lead.get("contact_page") or "").strip(),
        "about_page": str(lead.get("about_page") or "").strip(),
        "team_page": str(lead.get("team_page") or "").strip(),
        "owner_name_candidates": str(lead.get("owner_name_candidates") or "").strip(),
        "review_snippet": str(lead.get("review_snippet") or "").strip(),
        "pages_checked": pages_checked,
        "status": str(lead.get("status") or "").strip(),
        "lead_score": min(max(score, 0), 100),
        "data_confidence": str(lead.get("data_confidence") or "Low").strip(),
        "data_sources": str(lead.get("data_sources") or "Google Maps").strip(),
        "duplicate_count": max(duplicate_count, 1),
        "merged_ranks": str(lead.get("merged_ranks") or "").strip(),
        "lead_status": str(lead.get("lead_status") or "New").strip(),
        "notes": str(lead.get("notes") or "").strip(),
        "tags": str(lead.get("tags") or "").strip(),
        "owner": str(lead.get("owner") or "").strip(),
        "aeo_score": _int_or_none(lead.get("aeo_score")),
        "aeo_grade": str(lead.get("aeo_grade") or "").strip(),
        "aeo_top_issue": str(lead.get("aeo_top_issue") or "").strip(),
        "aeo_issues": str(lead.get("aeo_issues") or "").strip(),
        "aeo_checked_at": str(lead.get("aeo_checked_at") or "").strip() or None,
        "prospect_score": _int_or_none(lead.get("prospect_score")) or 0,
        "prospect_reason": str(lead.get("prospect_reason") or "").strip(),
    }


def test_connection(table: str | None = None) -> dict:
    """Test live connectivity to the configured Supabase instance."""
    cfg = get_supabase_config(table_override=table)
    if not cfg["url"] or not cfg["key"]:
        return {
            "connected": False,
            "error": "SUPABASE_URL or SUPABASE_KEY is missing in your .env file.",
            "configured": False,
            "table": cfg["table"],
            "env": cfg["env"],
            "is_local": cfg["is_local"],
        }

    endpoint = f"{cfg['url']}/rest/v1/{cfg['table']}"
    headers = {
        "apikey": cfg["key"],
        "Authorization": f"Bearer {cfg['key']}",
        "Prefer": "count=exact",
    }
    params = {"select": "id", "limit": "1"}

    try:
        resp = requests.get(endpoint, headers=headers, params=params, timeout=8)
        if resp.status_code in (200, 206):
            # Parse total count from Content-Range header if present (e.g., '0-0/42' or '*/42')
            total = None
            content_range = resp.headers.get("Content-Range", "")
            if "/" in content_range:
                try:
                    total = int(content_range.split("/")[-1])
                except ValueError:
                    total = None

            return {
                "connected": True,
                "configured": True,
                "url": cfg["url"],
                "table": cfg["table"],
                "env": cfg["env"],
                "is_local": cfg["is_local"],
                "auto_sync": cfg["auto_sync"],
                "total_leads": total,
                "message": f"Successfully connected to Supabase table '{cfg['table']}'.",
            }
        elif resp.status_code in (401, 403):
            return {
                "connected": False,
                "configured": True,
                "table": cfg["table"],
                "env": cfg["env"],
                "is_local": cfg["is_local"],
                "error": f"Authentication failed ({resp.status_code}): Invalid SUPABASE_KEY.",
            }
        elif resp.status_code == 404 or "42P01" in resp.text:
            return {
                "connected": False,
                "configured": True,
                "needs_schema": True,
                "table": cfg["table"],
                "env": cfg["env"],
                "is_local": cfg["is_local"],
                "error": f"Table '{cfg['table']}' does not exist yet. Please run 'supabase_schema.sql' in your Supabase SQL Editor to create it.",
            }
        else:
            return {
                "connected": False,
                "configured": True,
                "table": cfg["table"],
                "env": cfg["env"],
                "is_local": cfg["is_local"],
                "error": f"Supabase returned status {resp.status_code}: {resp.text[:200]}",
            }
    except requests.exceptions.RequestException as e:
        return {
            "connected": False,
            "configured": True,
            "table": cfg["table"],
            "env": cfg["env"],
            "is_local": cfg["is_local"],
            "error": f"Connection to Supabase failed: {str(e)}",
        }


def upsert_leads(leads: list, query: str = "", table: str | None = None) -> dict:
    """
    Upsert a batch of leads into Supabase using PostgreSQL ON CONFLICT (identity_key).
    Safe against duplicates: updates existing leads and inserts new ones.
    """
    if not leads:
        return {"success": True, "count": 0, "message": "No leads to save"}

    cfg = get_supabase_config(table_override=table)
    if not cfg["url"] or not cfg["key"]:
        return {
            "success": False,
            "error": "Supabase credentials not configured in .env",
        }

    # Format leads and deduplicate within batch to prevent Postgres error 21000
    formatted_leads = []
    seen_keys = set()
    for item in leads:
        formatted = format_lead_for_supabase(item, query=query)
        key = formatted["identity_key"]
        if key not in seen_keys:
            seen_keys.add(key)
            formatted_leads.append(formatted)

    endpoint = f"{cfg['url']}/rest/v1/{cfg['table']}?on_conflict=identity_key"
    headers = {
        "apikey": cfg["key"],
        "Authorization": f"Bearer {cfg['key']}",
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates,return=representation",
    }

    # Never let a bulk save wipe out work done on a saved lead: re-scraping a keyword produces fresh
    # leads with status "New" and empty notes, which would otherwise overwrite the saved values.
    _preserve_workspace_fields(formatted_leads, cfg)

    # Send in chunks of 50 to avoid request body limits
    chunk_size = 50
    total_saved = 0
    needs_aeo_migration = False
    saved_records = []

    for i in range(0, len(formatted_leads), chunk_size):
        chunk = formatted_leads[i:i + chunk_size]
        try:
            resp = requests.post(endpoint, json=chunk, headers=headers, timeout=15)
            # The table may be missing newer columns (e.g. linkedin, or the AEO columns before the migration).
            # PostgREST names one missing column per error, so drop only that column and retry, a few times at most.
            dropped = set()
            for _ in range(len(AEO_COLUMNS) + 2):
                if resp.status_code != 400 or "PGRST204" not in resp.text:
                    break
                match = re.search(r"Could not find the '([^']+)' column", resp.text)
                missing = match.group(1) if match else None
                if not missing or missing in dropped or missing in ("identity_key", "business_name"):
                    break
                dropped.add(missing)
                if missing in AEO_COLUMNS:
                    needs_aeo_migration = True
                chunk = [{k: v for k, v in row.items() if k not in dropped} for row in chunk]
                resp = requests.post(endpoint, json=chunk, headers=headers, timeout=15)
            if dropped:
                print(f"[Supabase] Table '{cfg['table']}' is missing column(s) {sorted(dropped)}; saved without them.", flush=True)

            if resp.status_code in (200, 201):
                try:
                    data = resp.json()
                    saved_records.extend(data)
                    total_saved += len(data)
                except Exception:
                    total_saved += len(chunk)
            elif resp.status_code == 404 or "42P01" in resp.text:
                return {
                    "success": False,
                    "needs_schema": True,
                    "table": cfg["table"],
                    "error": f"Table '{cfg['table']}' not found. Please run supabase_schema.sql in your Supabase SQL Editor to create it.",
                }
            else:
                return {
                    "success": False,
                    "table": cfg["table"],
                    "error": f"Supabase error ({resp.status_code}): {resp.text[:300]}",
                }
        except requests.exceptions.RequestException as exc:
            return {
                "success": False,
                "table": cfg["table"],
                "error": f"Network error communicating with Supabase: {str(exc)}",
            }

    return {
        "success": True,
        "count": total_saved or len(formatted_leads),
        "table": cfg["table"],
        "env": cfg["env"],
        "is_local": cfg["is_local"],
        "message": f"Successfully synced {total_saved or len(formatted_leads)} leads to Supabase table '{cfg['table']}' ({cfg['env']} environment)"
        + (" (AEO and prospect scores were NOT saved: run supabase_migrations/2026-11-28_aeo_prospect.sql in the Supabase SQL Editor)" if needs_aeo_migration else ""),
        "needs_aeo_migration": needs_aeo_migration,
    }


DO_NOT_CONTACT = "Do not contact"


def _preserve_workspace_fields(rows: list, cfg: dict) -> None:
    """
    Merge saved workspace fields into rows about to be upserted (in place):
    - status "New"/empty never overwrites a saved status
    - "Do not contact" is sticky: a bulk save can't lift it (only an explicit single-lead update can)
    - empty notes/tags/owner never overwrite saved ones
    If the lookup fails, the save still goes ahead (same behaviour as before).
    """
    keys = [r["identity_key"] for r in rows if r.get("identity_key")]
    if not keys:
        return
    headers = {"apikey": cfg["key"], "Authorization": f"Bearer {cfg['key']}"}
    existing = {}
    for i in range(0, len(keys), 50):
        batch = keys[i:i + 50]
        in_list = ",".join('"' + k.replace("\\", "\\\\").replace('"', '\\"') + '"' for k in batch)
        try:
            resp = requests.get(
                f"{cfg['url']}/rest/v1/{cfg['table']}",
                params={"select": "identity_key,lead_status,notes,tags,owner", "identity_key": f"in.({in_list})"},
                headers=headers, timeout=10,
            )
            if resp.status_code == 200:
                for rec in resp.json():
                    existing[rec.get("identity_key")] = rec
        except (requests.exceptions.RequestException, ValueError):
            return
    for row in rows:
        saved = existing.get(row.get("identity_key"))
        if not saved:
            continue
        saved_status = (saved.get("lead_status") or "").strip()
        new_status = (row.get("lead_status") or "").strip()
        if saved_status == DO_NOT_CONTACT or (saved_status and new_status in ("", "New")):
            row["lead_status"] = saved_status
        for field in ("notes", "tags", "owner"):
            if not (row.get(field) or "").strip() and (saved.get(field) or "").strip():
                row[field] = saved[field]


def update_lead_workspace(identity_key: str, updates: dict, table: str | None = None) -> dict:
    """
    Update workspace fields (lead_status, notes, tags, owner, linkedin) for a single lead by identity_key.
    Compatible with Supabase REST PATCH endpoint.
    """
    if not identity_key:
        return {"success": False, "error": "Missing identity_key"}

    cfg = get_supabase_config(table_override=table)
    if not cfg["url"] or not cfg["key"]:
        return {"success": False, "error": "Supabase credentials not configured in .env"}

    allowed_fields = {"lead_status", "notes", "tags", "owner", "linkedin"}
    patch_data = {k: v for k, v in updates.items() if k in allowed_fields}
    if not patch_data:
        return {"success": False, "error": "No valid workspace fields provided"}

    endpoint = f"{cfg['url']}/rest/v1/{cfg['table']}?identity_key=eq.{quote(identity_key)}"
    headers = {
        "apikey": cfg["key"],
        "Authorization": f"Bearer {cfg['key']}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }

    try:
        resp = requests.patch(endpoint, json=patch_data, headers=headers, timeout=10)
        if resp.status_code == 400 and "linkedin" in patch_data and "PGRST204" in resp.text:
            # Table lacks linkedin column; retry saving other workspace fields
            fallback_patch = {k: v for k, v in patch_data.items() if k != "linkedin"}
            if fallback_patch:
                resp = requests.patch(endpoint, json=fallback_patch, headers=headers, timeout=10)

        if resp.status_code in (200, 204):
            try:
                updated_records = resp.json() if resp.text else []
            except Exception:
                updated_records = None
            if updated_records == []:
                # PATCH matched no row: this lead was never saved to this table, so nothing was stored.
                return {
                    "success": False,
                    "not_saved": True,
                    "table": cfg["table"],
                    "error": f"This lead is not saved in '{cfg['table']}' yet. Save it first to keep this change.",
                }
            lead_data = updated_records[0] if updated_records else patch_data
            return {
                "success": True,
                "lead": lead_data,
                "table": cfg["table"],
                "message": f"Lead workspace updated in Supabase table '{cfg['table']}'",
            }
        return {
            "success": False,
            "table": cfg["table"],
            "error": f"Supabase update error ({resp.status_code}): {resp.text[:200]}",
        }
    except requests.exceptions.RequestException as exc:
        return {"success": False, "error": f"Network error updating lead: {str(exc)}"}


def delete_lead(identity_key: str = "", lead_id: int | None = None, table: str | None = None) -> dict:
    """Permanently delete a lead from Supabase by identity_key or id."""
    cfg = get_supabase_config(table_override=table)
    if not cfg["url"] or not cfg["key"]:
        return {
            "success": False,
            "configured": False,
            "error": "Supabase credentials not configured in .env",
            "table": cfg["table"],
        }

    key = (identity_key or "").strip()
    if not key and not lead_id:
        return {"success": False, "error": "Missing identity_key or lead_id"}

    endpoint = f"{cfg['url']}/rest/v1/{cfg['table']}"
    headers = {
        "apikey": cfg["key"],
        "Authorization": f"Bearer {cfg['key']}",
        "Prefer": "return=representation",
    }
    params = {}
    if key:
        params["identity_key"] = f"eq.{key}"
    elif lead_id:
        params["id"] = f"eq.{lead_id}"

    try:
        resp = requests.delete(endpoint, headers=headers, params=params, timeout=10)
        if resp.status_code in (200, 204):
            deleted = resp.json() if resp.text else []
            return {
                "success": True,
                "deleted_count": len(deleted) if isinstance(deleted, list) else 1,
                "table": cfg["table"],
                "message": f"Lead deleted from Supabase table '{cfg['table']}'",
            }
        return {
            "success": False,
            "table": cfg["table"],
            "error": f"Supabase delete error ({resp.status_code}): {resp.text[:200]}",
        }
    except requests.exceptions.RequestException as exc:
        return {"success": False, "error": f"Network error deleting lead: {str(exc)}"}


def delete_leads(identity_keys: list[str], table: str | None = None) -> dict:
    """Permanently delete multiple leads from Supabase by identity_keys."""
    cfg = get_supabase_config(table_override=table)
    if not cfg["url"] or not cfg["key"]:
        return {
            "success": False,
            "configured": False,
            "error": "Supabase credentials not configured in .env",
            "table": cfg["table"],
        }

    clean_keys = [str(k).strip() for k in identity_keys if str(k).strip()]
    if not clean_keys:
        return {"success": False, "error": "No identity_keys provided for deletion"}

    endpoint = f"{cfg['url']}/rest/v1/{cfg['table']}"
    headers = {
        "apikey": cfg["key"],
        "Authorization": f"Bearer {cfg['key']}",
        "Prefer": "return=representation",
    }
    quoted_keys = ",".join(f'"{k}"' if (":" in k or " " in k) else k for k in clean_keys)
    params = {"identity_key": f"in.({quoted_keys})"}

    try:
        resp = requests.delete(endpoint, headers=headers, params=params, timeout=12)
        if resp.status_code in (200, 204):
            deleted = resp.json() if resp.text else []
            return {
                "success": True,
                "deleted_count": len(deleted) if isinstance(deleted, list) else len(clean_keys),
                "table": cfg["table"],
                "message": f"Deleted {len(clean_keys)} leads from Supabase table '{cfg['table']}'",
            }
        return {
            "success": False,
            "table": cfg["table"],
            "error": f"Supabase delete error ({resp.status_code}): {resp.text[:200]}",
        }
    except requests.exceptions.RequestException as exc:
        return {"success": False, "error": f"Network error deleting leads: {str(exc)}"}


def fetch_saved_leads(query: str = "", keyword: str = "", limit: int = 500, min_score: int = 0, lead_status: str = "", table: str | None = None) -> list:
    """Fetch stored leads from Supabase with optional search query, keyword filter, score filter, and lead_status."""
    cfg = get_supabase_config(table_override=table)
    if not cfg["url"] or not cfg["key"]:
        return []

    headers = {
        "apikey": cfg["key"],
        "Authorization": f"Bearer {cfg['key']}",
    }
    params = {
        "select": "*",
        "order": "lead_score.desc,created_at.desc",
        "limit": str(max(1, min(limit, 1000))),
    }

    if min_score > 0:
        params["lead_score"] = f"gte.{min_score}"

    if lead_status:
        params["lead_status"] = f"eq.{lead_status}"

    if keyword:
        params["keyword"] = f"eq.{keyword}"
    elif query:
        clean_q = re.sub(r"[\",*]", "", query).strip()
        if clean_q:
            # Query match on keyword or business fields
            params["or"] = f"(keyword.ilike.*{clean_q}*,business_name.ilike.*{clean_q}*,category.ilike.*{clean_q}*,address.ilike.*{clean_q}*)"

    # Check requested table first; if empty and keyword/query provided, fallback to alternate table
    tables_to_check = [cfg["table"]]
    for alt in ["leads", "leads_local"]:
        if alt not in tables_to_check:
            tables_to_check.append(alt)

    for t in tables_to_check:
        endpoint = f"{cfg['url']}/rest/v1/{t}"
        try:
            resp = requests.get(endpoint, headers=headers, params=params, timeout=12)
            if resp.status_code in (200, 206):
                data = resp.json()
                if data or (not keyword and not query):
                    return data
        except requests.exceptions.RequestException:
            continue
    return []


def get_saved_searches(table: str | None = None) -> list:
    """
    Return all distinct saved searches/categories across Supabase tables with lead counts and timestamps.
    Enables user to see all tables saved in the DB without table collision.
    """
    cfg = get_supabase_config(table_override=table)
    if not cfg["url"] or not cfg["key"]:
        return []

    headers = {
        "apikey": cfg["key"],
        "Authorization": f"Bearer {cfg['key']}",
    }
    params = {
        "select": "keyword,created_at,lead_status",
        "limit": "1000",
    }

    tables_to_check = [cfg["table"]]
    for alt in ["leads", "leads_local"]:
        if alt not in tables_to_check:
            tables_to_check.append(alt)

    try:
        from collections import defaultdict
        groups = defaultdict(lambda: {"count": 0, "last_created": "", "statuses": defaultdict(int), "table": cfg["table"]})
        
        for t in tables_to_check:
            endpoint = f"{cfg['url']}/rest/v1/{t}"
            try:
                resp = requests.get(endpoint, headers=headers, params=params, timeout=10)
                if resp.status_code in (200, 206):
                    data = resp.json()
                    for row in data:
                        kw = (row.get("keyword") or "").strip()
                        if not kw:
                            continue
                        groups[kw]["count"] += 1
                        s = row.get("lead_status") or "New"
                        groups[kw]["statuses"][s] += 1
                        ca = row.get("created_at") or ""
                        if ca > groups[kw]["last_created"]:
                            groups[kw]["last_created"] = ca
                            groups[kw]["table"] = t
            except Exception:
                continue

        result = []
        for kw, info in sorted(groups.items(), key=lambda x: x[1]["last_created"], reverse=True):
            result.append({
                "keyword": kw,
                "table": info["table"],
                "count": info["count"],
                "last_created": info["last_created"],
                "statuses": dict(info["statuses"]),
            })
        return result
    except Exception:
        return []


def delete_table(keyword: str, table: str | None = None) -> dict:
    """Permanently delete all leads belonging to a specific search category/table from Supabase."""
    cfg = get_supabase_config(table_override=table)
    if not cfg["url"] or not cfg["key"]:
        return {
            "success": False,
            "configured": False,
            "error": "Supabase credentials not configured in .env",
            "table": cfg["table"],
        }

    clean_kw = (keyword or "").strip()
    if not clean_kw:
        return {"success": False, "error": "Table name (keyword) is required for deletion"}

    headers = {
        "apikey": cfg["key"],
        "Authorization": f"Bearer {cfg['key']}",
        "Prefer": "return=representation",
    }
    params = {"keyword": f"eq.{clean_kw}"}

    tables_to_check = [cfg["table"]]
    for alt in ["leads", "leads_local"]:
        if alt not in tables_to_check:
            tables_to_check.append(alt)

    total_deleted = 0
    success_table = cfg["table"]

    for t in tables_to_check:
        endpoint = f"{cfg['url']}/rest/v1/{t}"
        try:
            resp = requests.delete(endpoint, headers=headers, params=params, timeout=15)
            if resp.status_code in (200, 204):
                deleted = resp.json() if resp.text else []
                cnt = len(deleted) if isinstance(deleted, list) else 0
                total_deleted += cnt
                if cnt > 0:
                    success_table = t
        except requests.exceptions.RequestException:
            continue

    return {
        "success": True,
        "deleted_count": total_deleted,
        "table": success_table,
        "keyword": clean_kw,
        "message": f"Table '{clean_kw}' ({total_deleted} leads) deleted successfully from Supabase",
    }

