"""Declarative sub-playlist ("collections") resolver and exporter.

Generates YouTube browser creation scripts, Spotify/Soundiiz CSV files,
a Markdown overview table, and the compact client-side payload embedded
in ``playlist_data.js`` - without ever altering the main playlist order.
"""

from __future__ import annotations

import csv
import json
import re
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

from core.config import ComposerConfig

LANGUAGE_ORDER: list[str] = [
    "צרפתית",
    "אנגלית",
    "יוונית",
    "גרמנית",
    "יידיש",
    "ספרדית",
    "ספרדית / פורטוגזית",
    "פורטוגזית",
    "איטלקית",
    "בנגלית",
    "זולו",
]


def _parse_dur_sec(dur: str) -> int:
    if not dur:
        return 0
    parts = [p for p in str(dur).strip().split(":") if p.isdigit()]
    if len(parts) == 2:
        return int(parts[0]) * 60 + int(parts[1])
    if len(parts) == 3:
        return int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])
    return 0


def _format_total_dur(total_sec: int) -> str:
    hrs = total_sec // 3600
    mins = (total_sec % 3600) // 60
    if hrs > 0:
        return f"{hrs}:{mins:02d} שע'"
    return f"{mins} דק'"


def _year_int(val: Any, fallback: int = 9999) -> int:
    s = str(val or "").strip()
    return int(s) if s.isdigit() else fallback


def _extract_poet(role_label: str) -> str:
    if not role_label:
        return "אחר"
    m = re.search(r"מילים:\s*([^·|]+)", role_label)
    if not m:
        return "אחר"
    poet = m.group(1).strip()
    if any(k in poet for k in ("מקורות", "תהילים", "ישעיהו", "שיר השירים", "קהלת", "תנ\"ך")):
        return "מן המקורות ותנ\"ך"
    return poet


def _lang_rank(lang: str) -> tuple[int, str]:
    if not lang:
        return (len(LANGUAGE_ORDER) + 1, "ללא ציון שפה")
    for idx, key in enumerate(LANGUAGE_ORDER):
        if lang == key:
            return (idx, lang)
    return (len(LANGUAGE_ORDER), lang)


def _load_spotify_matches(cfg: ComposerConfig) -> dict[tuple[str, str], dict[str, str]]:
    """Load existing ISRC/track metadata keyed by ``(title, performer)``."""
    sp_path = cfg.dir / "spotify_export" / "spotify_streaming_matches.json"
    if not sp_path.exists():
        return {}
    try:
        raw = json.loads(sp_path.read_text(encoding="utf-8"))
    except Exception:
        return {}
    out: dict[tuple[str, str], dict[str, str]] = {}
    for row in raw.get("tracks", []):
        isrc = (row.get("isrc") or "").strip()
        if not isrc:
            continue
        title_key = (row.get("catalog_title") or "").strip()
        perf_key = (row.get("youtube_performer") or "").strip()
        if not title_key:
            continue
        rec = {
            "title": (row.get("stream_title") or title_key).strip(),
            "artist": (row.get("stream_artist") or perf_key).strip(),
            "album": (row.get("stream_album") or "").strip(),
            "isrc": isrc,
        }
        out[(title_key, perf_key)] = rec
        # Keep first fallback by title only as a secondary lookup
        out.setdefault((title_key, ""), rec)
    return out


def _matches_rule(entry: dict[str, Any], sjs: dict[str, Any], rule: dict[str, Any]) -> bool:
    blk = sjs.get("blk") or ""
    if "blocks" in rule and blk not in rule["blocks"]:
        return False
    if "exclude_blocks" in rule and blk in rule["exclude_blocks"]:
        return False

    raw_title = (sjs.get("raw_title") or entry.get("title") or "").strip()
    if "exclude_video_ids" in rule and sjs.get("vid") in rule["exclude_video_ids"]:
        return False
    if "exclude_titles" in rule and raw_title in rule["exclude_titles"]:
        return False

    # Explicit title inclusion (overrides other content predicates when listed)
    explicit_list = rule.get("exact_order_titles")
    if explicit_list is not None:
        return raw_title in explicit_list

    explicit_vids = set(rule.get("include_video_ids") or [])
    if sjs.get("vid") in explicit_vids:
        return True

    inc_titles = set(rule.get("include_titles") or [])
    if raw_title in inc_titles:
        return True

    matched = False
    has_predicate = False

    if "performer_contains_any" in rule:
        has_predicate = True
        perf = (sjs.get("perf") or "").strip()
        if any(k in perf for k in rule["performer_contains_any"]):
            matched = True

    if "role_categories" in rule:
        has_predicate = True
        rc = (sjs.get("role_cat") or entry.get("role_category") or "").strip()
        if rc in rule["role_categories"]:
            matched = True
        elif rule.get("include_with_orig_lang") and (sjs.get("orig_lang") or sjs.get("orig_title")):
            matched = True

    if rule.get("has_musical"):
        has_predicate = True
        if (sjs.get("musical") or "").strip():
            matched = True

    if "album_groups_any" in rule:
        has_predicate = True
        ag = (sjs.get("alb_group") or entry.get("album_group") or "").strip()
        if any(k in ag for k in rule["album_groups_any"]):
            matched = True

    if "album_contains_any" in rule:
        has_predicate = True
        blob = " ".join([
            sjs.get("alb_group") or "",
            sjs.get("alb") or "",
            sjs.get("musical") or "",
        ])
        if any(k in blob for k in rule["album_contains_any"]):
            matched = True

    if not has_predicate:
        return True
    return matched


