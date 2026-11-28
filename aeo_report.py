"""
Client-ready AEO report (HTML) and ready-made fix files for one lead, built from aeo_check.audit_site().
Everything taken from the audited site or the lead is HTML-escaped.
"""
from __future__ import annotations

import html
import json
from datetime import datetime

from aeo_check import CATEGORIES, ranked_issues

AI_SEARCH_BOTS = ["Googlebot", "OAI-SearchBot", "PerplexityBot", "Bingbot", "Claude-SearchBot",
                  "ChatGPT-User", "Claude-User", "Perplexity-User"]


def _e(value) -> str:
    return html.escape(str(value or ""), quote=True)


def _business_name(result: dict, lead: dict) -> str:
    return (lead.get("business_name") or result.get("facts", {}).get("site_name")
            or result.get("facts", {}).get("title") or result.get("url") or "the business").strip()


def build_fix_files(result: dict, lead: dict) -> dict:
    """{filename: content} for the fixes that apply to this site."""
    if not result.get("ok"):
        return {}
    facts, origin = result.get("facts", {}), result.get("origin", "").rstrip("/")
    name = _business_name(result, lead)
    failed = {c["label"] for c in result["checks"] if c["status"] != "pass"}
    files = {}

    if facts.get("blocked_bots") or "Sitemap listed in robots.txt" in failed:
        lines = ["# --- AI search & agent access ---",
                 "# These bots fetch pages to cite or act on them in AI answers. Allowing them keeps the business visible."]
        for bot in AI_SEARCH_BOTS:
            lines += [f"User-agent: {bot}", "Allow: /", ""]
        lines += ["# Optional: block AI *training* crawlers (does NOT affect AI search citations):",
                  "# User-agent: GPTBot", "# Disallow: /", "# User-agent: ClaudeBot", "# Disallow: /", "",
                  f"Sitemap: {origin}/sitemap.xml", "",
                  "# If a bot already has its own group in robots.txt, edit that group instead of adding a second one."]
        files["robots-ai-section.txt"] = "\n".join(lines) + "\n"

    if "llms.txt" in failed:
        desc = facts.get("description") or f"{name}: [VERIFY: one sentence on what the business does and where]"
        files["llms.txt"] = "\n".join([
            f"# {name}", "", f"> {desc}", "",
            "<!-- Draft: edit each line so it says what an AI agent will FIND on that page. Keep under ~5,000 tokens. -->", "",
            "## Key pages", "",
            f"- [Home]({origin}/): {facts.get('title') or name}",
            f"- [Services]({origin}/services): [VERIFY: real URL and one-line description]",
            f"- [Prices]({origin}/prices): [VERIFY: real URL and one-line description]",
            f"- [Contact & location]({origin}/contact): address, phone, opening hours",
            "", "## Optional", "", f"- [Sitemap]({origin}/sitemap.xml)", ""])

    if "Business identity markup" in failed or "Schema.org structured data" in failed:
        data = {
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "name": name,
            "url": origin + "/",
            "telephone": (lead.get("phone") or "").split(";")[0].strip() or "[VERIFY: phone]",
            "address": lead.get("address") or "[VERIFY: full address]",
            "image": f"{origin}/logo.png",
            "description": facts.get("description") or "[VERIFY: one sentence on what the business does]",
            "sameAs": ["[VERIFY: Google Business Profile URL]", "[VERIFY: Instagram/LinkedIn URL]"],
        }
        if lead.get("review_rating") and lead.get("review_count"):
            data["_note"] = "Do not add AggregateRating for Google reviews: Google ignores self-served review markup for LocalBusiness."
        files["localbusiness.jsonld.html"] = (
            "<!-- Paste inside <head> on the homepage. Replace every [VERIFY: ...], delete the _note line, "
            "then validate at https://validator.schema.org. Use a more specific @type if one fits "
            "(Dentist, MedicalClinic, Restaurant, Store...). -->\n"
            '<script type="application/ld+json">\n' + json.dumps(data, indent=2, ensure_ascii=False) + "\n</script>\n")
    return files


