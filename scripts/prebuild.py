#!/usr/bin/env python3
"""Generate _data/*.json for the home page before Jekyll build."""
from __future__ import annotations

import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ALT = ROOT / "alternate" / "index.html"
DATA = ROOT / "_data"
PODCAST_URL = "https://joecoffey.me/caffeinatedClaw/podcast.xml"

FALLBACK_EPISODE = {
    "title": "How Clay Builds GTM Agents",
    "published": "November 30, 2026",
    "duration": "1 hr 12 min",
    "show_url": "/caffeinatedClaw/",
    "feed_url": "/caffeinatedClaw/podcast.xml",
    "artwork": "/caffeinatedClaw/cover.jpg",
}

ITUNES_NS = "http://www.itunes.com/dtds/podcast-1.0.dtd"


def normalize_artwork_url(href: str) -> str:
    if not href:
        return FALLBACK_EPISODE["artwork"]
    if href.startswith("/"):
        return href
    for marker in ("/caffeinatedClaw/", "caffeinatedClaw/"):
        idx = href.find(marker)
        if idx >= 0:
            path = href[idx:]
            if not path.startswith("/"):
                path = "/" + path
            return path
    return FALLBACK_EPISODE["artwork"]


def parse_alternate() -> dict:
    html = ALT.read_text(encoding="utf-8")
    count_m = re.search(r'id="count"[^>]*>([^<]+)<', html)
    total = count_m.group(1).strip() if count_m else ""
    year_m = re.search(
        r'id="shelf-2026"[^>]*>2026</h2><p class="year-count">([^<]+)<', html
    )
    year_2026 = year_m.group(1).strip() if year_m else ""

    books = []
    pattern = re.compile(
        r'<article class="book" data-title="([^"]+)" data-author="([^"]+)"[^>]*>'
        r"(.*?)</article>",
        re.DOTALL,
    )
    for m in pattern.finditer(html):
        title, author, body = m.group(1), m.group(2), m.group(3)
        thumb_m = re.search(r'data-src="([^"]+)"', body)
        read_m = re.search(
            r'<div class="detail-reads">.*?<li>([^<]+)</li>', body, re.DOTALL
        )
        if not thumb_m or not read_m:
            continue
        thumb = thumb_m.group(1).replace("%20", " ")
        # URL-encode spaces for site paths from filename
        books.append(
            {
                "title": title,
                "author": author,
                "read": read_m.group(1).strip(),
                "cover": "/alternate/" + thumb.replace(" ", "%20"),
            }
        )
        if len(books) >= 9:
            break

    return {
        "total_label": total,
        "year_2026_label": year_2026,
        "recent": books,
    }


def fmt_duration(seconds: int) -> str:
    h, rem = divmod(seconds, 3600)
    m, _ = divmod(rem, 60)
    if h:
        return f"{h} hr {m} min" if m else f"{h} hr"
    return f"{m} min"


def parse_rfc2822_date(s: str) -> str:
    # e.g. Mon, 30 Nov 2026 14:18:00 +0000
    from datetime import datetime

    try:
        dt = datetime.strptime(s.strip()[:25], "%a, %d %b %Y %H:%M:%S")
        return dt.strftime("%B %-d, %Y") if sys.platform != "win32" else dt.strftime("%B %d, %Y").replace(" 0", " ")
    except ValueError:
        return s


def fetch_podcast() -> dict:
    try:
        req = urllib.request.Request(
            PODCAST_URL, headers={"User-Agent": "joecoffey-site-prebuild/1"}
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            raw = resp.read()
    except Exception as exc:  # noqa: BLE001
        print(f"podcast fetch failed: {exc}", file=sys.stderr)
        return {**FALLBACK_EPISODE, "source": "fallback"}

    root = ET.fromstring(raw)
    channel = root.find("channel")
    if channel is None:
        return {**FALLBACK_EPISODE, "source": "fallback"}

    item = channel.find("item")
    if item is None:
        return {**FALLBACK_EPISODE, "source": "fallback"}

    title = (item.findtext("title") or "").strip()
    pub = (item.findtext("pubDate") or "").strip()
    dur_raw = item.findtext("{http://www.itunes.com/dtds/podcast-1.0.dtd}duration", "")
    if not dur_raw:
        dur_raw = item.findtext("itunes:duration", "")
    duration = FALLBACK_EPISODE["duration"]
    if dur_raw and dur_raw.isdigit():
        duration = fmt_duration(int(dur_raw))
    elif ":" in dur_raw:
        parts = [int(p) for p in dur_raw.split(":")]
        if len(parts) == 3:
            duration = fmt_duration(parts[0] * 3600 + parts[1] * 60 + parts[2])
        elif len(parts) == 2:
            duration = fmt_duration(parts[0] * 60 + parts[1])

    artwork_el = channel.find(f"{{{ITUNES_NS}}}image")
    artwork_href = artwork_el.get("href", "") if artwork_el is not None else ""
    if not artwork_href:
        image_el = channel.find("image")
        if image_el is not None:
            url_el = image_el.find("url")
            if url_el is not None and url_el.text:
                artwork_href = url_el.text.strip()

    return {
        "title": title or FALLBACK_EPISODE["title"],
        "published": parse_rfc2822_date(pub) if pub else FALLBACK_EPISODE["published"],
        "duration": duration,
        "show_url": "/caffeinatedClaw/",
        "feed_url": "/caffeinatedClaw/podcast.xml",
        "artwork": normalize_artwork_url(artwork_href),
        "source": "feed",
    }


def main() -> None:
    DATA.mkdir(parents=True, exist_ok=True)
    reading = parse_alternate()
    (DATA / "reading.json").write_text(
        json.dumps(reading, indent=2) + "\n", encoding="utf-8"
    )
    podcast = fetch_podcast()
    (DATA / "podcast.json").write_text(
        json.dumps(podcast, indent=2) + "\n", encoding="utf-8"
    )
    print(f"Wrote {len(reading['recent'])} books, podcast: {podcast.get('title')}")


if __name__ == "__main__":
    main()