"""Shared static site, playlist export, and YouTube sync script generator."""

from __future__ import annotations

import csv
import hashlib
import html
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import quote

from core.artists import (
    clean_artist_name,
    clean_display_album,
    normalize_performers_list,
)
from core.collections import export_collections
from core.config import (
    ASSETS_DIR,
    REPO_ROOT,
    ComposerConfig,
    list_enabled_slugs,
    load_composer,
    load_overrides,
    load_registry,
)
from core.hebrew import get_decade, parse_duration_seconds

GENERIC_ARCHIVE_ROLE_LABELS: dict[str, str] = {
    "words_and_music": "מילים ולחן",
    "music_only": "לחן בלבד",
    "words_only": "מילים בלבד",
    "translation": "תרגום",
    "performance_only": "ביצוע בלבד",
}


def _is_non_song_clip(entry: dict[str, Any], tv_album_group: str) -> bool:
    if entry.get("album_group") == tv_album_group:
        return True
    sv = entry.get("selected_video") or {}
    txt = f"{sv.get('matched_performer', '')} {sv.get('video_title', '')}"
    return any(w in txt for w in ("ראיון", "פרודיה", "סקיצה נדירה", "חזרה,", "הקדמה לשיר"))


def validate_and_normalize_playlist(data: dict[str, Any], cfg: ComposerConfig) -> bool:
    """Normalize tiers, recompute version indices, dual_role, chrono indices, and stats."""
    playlist = data.get("playlist", [])
    tier_norm = {
        "1_naomi_album": ("1_album_naomi", f"1. אלבום של {cfg.name_he}"),
        "5_cover_version": ("5_cover", "5. ביצוע מחודש / קאבר"),
        "6_no_youtube": ("6_not_found", "6. לא נמצא סרטון תואם"),
    }
    canonical_tier_labels = {
        "5_cover": "5. ביצוע מחודש / קאבר",
    }
    valid_matched_tiers = {
        "1_album_naomi",
        "1_album_creator",
        "2_album_original",
        "3_naomi_performance",
        "3_creator_performance",
        "4_original_performance",
        "5_cover",
    }
    creator_perf_tiers = set(cfg.creator_performance_tiers)
    tv_grp = cfg.tv_album_group

    changed = False
    matched_entries: list[dict[str, Any]] = []
    unmatched_entries: list[dict[str, Any]] = []
    seen_primary_vids: dict[str, int] = {}
    by_title: dict[str, list[dict[str, Any]]] = {}

    for item in playlist:
        for yk in ("year", "song_year", "recording_year"):
            if str(item.get(yk, "")) == "2099":
                item[yk] = ""
                changed = True
        sel_pre = item.get("selected_video")
        if sel_pre and sel_pre.get("video_id"):
            if "recording_year" in item:
                rec_y = str(item.get("recording_year") or "").strip()
                if str(item.get("year") or "").strip() != rec_y:
                    item["year"] = rec_y
                    changed = True
            elif item.get("year"):
                item["recording_year"] = str(item["year"]).strip()
                changed = True
        else:
            if "song_year" in item:
                sy_y = str(item.get("song_year") or "").strip()
                if str(item.get("year") or "").strip() != sy_y:
                    item["year"] = sy_y
                    changed = True
            elif item.get("year"):
                item["song_year"] = str(item["year"]).strip()
                changed = True
        ag_val = str(item.get("album_group", "") or "").strip()
        if ag_val.startswith(f"ביצוע {cfg.name_he} (אחרי האלבום:") or ag_val == f"סינגל / ביצוע בודד (ביצוע {cfg.name_he})":
            item["album_group"] = "סינגל / ביצוע בודד"
            changed = True
        if "catalog_performers" in item:
            norm_cp = normalize_performers_list(item.get("catalog_performers", []))
            if norm_cp != item.get("catalog_performers", []):
                item["catalog_performers"] = norm_cp
                changed = True
        t = item.get("tier", "")
        if t in tier_norm:
            item["tier"], item["tier_label"] = tier_norm[t]
            changed = True
        if item.get("tier") in canonical_tier_labels and item.get("tier_label") != canonical_tier_labels[item["tier"]]:
            item["tier_label"] = canonical_tier_labels[item["tier"]]
            changed = True
        sel = item.get("selected_video")
        if sel and sel.get("video_id"):
            st = sel.get("tier", "")
            if st in tier_norm:
                sel["tier"], sel["tier_label"] = tier_norm[st]
                changed = True
            if sel.get("tier") in canonical_tier_labels and sel.get("tier_label") != canonical_tier_labels[sel["tier"]]:
                sel["tier_label"] = canonical_tier_labels[sel["tier"]]
                changed = True
            matched_entries.append(item)
            by_title.setdefault(item["title"], []).append(item)
        else:
            if item.get("tier") != "6_not_found":
                item["tier"] = "6_not_found"
                item["tier_label"] = "6. לא נמצא סרטון תואם"
                changed = True
            unmatched_entries.append(item)

    for _title, group in by_title.items():
        total_v = len(group)
        orig_idx = 0
        if total_v > 1:
            explicit_orig = [idx_g for idx_g, x in enumerate(group) if x.get("is_true_original")]
            if explicit_orig:
                orig_idx = explicit_orig[0]
            else:
                candidates = [
                    (
                        int(yr_cand)
                        if (yr_cand := str(x.get("recording_year") if "recording_year" in x else x.get("year", "")).strip()).isdigit()
                        else 9999,
                        0 if x.get("tier") != "5_cover" else 1,
                        idx_g,
                    )
                    for idx_g, x in enumerate(group)
                    if not _is_non_song_clip(x, tv_grp)
                ]
                if candidates:
                    orig_idx = min(candidates)[2]

        for idx_in_group, it in enumerate(group):
            if it.get("ver_idx") != idx_in_group + 1:
                it["ver_idx"] = idx_in_group + 1
                changed = True
            if it.get("ver_total") != total_v:
                it["ver_total"] = total_v
                changed = True
            if total_v == 1:
                if "dual_role" in it:
                    del it["dual_role"]
                    changed = True
            else:
                if idx_in_group == orig_idx:
                    new_role = "original_performance"
                elif it.get("tier") in creator_perf_tiers:
                    new_role = "naomi_performance" if "naomi" in str(it.get("tier", "")) else "creator_performance"
                else:
                    new_role = "additional_performance"
                if it.get("dual_role") != new_role:
                    it["dual_role"] = new_role
                    changed = True

    ordered = matched_entries + unmatched_entries
    for i, it in enumerate(ordered, 1):
        if it.get("index") != i:
            it["index"] = i
            changed = True

    def _chrono_sort_key(it: dict[str, Any]):
        ry_s = str(it.get("recording_year") if "recording_year" in it else it.get("year", "") or "").strip()
        sy_s = str(it.get("song_year", "") or "").strip()
        ry_num = int(ry_s) if (ry_s.isdigit() and int(ry_s) < 2099) else 9999
        sy_num = int(sy_s) if (sy_s.isdigit() and int(sy_s) < 2099) else 9999
        prev_c = it.get("chrono_index")
        prev_c_num = int(prev_c) if isinstance(prev_c, int) else 999999
        return (ry_num, sy_num, prev_c_num, it["index"])

    for c_idx, it in enumerate(sorted(matched_entries, key=_chrono_sort_key), 1):
        if it.get("chrono_index") != c_idx:
            it["chrono_index"] = c_idx
            changed = True

    errors = []
    bad_ids = set((load_overrides(cfg.slug).get("bad_video_ids") or {}).keys())
    for it in matched_entries:
        vid = it["selected_video"]["video_id"]
        if vid in bad_ids:
            errors.append(f"Blacklisted video_id {vid} selected at #{it['index']} ({it['title']})")
        if vid in seen_primary_vids:
            errors.append(f"Duplicate primary video_id {vid} at #{it['index']} and #{seen_primary_vids[vid]}")
        seen_primary_vids[vid] = it["index"]
        if it.get("tier") not in valid_matched_tiers:
            errors.append(f"Invalid tier '{it.get('tier')}' at #{it['index']} ({it['title']})")
        for a in it.get("alternative_videos", []):
            if a.get("video_id") == vid:
                errors.append(f"Self-referencing backup video_id {vid} at #{it['index']}")

    if errors:
        print(f"⚠️ אזהרות שלמות נתונים ({cfg.slug}):")
        for e in errors:
            print("  -", e)
    else:
        print(f"✔ בדיקת שלמות נתונים עברה בהצלחה ({cfg.slug}: {len(matched_entries)} סרטונים ייחודיים, 0 שגיאות).")

    data["playlist"] = ordered
    stats = data.setdefault("stats", {})
    non_tv_matched = [it for it in matched_entries if it.get("album_group") != cfg.tv_album_group]
    matched_songs_cnt = len({it["title"] for it in non_tv_matched})
    total_songs_cnt = len({it["title"] for it in (non_tv_matched + unmatched_entries)})
    by_tier_map: dict[str, int] = {}
    tier_breakdown_map: dict[str, int] = {}
    for it in ordered:
        tl = it.get("tier_label", "")
        tk = it.get("tier", "")
        if tl:
            by_tier_map[tl] = by_tier_map.get(tl, 0) + 1
        if tk:
            tier_breakdown_map[tk] = tier_breakdown_map.get(tk, 0) + 1

    if (
        stats.get("matched_videos") != len(matched_entries)
        or stats.get("matched_songs") != matched_songs_cnt
        or stats.get("unmatched_songs") != len(unmatched_entries)
        or stats.get("total_songs") != total_songs_cnt
        or stats.get("total_playlist_entries") != len(ordered)
        or stats.get("by_tier") != by_tier_map
        or stats.get("tier_breakdown") != tier_breakdown_map
    ):
        changed = True
    stats["total_songs"] = total_songs_cnt
    stats["total_catalog_songs"] = total_songs_cnt
    stats["matched_songs"] = matched_songs_cnt
    stats["unmatched_songs"] = len(unmatched_entries)
    stats["total_playlist_videos"] = len(matched_entries)
    stats["total_videos"] = len(matched_entries)
    stats["matched_videos"] = len(matched_entries)
    stats["total_playlist_entries"] = len(ordered)
    stats["by_tier"] = by_tier_map
    stats["tier_breakdown"] = tier_breakdown_map
    return changed


def _format_performer_display(perf: str, detail: str) -> str:
    """Combine canonical performer name with optional contextual detail for human exports."""
    p = str(perf or "").strip()
    d = str(detail or "").strip()
    return f"{p} ({d})" if (p and d) else p