def render_report(result: dict, lead: dict, fix_files: dict | None = None) -> str:
    name = _business_name(result, lead)
    date = datetime.now().strftime("%d %b %Y")
    fix_files = fix_files if fix_files is not None else build_fix_files(result, lead)

    if not result.get("ok"):
        body = f'<section class="card"><h2>Could not audit this website</h2><p>{_e(result.get("note"))}</p></section>'
        return _page(name, date, None, None, body)

    score, grade = result["score"], result["grade"]
    cats = []
    for cid, cname, cmax, why in CATEGORIES:
        items = [c for c in result["checks"] if c["category"] == cid]
        pts = round(sum(c["points"] for c in items), 1)
        pct = round(100 * pts / cmax) if cmax else 0
        tone = "good" if pct >= 70 else "mid" if pct >= 45 else "bad"
        rows = "".join(
            f'<tr><td><span class="pill {c["status"]}">{"Pass" if c["status"] == "pass" else "Partial" if c["status"] == "warn" else "Fail"}</span></td>'
            f'<td><strong>{_e(c["label"])}</strong><div class="muted">{_e(c["detail"])}</div></td>'
            f'<td class="pts">{c["points"]:g}/{c["max"]}</td></tr>' for c in items)
        cats.append(f'<section class="card"><h3>{_e(cname)} <span>{pts:g}/{cmax}</span></h3>'
                    f'<div class="bar"><i class="{tone}" style="width:{pct}%"></i></div>'
                    f'<p class="muted">{_e(why)}</p><table>{rows}</table></section>')

    fixes = sorted((c for c in result["checks"] if c["fix"]), key=lambda c: -(c["max"] - c["points"]))
    seen, fix_items = set(), []
    for c in fixes:
        key = "bots" if c["category"] == "access" else c["label"]
        if key in seen:
            continue
        seen.add(key)
        if key == "bots":
            bots = ", ".join(x["label"].replace(" can crawl", "") for x in fixes if x["category"] == "access")
            lost = sum(x["max"] - x["points"] for x in fixes if x["category"] == "access")
            fix_items.append((f"Let AI search bots in ({bots})", lost, "robots.txt blocks them, so these AI tools can't read or cite the site. See robots-ai-section.txt below."))
        else:
            fix_items.append((c["label"], c["max"] - c["points"], c["fix"]))
    fix_html = "".join(f'<li><div class="fix-n">{i}</div><div><strong>{_e(t)}</strong> <span class="gain">+{g:g} pts</span>'
                       f'<div class="muted">{_e(f)}</div></div></li>' for i, (t, g, f) in enumerate(fix_items[:8], 1)) \
        or '<li class="muted">No fixes needed. The site is technically AI-ready.</li>'
    files_html = "".join(f'<section class="card file"><h3>{_e(fn)} <button type="button" class="copy" data-copy="f{i}">Copy</button></h3>'
                         f'<pre id="f{i}">{_e(txt)}</pre></section>' for i, (fn, txt) in enumerate(fix_files.items()))

    top = ranked_issues(result)
    summary = (f"The biggest issue: <strong>{_e(top[0])}</strong>." if top else "No technical issues found.")
    body = (
        f'<section class="card"><h2>Top fixes, in priority order</h2><ol class="fixes">{fix_html}</ol></section>'
        + (f'<h2 class="sec">Ready-made fix files</h2><p class="muted">Review, replace every [VERIFY], then add to the website.</p>{files_html}' if files_html else "")
        + f'<h2 class="sec">All checks</h2>{"".join(cats)}'
        + '<footer>This report covers technical readiness only. Being recommended by AI also depends on reviews, press, '
          'listings and mentions on other websites, which a crawl cannot measure. Checked: homepage, robots.txt, llms.txt and sitemap.</footer>')
    return _page(name, date, score, grade, body, result.get("url", ""), summary)