def _sort_and_group(
    items: list[tuple[dict[str, Any], dict[str, Any]]],
    rule: dict[str, Any],
) -> tuple[list[tuple[dict[str, Any], dict[str, Any]]], dict[str, str]]:
    """Return ordered ``(entry, sjs)`` list and ``vid -> group_label`` mapping."""
    order_mode = rule.get("order", "canonical")
    group_by_vid: dict[str, str] = {}

    if order_mode == "explicit_order":
        order_map = {t: i for i, t in enumerate(rule.get("exact_order_titles") or [])}
        items.sort(key=lambda pair: (order_map.get(pair[1].get("raw_title") or pair[0].get("title"), 9999), pair[1].get("n", 9999)))
        return items, group_by_vid

    if order_mode == "chrono":
        use_song = bool(rule.get("chrono_by_song_year", False))
        if use_song:
            items.sort(key=lambda pair: (
                _year_int(pair[1].get("song_year") or pair[1].get("rec_year") or pair[1].get("year")),
                _year_int(pair[1].get("rec_year") or pair[1].get("year")),
                pair[1].get("n", 9999),
            ))
        else:
            items.sort(key=lambda pair: (
                _year_int(pair[1].get("rec_year") or pair[1].get("year") or pair[1].get("song_year")),
                _year_int(pair[1].get("song_year")),
                pair[1].get("n", 9999),
            ))
        return items, group_by_vid

    if order_mode == "by_language":
        items.sort(key=lambda pair: (
            _lang_rank(pair[1].get("orig_lang") or "")[0],
            _year_int(pair[1].get("song_year") or pair[1].get("rec_year")),
            pair[1].get("n", 9999),
        ))
        for _, sjs in items:
            lang = (sjs.get("orig_lang") or "").strip() or "ללא ציון שפה"
            group_by_vid[sjs["vid"]] = lang
        return items, group_by_vid

    if order_mode == "by_poet":
        poet_counts = Counter(_extract_poet(sjs.get("role_label") or "") for _, sjs in items)
        items.sort(key=lambda pair: (
            -poet_counts[_extract_poet(pair[1].get("role_label") or "")],
            0 if _extract_poet(pair[1].get("role_label") or "") != "מן המקורות ותנ\"ך" else -1,
            _extract_poet(pair[1].get("role_label") or ""),
            _year_int(pair[1].get("song_year") or pair[1].get("rec_year")),
            pair[1].get("n", 9999),
        ))
        for _, sjs in items:
            group_by_vid[sjs["vid"]] = _extract_poet(sjs.get("role_label") or "")
        return items, group_by_vid

    if order_mode == "by_production":
        prod_min_year: dict[str, int] = {}
        prod_min_idx: dict[str, int] = {}
        for _, sjs in items:
            prod = (sjs.get("musical") or "הפקות נוספות").strip()
            yr = _year_int(sjs.get("song_year") or sjs.get("rec_year"))
            idx = sjs.get("n", 9999)
            prod_min_year[prod] = min(prod_min_year.get(prod, 9999), yr)
            prod_min_idx[prod] = min(prod_min_idx.get(prod, 9999), idx)
        items.sort(key=lambda pair: (
            prod_min_year.get((pair[1].get("musical") or "הפקות נוספות").strip(), 9999),
            prod_min_idx.get((pair[1].get("musical") or "הפקות נוספות").strip(), 9999),
            int(pair[1].get("alb_trk") or 999),
            pair[1].get("n", 9999),
        ))
        for _, sjs in items:
            group_by_vid[sjs["vid"]] = (sjs.get("musical") or "הפקות נוספות").strip()
        return items, group_by_vid

    # Default: canonical
    items.sort(key=lambda pair: pair[1].get("n", 9999))
    return items, group_by_vid


def resolve_collections(
    matched_entries: list[dict[str, Any]],
    songs_js: list[dict[str, Any]],
    cfg: ComposerConfig,
) -> list[dict[str, Any]]:
    """Resolve all configured sub-playlists against the current playlist."""
    if not cfg.collections:
        return []

    sjs_by_vid = {s["vid"]: s for s in songs_js if s.get("vid")}
    resolved: list[dict[str, Any]] = []

    for col in cfg.collections:
        cid = str(col["id"]).strip()
        title = str(col["title"]).strip()
        short = str(col.get("short") or title).strip()
        desc = str(col.get("description") or f"{title} - מתוך {cfg.playlist_title_he}").strip()
        export_spotify = bool(col.get("export_spotify", True))
        one_per_song = bool(col.get("one_per_song", False))
        always_include_composer_primary = bool(col.get("always_include_composer_primary", False))
        limit = int(col["limit"]) if col.get("limit") else 0

        picked: list[tuple[dict[str, Any], dict[str, Any]]] = []
        seen_titles: set[str] = set()
        seen_vids: set[str] = set()
        prefer_vids: dict[str, str] = dict(col.get("prefer_video_ids") or {})

        # Collect candidates matching the rule first so prefer_video_ids only
        # overrides when the preferred video is actually present in the pool.
        candidates: list[tuple[dict[str, Any], dict[str, Any]]] = []
        for entry in matched_entries:
            sel = entry.get("selected_video") or {}
            vid = sel.get("video_id")
            if not vid:
                continue
            sjs = sjs_by_vid.get(vid)
            if not sjs:
                continue
            if not _matches_rule(entry, sjs, col):
                continue
            candidates.append((entry, sjs))

        available_vids_by_title: dict[str, set[str]] = defaultdict(set)
        for entry, sjs in candidates:
            rt = (sjs.get("raw_title") or entry.get("title") or "").strip()
            available_vids_by_title[rt].add(sjs["vid"])

        for entry, sjs in candidates:
            vid = sjs["vid"]
            if vid in seen_vids:
                continue
            raw_title = (sjs.get("raw_title") or entry.get("title") or "").strip()
            is_composer_primary = False
            if one_per_song:
                is_composer_primary = (
                    always_include_composer_primary
                    and (sjs.get("blk") in ("p1", "p2"))
                    and (cfg.name_he in (sjs.get("perf") or ""))
                )
                if not is_composer_primary:
                    pref_vid = prefer_vids.get(raw_title)
                    if pref_vid and pref_vid in available_vids_by_title[raw_title] and vid != pref_vid:
                        continue
                    if raw_title in seen_titles:
                        continue
            seen_titles.add(raw_title)
            seen_vids.add(vid)
            picked.append((entry, sjs))

        picked, group_by_vid = _sort_and_group(picked, col)
        if limit > 0:
            picked = picked[:limit]

        total_sec = sum(_parse_dur_sec(sjs.get("dur") or "") for _, sjs in picked)
        resolved.append({
            "id": cid,
            "title": title,
            "short": short,
            "description": desc,
            "export_spotify": export_spotify,
            "youtube_playlist_id": str(col.get("youtube_playlist_id") or "").strip(),
            "spotify_playlist_url": str(col.get("spotify_playlist_url") or "").strip(),
            "items": picked,
            "groups": group_by_vid,
            "total_sec": total_sec,
            "total_dur_label": _format_total_dur(total_sec),
            "chapter_prefix": str(col.get("chapter_prefix") or "").strip(),
            "main_block": str(col.get("main_block") or "").strip(),
        })

    return resolved