def sync_all_secondary_exports(data: dict[str, Any], cfg: ComposerConfig) -> list[Path]:
    """Generate and sync secondary export artifacts (CSV, MD, M3U8, streaming CSV, Wayback URLs)."""
    playlist = data["playlist"]
    matched = [x for x in playlist if x.get("selected_video")]
    csv_path = cfg.playlist_csv
    md_path = cfg.playlist_md
    stream_csv_path = cfg.streaming_import_csv
    m3u8_path = cfg.stream_m3u8
    wayback_path = cfg.wayback_txt

    fieldnames = [
        "index", "chrono_index", "canonical_layer", "canonical_score", "title",
        "year", "song_year", "recording_year", "year_source",
        "role_category", "role_label_heb", "co_creators_heb", "lyricist", "composer",
        "translator", "tier", "tier_label", "matched_performer", "matched_album",
        "album_group", "album_track_number", "video_id", "video_url",
        "video_title", "channel", "duration", "views", "opening_line", "nli_url",
    ]
    with open(csv_path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        for item in playlist:
            sel = item.get("selected_video") or {}
            nli_url = next(
                (
                    lk.get("url", "")
                    for lk in item.get("archive_links", [])
                    if str(lk.get("source", "")) == "nli" and lk.get("url")
                ),
                next(
                    (
                        lk.get("url", "")
                        for lk in item.get("archive_links", [])
                        if str(lk.get("source", "")).startswith("nli") and lk.get("url")
                    ),
                    "",
                ),
            )
            yr_raw = item.get("year", "")
            yr_csv = yr_raw if (yr_raw and str(yr_raw) != "2099") else ""
            sy_raw = item.get("song_year", "")
            sy_csv = sy_raw if (sy_raw and str(sy_raw) != "2099") else ""
            ry_raw = item.get("recording_year", "")
            ry_csv = ry_raw if (ry_raw and str(ry_raw) != "2099") else ""
            w.writerow({
                "index": item.get("index", ""),
                "chrono_index": item.get("chrono_index", ""),
                "canonical_layer": item.get("canonical_layer", ""),
                "canonical_score": item.get("canonical_score", ""),
                "title": item.get("title", ""),
                "year": yr_csv,
                "song_year": sy_csv,
                "recording_year": ry_csv,
                "year_source": item.get("year_source", ""),
                "role_category": item.get("role_category", ""),
                "role_label_heb": item.get("role_label_heb", ""),
                "co_creators_heb": item.get("co_creators_heb", ""),
                "lyricist": item.get("lyricist", ""),
                "composer": item.get("composer", ""),
                "translator": item.get("translator", ""),
                "tier": item.get("tier", ""),
                "tier_label": item.get("tier_label", ""),
                "matched_performer": _format_performer_display(
                    sel.get("matched_performer") or item.get("matched_performer", ""),
                    sel.get("performer_detail", ""),
                ),
                "matched_album": sel.get("matched_album", ""),
                "album_group": item.get("album_group", ""),
                "album_track_number": item.get("album_track_number", ""),
                "video_id": sel.get("video_id", ""),
                "video_url": f"https://www.youtube.com/watch?v={sel['video_id']}" if sel.get("video_id") else "",
                "video_title": sel.get("video_title", ""),
                "channel": sel.get("channel", ""),
                "duration": sel.get("duration", ""),
                "views": sel.get("views", ""),
                "opening_line": item.get("opening_line", ""),
                "nli_url": nli_url,
            })

    md_lines = [
        f"# פלייליסט {cfg.playlist_title_he} ביוטיוב ({len(matched)} ביצועים)",
        "",
        "| # | שנה | שם השיר | תפקיד | סיווג | מבצע / ערוץ | קישור ליוטיוב | אורך |",
        "|---|---|---|---|---|---|---|---|",
    ]
    for i, item in enumerate(matched, 1):
        sel = item["selected_video"]
        vid = sel["video_id"]
        yr = item.get("year") if item.get("year") and str(item.get("year")) != "2099" else "—"
        perf = _format_performer_display(sel.get("matched_performer", ""), sel.get("performer_detail", "")) or sel.get("channel", "")
        vtitle = sel.get("video_title", "").replace("|", "·")
        md_lines.append(
            f"| {i} | {yr} | **{item['title']}** | {item.get('role_label_heb', '')} | "
            f"{item.get('tier_label', '')} | {perf} | [{vtitle}](https://www.youtube.com/watch?v={vid}) | {sel.get('duration', '')} |"
        )
    md_path.write_text("\n".join(md_lines) + "\n", encoding="utf-8")

    with open(stream_csv_path, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=[
                "playlist_order", "title", "artist", "album", "year",
                "composer_lyricist_role", "duration", "youtube_url",
                "youtube_id", "backup_youtube_urls",
            ],
        )
        writer.writeheader()
        for idx, item in enumerate(matched, 1):
            sel = item["selected_video"]
            vid = sel["video_id"]
            yr = item.get("year", "")
            yr_clean = yr if (yr and str(yr) != "2099") else ""
            alb = clean_display_album(item, sel, include_track=False)
            artist = clean_artist_name(item, sel, fallback_artist=cfg.name_he)
            alts = [
                f"https://www.youtube.com/watch?v={a['video_id']}"
                for a in item.get("alternative_videos", [])[:5]
                if a.get("video_id") and a.get("video_id") != vid
            ]
            writer.writerow({
                "playlist_order": idx,
                "title": item.get("title", ""),
                "artist": artist,
                "album": alb,
                "year": yr_clean,
                "composer_lyricist_role": item.get("role_label_heb", cfg.default_role_label_heb),
                "duration": sel.get("duration", ""),
                "youtube_url": f"https://www.youtube.com/watch?v={vid}",
                "youtube_id": vid,
                "backup_youtube_urls": " | ".join(alts),
            })

    m3u_lines = [
        "#EXTM3U",
        f"#PLAYLIST:{cfg.playlist_title_he} – האוסף המקיף ({len(matched)} ביצועים ביוטיוב)",
    ]
    for item in matched:
        sel = item["selected_video"]
        vid = sel["video_id"]
        sec = parse_duration_seconds(sel.get("duration", ""))
        artist = _format_performer_display(
            clean_artist_name(item, sel, fallback_artist=cfg.name_he),
            sel.get("performer_detail", ""),
        )
        title = item.get("title", "")
        yr = item.get("year", "")
        yr_str = f" ({yr})" if (yr and str(yr) != "2099") else ""
        m3u_lines.append(f"#EXTINF:{sec},{artist} - {title}{yr_str}")
        m3u_lines.append(f"https://www.youtube.com/watch?v={vid}")
    m3u8_path.write_text("\n".join(m3u_lines) + "\n", encoding="utf-8")

    urls: list[str] = []
    if cfg.youtube_playlist_id:
        urls.append(f"https://www.youtube.com/playlist?list={cfg.youtube_playlist_id}")
    seen = set(urls)
    for item in playlist:
        sel = item.get("selected_video") or {}
        vid = sel.get("video_id")
        if vid:
            u = f"https://www.youtube.com/watch?v={vid}"
            if u not in seen:
                seen.add(u)
                urls.append(u)
        for lk in item.get("archive_links", []):
            lu = lk.get("url", "")
            if lu and ("nli.org.il/he/items/" in lu or "shironet.mako.co.il/artist?type=lyrics" in lu):
                if lu not in seen:
                    seen.add(lu)
                    urls.append(lu)
    wayback_path.write_text("\n".join(urls) + "\n", encoding="utf-8")

    return [csv_path, md_path, stream_csv_path, m3u8_path, wayback_path]


def generate_browser_scripts(matched_entries: list[dict[str, Any]], cfg: ComposerConfig) -> list[Path]:
    """Generate browser console scripts for creating and syncing the YouTube playlist."""
    total_videos = len(matched_entries)
    video_ids = [item["selected_video"]["video_id"] for item in matched_entries]
    fn_suffix = cfg.js_function_suffix
    desc_literal = json.dumps(cfg.playlist_description_he, ensure_ascii=False)
    title_literal = json.dumps(cfg.playlist_title_he, ensure_ascii=False)

    create_js = f"""// ============================================================================
// יצירת פלייליסט "{cfg.playlist_title_he} - האוסף המקיף" ({total_videos} ביצועים) בחשבון היוטיוב שלך
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console של הדפדפן.
// 3. הדבק את כל הקוד הזה ב-Console ולחץ Enter.
// תוך כ-10 שניות הפלייליסט ייווצר וייפתח אוטומטית!
// ============================================================================
(async function create{fn_suffix}Playlist() {{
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
    alert("שגיאה: לא נמצא חיבור לחשבון יוטיוב. אנא התחבר לחשבון היוטיוב שלך ב-https://www.youtube.com ונסה שוב.");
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

  console.log("🚀 יוצר פלייליסט חדש ביוטיוב:", PLAYLIST_TITLE);
  const createRes = await ytPost("/youtubei/v1/playlist/create", {{
    title: PLAYLIST_TITLE,
    description: PLAYLIST_DESC,
    privacyStatus: "UNLISTED"
  }});

  const playlistId = createRes.playlistId;
  if (!playlistId) {{
    console.error("תגובת שרת:", createRes);
    throw new Error("לא התקבל playlistId מיוטיוב.");
  }}
  console.log("✅ הפלייליסט נוצר בהצלחה! מזהה:", playlistId);

  const BATCH_SIZE = 50;
  for (let i = 0; i < VIDEO_IDS.length; i += BATCH_SIZE) {{
    const batch = VIDEO_IDS.slice(i, i + BATCH_SIZE);
    console.log(`⏳ מוסיף שירים ${{i + 1}} עד ${{Math.min(i + BATCH_SIZE, VIDEO_IDS.length)}} מתוך ${{VIDEO_IDS.length}}...`);
    await ytPost("/youtubei/v1/browse/edit_playlist", {{
      playlistId: playlistId,
      actions: batch.map(vid => ({{
        action: "ACTION_ADD_VIDEO",
        addedVideoId: vid
      }}))
    }});
    await new Promise(r => setTimeout(r, 600));
  }}

  const url = "https://www.youtube.com/playlist?list=" + playlistId;
  console.log("🎉 סיימנו! כל " + VIDEO_IDS.length + " השירים נוספו לפלייליסט:");
  console.log(url);
  window.open(url, "_blank");
}})();
"""
    out_paths = [cfg.create_js]
    cfg.create_js.write_text(create_js, encoding="utf-8")

    if cfg.youtube_playlist_id:
        pl_id = cfg.youtube_playlist_id
        vid_to_title = {
            item["selected_video"]["video_id"]: f"{item['title']} ({item.get('year', '')})"
            for item in matched_entries
        }
        update_js = f"""// ============================================================================
// עדכון הפלייליסט הקיים ביוטיוב ({pl_id}) + וידוא אוטומטי של הסדר הסופי!
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com/playlist?list={pl_id} בדפדפן (מחובר לחשבון שלך).
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד הזה ב-Console ולחץ Enter.
// הסקריפט יעדכן את הפלייליסט הקיים ({pl_id}), ובסיום יקרא מחדש את כל הרצועות
// משרתי יוטיוב כדי לוודא ב-100% שהסידור הסופי תואם לרשימת היעד (ויתקן אוטומטית כל סטייה).
// ============================================================================
(async function updateExisting{fn_suffix}Playlist() {{
  const PLAYLIST_ID = "{pl_id}";
  const PLAYLIST_TITLE = {title_literal};
  const TARGET_VIDEO_IDS = {json.dumps(video_ids, ensure_ascii=False)};
  const VIDEO_TITLES = {json.dumps(vid_to_title, ensure_ascii=False)};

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
    alert("שגיאה: לא נמצא חיבור לחשבון יוטיוב. אנא התחבר לחשבון היוטיוב שלך ונסה שוב.");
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

  // שליפת כל הסרטונים הקיימים כרגע בפלייליסט (כולל סרטונים מוסתרים/לא זמינים עם params: "wgYCCAA=")
  function findSetVideoId(node, depth = 0) {{
    if (!node || typeof node !== "object" || depth > 22) return null;
    if (typeof node.setVideoId === "string" && node.setVideoId) return node.setVideoId;
    if (Array.isArray(node)) {{
      for (const el of node) {{
        const found = findSetVideoId(el, depth + 1);
        if (found) return found;
      }}
      return null;
    }}
    for (const k of Object.keys(node)) {{
      const found = findSetVideoId(node[k], depth + 1);
      if (found) return found;
    }}
    return null;
  }}

  function findWatchVideoId(node, depth = 0) {{
    if (!node || typeof node !== "object" || depth > 10) return null;
    if (node.watchEndpoint && typeof node.watchEndpoint.videoId === "string" && node.watchEndpoint.videoId) {{
      return node.watchEndpoint.videoId;
    }}
    if (Array.isArray(node)) {{
      for (const el of node) {{
        const found = findWatchVideoId(el, depth + 1);
        if (found) return found;
      }}
      return null;
    }}
    for (const k of Object.keys(node)) {{
      if (k === "menuButton") continue;
      const found = findWatchVideoId(node[k], depth + 1);
      if (found) return found;
    }}
    return null;
  }}

  function nodeBelongsToPlaylist(node, depth = 0) {{
    if (!node || typeof node !== "object" || depth > 14) return false;
    if (node.playlistId === PLAYLIST_ID) return true;
    if (Array.isArray(node)) return node.some(el => nodeBelongsToPlaylist(el, depth + 1));
    for (const k of Object.keys(node)) {{
      if (nodeBelongsToPlaylist(node[k], depth + 1)) return true;
    }}
    return false;
  }}

  function findContinuationTokens(node, tokensOut, seenTokens, depth = 0) {{
    if (!node || typeof node !== "object" || depth > 16) return;
    if (node.continuationCommand && typeof node.continuationCommand.token === "string") {{
      const tok = node.continuationCommand.token;
      if (tok && tok.startsWith("4qmF") && !seenTokens.has(tok)) {{
        seenTokens.add(tok);
        tokensOut.push(tok);
      }}
    }}
    if (node.nextContinuationData && typeof node.nextContinuationData.continuation === "string") {{
      const tok = node.nextContinuationData.continuation;
      if (tok && !seenTokens.has(tok)) {{
        seenTokens.add(tok);
        tokensOut.push(tok);
      }}
    }}
    if (Array.isArray(node)) {{
      for (const el of node) findContinuationTokens(el, tokensOut, seenTokens, depth + 1);
      return;
    }}
    for (const k of Object.keys(node)) {{
      findContinuationTokens(node[k], tokensOut, seenTokens, depth + 1);
    }}
  }}

  function extractVideosAndContinuation(obj, itemsOut, tokensOut, seenTokens) {{
    if (!obj || typeof obj !== "object") return;
    if (Array.isArray(obj)) {{
      for (const el of obj) extractVideosAndContinuation(el, itemsOut, tokensOut, seenTokens);
      return;
    }}
    // דילוג על מדפי המלצות ("Recommended videos") שיוטיוב מציג לבעל הפלייליסט ואינם שייכים לפלייליסט!
    if (obj.reelShelfRenderer || obj.shelfRenderer || obj.horizontalCardListRenderer) {{
      return;
    }}
    if (obj.playlistVideoRenderer) {{
      const r = obj.playlistVideoRenderer;
      const svid = r.setVideoId || findSetVideoId(r) || null;
      if ((r.videoId || svid) && (svid || nodeBelongsToPlaylist(r))) {{
        itemsOut.push({{
          videoId: r.videoId || null,
          setVideoId: svid
        }});
      }}
      return;
    }}
    if (obj.lockupViewModel) {{
      const lv = obj.lockupViewModel;
      const vid = lv.contentId || findWatchVideoId(lv);
      const svid = findSetVideoId(lv);
      const isVidType = lv.contentType === "LOCKUP_CONTENT_TYPE_VIDEO" || !lv.contentType;
      if (((vid && isVidType) || svid) && (svid || nodeBelongsToPlaylist(lv))) {{
        itemsOut.push({{
          videoId: vid || null,
          setVideoId: svid
        }});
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
    for (const k of Object.keys(obj)) {{
      extractVideosAndContinuation(obj[k], itemsOut, tokensOut, seenTokens);
    }}
  }}

  function getFirstSectionRoot(browseData) {{
    const secContents = browseData?.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents;
    if (Array.isArray(secContents) && secContents.length > 0) {{
      // תמיד קוראים אך ורק את contents[0] (רשימת הפלייליסט עצמה), ולא את contents[1] (סרטונים מומלצים להוספה)!
      return secContents[0];
    }}
    return browseData;
  }}

  // includeUnavailable=true שולח params: "wgYCCAA=" ("Show unavailable videos") כך שגם סרטונים מוסתרים מזוהים ונמחקים!
  async function fetchCurrentPlaylistItems(includeUnavailable = true) {{
    const items = [];
    const tokens = [];
    const seenTokens = new Set();
    const reqBody = {{ browseId: "VL" + PLAYLIST_ID }};
    if (includeUnavailable) reqBody.params = "wgYCCAA=";
    const firstPage = await ytPost("/youtubei/v1/browse", reqBody);
    extractVideosAndContinuation(getFirstSectionRoot(firstPage), items, tokens, seenTokens);
    while (tokens.length > 0) {{
      const tok = tokens.shift();
      const nextPage = await ytPost("/youtubei/v1/browse", {{ continuation: tok }});
      extractVideosAndContinuation(nextPage, items, tokens, seenTokens);
    }}
    return items;
  }}

  function buildRemoveActions(items) {{
    const actions = [];
    const seenVid = new Set();
    for (const item of items) {{
      if (item.setVideoId) {{
        actions.push({{ action: "ACTION_REMOVE_VIDEO", setVideoId: item.setVideoId }});
      }} else if (item.videoId && !seenVid.has(item.videoId)) {{
        seenVid.add(item.videoId);
        actions.push({{ action: "ACTION_REMOVE_VIDEO_BY_VIDEO_ID", removedVideoId: item.videoId }});
      }}
    }}
    return actions;
  }}

  async function safeDeleteBatch(batch) {{
    if (!batch || batch.length === 0) return;
    try {{
      await ytPost("/youtubei/v1/browse/edit_playlist", {{
        playlistId: PLAYLIST_ID,
        actions: batch
      }});
    }} catch (err) {{
      console.warn(`⚠️ מחיקת אצווה נתקלה בשגיאה (${{err.message.slice(0, 80)}}), מנסה פריט-פריט...`);
      for (const act of batch) {{
        try {{
          await ytPost("/youtubei/v1/browse/edit_playlist", {{
            playlistId: PLAYLIST_ID,
            actions: [act]
          }});
        }} catch (innerErr) {{
          console.warn("  ⏭️ דילוג על פריט שאינו בפלייליסט:", act, innerErr.message.slice(0, 60));
        }}
        await new Promise(r => setTimeout(r, 120));
      }}
    }}
  }}

  // עדכון שם הפלייליסט ל-"{cfg.playlist_title_he}"
  try {{
    await ytPost("/youtubei/v1/browse/edit_playlist", {{
      playlistId: PLAYLIST_ID,
      actions: [{{ action: "ACTION_SET_PLAYLIST_NAME", playlistName: PLAYLIST_TITLE }}]
    }});
    console.log(`🏷️ שם הפלייליסט עודכן ל: "${{PLAYLIST_TITLE}}"`);
  }} catch (e) {{
    console.warn("⚠️ לא הצלחתי לעדכן את שם הפלייליסט אוטומטית:", e.message);
  }}

  console.log("🔍 קורא את מצב הפלייליסט הקיים ביוטיוב (" + PLAYLIST_ID + ")...");
  let currentItems = await fetchCurrentPlaylistItems();
  console.log(`📋 נמצאו כרגע בפלייליסט ${{currentItems.length}} סרטונים (יעד רצוי: ${{TARGET_VIDEO_IDS.length}} סרטונים).`);

  // הגנה: אם הקריאה מיוטיוב החזירה 0 סרטונים בזמן שעל הדף עצמו יש סרטונים — עצור מיד לפני הוספה כפולה!
  if (currentItems.length === 0 && window.ytInitialData) {{
    const pageItems = [];
    const dummyTokens = [];
    extractVideosAndContinuation(getFirstSectionRoot(window.ytInitialData), pageItems, dummyTokens, new Set());
    if (pageItems.length > 0) {{
      console.error(`❌ עצירת חירום: בדף מופיעים ${{pageItems.length}} סרטונים אך קריאת ה-API החזירה 0. לא מוסיף כדי למנוע כפילויות!`);
      return;
    }}
  }}

  const curIds = currentItems.map(x => x.videoId);
  if (curIds.length === TARGET_VIDEO_IDS.length && curIds.every((v, i) => v === TARGET_VIDEO_IDS[i])) {{
    console.log("✅ [וידוא הושלם] הפלייליסט כבר מסודר ומעודכן ב-100% לפי הסדר המבוקש!");
    return;
  }}

  // חישוב תת-הסדרה המשותפת הארוכה ביותר (LCS) לצורך עדכון כירורגי מהיר ללא מחיקת כל הפלייליסט
  function computeLcsSet(a, b) {{
    const n = a.length, m = b.length;
    const dp = Array.from({{ length: n + 1 }}, () => new Int16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {{
      for (let j = m - 1; j >= 0; j--) {{
        dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }}
    }}
    const keepInA = new Set();
    let i = 0, j = 0;
    while (i < n && j < m) {{
      if (a[i] === b[j]) {{
        keepInA.add(a[i]);
        i++; j++;
      }} else if (dp[i + 1][j] >= dp[i][j + 1]) {{
        i++;
      }} else {{
        j++;
      }}
    }}
    return keepInA;
  }}

  const BATCH_SIZE = 50;
  const targetSetInit = new Set(TARGET_VIDEO_IDS);
  const seenInCur = new Set();
  const toDeleteItems = [];
  for (const it of currentItems) {{
    if (!targetSetInit.has(it.videoId) || seenInCur.has(it.videoId)) {{
      toDeleteItems.push(it);
    }} else {{
      seenInCur.add(it.videoId);
    }}
  }}
  const toAddVids = TARGET_VIDEO_IDS.filter(v => !seenInCur.has(v));
  const survivingCurIds = currentItems.filter(it => !toDeleteItems.includes(it)).map(it => it.videoId);
  const commonTargetIds = TARGET_VIDEO_IDS.filter(v => seenInCur.has(v));
  const lcsKeep = computeLcsSet(survivingCurIds, commonTargetIds);
  const estMoves = (commonTargetIds.length - lcsKeep.size) + toAddVids.length;
  const totalSurgicalOps = toDeleteItems.length + toAddVids.length + estMoves;

  const hasAllSetIds = currentItems.every(it => Boolean(it.setVideoId));
  if (currentItems.length > 0 && totalSurgicalOps <= 120 && (estMoves === 0 || hasAllSetIds)) {{
    console.log(`⚡ מבצע עדכון כירורגי מהיר (${{toDeleteItems.length}} מחיקות, ${{toAddVids.length}} הוספות, ${{estMoves}} הזזות מיקום)...`);
    if (toDeleteItems.length > 0) {{
      const delActions = buildRemoveActions(toDeleteItems);
      for (let i = 0; i < delActions.length; i += BATCH_SIZE) {{
        const batch = delActions.slice(i, i + BATCH_SIZE);
        await safeDeleteBatch(batch);
        await new Promise(r => setTimeout(r, 400));
      }}
    }}
    if (toAddVids.length > 0) {{
      for (let i = 0; i < toAddVids.length; i += BATCH_SIZE) {{
        const batch = toAddVids.slice(i, i + BATCH_SIZE);
        await ytPost("/youtubei/v1/browse/edit_playlist", {{
          playlistId: PLAYLIST_ID,
          actions: batch.map(vid => ({{ action: "ACTION_ADD_VIDEO", addedVideoId: vid }}))
        }});
        await new Promise(r => setTimeout(r, 500));
      }}
    }}
    if (estMoves > 0) {{
      await new Promise(r => setTimeout(r, 900));
      currentItems = await fetchCurrentPlaylistItems();
      const curMap = new Map(currentItems.map(it => [it.videoId, it.setVideoId]));
      const presentTarget = TARGET_VIDEO_IDS.filter(v => curMap.has(v));
      const lcsNow = computeLcsSet(currentItems.map(it => it.videoId), presentTarget);
      // עוברים מהסוף להתחלה ומזיזים רק רצועות שאינן ב-LCS אל לפני הרצועה העוקבת שלהן
      for (let k = presentTarget.length - 2; k >= 0; k--) {{
        const vid = presentTarget[k];
        if (!lcsNow.has(vid)) {{
          const nextVid = presentTarget[k + 1];
          const setVid = curMap.get(vid);
          const succSetVid = curMap.get(nextVid);
          if (setVid && succSetVid) {{
            await ytPost("/youtubei/v1/browse/edit_playlist", {{
              playlistId: PLAYLIST_ID,
              actions: [{{
                action: "ACTION_MOVE_VIDEO_BEFORE",
                setVideoId: setVid,
                movedSetVideoIdSuccessor: succSetVid
              }}]
            }});
            lcsNow.add(vid);
          }}
        }}
      }}
    }}
  }} else {{
    console.log("🔄 מבצע עדכון סדר מלא בתוך הפלייליסט הקיים (" + PLAYLIST_ID + ")...");
    // שלב א': ניקוי הרשימה הישנה (עם וידוא שהרשימה התרוקנה לגמרי לפני הוספה)
    let pass = 1;
    while (currentItems.length > 0 && pass <= 10) {{
      const delActions = buildRemoveActions(currentItems);
      if (delActions.length === 0) break;
      for (let i = 0; i < delActions.length; i += BATCH_SIZE) {{
        const batch = delActions.slice(i, i + BATCH_SIZE);
        console.log(`🗑️ מנקה סדר ישן (סבב ${{pass}}: ${{i + 1}} עד ${{Math.min(i + BATCH_SIZE, delActions.length)}} מתוך ${{delActions.length}})...`);
        await safeDeleteBatch(batch);
        await new Promise(r => setTimeout(r, 450));
      }}
      await new Promise(r => setTimeout(r, 1200));
      currentItems = await fetchCurrentPlaylistItems();
      pass++;
    }}

    if (currentItems.length > 0) {{
      console.error(`❌ עצירה לפני הוספה: נותרו עדיין ${{currentItems.length}} סרטונים בפלייליסט לאחר ניקוי. רענן את העמוד והרץ שוב כדי להשלים ללא כפילויות.`);
      return;
    }}

    // שלב ב': הוספת כל הסרטונים לפי הסדר החדש
    for (let i = 0; i < TARGET_VIDEO_IDS.length; i += BATCH_SIZE) {{
      const batch = TARGET_VIDEO_IDS.slice(i, i + BATCH_SIZE);
      console.log(`⏳ מוסיף בסדר החדש ${{i + 1}} עד ${{Math.min(i + BATCH_SIZE, TARGET_VIDEO_IDS.length)}} מתוך ${{TARGET_VIDEO_IDS.length}}...`);
      await ytPost("/youtubei/v1/browse/edit_playlist", {{
        playlistId: PLAYLIST_ID,
        actions: batch.map(vid => ({{
          action: "ACTION_ADD_VIDEO",
          addedVideoId: vid
        }}))
      }});
      await new Promise(r => setTimeout(r, 550));
    }}
  }}

  // ============================================================================
  // שלב ג': וידוא סופי של הסידור בשרתי יוטיוב ותיקון אוטומטי של כל אי-התאמה
  // ============================================================================
  console.log("🔎 מבצע וידוא סופי של סדר השירים ובדיקת סרטונים מוסתרים מול שרתי יוטיוב...");
  await new Promise(r => setTimeout(r, 1500));
  let finalItems = await fetchCurrentPlaylistItems(true);
  let finalIds = finalItems.map(x => x.videoId);
  let visibleItems = await fetchCurrentPlaylistItems(false);
  const visibleSet = new Set(visibleItems.map(x => x.videoId));
  const hiddenNow = [];
  finalIds.forEach((vid, idx) => {{
    if (!visibleSet.has(vid)) {{
      hiddenNow.push({{ position: idx + 1, videoId: vid, title: VIDEO_TITLES[vid] || vid }});
    }}
  }});
  if (hiddenNow.length === 0) {{
    console.log("🟢 בדיקת זמינות: 0 סרטונים מוסתרים/לא-זמינים בפלייליסט באזור הגלישה שלך!");
  }} else {{
    console.warn(`⚠️ שים לב: יוטיוב מסתיר כעת באזור הגלישה שלך ${{hiddenNow.length}} סרטונים (חסימה אזורית או הסרה):`);
    console.table(hiddenNow);
  }}

  // 1. בדיקת התאמה מלאה של הרשימה והסדר
  if (finalIds.length === TARGET_VIDEO_IDS.length && finalIds.every((v, i) => v === TARGET_VIDEO_IDS[i])) {{
    console.log(`✅ [וידוא הושלם בהצלחה - 100% התאמה!] כל ${{finalIds.length}} השירים נמצאים בפלייליסט ${{PLAYLIST_ID}} בדיוק בסדר המבוקש!`);
    console.log("🔄 מרענן את העמוד בעוד 2 שניות כדי להציג את הרשימה המעודכנת...");
    setTimeout(() => location.reload(), 2000);
    return;
  }}

  console.warn(`⚠️ נמצא פער בבדיקה הראשונית: בפלייליסט יש ${{finalIds.length}} שירים לעומת ${{TARGET_VIDEO_IDS.length}} ברשימת היעד. מנתח ומתקן...`);

  // 2. איתור סרטונים שיוטיוב לא הצליח להוסיף (למשל סרטון שהפך לפרטי/נמחק)
  const finalSet = new Set(finalIds);
  const targetSet = new Set(TARGET_VIDEO_IDS);
  const missingFromYt = [];
  TARGET_VIDEO_IDS.forEach((vid, idx) => {{
    if (!finalSet.has(vid)) {{
      missingFromYt.push({{ index: idx + 1, videoId: vid, title: VIDEO_TITLES[vid] || vid }});
    }}
  }});

  if (missingFromYt.length > 0 && missingFromYt.length <= 40) {{
    console.log(`🔧 מנסה להוסיף שוב ${{missingFromYt.length}} סרטונים שחסרים בפלייליסט...`);
    for (const m of missingFromYt) {{
      try {{
        await ytPost("/youtubei/v1/browse/edit_playlist", {{
          playlistId: PLAYLIST_ID,
          actions: [{{ action: "ACTION_ADD_VIDEO", addedVideoId: m.videoId }}]
        }});
        console.log(`  ➕ נוסף בהצלחה: #${{m.index}} ${{m.title}} (${{m.videoId}})`);
      }} catch (err) {{
        console.error(`  ❌ יוטיוב דחה את הסרטון #${{m.index}} ${{m.title}} (${{m.videoId}}):`, err.message);
      }}
      await new Promise(r => setTimeout(r, 250));
    }}
  }} else if (missingFromYt.length > 40) {{
    console.warn(`⚠️ חסרים ${{missingFromYt.length}} סרטונים — מדלג על הוספה פרטנית כדי למנוע חסימת קצב מיוטיוב.`);
  }}

  // 3. הסרת סרטונים עודפים או כפולים שאינם ברשימת היעד (באצוות של 50)
  const seenCounts = {{}};
  const targetCounts = {{}};
  TARGET_VIDEO_IDS.forEach(v => {{ targetCounts[v] = (targetCounts[v] || 0) + 1; }});
  const toRemoveExtra = [];
  for (const item of finalItems) {{
    seenCounts[item.videoId] = (seenCounts[item.videoId] || 0) + 1;
    if (!targetSet.has(item.videoId) || seenCounts[item.videoId] > (targetCounts[item.videoId] || 0)) {{
      toRemoveExtra.push(item);
    }}
  }}
  if (toRemoveExtra.length > 0) {{
    const extraActions = buildRemoveActions(toRemoveExtra);
    console.log(`🧹 מסיר ${{extraActions.length}} סרטונים עודפים/כפולים...`);
    for (let i = 0; i < extraActions.length; i += BATCH_SIZE) {{
      const batch = extraActions.slice(i, i + BATCH_SIZE);
      await safeDeleteBatch(batch);
      await new Promise(r => setTimeout(r, 450));
    }}
  }}

  // 4. בדיקה חוזרת של הסדר היחסי ותיקון מיקומים במידת הצורך
  await new Promise(r => setTimeout(r, 1200));
  finalItems = await fetchCurrentPlaylistItems();
  finalIds = finalItems.map(x => x.videoId);
  const availableTargets = TARGET_VIDEO_IDS.filter(v => finalIds.includes(v));

  let orderMismatches = [];
  for (let i = 0; i < Math.min(finalIds.length, availableTargets.length); i++) {{
    if (finalIds[i] !== availableTargets[i]) {{
      orderMismatches.push({{
        position: i + 1,
        expected: availableTargets[i],
        expectedTitle: VIDEO_TITLES[availableTargets[i]] || availableTargets[i],
        actual: finalIds[i],
        actualTitle: VIDEO_TITLES[finalIds[i]] || finalIds[i]
      }});
    }}
  }}

  if (orderMismatches.length === 0 && finalIds.length === TARGET_VIDEO_IDS.length) {{
    console.log(`✅ [וידוא הושלם בהצלחה לאחר תיקון!] כל ${{finalIds.length}} השירים נמצאים בפלייליסט בדיוק בסדר המבוקש!`);
    setTimeout(() => location.reload(), 2000);
  }} else if (orderMismatches.length === 0) {{
    console.log(`✅ [וידוא סדר הושלם] הסדר של כל ${{finalIds.length}} הסרטונים הזמינים תואם ב-100% לסדר המבוקש!`);
    const stillMissing = TARGET_VIDEO_IDS.filter(v => !finalIds.includes(v)).map(v => ({{ videoId: v, title: VIDEO_TITLES[v] || v }}));
    if (stillMissing.length > 0) {{
      console.warn("⚠️ סרטונים שיוטיוב לא איפשר להוסיף (כנראה הוסרו/נחסמו ביוטיוב):", stillMissing);
      console.table(stillMissing);
    }}
    setTimeout(() => location.reload(), 3000);
  }} else {{
    console.warn(`⚠️ נמצאו ${{orderMismatches.length}} אי-התאמות מיקום (מתוך ${{finalIds.length}} שירים):`);
    console.table(orderMismatches.slice(0, 20));
  }}
}})();
"""
        cfg.update_js.write_text(update_js, encoding="utf-8")
        out_paths.append(cfg.update_js)

    return out_paths


def _sanitize_archive_links(links: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Strip internal work-ID prefixes/numbers and repair legacy ACUM /issearch paths in archive links."""
    cleaned: list[dict[str, Any]] = []
    for lk in links:
        item = dict(lk)
        if item.get("source") == "acum" or (
            isinstance(item.get("label"), str) and item["label"].startswith('אקו"ם #')
        ):
            item["label"] = 'אקו"ם'
        elif isinstance(item.get("label"), str):
            item["label"] = item["label"].replace("ACUM_WRKNBR:", "")
        if isinstance(item.get("url"), str) and "acumsitesearchdb/issearch?workid=" in item["url"]:
            item["url"] = item["url"].replace(
                "acumsitesearchdb/issearch?workid=",
                "acumsitesearchdb/work?workid=",
            )
        cleaned.append(item)
    return cleaned


def _build_songs_and_archive_payloads(
    matched_entries: list[dict[str, Any]],
    unmatched_entries: list[dict[str, Any]],
    cfg: ComposerConfig,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], dict[str, dict[str, int]]]:
    """Build client-side song & archive JSON arrays plus aggregated facet counts."""
    songs_js: list[dict[str, Any]] = []
    tier_counts: dict[str, int] = {}
    role_counts: dict[str, int] = {}
    decade_counts: dict[str, int] = {}
    in_extras_section = False
    seen_primary_titles: set[str] = set()
    prev_primary_lyr = 1
    tv_grp = cfg.tv_album_group
    tail_vids = cfg.tail_video_ids
    tail_kws = cfg.tail_performer_keywords
    posthumous_vids = cfg.posthumous_video_ids
    trim_bounds = load_overrides(cfg.slug).get("video_trim_bounds") or {}

    for idx_item, item in enumerate(matched_entries):
        sel = item["selected_video"]
        rec_yr = str(item.get("recording_year") if "recording_year" in item else item.get("year", "") or "").strip()
        if rec_yr == "2099":
            rec_yr = ""
        song_yr = str(item.get("song_year", "") or "").strip()
        if song_yr == "2099":
            song_yr = ""
        yr_display = rec_yr
        dual_role = item.get("dual_role", "")
        if dual_role == "original_performance":
            role_suffix = " [ביצוע מקורי]"
        elif dual_role in ("naomi_performance", "creator_performance"):
            role_suffix = f" [{cfg.creator_performance_tag_he}]"
        elif dual_role == "additional_performance":
            perf_lbl = sel.get("matched_performer", "").strip()
            role_suffix = f" [ביצוע: {perf_lbl}]" if perf_lbl else " [ביצוע נוסף]"
        else:
            role_suffix = ""

        yr_title_suffix = f" ({rec_yr})" if rec_yr else (f" (שיר מ־{song_yr})" if song_yr else "")
        display_title = f"{item['title']}{role_suffix}{yr_title_suffix}"
        tier = item["tier"]
        tier_counts[tier] = tier_counts.get(tier, 0) + 1

        rcat = item.get("role_category", "words_and_music")
        role_counts[rcat] = role_counts.get(rcat, 0) + 1

        dec = get_decade(yr_display)
        decade_counts[dec] = decade_counts.get(dec, 0) + 1

        lyr = int(item.get("canonical_layer", 2))
        lyr_label = item.get("canonical_layer_label", "")

        ag = item.get("album_group", "")
        trk = item.get("album_track_number", "")
        alb_str = clean_display_album(item, sel, include_track=True)

        perf_raw_blk = f"{sel.get('matched_performer', '')} {sel.get('performer_detail', '')}"
        is_tv_blk = ag == tv_grp
        is_tail_blk = (not is_tv_blk) and (
            sel["video_id"] in tail_vids or any(kw in perf_raw_blk for kw in tail_kws)
        )
        is_posthumous_blk = (not is_tv_blk) and (not is_tail_blk) and (sel["video_id"] in posthumous_vids)
        if not in_extras_section:
            if (
                is_tv_blk
                or is_tail_blk
                or is_posthumous_blk
                or lyr < prev_primary_lyr
                or (
                    item["title"] in seen_primary_titles
                    and (idx_item == 0 or matched_entries[idx_item - 1]["title"] != item["title"])
                )
            ):
                in_extras_section = True
            else:
                seen_primary_titles.add(item["title"])
                prev_primary_lyr = lyr

        if is_tv_blk:
            blk_id = "tv"
        elif is_tail_blk:
            blk_id = "tail"
        elif is_posthumous_blk:
            blk_id = "posthumous"
        elif not in_extras_section:
            blk_id = f"p{lyr}"
        else:
            blk_id = f"e{lyr}"

        alts_list = []
        seen_alt_vids = {sel["video_id"]}
        for a in item.get("alternative_videos", []):
            avid = a.get("video_id", "")
            if avid and avid not in seen_alt_vids:
                seen_alt_vids.add(avid)
                alts_list.append({
                    "vid": avid,
                    "vtitle": a.get("video_title", ""),
                    "ch": a.get("channel", ""),
                    "dur": a.get("duration", ""),
                    "src": a.get("source", "direct_alternative"),
                })
                if len(alts_list) >= 6:
                    break

        tb = trim_bounds.get(sel["video_id"]) or {}
        start_sec = int(tb.get("start") or 0)
        end_sec = int(tb.get("end") or 0)
        disp_dur = sel.get("duration", "")
        if end_sec > start_sec >= 0:
            eff_sec = end_sec - start_sec
            disp_dur = f"{eff_sec // 60}:{eff_sec % 60:02d}"
        elif start_sec > 0:
            raw_dur_sec = parse_duration_seconds(disp_dur)
            if raw_dur_sec > start_sec:
                eff_sec = raw_dur_sec - start_sec
                disp_dur = f"{eff_sec // 60}:{eff_sec % 60:02d}"

        song_obj: dict[str, Any] = {
            "n": item["index"],
            "chrono_n": item.get("chrono_index", item["index"]),
            "canon_score": item.get("canonical_score", 0),
            "acum_v": item.get("acum_versions_count", 0),
            "layer": lyr,
            "layer_label": lyr_label,
            "blk": blk_id,
            "ch_lbl": item.get("layer2_chapter", "") if blk_id == "p2" else "",
            "title": display_title,
            "raw_title": item["title"],
            "alt_titles": item.get("alt_titles", []),
            "ver_idx": item.get("ver_idx", 1),
            "ver_total": item.get("ver_total", 1),
            "year": rec_yr,
            "rec_year": rec_yr,
            "song_year": song_yr,
            "year_src": item.get("year_source", ""),
            "decade": dec,
            "vid": sel["video_id"],
            "vtitle": sel["video_title"],
            "ch": sel["channel"],
            "dur": disp_dur,
            "tier": tier,
            "tier_label": item["tier_label"],
            "perf": sel.get("matched_performer") or (", ".join(item.get("catalog_performers", [])[:2])),
            "alb": alb_str,
            "alb_group": ag,
            "alb_trk": int(trk) if str(trk).isdigit() else 999,
            "role_cat": rcat,
            "role_label": item.get("role_label_heb", cfg.default_role_label_heb),
            "co_creators": item.get("co_creators_heb", ""),
            "opening_line": item.get("opening_line", ""),
            "links": _sanitize_archive_links(item.get("archive_links", [])),
            "alts": alts_list,
        }
        if start_sec > 0:
            song_obj["start"] = start_sec
        if end_sec > 0:
            song_obj["end"] = end_sec
        if item.get("musical"):
            song_obj["musical"] = item["musical"]
        if item.get("original_title"):
            song_obj["orig_title"] = item["original_title"]
        if item.get("original_language"):
            song_obj["orig_lang"] = item["original_language"]
        perf_detail = str(sel.get("performer_detail") or "").strip()
        if perf_detail:
            song_obj["perf_detail"] = perf_detail
        ens_members = cfg.ensembles.get(song_obj["perf"], "")
        if ens_members:
            song_obj["perf_members"] = ens_members
        songs_js.append(song_obj)

    archive_songs_js: list[dict[str, Any]] = []
    arch_role_counts: dict[str, int] = {}
    arch_src_counts: dict[str, int] = {}
    as_audio = 0
    for item in unmatched_entries:
        song_yr = str(item.get("song_year") or item.get("year") or "").strip()
        if song_yr == "2099":
            song_yr = ""
        yr_display = song_yr if song_yr else "ללא שנה"
        rcat = item.get("role_category", "words_and_music")
        arch_role_counts[rcat] = arch_role_counts.get(rcat, 0) + 1
        links_list = _sanitize_archive_links(item.get("archive_links", []))
        has_audio = any(lk.get("source") in ("nli_audio", "zemereshet_audio") for lk in links_list)
        if has_audio:
            as_audio += 1
        seen_src_groups = set()
        for lk in links_list:
            src_key = str(lk.get("source", ""))
            if src_key.startswith("nli"):
                seen_src_groups.add("nli")
            elif src_key.startswith("zemereshet"):
                seen_src_groups.add("zemereshet")
            elif src_key:
                seen_src_groups.add(src_key)
        for sg in seen_src_groups:
            arch_src_counts[sg] = arch_src_counts.get(sg, 0) + 1
        arch_obj: dict[str, Any] = {
            "n": item["index"],
            "title": item["title"],
            "alt_titles": item.get("alt_titles", []),
            "year": yr_display,
            "song_year": song_yr,
            "role_cat": rcat,
            "role_label": item.get("role_label_heb", cfg.default_role_label_heb),
            "co_creators": item.get("co_creators_heb", ""),
            "perfs": ", ".join(item.get("catalog_performers", [])[:5]),
            "albums": ", ".join(item.get("catalog_albums", [])[:3]),
            "opening_line": item.get("opening_line", ""),
            "sources": item.get("sources", []),
            "has_audio": has_audio,
            "links": links_list,
        }
        if item.get("musical"):
            arch_obj["musical"] = item["musical"]
        if item.get("original_title"):
            arch_obj["orig_title"] = item["original_title"]
        if item.get("original_language"):
            arch_obj["orig_lang"] = item["original_language"]
        archive_songs_js.append(arch_obj)

    counts = {
        "tier": tier_counts,
        "role": role_counts,
        "decade": decade_counts,
        "arch_role": arch_role_counts,
        "arch_src": arch_src_counts,
        "misc": {
            "as_audio": as_audio,
            "unique_songs": sum(1 for item in songs_js if item.get("ver_idx") == 1 and item.get("blk") != "tv"),
        },
    }
    return songs_js, archive_songs_js, counts


def _render_player_html(
    cfg: ComposerConfig,
    playlist_data_obj: dict[str, Any],
    counts: dict[str, dict[str, int]],
    total_videos: int,
    unmatched_songs_count: int,
    total_catalog_songs: int,
    standalone: bool = False,
) -> str:
    """Render composer player HTML (thin asset-linked by default, or self-contained when standalone=True)."""
    songs_js = playlist_data_obj["songs"]
    first_vid = songs_js[0]["vid"] if songs_js else ""
    tier_counts = counts["tier"]
    role_counts = counts["role"]
    decade_counts = counts["decade"]
    arch_role_counts = counts["arch_role"]
    arch_src_counts = counts["arch_src"]
    as_audio = counts["misc"]["as_audio"]
    unique_songs_count = counts["misc"]["unique_songs"]

    tier_options_html = "\n              ".join(
        f'<option value="{html.escape(key)}">{html.escape(label)} ({tier_counts.get(key, 0)})</option>'
        for key, label in cfg.tier_filter_options
    )
    role_options_html = "\n              ".join(
        f'<option value="{html.escape(key)}">{html.escape(label)} ({role_counts.get(key, 0)})</option>'
        for key, label in cfg.role_filter_options
    )
    arch_role_options_html = "\n            ".join(
        f'<option value="{html.escape(key)}">{html.escape(GENERIC_ARCHIVE_ROLE_LABELS.get(key, label))} ({arch_role_counts.get(key, 0)})</option>'
        for key, label in cfg.role_filter_options
    )
    decade_items = [
        ("1950s", "שנות ה-50"),
        ("1960s", "שנות ה-60"),
        ("1970s", "שנות ה-70"),
        ("1980s", "שנות ה-80"),
        ("1990s+", "שנות ה-90+"),
    ]
    if decade_counts.get("unknown", 0) > 0:
        decade_items.append(("unknown", "ללא שנת הקלטה"))
    decade_options_html = "\n              ".join(
        f'<option value="{key}">{label} ({decade_counts.get(key, 0)})</option>'
        for key, label in decade_items
    )

    collections_list = playlist_data_obj.get("collections") or []
    collection_select_html = ""
    if collections_list:
        col_opts = "\n                ".join(
            f'<option value="{html.escape(c["id"])}">{html.escape(c["title"])} ({len(c["vids"])})</option>'
            for c in collections_list
        )
        collection_select_html = f"""
              <select id="collectionSelect" aria-label="בחירת אוסף או פלייליסט משנה" onchange="onCollectionChange()">
                <option value="">כל הפלייליסט ({total_videos})</option>
                {col_opts}
              </select>"""

    show_hub_link = len(list_enabled_slugs()) > 1
    hub_link_html = (
        '<a class="back-hub-link" href="../">→ כל אוספי המלחינים</a>\n        '
        if show_hub_link
        else ""
    )
    yt_playlist_btn_html = (
        f'\n        <a class="btn btn-youtube" href="https://www.youtube.com/playlist?list={html.escape(cfg.youtube_playlist_id)}" target="_blank" rel="noopener">YouTube ↗</a>'
        if cfg.youtube_playlist_id
        else ""
    )
    spotify_playlist_btn_html = (
        f'\n        <a class="btn btn-spotify" href="{html.escape(cfg.spotify_playlist_url)}" target="_blank" rel="noopener">Spotify ↗</a>'
        if cfg.spotify_playlist_url
        else ""
    )

    meta_desc = cfg.meta_description_template.format(
        total_catalog_songs=total_catalog_songs,
        total_videos=total_videos,
        unmatched_songs=unmatched_songs_count,
    ) or f"{cfg.playlist_title_he} ({total_videos} ביצועים ביוטיוב + {unmatched_songs_count} שירי ארכיון)"
    og_desc = cfg.og_description_template.format(
        total_catalog_songs=total_catalog_songs,
        total_videos=total_videos,
        unmatched_songs=unmatched_songs_count,
    ) or meta_desc

    sp_match = re.search(r"playlist/([A-Za-z0-9]+)", cfg.spotify_playlist_url or "")
    spotify_playlist_id = sp_match.group(1) if sp_match else ""
    spotify_tracks_js = playlist_data_obj.get("spotifyTracks") or []
    spotify_stats = playlist_data_obj.get("spotifyStats") or {}
    has_spotify_tab = bool(spotify_playlist_id or spotify_tracks_js)

    sp_tab_btn_html = (
        f"""
          <button id="tabBtnSp" class="tab-btn tab-btn-sp" type="button" role="tab" aria-selected="false" aria-controls="tabSpContent" onclick="switchTab('sp')">
            Spotify <span class="tab-count">({len(spotify_tracks_js)})</span>
          </button>"""
        if has_spotify_tab
        else ""
    )

    sp_tab_content_html = ""
    if has_spotify_tab:
        sp_embed_html = (
            f"""          <div class="sp-embed-wrap">
            <iframe id="spotifyEmbedFrame" title="נגן Spotify - {html.escape(cfg.playlist_title_he)}" data-src="https://open.spotify.com/embed/playlist/{html.escape(spotify_playlist_id)}?utm_source=generator&amp;theme=0" width="100%" height="380" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
          </div>"""
            if spotify_playlist_id
            else ""
        )
        sp_open_btn = (
            f'<a class="btn btn-spotify" href="{html.escape(cfg.spotify_playlist_url)}" target="_blank" rel="noopener">פתח את הפלייליסט ב-Spotify ↗</a>'
            if cfg.spotify_playlist_url
            else ""
        )
        sp_col_links = []
        for c in collections_list:
            if c.get("sp_url"):
                sp_col_links.append(
                    f'<a class="sp-csv-pill is-live" href="{html.escape(c["sp_url"])}" target="_blank" rel="noopener">{html.escape(c["short"])} ↗</a>'
                )
            elif (cfg.dir / "collections" / f"{c['id']}_spotify.csv").exists():
                sp_col_links.append(
                    f'<a class="sp-csv-pill" href="./collections/{html.escape(c["id"])}_spotify.csv" download>{html.escape(c["short"])} (CSV)</a>'
                )
        sp_main_csv = cfg.dir / "spotify_export" / "soundiiz_full_all.csv"
        sp_main_csv_btn = (
            '<a class="btn btn-outline btn-sm" href="./spotify_export/soundiiz_full_all.csv" download>הורד CSV מלא (Soundiiz)</a>'
            if sp_main_csv.exists()
            else ""
        )
        sp_col_block = (
            f'<div class="sp-csv-section"><div class="sp-csv-title">אוספי משנה ל-Spotify (קישור חי או קובץ CSV ל-Soundiiz):</div><div class="sp-csv-grid">{"".join(sp_col_links)}</div></div>'
            if sp_col_links
            else ""
        )
        sp_total = int(spotify_stats.get("total", len(spotify_tracks_js)))
        sp_unique = int(spotify_stats.get("unique", 0))
        sp_isrc = int(spotify_stats.get("isrc_exact", 0))
        sp_arch_disc = int(spotify_stats.get("archive_disc", 0))
        sp_tab_content_html = f"""
    <!-- לשונית 3: Spotify וסטרימינג -->
    <div id="tabSpContent" role="tabpanel" aria-labelledby="tabBtnSp" style="display:none;">
      <div class="sp-layout">
        <div class="card sp-hero-card">
{sp_embed_html}
          <div class="sp-info-side">
            <div class="sp-head">
              <h3 class="arch-heading">האזנה ב-Spotify וקטלוג סטרימינג</h3>
              <p class="arch-subtitle">התאמות מאומתות דרך Deezer ISRC ו-iTunes IL לשימוש ישיר ב-Spotify או לייבוא דרך Soundiiz.</p>
            </div>
            <div class="about-stats-grid">
              <div class="about-stat sp-stat"><strong>{sp_total}</strong><span>רצועות מותאמות</span></div>
              <div class="about-stat sp-stat"><strong>{sp_unique}</strong><span>שירים ייחודיים</span></div>
              <div class="about-stat sp-stat"><strong>{sp_isrc}</strong><span>מאומתי ISRC</span></div>
            </div>
            <div class="sp-actions-row">
              {sp_open_btn}
              {sp_main_csv_btn}
            </div>
            {sp_col_block}
          </div>
        </div>

        <div class="card">
          <div class="sp-list-controls">
            <div class="search-hero" role="search">
              <div class="search-wrap search-wrap-hero">
                <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7.5"></circle>
                  <line x1="20" y1="20" x2="16.4" y2="16.4"></line>
                </svg>
                <input type="text" id="spSearchInput" role="searchbox" aria-label="חיפוש ברשימת Spotify לפי שיר, מבצע, אלבום או ISRC" placeholder="חיפוש שיר, מבצע, אלבום או ISRC..." oninput="onSearchInput('sp')" />
                <span id="spSearchKbd" class="search-kbd" title="קיצור מקלדת לחיפוש" aria-hidden="true">/</span>
                <button id="spSearchClearBtn" class="search-clear" type="button" onclick="clearSearch('sp')" title="נקה חיפוש (Esc)" aria-label="נקה חיפוש"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
              </div>
            </div>
            <div class="toolbar">
              <select id="spFilterSelect" aria-label="סינון רצועות סטרימינג" onchange="renderSpotifyTable()">
                <option value="ALL">כל ההתאמות ({len(spotify_tracks_js)})</option>
                <option value="isrc">מאומתי ISRC בלבד ({sp_isrc})</option>
                <option value="yt">קיימים גם ביוטיוב</option>
                <option value="arch">תגליות ארכיון בלבד ({sp_arch_disc})</option>
              </select>
              <span id="spCountChip" class="count-chip" style="display:none;"></span>
            </div>
          </div>
          <div class="table-wrap">
            <table class="songs-table sp-table">
              <thead>
                <tr>
                  <th style="text-align:center;">#</th>
                  <th>שיר ושנה</th>
                  <th>מבצע ואלבום</th>
                  <th>אורך</th>
                  <th>קישורים</th>
                </tr>
              </thead>
              <tbody id="spBody"></tbody>
            </table>
          </div>
        </div>
      </div>
    </div>"""

    reg = load_registry()
    repo_url = reg.get("repo_url", "https://github.com/DMTsurel/playlists").rstrip("/")
    site_title_he = reg.get("site_title_he", "אוספי מלחינים ישראלים — נגן אינטראקטיבי וקטלוג")
    report_issue_url = f"{repo_url}/issues/new"
    collections_summary = [
        {
            "@type": "MusicPlaylist",
            "name": c["title"],
            "numTracks": len(c["vids"]),
            "url": f"{cfg.public_url}?collection={c['id']}",
        }
        for c in collections_list
    ]
    same_as_links = []
    if cfg.youtube_playlist_id:
        same_as_links.append(f"https://www.youtube.com/playlist?list={cfg.youtube_playlist_id}")
    if cfg.spotify_playlist_url:
        same_as_links.append(cfg.spotify_playlist_url)
    player_ld: dict[str, Any] = {
        "@context": "https://schema.org",
        "@type": "MusicPlaylist",
        "name": cfg.playlist_title_he,
        "description": meta_desc,
        "url": cfg.public_url,
        "inLanguage": "he",
        "numTracks": total_videos,
        "image": f"https://i.ytimg.com/vi/{first_vid}/hqdefault.jpg" if first_vid else "",
        "author": {"@type": "Person", "name": cfg.name_he},
        "isPartOf": {"@type": "WebSite", "name": site_title_he, "url": reg.get("base_url", "https://dmtsurel.github.io/playlists").rstrip("/") + "/"},
    }
    if not player_ld["image"]:
        player_ld.pop("image", None)
    if same_as_links:
        player_ld["sameAs"] = same_as_links
    if collections_summary:
        player_ld["hasPart"] = collections_summary
    player_ld_json = json.dumps(player_ld, ensure_ascii=False, indent=2).replace("</", "<\\/")

    about_desc_text = cfg.playlist_description_he or meta_desc
    about_collections_li = (
        f"<li><strong>{len(collections_list)} אוספי משנה</strong> ממוקדים לפי נושא, תקופה והפקה (זמינים בתפריט הבחירה).</li>"
        if collections_list
        else ""
    )
    about_yt_link = (
        f'<a class="btn btn-youtube btn-sm" href="https://www.youtube.com/playlist?list={html.escape(cfg.youtube_playlist_id)}" target="_blank" rel="noopener">פלייליסט ב-YouTube ↗</a>'
        if cfg.youtube_playlist_id
        else ""
    )
    about_sp_link = (
        f'<a class="btn btn-spotify btn-sm" href="{html.escape(cfg.spotify_playlist_url)}" target="_blank" rel="noopener">פלייליסט ב-Spotify ↗</a>'
        if cfg.spotify_playlist_url
        else ""
    )

    if standalone:
        css_text = (ASSETS_DIR / "player.css").read_text(encoding="utf-8")
        js_text = (ASSETS_DIR / "player.js").read_text(encoding="utf-8")
        safe_data_json = json.dumps(playlist_data_obj, ensure_ascii=False, indent=2).replace("</script>", "<\\/script>")
        safe_js_text = js_text.replace("</script>", "<\\/script>")
        style_block = f"<style>\n{css_text}  </style>"
        script_block = f"<script>\n    window.PLAYLIST_DATA = {safe_data_json};\n{safe_js_text}  </script>"
    else:
        css_v = hashlib.sha256((ASSETS_DIR / "player.css").read_bytes()).hexdigest()[:8]
        js_v = hashlib.sha256((ASSETS_DIR / "player.js").read_bytes()).hexdigest()[:8]
        data_v = hashlib.sha256(
            json.dumps(playlist_data_obj, ensure_ascii=False, sort_keys=True).encode("utf-8")
        ).hexdigest()[:8]
        style_block = f'<link rel="stylesheet" href="../assets/player.css?v={css_v}" />'
        script_block = (
            f'<script src="./playlist_data.js?v={data_v}"></script>\n'
            f'  <script src="../assets/player.js?v={js_v}"></script>'
        )

    return f"""<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{html.escape(cfg.playlist_title_he)} – האוסף המקיף ({total_videos} ביצועים ביוטיוב + {unmatched_songs_count} שירי ארכיון)</title>
  <link rel="canonical" href="{html.escape(cfg.public_url)}" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b1120' stroke='%23f59e0b' stroke-width='3'/%3E%3Ctext x='32' y='45' font-size='36' text-anchor='middle' fill='%23fbbf24'%3E%E2%99%AB%3C/text%3E%3C/svg%3E" />
  <meta name="description" content="{html.escape(meta_desc)}" />
  <meta property="og:title" content="{html.escape(cfg.playlist_title_he)} – האוסף המקיף ({total_videos} ביצועים + {unmatched_songs_count} שירי ארכיון)" />
  <meta property="og:description" content="{html.escape(og_desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="he_IL" />
  <meta property="og:site_name" content="{html.escape(site_title_he)}" />
  <meta property="og:url" content="{html.escape(cfg.public_url)}" />
  <meta property="og:image" content="https://i.ytimg.com/vi/{html.escape(first_vid)}/hqdefault.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{html.escape(cfg.playlist_title_he)} – האוסף המקיף ({total_videos} ביצועים + {unmatched_songs_count} שירי ארכיון)" />
  <meta name="twitter:description" content="{html.escape(og_desc)}" />
  <meta name="twitter:image" content="https://i.ytimg.com/vi/{html.escape(first_vid)}/hqdefault.jpg" />
  <script type="application/ld+json">
{player_ld_json}
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@600;700;800&family=Heebo:wght@400;500;600;700&display=swap" rel="stylesheet">
  {style_block}
</head>
<body>
  <div class="container">
    <!-- כותרת עליונה נקייה ומאוחדת עם לשוניות וניגון -->
    <header class="top-header">
      <div class="header-brand">
        {hub_link_html}<h1 class="brand-title">
          {html.escape(cfg.playlist_title_he)}
          <span class="brand-meta">{total_catalog_songs} שירים</span>
        </h1>
      </div>

      <div class="header-nav-group">
        <div class="tabs-bar" role="tablist" aria-label="תצוגת אוסף">
          <button id="tabBtnYt" class="tab-btn active" type="button" role="tab" aria-selected="true" aria-controls="tabYtContent" onclick="switchTab('yt')">
            פלייליסט <span class="tab-count">({total_videos})</span>
          </button>
          <button id="tabBtnArch" class="tab-btn" type="button" role="tab" aria-selected="false" aria-controls="tabArchContent" onclick="switchTab('arch')">
            <span class="tab-lbl-full">ארכיון נדירים</span><span class="tab-lbl-short">ארכיון</span> <span class="tab-count">({unmatched_songs_count})</span>
          </button>{sp_tab_btn_html}
        </div>

        <div class="header-actions">
          <button id="playPlaylistBtn" class="btn btn-gold btn-hero-play" type="button" onclick="startPlaylistPlayback()"><svg class="ui-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg> <span>נגן פלייליסט</span></button>{yt_playlist_btn_html}{spotify_playlist_btn_html}
          <button id="aboutHeaderBtn" class="icon-btn icon-btn-sm header-info-btn" type="button" onclick="openModal('aboutModal', this)" title="אודות האוסף והמקורות" aria-label="אודות האוסף והמקורות"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><line x1="12" y1="16" x2="12" y2="11.5"/><circle cx="12" cy="8" r="0.7" fill="currentColor" stroke="none"/></svg></button>
        </div>
      </div>
    </header>

    <!-- לשונית 1: פלייליסט יוטיוב -->
    <div id="tabYtContent" role="tabpanel" aria-labelledby="tabBtnYt">
      <div class="player-layout">
        <div class="search-hero player-search-area" role="search">
          <div class="search-wrap search-wrap-hero">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7.5"></circle>
              <line x1="20" y1="20" x2="16.4" y2="16.4"></line>
            </svg>
            <input type="text" id="searchInput" role="searchbox" aria-label="חיפוש שיר, מבצע או אלבום" placeholder="חיפוש שיר, מבצע או אלבום..." oninput="onSearchInput('yt')" />
            <span id="searchKbd" class="search-kbd" title="קיצור מקלדת לחיפוש" aria-hidden="true">/</span>
            <button id="searchClearBtn" class="search-clear" type="button" onclick="clearSearch('yt')" title="נקה חיפוש (Esc)" aria-label="נקה חיפוש"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
          </div>
        </div>

        <!-- כרטיס הנגן הדביק -->
        <div class="card sticky-player">
          <div id="failoverBanner" class="failover-banner" style="display:none;"></div>
          <div id="ytFrameWrap" class="yt-frame-wrap">
            <div id="ytFrame"></div>
          </div>

          <div class="transport-bar" aria-label="פקדי ניגון">
            <button id="shuffleBtn" class="icon-btn" type="button" onclick="toggleShuffle()" aria-pressed="false" title="ניגון אקראי (S)" aria-label="ניגון אקראי"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg></button>
            <button class="icon-btn" type="button" onclick="playPrev()" title="השיר הקודם (P)" aria-label="השיר הקודם"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg></button>
            <button id="mainPlayPauseBtn" class="icon-btn transport-play-btn" type="button" onclick="togglePlayPause()" title="ניגון / השהיה (Space / K)" aria-label="ניגון או השהיה"><svg class="ui-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg></button>
            <button class="icon-btn" type="button" onclick="playNext()" title="השיר הבא (N)" aria-label="השיר הבא"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg></button>
            <button id="repeatBtn" class="icon-btn" type="button" onclick="toggleRepeatOne()" aria-pressed="false" title="ניגון חוזר לשיר הנוכחי (R)" aria-label="ניגון חוזר לשיר הנוכחי"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 2 21 6 17 10"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><polyline points="7 22 3 18 7 14"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><text x="12" y="15.5" font-size="8.5" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none">1</text></svg></button>
          </div>

          <div class="np-header">
            <div class="np-title-row">
              <div id="nowPlayingTitle" class="clickable-title" role="button" tabindex="0" onclick="scrollToActiveRow()" onkeydown="handleActivatableKey(event)" title="גלול לשיר המתנגן ברשימה">בחר שיר מהרשימה</div>
              <div class="np-title-actions">
                <button class="icon-btn icon-btn-sm" type="button" onclick="scrollToActiveRow()" title="גלול לשיר המתנגן בטבלה" aria-label="גלול לשיר המתנגן בטבלה"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg></button>
                <button id="npShareBtn" class="icon-btn icon-btn-sm" type="button" onclick="copyShareUrl()" title="שתף או העתק קישור ישיר לשיר זה" aria-label="שתף או העתק קישור ישיר לשיר זה"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg></button>
                <button id="npFavBtn" class="icon-btn icon-btn-sm" type="button" onclick="toggleCurrentFavorite()" aria-pressed="false" title="הוסף / הסר מהמועדפים (F)" aria-label="הוסף או הסר מהמועדפים"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg></button>
                <button id="npReportBtn" class="icon-btn icon-btn-sm" type="button" onclick="openReportModal('song', this)" title="דווח על טעות או הצע ביצוע לשיר זה" aria-label="דווח על טעות או הצע ביצוע לשיר זה"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V4"/><path d="M4 5h12l-2 4 2 4H4"/></svg></button>
              </div>
            </div>
            <div id="nowPlayingMeta" class="np-meta"></div>
            <div id="nowPlayingCredits" class="np-credits"></div>
            <div id="nowPlayingVersions" class="np-versions" style="display:none;"></div>
            <div id="nowPlayingLinks" class="archive-pills np-links"><a id="openOnYt" class="arch-pill" href="#" target="_blank" rel="noopener noreferrer">YouTube ↗</a></div>
          </div>
        </div>

        <!-- כרטיס רשימת השירים -->
        <div class="card playlist-card">
          <div id="ytStickyControls" class="list-sticky-controls">
            <!-- שורת מיון וסינון נקייה -->
            <div class="toolbar">
              <select id="sortSelect" aria-label="מיון שירים" onchange="renderTable()">
                <option value="canonical">מיון: קלאסיקות</option>
                <option value="chrono_asc">כרונולוגי (ישן לחדש)</option>
                <option value="chrono_desc">כרונולוגי (חדש לישן)</option>
                <option value="albums">לפי אלבומים</option>
                <option value="popularity">לפי תפוצה באקו"ם</option>
                <option value="title_asc">שם השיר (א'–ת')</option>
                <option value="perf_asc">שם המבצע (א'–ת')</option>
              </select>{collection_select_html}
              <button id="onePerSongBtn" class="btn btn-outline btn-sm" type="button" onclick="toggleOnePerSong()" aria-pressed="false" title="סנן לביצוע מוביל אחד לכל שיר (מדלג על גרסאות כפולות בלי למחוק אותן)">
                ביצוע אחד לשיר
              </button>
              <button id="favOnlyBtn" class="btn btn-outline btn-sm" type="button" onclick="toggleFavOnly()" aria-pressed="false" title="הצג רק ביצועים שסימנת כמועדפים">
                <svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                <span>מועדפים</span><span id="favCountSpan" class="pill-count" style="display:none;"></span>
              </button>
              <button id="advFilterBtn" class="btn btn-outline btn-sm" type="button" aria-expanded="false" aria-controls="advancedDrawer" onclick="toggleAdvancedFilters()">
                <svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
                <span>סינון</span> <span id="activeFiltersBadge" class="filter-count-dot" style="display:none;"></span>
              </button>
              <span id="ytCountChip" class="count-chip" style="display:none;"></span>
            </div>

            <!-- מגירת סינון (מוסתרת כברירת מחדל) -->
            <div id="advancedDrawer" class="advanced-drawer">
              <select id="decadeFilter" aria-label="סינון לפי עשור" onchange="renderTable()">
                <option value="ALL">כל העשורים ({total_videos})</option>
                {decade_options_html}
              </select>
              <select id="tierFilter" aria-label="סינון לפי סוג ביצוע" onchange="renderTable()">
                <option value="ALL">כל סוגי הביצועים ({total_videos})</option>
                {tier_options_html}
              </select>
              <select id="roleFilter" aria-label="סינון לפי תפקיד יצירה" onchange="renderTable()">
                <option value="ALL">כל תפקידי היצירה ({total_videos})</option>
                {role_options_html}
              </select>
              <button class="btn btn-ghost btn-sm" type="button" onclick="resetAllFilters()" title="אפס את כל המסננים">איפוס</button>
            </div>

            <!-- שורת תגיות מסננים פעילים -->
            <div id="activeFilterChips" class="active-chips-bar" style="display:none;"></div>

            <!-- ניווט מהיר בין חלקים במיון קלאסיקות -->
            <div id="blockJumpBar" class="block-jump-bar" style="display:none;"></div>

            <div id="outOfFilterBanner" class="out-of-filter-banner" style="display:none;" role="status" aria-live="polite"></div>
          </div>

          <div class="table-wrap">
            <table class="songs-table">
              <thead>
                <tr>
                  <th style="text-align:center;">#</th>
                  <th>שיר</th>
                  <th>מבצע ואלבום</th>
                  <th style="text-align:left;">אורך</th>
                </tr>
              </thead>
              <tbody id="songsBody"></tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- לשונית 2: ארכיון שירים נדירים שלא ביוטיוב -->
    <div id="tabArchContent" role="tabpanel" aria-labelledby="tabBtnArch" style="display:none;">
      <div class="card">
        <div id="archStickyControls" class="list-sticky-controls arch-sticky-controls">
          <div class="arch-header-row">
            <div>
              <h3 class="arch-heading">ארכיון נדירים</h3>
              <p class="arch-subtitle">
                שירים שאינם ביוטיוב, עם קישורים ישירים למאגרים ולהקלטות פתוחות.
              </p>
            </div>
            <span id="archCountChip" class="count-chip" style="display:none;"></span>
          </div>
          <div class="search-hero" role="search">
            <div class="search-wrap search-wrap-hero">
              <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7.5"></circle>
                <line x1="20" y1="20" x2="16.4" y2="16.4"></line>
              </svg>
              <input type="text" id="archSearchInput" role="searchbox" aria-label="חיפוש בארכיון לפי שיר או מבצע" placeholder="חיפוש בארכיון לפי שיר או מבצע..." oninput="onSearchInput('arch')" />
              <span id="archSearchKbd" class="search-kbd" title="קיצור מקלדת לחיפוש" aria-hidden="true">/</span>
              <button id="archSearchClearBtn" class="search-clear" type="button" onclick="clearSearch('arch')" title="נקה חיפוש (Esc)" aria-label="נקה חיפוש"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
            </div>
          </div>
          <div class="toolbar">
            <button id="archAudioOnlyBtn" class="btn btn-outline btn-sm" type="button" onclick="toggleArchAudioOnly()" aria-pressed="false" title="סנן לשירים שקיימת עבורם הקלטת שמע פתוחה להאזנה חופשית באתר הספרייה הלאומית או בזמרשת">
              <svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>
              <span>קיימת הקלטה להאזנה ({as_audio})</span>
            </button>
            <select id="archRoleFilter" aria-label="סינון ארכיון לפי תפקיד" onchange="renderArchiveTable()">
              <option value="ALL">כל התפקידים ({unmatched_songs_count})</option>
              {arch_role_options_html}
            </select>
            <select id="archSourceFilter" aria-label="סינון ארכיון לפי מאגר" onchange="renderArchiveTable()">
              <option value="ALL">כל המאגרים ({unmatched_songs_count})</option>
              <option value="nli">הספרייה הלאומית ({arch_src_counts.get('nli', 0)})</option>
              <option value="acum">אקו"ם ({arch_src_counts.get('acum', 0)})</option>
              <option value="shironet">שירונט ({arch_src_counts.get('shironet', 0)})</option>
              <option value="zemereshet">זמרשת ({arch_src_counts.get('zemereshet', 0)})</option>
            </select>
            <button id="archResetBtn" class="btn btn-ghost btn-sm" type="button" onclick="resetArchiveFilters()" style="display:none;" title="אפס את מסנני הארכיון">איפוס</button>
          </div>
          <div id="archActiveFilterChips" class="active-chips-bar" style="display:none;"></div>
        </div>
        <div class="table-wrap">
          <table class="archive-table">
            <thead>
              <tr>
                <th style="text-align:center;">#</th>
                <th>שיר ושנה</th>
                <th>מבצעים ותפקיד</th>
                <th>קישורים</th>
              </tr>
            </thead>
            <tbody id="archiveBody"></tbody>
          </table>
        </div>
      </div>
    </div>
{sp_tab_content_html}

    <footer class="site-footer">
      <div class="site-footer-meta">
        <span>{html.escape(cfg.footer_label_he or cfg.playlist_title_he)}</span>
        <span class="footer-sep" aria-hidden="true">·</span>
        <span>{total_videos} ביצועים · {unique_songs_count} שירים מנוגנים · {unmatched_songs_count} בארכיון</span>
      </div>
      <div class="site-footer-actions">
        <button class="footer-link-btn" type="button" onclick="openModal('aboutModal', this)">אודות האוסף</button>
        <button class="footer-link-btn footer-link-accent" type="button" onclick="openReportModal('general', this)">דווח על טעות / הצע ביצוע</button>
        <a class="footer-link" href="../">כל האוספים</a>
        <a class="footer-link" href="{html.escape(repo_url)}" target="_blank" rel="noopener">GitHub ↗</a>
      </div>
    </footer>
  </div>

  <!-- חלון אודות האוסף -->
  <div id="aboutModal" class="modal-backdrop" hidden onclick="onModalBackdropClick(event, 'aboutModal')">
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="aboutModalTitle">
      <div class="modal-header">
        <h2 id="aboutModalTitle" class="modal-title">אודות {html.escape(cfg.playlist_title_he)}</h2>
        <button class="icon-btn icon-btn-sm" type="button" onclick="closeModal('aboutModal')" aria-label="סגור חלון אודות"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      </div>
      <div class="modal-body">
        <p class="modal-lead">{html.escape(about_desc_text)}</p>
        <div class="about-stats-grid">
          <div class="about-stat"><strong>{total_catalog_songs}</strong><span>שירים בקטלוג</span></div>
          <div class="about-stat"><strong>{total_videos}</strong><span>ביצועים ביוטיוב</span></div>
          <div class="about-stat"><strong>{unmatched_songs_count}</strong><span>באוסף הארכיון</span></div>
        </div>
        <h3 class="modal-section-title">מבנה האוסף ומקורות</h3>
        <ul class="modal-list">
          <li>נתוני השירים, הקרדיטים והשנים אומתו מול <strong>אקו&quot;ם</strong>, <strong>הספרייה הלאומית</strong> (בית לזמר העברי), <strong>שירונט</strong>, <strong>זמרשת</strong>, <strong>ויקיפדיה</strong>, <strong>סטריאו ומונו</strong>, <strong>פזמונט</strong>, <strong>Discogs</strong> ו־<strong>MusicBrainz</strong>.</li>
          <li>הסדר הראשי מחלק בין <strong>קלאסיקות מובילות</strong>, <strong>אלבומים ותקופות</strong> בפרקים נושאיים, <strong>ביצועים נוספים</strong> ו<strong>תוכניות טלוויזיה מלאות</strong> — וניתן לעבור גם למיון כרונולוגי, לפי אלבום או תפוצה.</li>
          {about_collections_li}
          <li>בדיקת תקינות אוטומטית עוקבת אחר קישורי YouTube ושומרת גיבויים חלופיים למניעת היעלמות שירים.</li>
        </ul>
        <h3 class="modal-section-title">קיצורי מקלדת</h3>
        <div class="shortcuts-grid">
          <div><kbd>Space</kbd> / <kbd>K</kbd> <span>ניגון / השהיה</span></div>
          <div><kbd>N</kbd> / <kbd>P</kbd> <span>שיר הבא / קודם</span></div>
          <div><kbd>S</kbd> <span>ניגון אקראי</span></div>
          <div><kbd>R</kbd> <span>חזרה על שיר</span></div>
          <div><kbd>F</kbd> <span>הוספה למועדפים</span></div>
          <div><kbd>/</kbd> <span>חיפוש מהיר</span></div>
          <div><kbd>Esc</kbd> <span>סגירת חלון / ניקוי חיפוש</span></div>
        </div>
        <div class="modal-links-row">
          {about_yt_link}
          {about_sp_link}
          <button class="btn btn-outline btn-sm" type="button" onclick="closeModal('aboutModal'); openReportModal('general', this);">דווח על טעות / הצע ביצוע</button>
          <a class="btn btn-ghost btn-sm" href="{html.escape(repo_url)}" target="_blank" rel="noopener">קוד ונתונים ב-GitHub ↗</a>
        </div>
      </div>
    </div>
  </div>

  <!-- חלון דיווח על טעות / הצעת ביצוע -->
  <div id="reportModal" class="modal-backdrop" hidden onclick="onModalBackdropClick(event, 'reportModal')">
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="reportModalTitle">
      <div class="modal-header">
        <h2 id="reportModalTitle" class="modal-title">דווח על טעות / הצע ביצוע</h2>
        <button class="icon-btn icon-btn-sm" type="button" onclick="closeModal('reportModal')" aria-label="סגור חלון דיווח"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      </div>
      <div class="modal-body">
        <p class="modal-lead">מצאתם שנת הקלטה שגויה, קרדיט חסר, קישור שבור או ביצוע שראוי להוסיף לאוסף? מלאו פרטים קצרים ופתיחת הפנייה ב־GitHub תיטען מראש.</p>
        <form id="reportForm" class="report-form" onsubmit="return submitReportForm(event)">
          <label class="form-field">
            <span>סוג הפנייה</span>
            <select id="reportType" onchange="updateReportPreview()">
              <option value="metadata">תיקון פרטים (שנה, מבצע, אלבום או קרדיט)</option>
              <option value="broken">סרטון שבור, חסום או לא זמין</option>
              <option value="suggest">הצעת ביצוע / שיר חדש להוספה</option>
              <option value="order">הערה על סדר, קטגוריה או פלייליסט משנה</option>
              <option value="other">הערה כללית / שיפור לנגן</option>
            </select>
          </label>
          <label class="form-field">
            <span>שיר / ביצוע קשור (אופציונלי)</span>
            <input type="text" id="reportSongInput" placeholder="למשל: ירושלים של זהב — נעמי שמר" oninput="updateReportPreview()" />
          </label>
          <label class="form-field">
            <span>פרטים (מה לתקן, קישור למקור או ל־YouTube)</span>
            <textarea id="reportDetails" rows="4" placeholder="כתבו בקצרה מה לא מדויק ומה התיקון המוצע, או הדביקו קישור לביצוע מומלץ..." oninput="updateReportPreview()"></textarea>
          </label>
          <div class="report-actions">
            <a id="reportGithubLink" class="btn btn-gold" href="{html.escape(report_issue_url)}" target="_blank" rel="noopener noreferrer">פתח דיווח ב-GitHub ↗</a>
            <button class="btn btn-outline" type="button" onclick="copyReportText()">העתק פרטי דיווח</button>
          </div>
          <p class="report-hint">אין חשבון GitHub? לחצו על &ldquo;העתק פרטי דיווח&rdquo; והדביקו בכל ערוץ שתרצו.</p>
        </form>
      </div>
    </div>
  </div>

  <button id="backToTopBtn" class="back-to-top-btn" type="button" onclick="window.scrollTo({{top: 0, behavior: 'smooth'}})" title="חזרה לראש הרשימה" aria-label="חזרה לראש הרשימה"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg></button>

  <div id="miniPlayerBar" class="mini-player-bar" role="region" aria-label="נגן מוקטן">
    <div id="miniProgressWrap" class="mini-progress-wrap" role="slider" tabindex="0" aria-label="סרגל התקדמות ניגון" onclick="seekFromMiniBar(event)" title="לחץ לדילוג לנקודה בשיר">
      <div id="miniProgressFill" class="mini-progress-fill"></div>
    </div>
    <div class="mini-player-inner">
      <div class="mini-song-info" onclick="scrollToTopPlayer()" title="חזרה לנגן הווידאו בראש העמוד">
        <img id="miniThumb" class="mini-thumb" src="" alt="" loading="lazy" />
        <div class="mini-text">
          <div id="miniTitle" class="mini-title">בחר שיר מהרשימה</div>
          <div class="mini-perf"><span id="miniTimeText" class="mini-time-text"></span><span id="miniPerf"></span></div>
        </div>
      </div>
      <div class="mini-controls">
        <div class="mini-transport">
          <button class="icon-btn icon-btn-sm mini-hide-mobile" type="button" onclick="playPrev()" title="השיר הקודם (P)" aria-label="השיר הקודם"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg></button>
          <button id="miniPlayBtn" class="btn btn-gold btn-icon" type="button" onclick="togglePlayPause()" title="ניגון / השהיה (Space / K)" aria-label="ניגון או השהיה"><svg class="ui-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg></button>
          <button class="icon-btn icon-btn-sm" type="button" onclick="playNext()" title="השיר הבא (N)" aria-label="השיר הבא"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg></button>
        </div>
        <button id="miniFavBtn" class="icon-btn icon-btn-sm mini-hide-mobile" type="button" onclick="toggleCurrentFavorite()" aria-pressed="false" title="הוסף / הסר מהמועדפים (F)" aria-label="הוסף או הסר מהמועדפים"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg></button>
        <button class="icon-btn icon-btn-sm" type="button" onclick="scrollToTopPlayer()" title="חזרה לנגן הווידאו" aria-label="חזרה לנגן הווידאו"><svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg></button>
      </div>
    </div>
  </div>
  <div id="shareToast" class="share-toast" role="status" aria-live="polite">הקישור הישיר לשיר הועתק</div>

  {script_block}
</body>
</html>
"""


def build_composer(slug: str, standalone: bool = False, rebuild_hub: bool = True) -> dict[str, Any]:
    """Normalize playlist, build thin HTML + playlist_data.js, browser scripts, exports, and optional Hub."""
    cfg = load_composer(slug)
    playlist_json_path = cfg.playlist_json
    data = json.loads(playlist_json_path.read_text(encoding="utf-8"))

    if validate_and_normalize_playlist(data, cfg):
        playlist_json_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    playlist = data["playlist"]
    matched_entries = [item for item in playlist if item.get("selected_video")]
    unmatched_entries = [item for item in playlist if not item.get("selected_video")]

    total_videos = len(matched_entries)
    unmatched_songs_count = len(unmatched_entries)
    total_catalog_songs = len({item["title"] for item in playlist})

    browser_paths = generate_browser_scripts(matched_entries, cfg)
    songs_js, archive_songs_js, counts = _build_songs_and_archive_payloads(matched_entries, unmatched_entries, cfg)

    reg = load_registry()
    config_payload: dict[str, Any] = {
        "slug": cfg.slug,
        "name_he": cfg.name_he,
        "playlist_title_he": cfg.playlist_title_he,
        "collection_prefix_he": cfg.collection_prefix_he,
        "storage_prefix": cfg.storage_prefix,
        "is_performer": cfg.is_performer,
        "creator_album_tiers": cfg.creator_album_tiers,
        "public_url": cfg.public_url,
        "repo_url": reg.get("repo_url", "https://github.com/DMTsurel/playlists").rstrip("/"),
    }
    if cfg.block_meta:
        config_payload["block_meta"] = cfg.block_meta
    if cfg.jump_groups:
        config_payload["jump_groups"] = cfg.jump_groups

    collections_js, collection_paths = export_collections(matched_entries, songs_js, cfg)

    sp_tracks_payload: list[dict[str, Any]] = []
    sp_stats_payload: dict[str, Any] = {}
    sp_matches_path = cfg.dir / "spotify_export" / "spotify_streaming_matches.json"
    if sp_matches_path.exists():
        try:
            sp_raw = json.loads(sp_matches_path.read_text(encoding="utf-8"))
            yt_idx_to_vid = {s["n"]: s["vid"] for s in songs_js if s.get("vid")}
            raw_list = list(sp_raw.get("tracks") or [])
            seen_isrc = {str(t.get("isrc") or "") for t in raw_list if t.get("isrc")}
            for ad in sp_raw.get("archive_discoveries") or []:
                isrc_k = str(ad.get("isrc") or "")
                if not isrc_k or isrc_k not in seen_isrc:
                    raw_list.append(ad)
                    if isrc_k:
                        seen_isrc.add(isrc_k)
            for idx_sp, t in enumerate(raw_list, 1):
                yt_n = t.get("youtube_index")
                yt_vid = yt_idx_to_vid.get(yt_n, "") if not t.get("is_archive_discovery") else ""
                dur_s = int(t.get("duration_sec") or 0)
                sp_tracks_payload.append({
                    "n": idx_sp,
                    "title": t.get("catalog_title") or t.get("stream_title") or "",
                    "stitle": t.get("stream_title") or "",
                    "year": str(t.get("year") or ""),
                    "perf": t.get("youtube_performer") or t.get("stream_artist") or "",
                    "sartist": t.get("stream_artist") or "",
                    "salbum": t.get("stream_album") or "",
                    "dur": f"{dur_s // 60}:{dur_s % 60:02d}" if dur_s > 0 else "",
                    "isrc": t.get("isrc") or "",
                    "prov": t.get("provider") or "",
                    "purl": t.get("provider_url") or "",
                    "yt_vid": yt_vid,
                    "arch": bool(t.get("is_archive_discovery")),
                })
            st_raw = sp_raw.get("stats") or {}
            sp_stats_payload = {
                "total": len(sp_tracks_payload),
                "unique": int(st_raw.get("unique_songs_covered") or len({x["title"] for x in sp_tracks_payload})),
                "isrc_exact": int(st_raw.get("deezer_isrc_exact") or sum(1 for x in sp_tracks_payload if x["isrc"])),
                "archive_disc": int(st_raw.get("archive_discoveries") or sum(1 for x in sp_tracks_payload if x["arch"])),
            }
        except Exception as exc:
            print(f"[warn] could not read spotify matches for {cfg.slug}: {exc}")

    sp_id_m = re.search(r"playlist/([A-Za-z0-9]+)", cfg.spotify_playlist_url or "")
    if sp_id_m:
        config_payload["spotify_playlist_id"] = sp_id_m.group(1)
    if cfg.spotify_playlist_url:
        config_payload["spotify_playlist_url"] = cfg.spotify_playlist_url

    playlist_data_obj: dict[str, Any] = {
        "config": config_payload,
        "songs": songs_js,
        "archiveSongs": archive_songs_js,
    }
    if collections_js:
        playlist_data_obj["collections"] = collections_js
    if sp_tracks_payload:
        playlist_data_obj["spotifyTracks"] = sp_tracks_payload
        playlist_data_obj["spotifyStats"] = sp_stats_payload
    safe_pd_json = json.dumps(playlist_data_obj, ensure_ascii=False, indent=2).replace("</script>", "<\\/script>")
    cfg.playlist_data_js.write_text(f"window.PLAYLIST_DATA = {safe_pd_json};\n", encoding="utf-8")

    thin_html = _render_player_html(
        cfg,
        playlist_data_obj,
        counts,
        total_videos=total_videos,
        unmatched_songs_count=unmatched_songs_count,
        total_catalog_songs=total_catalog_songs,
        standalone=False,
    )
    cfg.index_html.write_text(thin_html, encoding="utf-8")

    generated_paths: list[Path] = [*browser_paths, cfg.playlist_data_js, cfg.index_html, *collection_paths]
    legacy_path = cfg.legacy_player_html
    if legacy_path:
        legacy_html = (
            _render_player_html(
                cfg,
                playlist_data_obj,
                counts,
                total_videos=total_videos,
                unmatched_songs_count=unmatched_songs_count,
                total_catalog_songs=total_catalog_songs,
                standalone=True,
            )
            if standalone
            else thin_html
        )
        legacy_path.write_text(legacy_html, encoding="utf-8")
        generated_paths.append(legacy_path)

    secondary_paths = sync_all_secondary_exports(data, cfg)
    generated_paths.extend(secondary_paths)

    matched_videos_cnt, matched_songs_cnt, unmatched_songs_cnt, total_songs_cnt = _read_composer_counts(cfg)
    readme_path = sync_composer_readme(cfg, matched_videos_cnt, matched_songs_cnt, unmatched_songs_cnt, total_songs_cnt)
    if readme_path:
        generated_paths.append(readme_path)

    if rebuild_hub:
        generated_paths.append(build_hub())

    print(f"עודכנו בהצלחה כל קובצי המלחין ({cfg.slug}):")
    for idx_p, p in enumerate(generated_paths, 1):
        print(f"  {idx_p}. {p}")

    return {
        "slug": cfg.slug,
        "total_videos": total_videos,
        "unmatched_songs": unmatched_songs_count,
        "total_catalog_songs": total_catalog_songs,
        "paths": [str(p) for p in generated_paths],
    }


def _read_composer_counts(cfg: ComposerConfig) -> tuple[int, int, int, int]:
    """Read matched_videos, matched_songs, unmatched_songs, total_songs for a composer."""
    data = json.loads(cfg.playlist_json.read_text(encoding="utf-8"))
    stats = data.get("stats") or {}
    if all(k in stats for k in ("matched_videos", "matched_songs", "unmatched_songs", "total_songs")):
        return (
            int(stats["matched_videos"]),
            int(stats["matched_songs"]),
            int(stats["unmatched_songs"]),
            int(stats["total_songs"]),
        )
    playlist = data.get("playlist", [])
    matched = [x for x in playlist if x.get("selected_video")]
    unmatched = [x for x in playlist if not x.get("selected_video")]
    return (
        len(matched),
        len({x["title"] for x in matched}),
        len(unmatched),
        len({x["title"] for x in playlist}),
    )


def sync_composer_readme(
    cfg: ComposerConfig,
    matched_videos: int,
    matched_songs: int,
    unmatched_songs: int,
    total_songs: int,
) -> Path | None:
    """Keep `<slug>/README.md` count badges and Spotify link in sync with current playlist data."""
    readme_path = cfg.dir / "README.md"
    if not readme_path.exists():
        return None
    orig = readme_path.read_text(encoding="utf-8")
    updated = orig
    updated = re.sub(r"כל \d+ שירי", f"כל {total_songs} שירי", updated)
    updated = re.sub(
        r"פלייליסט יוטיוב מקיף \(\d+ ביצועים על פני \d+ שירים\)",
        f"פלייליסט יוטיוב מקיף ({matched_videos} ביצועים על פני {matched_songs} שירים)",
        updated,
    )
    updated = re.sub(
        r"ביצוע אחד לכל שיר \(\d+\)",
        f"ביצוע אחד לכל שיר ({matched_songs})",
        updated,
    )
    updated = re.sub(
        r"ארכיון משלים \(\d+ שירים נדירים",
        f"ארכיון משלים ({unmatched_songs} שירים נדירים",
        updated,
    )
    updated = re.sub(
        r"\(\d+ ביצועי יוטיוב \+ \d+ שירי ארכיון\)",
        f"({matched_videos} ביצועי יוטיוב + {unmatched_songs} שירי ארכיון)",
        updated,
    )
    updated = re.sub(
        r"קטלוג \d+ השירים והאלבומים",
        f"קטלוג {total_songs} השירים והאלבומים",
        updated,
    )
    if cfg.spotify_playlist_url:
        sp_line = f"* 🎧 **הפלייליסט ב-Spotify:** {cfg.spotify_playlist_url}"
        if re.search(r"^\* 🎧 \*\*הפלייליסט ב-Spotify:\*\*.*$", updated, flags=re.MULTILINE):
            updated = re.sub(
                r"^\* 🎧 \*\*הפלייליסט ב-Spotify:\*\*.*$",
                sp_line,
                updated,
                flags=re.MULTILINE,
            )
        elif re.search(r"^\* ▶️ \*\*הפלייליסט המלא ב-YouTube:\*\*.*$", updated, flags=re.MULTILINE):
            updated = re.sub(
                r"^(\* ▶️ \*\*הפלייליסט המלא ב-YouTube:\*\*.*)$",
                rf"\1\n{sp_line}",
                updated,
                count=1,
                flags=re.MULTILINE,
            )
    if updated != orig:
        readme_path.write_text(updated, encoding="utf-8")
    return readme_path


def sync_root_readme(reg: dict[str, Any]) -> Path | None:
    """Refresh the `AUTO:CREATORS` section of root `README.md` from `creators.json` and composer stats."""
    readme_path = REPO_ROOT / "README.md"
    if not readme_path.exists():
        return None
    orig = readme_path.read_text(encoding="utf-8")
    start_marker = "<!-- AUTO:CREATORS_START -->"
    end_marker = "<!-- AUTO:CREATORS_END -->"
    if start_marker not in orig or end_marker not in orig:
        return None

    base_url = reg.get("base_url", "https://dmtsurel.github.io/playlists").rstrip("/") + "/"
    blocks: list[str] = []
    for entry in reg.get("creators", []):
        if not entry.get("enabled", True):
            continue
        cfg = load_composer(entry["slug"])
        matched_videos, matched_songs, unmatched_songs, total_songs = _read_composer_counts(cfg)
        lines = [
            f"* **[{cfg.name_he} (`{cfg.slug}/`)]({cfg.slug}/README.md)** — "
            f"`{matched_videos}` ביצועי יוטיוב על פני `{matched_songs}` שירים + "
            f"`{unmatched_songs}` שירי ארכיון משלימים (`{total_songs}` שירים בקטלוג).",
            f"  * 🌐 **הנגן האינטראקטיבי:** {base_url}{cfg.slug}/",
        ]
        if cfg.youtube_playlist_id:
            lines.append(
                f"  * ▶️ **פלייליסט ב-YouTube:** https://www.youtube.com/playlist?list={cfg.youtube_playlist_id}"
            )
        if cfg.spotify_playlist_url:
            lines.append(f"  * 🎧 **פלייליסט ב-Spotify:** {cfg.spotify_playlist_url}")
        blocks.append("\n".join(lines))

    new_inner = "\n".join(blocks)
    pattern = re.compile(rf"{re.escape(start_marker)}.*?{re.escape(end_marker)}", re.DOTALL)
    updated = pattern.sub(f"{start_marker}\n{new_inner}\n{end_marker}", orig, count=1)
    if updated != orig:
        readme_path.write_text(updated, encoding="utf-8")
    return readme_path


def build_hub() -> Path:
    """Render root playlists/index.html dynamically from creators.json and composer configs."""
    reg = load_registry()
    base_url = reg.get("base_url", "https://dmtsurel.github.io/playlists").rstrip("/") + "/"
    repo_url = reg.get("repo_url", "https://github.com/DMTsurel/playlists")

    cards_html: list[str] = []
    sitemap_entries: list[tuple[str, str, str]] = []
    hub_playlists_ld: list[dict[str, Any]] = []
    first_hub_image = ""
    latest_lastmod = ""
    for entry in reg.get("creators", []):
        if not entry.get("enabled", True):
            continue
        cfg = load_composer(entry["slug"])
        matched_videos, matched_songs, unmatched_songs, total_songs = _read_composer_counts(cfg)
        lastmod = (
            datetime.fromtimestamp(cfg.playlist_json.stat().st_mtime, tz=timezone.utc).strftime("%Y-%m-%d")
            if cfg.playlist_json.exists()
            else datetime.now(timezone.utc).strftime("%Y-%m-%d")
        )
        if lastmod > latest_lastmod:
            latest_lastmod = lastmod
        sitemap_entries.append((cfg.public_url, lastmod, "0.9"))
        if not first_hub_image and cfg.playlist_json.exists():
            try:
                pl_data = json.loads(cfg.playlist_json.read_text(encoding="utf-8")).get("playlist", [])
                first_match = next((it.get("selected_video", {}).get("video_id", "") for it in pl_data if it.get("selected_video")), "")
                if first_match:
                    first_hub_image = f"https://i.ytimg.com/vi/{first_match}/hqdefault.jpg"
            except Exception:
                pass
        desc = cfg.hub_description_he.format(
            matched_videos=matched_videos,
            matched_songs=matched_songs,
            unmatched_songs=unmatched_songs,
            total_songs=total_songs,
        )
        hub_playlists_ld.append(
            {
                "@type": "MusicPlaylist",
                "name": cfg.playlist_title_he,
                "url": cfg.public_url,
                "numTracks": matched_videos,
                "author": {"@type": "Person", "name": cfg.name_he},
            }
        )
        yt_btn = (
            f'\n          <a class="btn btn-youtube" href="https://www.youtube.com/playlist?list={html.escape(cfg.youtube_playlist_id)}" target="_blank" rel="noopener">פלייליסט ב-YouTube ↗</a>'
            if cfg.youtube_playlist_id
            else ""
        )
        sp_btn = (
            f'\n          <a class="btn btn-spotify" href="{html.escape(cfg.spotify_playlist_url)}" target="_blank" rel="noopener">פלייליסט ב-Spotify ↗</a>'
            if cfg.spotify_playlist_url
            else ""
        )
        cards_html.append(
            f"""      <article class="card">
        <span class="badge">{matched_videos} ביצועים · {total_songs} שירים בקטלוג</span>
        <h2>{html.escape(cfg.name_he)}</h2>
        <p>
          {html.escape(desc)}
        </p>
        <div class="actions">
          <a class="btn btn-gold" href="./{html.escape(cfg.slug)}/">▶ פתח את נגן {html.escape(cfg.name_he)}</a>{yt_btn}{sp_btn}
        </div>
      </article>"""
        )

    if reg.get("show_coming_soon_card", True):
        cards_html.append(
            """      <article class="card card-placeholder">
        <span class="badge badge-muted">בפיתוח</span>
        <h2>מלחינים נוספים — בקרוב</h2>
        <p>
          התשתית בנויה להוספה נקייה של אוספים וקטלוגים דומים למלחינים ויוצרים ישראלים נוספים תחת כתובת זו.
        </p>
      </article>"""
        )

    cards_joined = "\n\n".join(cards_html)
    hub_title = reg.get("site_title_he", "אוספי מלחינים ישראלים — נגן אינטראקטיבי וקטלוג")
    hub_desc = "פלייליסטים וקטלוגים מקיפים ומקוטלגים של מלחינים ישראלים ממאגרי אקו\"ם, הספרייה הלאומית, שירונט, זמרשת, ויקיפדיה, Discogs ו-MusicBrainz."
    hub_ld: dict[str, Any] = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": hub_title,
        "description": hub_desc,
        "url": base_url,
        "inLanguage": "he",
        "isPartOf": {
            "@type": "WebSite",
            "name": hub_title,
            "url": base_url,
        },
        "hasPart": hub_playlists_ld,
    }
    hub_ld_json = json.dumps(hub_ld, ensure_ascii=False, indent=2).replace("</", "<\\/")
    hub_og_img_html = (
        f'\n  <meta property="og:image" content="{html.escape(first_hub_image)}" />'
        f'\n  <meta name="twitter:image" content="{html.escape(first_hub_image)}" />'
        if first_hub_image
        else ""
    )
    hub_issue_url = f"{repo_url.rstrip('/')}/issues/new?title={quote('הצעת מלחין או דיווח כללי')}"
    hub_html = f"""<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{html.escape(hub_title)}</title>
  <link rel="canonical" href="{html.escape(base_url)}" />
  <meta name="description" content="{html.escape(hub_desc)}" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b1220' stroke='%23f5b942' stroke-width='3'/%3E%3Ctext x='32' y='45' font-size='36' text-anchor='middle' fill='%23f5b942'%3E%E2%99%AB%3C/text%3E%3C/svg%3E" />
  <meta property="og:title" content="{html.escape(hub_title)}" />
  <meta property="og:description" content="{html.escape(hub_desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="he_IL" />
  <meta property="og:site_name" content="{html.escape(hub_title)}" />
  <meta property="og:url" content="{html.escape(base_url)}" />{hub_og_img_html}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{html.escape(hub_title)}" />
  <meta name="twitter:description" content="{html.escape(hub_desc)}" />
  <script type="application/ld+json">
{hub_ld_json}
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@600;700;800&family=Heebo:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {{
      --bg: #0b1220;
      --bg-grad: #0f172a;
      --surface: #162033;
      --surface-hover: #1d2a42;
      --border: rgba(255, 255, 255, 0.1);
      --gold: #f5b942;
      --gold-dim: rgba(245, 185, 66, 0.14);
      --text: #f1f5f9;
      --text-secondary: #94a3b8;
    }}
    * {{ box-sizing: border-box; }}
    html, body {{
      margin: 0;
      padding: 0;
      min-height: 100%;
      background: radial-gradient(circle at top center, #17253d 0%, var(--bg-grad) 45%, var(--bg) 100%);
      color: var(--text);
      font-family: "Heebo", system-ui, -apple-system, sans-serif;
      overflow-x: clip;
    }}
    .wrap {{
      max-width: 1040px;
      margin: 0 auto;
      padding: clamp(24px, 4vw, 52px) clamp(16px, 3vw, 28px) 48px;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }}
    header.hub-header {{
      margin-bottom: clamp(24px, 4vw, 40px);
    }}
    .eyebrow {{
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--gold);
      background: var(--gold-dim);
      border: 1px solid rgba(245, 185, 66, 0.3);
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 12px;
    }}
    h1 {{
      margin: 0 0 10px;
      font-family: "Frank Ruhl Libre", "Heebo", Georgia, serif;
      font-size: clamp(28px, 4.4vw, 42px);
      font-weight: 800;
      line-height: 1.15;
      color: #ffffff;
    }}
    .lead {{
      margin: 0;
      max-width: 68ch;
      color: var(--text-secondary);
      font-size: clamp(14.5px, 1.5vw, 16.5px);
      line-height: 1.6;
    }}
    .grid {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
      gap: 20px;
      flex: 1 0 auto;
      align-items: stretch;
    }}
    .card {{
      min-width: 0;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
      display: flex;
      flex-direction: column;
      gap: 14px;
      transition: transform 0.18s ease, border-color 0.18s ease;
    }}
    .card:hover {{
      transform: translateY(-2px);
      border-color: rgba(245, 185, 66, 0.35);
    }}
    .card-placeholder {{
      background: rgba(22, 32, 51, 0.45);
      border: 1px dashed rgba(148, 163, 184, 0.28);
      box-shadow: none;
    }}
    .card-placeholder:hover {{
      transform: none;
      border-color: rgba(148, 163, 184, 0.4);
    }}
    .badge {{
      align-self: flex-start;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--gold);
      background: var(--gold-dim);
      border: 1px solid rgba(245, 185, 66, 0.28);
      border-radius: 999px;
      padding: 4px 11px;
    }}
    .badge-muted {{
      color: var(--text-secondary);
      background: rgba(148, 163, 184, 0.12);
      border-color: rgba(148, 163, 184, 0.22);
    }}
    .card h2 {{
      margin: 0;
      font-family: "Frank Ruhl Libre", "Heebo", Georgia, serif;
      font-size: clamp(22px, 2.5vw, 27px);
      font-weight: 700;
      color: #ffffff;
    }}
    .card p {{
      margin: 0;
      color: var(--text-secondary);
      font-size: 14.5px;
      line-height: 1.6;
    }}
    .actions {{
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: auto;
      padding-top: 6px;
    }}
    .btn {{
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 10px 16px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
    }}
    .btn-gold {{
      background: var(--gold);
      color: #0b1220;
      border: 1px solid var(--gold);
    }}
    .btn-gold:hover {{
      background: #f8c660;
    }}
    .btn-outline {{
      background: transparent;
      color: var(--text);
      border: 1px solid rgba(255, 255, 255, 0.18);
    }}
    .btn-outline:hover {{
      border-color: var(--gold);
      color: var(--gold);
    }}
    .btn-youtube,
    .btn-youtube:visited {{
      background: rgba(239, 68, 68, 0.18);
      color: #fecaca;
      border: 1.5px solid rgba(239, 68, 68, 0.72);
    }}
    .btn-youtube:hover {{
      background: rgba(239, 68, 68, 0.3);
      color: #ffffff;
      border-color: #f87171;
      box-shadow: 0 4px 14px rgba(239, 68, 68, 0.3);
    }}
    .btn-spotify,
    .btn-spotify:visited {{
      background: rgba(29, 185, 84, 0.18);
      color: #bbf7d0;
      border: 1.5px solid rgba(29, 185, 84, 0.72);
    }}
    .btn-spotify:hover {{
      background: rgba(29, 185, 84, 0.3);
      color: #ffffff;
      border-color: #4ade80;
      box-shadow: 0 4px 14px rgba(29, 185, 84, 0.3);
    }}
    footer.hub-footer {{
      margin-top: 40px;
      padding-top: 18px;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      font-size: 13px;
      color: var(--text-secondary);
    }}
    footer.hub-footer a {{
      color: var(--gold);
      text-decoration: none;
    }}
    footer.hub-footer a:hover {{
      text-decoration: underline;
    }}
    a:focus-visible, button:focus-visible {{
      outline: 2px solid var(--gold);
      outline-offset: 2px;
    }}
    @media (prefers-reduced-motion: reduce) {{
      *, *::before, *::after {{ transition: none !important; }}
      .card:hover {{ transform: none; }}
    }}
  </style>