def _page(name, date, score, grade, body, url="", summary="") -> str:
    ring = ""
    if score is not None:
        tone = "#1f9d6b" if score >= 70 else "#d08a12" if score >= 45 else "#d6453d"
        c = 326.7
        ring = (f'<svg viewBox="0 0 120 120" class="ring" role="img" aria-label="Score {score} of 100">'
                f'<circle cx="60" cy="60" r="52" fill="none" stroke="#e8ebf0" stroke-width="10"/>'
                f'<circle cx="60" cy="60" r="52" fill="none" stroke="{tone}" stroke-width="10" stroke-linecap="round" '
                f'stroke-dasharray="{c}" stroke-dashoffset="{c * (1 - score / 100):.1f}" transform="rotate(-90 60 60)"/>'
                f'<text x="60" y="60" text-anchor="middle" font-size="32" font-weight="700" fill="#14171f">{score}</text>'
                f'<text x="60" y="80" text-anchor="middle" font-size="12" fill="#5b6270">/ 100 · {grade}</text></svg>')
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>AI Search Readiness: {_e(name)}</title>
<style>
:root{{--bg:#f6f7f9;--card:#fff;--text:#14171f;--muted:#5b6270;--line:#e4e7ec}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}}
.wrap{{max-width:900px;margin:0 auto;padding:28px 16px 60px}}.card{{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px;margin-bottom:14px}}
.hero{{display:grid;grid-template-columns:140px 1fr;gap:24px;align-items:center}}.ring{{width:140px;height:140px}}
h1{{font-size:24px;margin:0 0 4px}}h2{{font-size:18px;margin:0 0 10px}}h2.sec{{margin:28px 0 10px}}h3{{font-size:15px;margin:0 0 6px;display:flex;justify-content:space-between;align-items:center;gap:8px}}
.muted{{color:var(--muted);font-size:13.5px}}.bar{{height:8px;background:#e8ebf0;border-radius:9px;overflow:hidden;margin:6px 0}}.bar i{{display:block;height:100%}}
.good{{background:#1f9d6b}}.mid{{background:#d08a12}}.bad{{background:#d6453d}}table{{width:100%;border-collapse:collapse}}td{{padding:8px 6px;border-top:1px solid var(--line);vertical-align:top}}
td.pts{{text-align:right;white-space:nowrap}}.pill{{font-size:12px;font-weight:650;border-radius:20px;padding:2px 9px}}.pill.pass{{background:#e3f5ee;color:#1f9d6b}}.pill.warn{{background:#fbf0dc;color:#b07510}}.pill.fail{{background:#fbe5e4;color:#c23a33}}
ol.fixes{{list-style:none;margin:0;padding:0}}ol.fixes li{{display:grid;grid-template-columns:28px 1fr;gap:10px;padding:10px 0;border-top:1px solid var(--line)}}ol.fixes li:first-child{{border-top:0}}
.fix-n{{width:24px;height:24px;border-radius:50%;background:#e8ebf0;display:grid;place-items:center;font-size:12px;font-weight:700}}.gain{{color:#1f9d6b;font-size:13px;font-weight:600}}
pre{{background:#f1f3f6;border-radius:8px;padding:10px;white-space:pre-wrap;word-break:break-word;font:12.5px/1.5 ui-monospace,Consolas,monospace;margin:0}}
button{{font:inherit;font-size:13px;border:1px solid var(--line);background:#fff;border-radius:8px;padding:5px 12px;cursor:pointer}}
.top{{display:flex;justify-content:flex-end;margin-bottom:12px}}footer{{margin-top:30px;font-size:12.5px;color:var(--muted)}}
@media (max-width:600px){{.hero{{grid-template-columns:1fr;justify-items:center;text-align:center}}}}
@media print{{.top,.copy{{display:none}}body{{background:#fff}}.card{{break-inside:avoid}}}}
</style></head><body><div class="wrap">
<div class="top"><button type="button" onclick="window.print()">Save as PDF</button></div>
<section class="card hero">{ring}<div><div class="muted">AI Search Readiness Report · {date}</div><h1>{_e(name)}</h1>
<div class="muted">{_e(url)}</div><p style="margin:10px 0 0">How easily ChatGPT, Gemini, Perplexity, Claude and AI agents can find, read and act on this website. {summary}</p></div></section>
{body}
</div><script>document.querySelectorAll('.copy').forEach(b=>b.addEventListener('click',()=>{{navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent);b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1500);}}));</script>
</body></html>"""