def _format_collection_yt_title(col: dict[str, Any], cfg: ComposerConfig) -> str:
    title = str(col["title"]).strip()
    if cfg.name_he and cfg.name_he not in title:
        return f"{cfg.name_he} - {title}"
    return title


def _render_collection_create_js(
    col: dict[str, Any],
    cfg: ComposerConfig,
) -> str:
    tv_vids = {
        sjs["vid"]
        for _, sjs in col["items"]
        if sjs.get("blk") == "tv" and sjs.get("vid")
    }
    video_ids = [
        sjs["vid"]
        for _, sjs in col["items"]
        if not (sjs.get("blk") != "tv" and (sjs.get("start") or sjs.get("end")) and sjs["vid"] in tv_vids)
    ]
    fn_name = "createCollection_" + re.sub(r"[^A-Za-z0-9_]", "_", col["id"])
    full_title = _format_collection_yt_title(col, cfg)
    desc_literal = json.dumps(col["description"], ensure_ascii=False)
    title_literal = json.dumps(full_title, ensure_ascii=False)

    return f"""// ============================================================================
// יצירת פלייליסט משנה: "{full_title}" ({len(video_ids)} קטעים, ~{col['total_dur_label']})
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// ============================================================================
(async function {fn_name}() {{
  const VIDEO_IDS = {json.dumps(video_ids, ensure_ascii=False)};
  const PLAYLIST_TITLE = {title_literal};
  const PLAYLIST_DESC = {desc_literal};

  if (!window.ytcfg || typeof window.ytcfg.get !== "function") {{
    alert("שגיאה: יש להריץ את הסקריפט מתוך לשונית פתוחה של https://www.youtube.com");
    return;
  }}

  function getCookie(name) {{
    const m = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/([.$?*|{{}}()\\[\\]\\\\/+^])/g, "\\\\$1") + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : null;
  }}

  const sapisid = getCookie("SAPISID") || getCookie("__Secure-3PAPISID");
  if (!sapisid) {{
    alert("שגיאה: לא נמצא חיבור לחשבון יוטיוב. אנא התחבר ב-https://www.youtube.com ונסה שוב.");
    return;
  }}

  async function makeSapisidHash(origin) {{
    const ts = Math.floor(Date.now() / 1000);
    const input = ts + " " + sapisid + " " + origin;
    const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(input));
    const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    return "SAPISIDHASH " + ts + "_" + hex;
  }}

  async function ytPost(endpoint, bodyObj) {{
    const origin = window.location.origin;
    const auth = await makeSapisidHash(origin);
    const headers = {{
      "Content-Type": "application/json",
      "Authorization": auth,
      "X-Origin": origin,
      "X-Goog-AuthUser": String(window.ytcfg.get("SESSION_INDEX") ?? "0"),
    }};
    const visitor = window.ytcfg.get("VISITOR_DATA");
    if (visitor) headers["X-Goog-Visitor-Id"] = visitor;

    const resp = await fetch(origin + endpoint + "?prettyPrint=false", {{
      method: "POST",
      credentials: "same-origin",
      headers,
      body: JSON.stringify({{
        context: window.ytcfg.get("INNERTUBE_CONTEXT"),
        ...bodyObj
      }})
    }});
    if (!resp.ok) {{
      const txt = await resp.text();
      throw new Error("HTTP " + resp.status + ": " + txt.slice(0, 300));
    }}
    return resp.json();
  }}

  console.log("🚀 יוצר פלייליסט משנה ביוטיוב:", PLAYLIST_TITLE);
  const createRes = await ytPost("/youtubei/v1/playlist/create", {{
    title: PLAYLIST_TITLE,
    description: PLAYLIST_DESC,
    privacyStatus: "PUBLIC"
  }});

  const playlistId = createRes.playlistId;
  if (!playlistId) throw new Error("לא התקבל playlistId מיוטיוב.");

  const BATCH_SIZE = 50;
  for (let i = 0; i < VIDEO_IDS.length; i += BATCH_SIZE) {{
    const chunk = VIDEO_IDS.slice(i, i + BATCH_SIZE);
    await ytPost("/youtubei/v1/browse/edit_playlist", {{
      playlistId,
      actions: chunk.map(videoId => ({{ action: "ACTION_ADD_VIDEO", addedVideoId: videoId }}))
    }});
    console.log(`  ➕ נוספו ${{Math.min(i + BATCH_SIZE, VIDEO_IDS.length)}}/${{VIDEO_IDS.length}}`);
  }}

  const url = "https://www.youtube.com/playlist?list=" + playlistId;
  console.log("🎉 הושלם! פלייליסט חדש:", url);
  window.open(url, "_blank");
}})();
"""