</head>
<body>
  <div class="wrap">
    <header class="hub-header">
      <span class="eyebrow">{html.escape(reg.get("site_eyebrow_he", "♫ ארכיון ונגני מוזיקה עברית"))}</span>
      <h1>{html.escape(reg.get("site_heading_he", "אוספי מלחינים ישראלים"))}</h1>
      <p class="lead">
        {html.escape(reg.get("site_lead_he", ""))}
      </p>
    </header>

    <main class="grid">
{cards_joined}
    </main>

    <footer class="hub-footer">
      <span>DMTsurel Playlists · GitHub Pages</span>
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;">
        <a href="{html.escape(hub_issue_url)}" target="_blank" rel="noopener">דווח על טעות / הצע מלחין ↗</a>
        <a href="{html.escape(repo_url)}" target="_blank" rel="noopener">קוד המאגר והנתונים ב-GitHub ↗</a>
      </div>
    </footer>
  </div>
</body>
</html>
"""
    hub_path = REPO_ROOT / "index.html"
    hub_path.write_text(hub_html, encoding="utf-8")

    if not latest_lastmod:
        latest_lastmod = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    all_urls = [(base_url, latest_lastmod, "1.0"), *sitemap_entries]
    url_blocks = "\n".join(
        f"  <url>\n    <loc>{html.escape(u)}</loc>\n    <lastmod>{lm}</lastmod>\n    <priority>{pr}</priority>\n  </url>"
        for u, lm, pr in all_urls
    )
    sitemap_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{url_blocks}\n"
        "</urlset>\n"
    )
    (REPO_ROOT / "sitemap.xml").write_text(sitemap_xml, encoding="utf-8")
    robots_txt = (
        "User-agent: *\n"
        "Allow: /\n\n"
        f"Sitemap: {base_url}sitemap.xml\n"
    )
    (REPO_ROOT / "robots.txt").write_text(robots_txt, encoding="utf-8")

    sync_root_readme(reg)
    return hub_path


def build_all(standalone: bool = False) -> list[dict[str, Any]]:
    """Rebuild every enabled composer in creators.json and regenerate the root Hub."""
    results = [build_composer(slug, standalone=standalone, rebuild_hub=False) for slug in list_enabled_slugs()]
    build_hub()
    return results