def _render_sync_all_collections_js(
    resolved: list[dict[str, Any]],
    cfg: ComposerConfig,
    main_playlist: dict[str, Any] | None = None,
) -> str:
    """Generate a single idempotent browser script syncing sub-collections (and optionally main playlist)."""
    is_combined = main_playlist is not None
    fn_name = (
        ("syncEverything_" if is_combined else "syncAllCollections_")
        + re.sub(r"[^A-Za-z0-9_]", "_", cfg.slug)
    )
    storage_key = f"playlists_yt_col_ids_{cfg.slug}"
    entries: list[dict[str, Any]] = []
    if main_playlist is not None:
        entries.append({
            "id": "main",
            "title": main_playlist["title"],
            "description": main_playlist["description"],
            "playlistId": main_playlist["playlistId"],
            "videoIds": main_playlist["videoIds"],
            "protectExisting": True,
        })
    all_tv_vids = {
        sjs["vid"]
        for col in resolved
        for _, sjs in col["items"]
        if sjs.get("blk") == "tv" and sjs.get("vid")
    }
    for col in resolved:
        full_title = _format_collection_yt_title(col, cfg)
        col_vids = [
            sjs["vid"]
            for _, sjs in col["items"]
            if not (sjs.get("blk") != "tv" and (sjs.get("start") or sjs.get("end")) and sjs["vid"] in all_tv_vids)
        ]
        entries.append({
            "id": col["id"],
            "title": full_title,
            "description": col["description"],
            "playlistId": col.get("youtube_playlist_id", ""),
            "videoIds": col_vids,
        })
    composer_cfg_path = cfg.dir / "composer.json"
    if composer_cfg_path.exists():
        extra_pls = json.loads(composer_cfg_path.read_text(encoding="utf-8")).get("extra_youtube_playlists") or []
        for ex in extra_pls:
            if ex.get("id") and ex.get("title") and ex.get("videoIds"):
                entries.append({
                    "id": ex["id"],
                    "title": ex["title"],
                    "description": ex.get("description", ""),
                    "playlistId": ex.get("playlistId", "") or ex.get("youtube_playlist_id", ""),
                    "videoIds": list(ex["videoIds"]),
                })
    entries_literal = json.dumps(entries, ensure_ascii=False, indent=2)
    sub_count = len(entries) - (1 if is_combined else 0)
    header_line = (
        f"// סנכרון מלא בהדבקה אחת: הפלייליסט הראשי + כל {sub_count} פלייליסטי המשנה ({cfg.playlist_title_he})"
        if is_combined
        else f"// יצירה ועדכון אוטומטי של כל {len(entries)} פלייליסטי המשנה ({cfg.playlist_title_he}) בהדבקה אחת!"
    )
    footer_note = (
        "// הפלייליסט הראשי מוגן (לא ייווצר כפול במקרה של שגיאת רשת). אין רענון דף באמצע הריצה."
        if is_combined
        else "// 4. בסיום תקבל ב-Console אובייקט JSON עם כל המזהים (PL...) - הדבק אותו חזרה בשיחה"
    )

    return f"""// ============================================================================
{header_line}
// אידמפוטנטי: פלייליסט שכבר קיים לא ישוכפל - אם הוא מעודכן הוא יידלג (0 כתיבות),
// ואם השתנו שירים או כותרת הוא יעודכן במקום לסדר המדויק ויאומת מול יוטיוב!
//
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
{footer_note}
// ============================================================================
(async function {fn_name}() {{
  const COLLECTIONS = {entries_literal};
  const STORAGE_KEY = {json.dumps(storage_key, ensure_ascii=False)};

  if (!window.ytcfg || typeof window.ytcfg.get !== "function") {{
    alert("שגיאה: יש להריץ את הסקריפט מתוך לשונית פתוחה של https://www.youtube.com");
    return;
  }}

  function getCookie(name) {{
    const m = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/([.$?*|{{}}()\\[\\]\\\\/+^])/g, "\\\\$1") + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : null;
  }}

  const sapisid = getCookie("SAPISID") || getCookie("__Secure-3PAPISID");
  if (!sapisid) {{
    alert("שגיאה: לא נמצא חיבור לחשבון יוטיוב. אנא התחבר ב-https://www.youtube.com ונסה שוב.");
    return;
  }}

  async function makeSapisidHash(origin) {{
    const ts = Math.floor(Date.now() / 1000);
    const input = ts + " " + sapisid + " " + origin;
    const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(input));
    const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    return "SAPISIDHASH " + ts + "_" + hex;
  }}

  async function ytPost(endpoint, bodyObj) {{
    const origin = window.location.origin;
    const auth = await makeSapisidHash(origin);
    const headers = {{
      "Content-Type": "application/json",
      "Authorization": auth,
      "X-Origin": origin,
      "X-Goog-AuthUser": String(window.ytcfg.get("SESSION_INDEX") ?? "0"),
    }};
    const visitor = window.ytcfg.get("VISITOR_DATA");
    if (visitor) headers["X-Goog-Visitor-Id"] = visitor;
    const resp = await fetch(origin + endpoint + "?prettyPrint=false", {{
      method: "POST",
      credentials: "same-origin",
      headers,
      body: JSON.stringify({{ context: window.ytcfg.get("INNERTUBE_CONTEXT"), ...bodyObj }})
    }});
    if (!resp.ok) {{
      const txt = await resp.text();
      throw new Error("HTTP " + resp.status + ": " + txt.slice(0, 300));
    }}
    return resp.json();
  }}

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  function loadStoredIds() {{
    try {{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{{}}") || {{}}; }}
    catch (e) {{ return {{}}; }}
  }}
  function saveStoredIds(map) {{
    try {{ localStorage.setItem(STORAGE_KEY, JSON.stringify(map)); }} catch (e) {{}}
  }}

  function findSetVideoId(node, depth = 0) {{
    if (!node || typeof node !== "object" || depth > 22) return null;
    if (typeof node.setVideoId === "string" && node.setVideoId) return node.setVideoId;
    if (Array.isArray(node)) {{
      for (const el of node) {{ const f = findSetVideoId(el, depth + 1); if (f) return f; }}
      return null;
    }}
    for (const k of Object.keys(node)) {{ const f = findSetVideoId(node[k], depth + 1); if (f) return f; }}
    return null;
  }}

  function findWatchVideoId(node, depth = 0) {{
    if (!node || typeof node !== "object" || depth > 10) return null;
    if (node.watchEndpoint && typeof node.watchEndpoint.videoId === "string" && node.watchEndpoint.videoId) {{
      return node.watchEndpoint.videoId;
    }}
    if (Array.isArray(node)) {{
      for (const el of node) {{ const f = findWatchVideoId(el, depth + 1); if (f) return f; }}
      return null;
    }}
    for (const k of Object.keys(node)) {{
      if (k === "menuButton") continue;
      const f = findWatchVideoId(node[k], depth + 1); if (f) return f;
    }}
    return null;
  }}

  function nodeBelongsToPlaylist(node, plId, depth = 0) {{
    if (!node || typeof node !== "object" || depth > 14) return false;
    if (node.playlistId === plId) return true;
    if (Array.isArray(node)) return node.some(el => nodeBelongsToPlaylist(el, plId, depth + 1));
    for (const k of Object.keys(node)) {{ if (nodeBelongsToPlaylist(node[k], plId, depth + 1)) return true; }}
    return false;
  }}

  function findContinuationTokens(node, tokensOut, seenTokens, depth = 0) {{
    if (!node || typeof node !== "object" || depth > 16) return;
    if (node.continuationCommand && typeof node.continuationCommand.token === "string") {{
      const tok = node.continuationCommand.token;
      if (tok && tok.startsWith("4qmF") && !seenTokens.has(tok)) {{ seenTokens.add(tok); tokensOut.push(tok); }}
    }}
    if (node.nextContinuationData && typeof node.nextContinuationData.continuation === "string") {{
      const tok = node.nextContinuationData.continuation;
      if (tok && !seenTokens.has(tok)) {{ seenTokens.add(tok); tokensOut.push(tok); }}
    }}
    if (Array.isArray(node)) {{
      for (const el of node) findContinuationTokens(el, tokensOut, seenTokens, depth + 1);
      return;
    }}
    for (const k of Object.keys(node)) findContinuationTokens(node[k], tokensOut, seenTokens, depth + 1);
  }}

  function extractVideosAndContinuation(obj, plId, itemsOut, tokensOut, seenTokens) {{
    if (!obj || typeof obj !== "object") return;
    if (Array.isArray(obj)) {{
      for (const el of obj) extractVideosAndContinuation(el, plId, itemsOut, tokensOut, seenTokens);
      return;
    }}
    if (obj.reelShelfRenderer || obj.shelfRenderer || obj.horizontalCardListRenderer) return;
    if (obj.playlistVideoRenderer) {{
      const r = obj.playlistVideoRenderer;
      const svid = r.setVideoId || findSetVideoId(r) || null;
      if ((r.videoId || svid) && (svid || nodeBelongsToPlaylist(r, plId))) {{
        itemsOut.push({{ videoId: r.videoId || null, setVideoId: svid }});
      }}
      return;
    }}
    if (obj.lockupViewModel) {{
      const lv = obj.lockupViewModel;
      const vid = lv.contentId || findWatchVideoId(lv);
      const svid = findSetVideoId(lv);
      const isVidType = lv.contentType === "LOCKUP_CONTENT_TYPE_VIDEO" || !lv.contentType;
      if (((vid && isVidType) || svid) && (svid || nodeBelongsToPlaylist(lv, plId))) {{
        itemsOut.push({{ videoId: vid || null, setVideoId: svid }});
      }}
      return;
    }}
    if (obj.continuationItemRenderer || obj.continuationItemViewModel) {{
      findContinuationTokens(obj, tokensOut, seenTokens);
      return;
    }}
    if (obj.continuations && Array.isArray(obj.continuations)) {{
      findContinuationTokens(obj.continuations, tokensOut, seenTokens);
    }}
    for (const k of Object.keys(obj)) extractVideosAndContinuation(obj[k], plId, itemsOut, tokensOut, seenTokens);
  }}

  function getFirstSectionRoot(browseData) {{
    const sc = browseData?.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents;
    return (Array.isArray(sc) && sc.length > 0) ? sc[0] : browseData;
  }}

  async function fetchPlaylistItems(plId) {{
    const items = [];
    const tokens = [];
    const seenTokens = new Set();
    const first = await ytPost("/youtubei/v1/browse", {{ browseId: "VL" + plId, params: "wgYCCAA=" }});
    const curTitle = (
      first?.metadata?.playlistMetadataRenderer?.title ||
      first?.header?.playlistHeaderRenderer?.title?.simpleText ||
      (first?.header?.playlistHeaderRenderer?.title?.runs || []).map(r => r.text).join("") ||
      ""
    ).trim();
    extractVideosAndContinuation(getFirstSectionRoot(first), plId, items, tokens, seenTokens);
    while (tokens.length > 0) {{
      const next = await ytPost("/youtubei/v1/browse", {{ continuation: tokens.shift() }});
      extractVideosAndContinuation(next, plId, items, tokens, seenTokens);
    }}
    return {{ items, curTitle }};
  }}

  function findLibraryTitleToId(node, mapOut, depth = 0) {{
    if (!node || typeof node !== "object" || depth > 18) return;
    if (node.playlistRenderer && node.playlistRenderer.playlistId) {{
      const title = node.playlistRenderer.title?.simpleText || (node.playlistRenderer.title?.runs || []).map(r => r.text).join("");
      if (title && !mapOut[title]) mapOut[title] = node.playlistRenderer.playlistId;
    }}
    if (node.gridPlaylistRenderer && node.gridPlaylistRenderer.playlistId) {{
      const title = node.gridPlaylistRenderer.title?.simpleText || (node.gridPlaylistRenderer.title?.runs || []).map(r => r.text).join("");
      if (title && !mapOut[title]) mapOut[title] = node.gridPlaylistRenderer.playlistId;
    }}
    if (node.lockupViewModel && node.lockupViewModel.contentType === "LOCKUP_CONTENT_TYPE_PLAYLIST" && node.lockupViewModel.contentId) {{
      const title = node.lockupViewModel.metadata?.lockupMetadataViewModel?.title?.content || "";
      if (title && !mapOut[title]) mapOut[title] = node.lockupViewModel.contentId;
    }}
    if (Array.isArray(node)) {{
      for (const el of node) findLibraryTitleToId(el, mapOut, depth + 1);
      return;
    }}
    for (const k of Object.keys(node)) findLibraryTitleToId(node[k], mapOut, depth + 1);
  }}

  async function discoverLibraryPlaylists() {{
    const map = {{}};
    for (const browseId of ["FEplaylist_aggregation", "FElibrary"]) {{
      try {{
        const data = await ytPost("/youtubei/v1/browse", {{ browseId }});
        findLibraryTitleToId(data, map);
      }} catch (e) {{}}
    }}
    return map;
  }}

  async function addVideosInBatches(plId, videoIds) {{
    const BATCH = 50;
    for (let i = 0; i < videoIds.length; i += BATCH) {{
      const chunk = videoIds.slice(i, i + BATCH);
      await ytPost("/youtubei/v1/browse/edit_playlist", {{
        playlistId: plId,
        actions: chunk.map(videoId => ({{ action: "ACTION_ADD_VIDEO", addedVideoId: videoId }}))
      }});
      await sleep(300);
    }}
  }}

  async function clearPlaylist(plId, items) {{
    const actions = [];
    const seenVid = new Set();
    for (const it of items) {{
      if (it.setVideoId) actions.push({{ action: "ACTION_REMOVE_VIDEO", setVideoId: it.setVideoId }});
      else if (it.videoId && !seenVid.has(it.videoId)) {{
        seenVid.add(it.videoId);
        actions.push({{ action: "ACTION_REMOVE_VIDEO_BY_VIDEO_ID", removedVideoId: it.videoId }});
      }}
    }}
    const BATCH = 50;
    for (let i = 0; i < actions.length; i += BATCH) {{
      const batch = actions.slice(i, i + BATCH);
      try {{
        await ytPost("/youtubei/v1/browse/edit_playlist", {{ playlistId: plId, actions: batch }});
      }} catch (err) {{
        for (const act of batch) {{
          try {{ await ytPost("/youtubei/v1/browse/edit_playlist", {{ playlistId: plId, actions: [act] }}); }}
          catch (e) {{}}
          await sleep(120);
        }}
      }}
      await sleep(250);
    }}
  }}

  console.log(`🚀 מסנכרן ${{COLLECTIONS.length}} פלייליסטי משנה ביוטיוב...`);
  const stored = loadStoredIds();
  const byTitle = await discoverLibraryPlaylists();
  const resultIds = {{}};
  const summary = [];

  for (let idx = 0; idx < COLLECTIONS.length; idx++) {{
    const col = COLLECTIONS[idx];
    const label = `[${{idx + 1}}/${{COLLECTIONS.length}}] ${{col.title}}`;
    let plId = col.playlistId || stored[col.id] || byTitle[col.title] || "";
    let status = "";

    try {{
      if (plId) {{
        // Check if playlist still exists & inspect current items
        let curItems = null;
        let curTitle = "";
        try {{
          const fetched = await fetchPlaylistItems(plId);
          curItems = fetched.items;
          curTitle = fetched.curTitle;
        }} catch (e) {{
          if (col.protectExisting) {{
            throw new Error("לא ניתן לקרוא את הפלייליסט הקיים " + plId + " (מדלג כדי למנוע שכפול): " + e.message);
          }}
          console.warn(`⚠️ ${{label}}: מזהה ${{plId}} לא נגיש, יוצר מחדש...`);
          plId = "";
        }}
        if (plId && curItems !== null) {{
          const curIds = curItems.map(x => x.videoId || "");
          const isExact = (curIds.length === col.videoIds.length) && curIds.every((v, i) => v === col.videoIds[i]);
          const needsRename = curTitle !== col.title;
          if (isExact && !needsRename) {{
            status = `ללא שינוי (${{col.videoIds.length}})`;
            console.log(`✅ ${{label}} - ${{status}}`);
          }} else if (isExact && needsRename) {{
            await ytPost("/youtubei/v1/browse/edit_playlist", {{
              playlistId: plId,
              actions: [
                {{ action: "ACTION_SET_PLAYLIST_NAME", playlistName: col.title }},
                {{ action: "ACTION_SET_PLAYLIST_DESCRIPTION", playlistDescription: col.description }},
              ]
            }});
            status = `שם עודכן (${{col.videoIds.length}})`;
            console.log(`🏷️ ${{label}} - ${{status}} (מ-"${{curTitle || "לא ידוע"}}")`);
          }} else {{
            console.log(`🔄 ${{label}}: מעדכן (${{curIds.length}} → ${{col.videoIds.length}})...`);
            try {{
              await ytPost("/youtubei/v1/browse/edit_playlist", {{
                playlistId: plId,
                actions: [
                  {{ action: "ACTION_SET_PLAYLIST_NAME", playlistName: col.title }},
                  {{ action: "ACTION_SET_PLAYLIST_DESCRIPTION", playlistDescription: col.description }},
                  {{ action: "ACTION_SET_PLAYLIST_PRIVACY", playlistPrivacy: "PUBLIC" }},
                ]
              }});
            }} catch (e) {{}}
            if (curItems.length > 0) {{
              await clearPlaylist(plId, curItems);
              if (curItems.length > 100) await sleep(1000);
            }}
            await addVideosInBatches(plId, col.videoIds);
            if (col.videoIds.length > 100) await sleep(1200);
            let after = (await fetchPlaylistItems(plId)).items;
            let afterIds = after.map(x => x.videoId || "");
            let ok = afterIds.length === col.videoIds.length && afterIds.every((v, i) => v === col.videoIds[i]);
            if (!ok) {{
              const afterSet = new Set(afterIds);
              const missing = col.videoIds.filter(v => !afterSet.has(v));
              if (missing.length > 0 && missing.length <= 40) {{
                console.log(`🔧 ${{label}}: מנסה להוסיף שוב ${{missing.length}} סרטונים חסרים...`);
                for (const vid of missing) {{
                  try {{
                    await ytPost("/youtubei/v1/browse/edit_playlist", {{
                      playlistId: plId,
                      actions: [{{ action: "ACTION_ADD_VIDEO", addedVideoId: vid }}]
                    }});
                  }} catch (err) {{
                    console.error(`  ❌ יוטיוב דחה את ${{vid}}:`, err.message);
                  }}
                  await sleep(250);
                }}
                await sleep(1000);
                after = (await fetchPlaylistItems(plId)).items;
                afterIds = after.map(x => x.videoId || "");
                ok = afterIds.length === col.videoIds.length && afterIds.every((v, i) => v === col.videoIds[i]);
              }}
              if (!ok) {{
                const finalSet = new Set(afterIds);
                const stillMissing = col.videoIds.filter(v => !finalSet.has(v));
                if (stillMissing.length > 0) {{
                  console.warn(`⚠️ ${{label}} - סרטונים חסרים:`, stillMissing);
                }}
              }}
            }}
            status = ok ? `עודכן ואומת (${{afterIds.length}})` : `עודכן (${{afterIds.length}}/${{col.videoIds.length}})`;
            console.log(`${{ok ? "✅" : "⚠️"}} ${{label}} - ${{status}}`);
          }}
        }}
      }}

      if (!plId) {{
        console.log(`🆕 ${{label}}: יוצר פלייליסט חדש (${{col.videoIds.length}} קטעים)...`);
        const createRes = await ytPost("/youtubei/v1/playlist/create", {{
          title: col.title,
          description: col.description,
          privacyStatus: "PUBLIC"
        }});
        plId = createRes.playlistId;
        if (!plId) throw new Error("לא התקבל playlistId מיוטיוב");
        stored[col.id] = plId;
        saveStoredIds(stored);
        await addVideosInBatches(plId, col.videoIds);
        status = `נוצר חדש (${{col.videoIds.length}})`;
        console.log(`✅ ${{label}} - ${{status}}`);
      }} else {{
        stored[col.id] = plId;
        saveStoredIds(stored);
      }}

      resultIds[col.id] = plId;
      summary.push({{ id: col.id, title: col.title, status, url: "https://www.youtube.com/playlist?list=" + plId }});
    }} catch (err) {{
      console.error(`❌ ${{label}}: שגיאה:`, err);
      summary.push({{ id: col.id, title: col.title, status: "שגיאה: " + err.message, url: "" }});
    }}
    await sleep(400);
  }}

  console.table(summary);
  console.log("📋 העתק את הבלוק הזה והדבק בשיחה כדי לשמור את כל המזהים קבוע ב-composer.json ובאתר:");
  console.log(JSON.stringify(resultIds, null, 2));
}})();
"""


def export_collections(
    matched_entries: list[dict[str, Any]],
    songs_js: list[dict[str, Any]],
    cfg: ComposerConfig,
) -> tuple[list[dict[str, Any]], list[Path]]:
    """Resolve collections, write scripts/CSVs/README, and return UI payload."""
    resolved = resolve_collections(matched_entries, songs_js, cfg)
    if not resolved:
        return [], []

    out_dir = cfg.dir / "collections"
    out_dir.mkdir(parents=True, exist_ok=True)
    sp_map = _load_spotify_matches(cfg)
    composer_cfg_path = cfg.dir / "composer.json"
    extra_pls: list[dict[str, Any]] = []
    if composer_cfg_path.exists():
        extra_pls = list(json.loads(composer_cfg_path.read_text(encoding="utf-8")).get("extra_youtube_playlists") or [])
    extra_by_col: dict[str, dict[str, Any]] = {}
    for ex in extra_pls:
        target_cid = str(ex.get("attach_to_collection") or "").strip()
        ex_yt = str(ex.get("youtube_playlist_id") or ex.get("playlistId") or "").strip()
        ex_vids = ex.get("videoIds") or []
        if target_cid and ex_yt:
            extra_by_col[target_cid] = {
                "yt_id": ex_yt,
                "label": str(ex.get("site_label") or ex.get("title") or "פלייליסט נוסף").strip(),
                "count": len(ex_vids),
            }

    generated: list[Path] = []
    client_payload: list[dict[str, Any]] = []
    readme_lines = [
        f"# פלייליסטי משנה - {cfg.playlist_title_he}",
        "",
        "קובצי ייצוא אוטומטיים לכל אוסף (יוטיוב + ספוטיפיי/Soundiiz), נוצרים אוטומטית על ידי `python3 -I scripts/cli.py build --all` מתוך ההגדרות ב־`composer.json`.",
        "",
        "> **סנכרון מלא בהדבקה אחת (ראשי + כל פלייליסטי המשנה):**",
        "> [`../sync_everything_in_browser.js`](../sync_everything_in_browser.js)",
        "",
        "| # | אוסף | סרטונים ביוטיוב | משך | ספוטיפיי (ISRC) | סקריפט YouTube | CSV לספוטיפיי |",
        "|---|---|---|---|---|---|---|",
    ]

    if cfg.youtube_playlist_id:
        tv_vids_main = {sjs["vid"] for sjs in songs_js if sjs.get("blk") == "tv" and sjs.get("vid")}
        main_spec = {
            "title": cfg.playlist_title_he,
            "description": cfg.playlist_description_he,
            "playlistId": cfg.youtube_playlist_id,
            "videoIds": list(dict.fromkeys(
                sjs["vid"]
                for sjs in songs_js
                if sjs.get("vid")
                and not (sjs.get("blk") != "tv" and (sjs.get("start") or sjs.get("end")) and sjs["vid"] in tv_vids_main)
            )),
        }
        sync_everything_path = cfg.dir / "sync_everything_in_browser.js"
        sync_everything_path.write_text(
            _render_sync_all_collections_js(resolved, cfg, main_playlist=main_spec),
            encoding="utf-8",
        )
        generated.append(sync_everything_path)

    for idx, col in enumerate(resolved, 1):
        cid = col["id"]
        js_path = out_dir / f"create_{cid}.js"
        js_path.write_text(_render_collection_create_js(col, cfg), encoding="utf-8")
        generated.append(js_path)

        sp_rows: list[dict[str, str]] = []
        if col["export_spotify"]:
            for entry, sjs in col["items"]:
                title_key = (sjs.get("raw_title") or entry.get("title") or "").strip()
                perf_key = (sjs.get("perf") or "").strip()
                rec = sp_map.get((title_key, perf_key))
                if rec:
                    sp_rows.append(rec)
            csv_path = out_dir / f"{cid}_spotify.csv"
            with open(csv_path, "w", encoding="utf-8-sig", newline="") as f:
                writer = csv.DictWriter(f, fieldnames=["title", "artist", "album", "isrc"])
                writer.writeheader()
                for r in sp_rows:
                    writer.writerow(r)
            generated.append(csv_path)
            sp_cell = f"`{len(sp_rows)}`"
            csv_cell = f"[`{cid}_spotify.csv`](./{cid}_spotify.csv)"
        else:
            sp_cell = "-"
            csv_cell = "יוטיוב בלבד"

        yt_pl_id = col.get("youtube_playlist_id", "")
        sp_pl_url = col.get("spotify_playlist_url", "")
        yt_cell = (
            f"[YouTube ↗](https://www.youtube.com/playlist?list={yt_pl_id}) · [`create_{cid}.js`](./create_{cid}.js)"
            if yt_pl_id
            else f"[`create_{cid}.js`](./create_{cid}.js)"
        )
        if col["export_spotify"] and sp_pl_url:
            csv_cell = f"[Spotify ↗]({sp_pl_url}) · [`{cid}_spotify.csv`](./{cid}_spotify.csv)"
        readme_lines.append(
            f"| {idx} | **{col['title']}** | `{len(col['items'])}` | {col['total_dur_label']} | {sp_cell} | "
            f"{yt_cell} | {csv_cell} |"
        )

        # Compact client payload for player.js
        payload_item: dict[str, Any] = {
            "id": cid,
            "title": col["title"],
            "short": col["short"],
            "desc": col["description"],
            "dur": col["total_dur_label"],
            "vids": [sjs["vid"] for _, sjs in col["items"]],
        }
        if yt_pl_id:
            payload_item["yt_id"] = yt_pl_id
        if sp_pl_url:
            payload_item["sp_url"] = sp_pl_url
        if col["groups"]:
            payload_item["groups"] = col["groups"]
        if col.get("chapter_prefix"):
            payload_item["ch_prefix"] = col["chapter_prefix"]
        if col.get("main_block"):
            payload_item["main_blk"] = col["main_block"]
        if cid in extra_by_col:
            payload_item["extra_yt"] = extra_by_col[cid]
        client_payload.append(payload_item)

    for extra_idx, ex in enumerate(extra_pls, len(resolved) + 1):
        ex_yt = str(ex.get("youtube_playlist_id") or ex.get("playlistId") or "").strip()
        ex_title = str(ex.get("title") or "").strip()
        ex_vids = ex.get("videoIds") or []
        if ex_yt and ex_title:
            readme_lines.append(
                f"| {extra_idx} | **{ex_title}** | `{len(ex_vids)}` | - | - | "
                f"[YouTube ↗](https://www.youtube.com/playlist?list={ex_yt}) | יוטיוב בלבד |"
            )

    readme_path = out_dir / "README.md"
    readme_path.write_text("\n".join(readme_lines) + "\n", encoding="utf-8")
    generated.append(readme_path)

    return client_payload, generated
