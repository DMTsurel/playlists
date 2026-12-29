function esc(s) {
  if (s === null || s === undefined) return "";
  const d = document.createElement("div");
  d.textContent = String(s);
  return d.innerHTML;
}

function highlightText(text, qRaw) {
  const str = String(text || "");
  if (!str) return "";
  const q = String(qRaw || "").trim();
  if (q.length < 2) return esc(str);
  const tokens = q.split(/\s+/).filter(t => t.length >= 2);
  if (!tokens.length) return esc(str);
  const pattern = tokens
    .slice()
    .sort((a, b) => b.length - a.length)
    .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const re = new RegExp(pattern, "gi");
  let out = "";
  let lastIdx = 0;
  let m;
  while ((m = re.exec(str)) !== null) {
    if (m.index > lastIdx) out += esc(str.slice(lastIdx, m.index));
    out += `<mark class="search-hl">${esc(m[0])}</mark>`;
    lastIdx = m.index + m[0].length;
    if (m[0].length === 0) break;
  }
  if (lastIdx < str.length) out += esc(str.slice(lastIdx));
  return out;
}

function handleActivatableKey(ev) {
  if (ev.key === "Enter" || ev.key === " ") {
    ev.preventDefault();
    ev.stopPropagation();
    if (ev.currentTarget && typeof ev.currentTarget.click === "function") {
      ev.currentTarget.click();
    }
  }
}
const SVG_ICONS = {
  play: '<svg class="ui-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  pause: '<svg class="ui-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
  heart: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  heartFilled: '<svg class="ui-svg" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  headphones: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>'
};

const PLAYLIST_DATA = window.PLAYLIST_DATA || {};
const COMPOSER_CFG = PLAYLIST_DATA.config || {};
const SONGS = PLAYLIST_DATA.songs || [];
const ARCHIVE_SONGS = PLAYLIST_DATA.archiveSongs || [];
const COLLECTIONS = Array.isArray(PLAYLIST_DATA.collections) ? PLAYLIST_DATA.collections : [];
const COLLECTIONS_BY_ID = new Map(COLLECTIONS.map(c => [c.id, c]));
const SPOTIFY_TRACKS = Array.isArray(PLAYLIST_DATA.spotifyTracks) ? PLAYLIST_DATA.spotifyTracks : [];
let spotifyTableRendered = false;
const STORAGE_PREFIX = COMPOSER_CFG.storage_prefix || "playlist_";
const CREATOR_NAME_HE = COMPOSER_CFG.name_he || "";
const COLLECTION_PREFIX_HE = COMPOSER_CFG.collection_prefix_he || (CREATOR_NAME_HE ? `משירי ${CREATOR_NAME_HE}` : "פלייליסט");
const CREATOR_ALBUM_TIERS = new Set(COMPOSER_CFG.creator_album_tiers || ["1_album_naomi", "1_album_creator"]);
const BLOCK_ORDER = ["p1", "p2", "p3", "e1", "e2", "e3", "posthumous", "tail", "tv"];
const EXTRAS_BLOCKS = new Set(["e1", "e2", "e3"]);
const BLOCK_META = Object.assign({
  p1:   { label: "הקלאסיקות הגדולות", short: "קלאסיקות" },
  p2:   { label: "אלבומים, הצגות והרכבים", short: "אלבומים והרכבים" },
  p3:   { label: "פנינים נדירות וארכיון", short: "פנינים נדירות" },
  e1:   { label: "גרסאות נוספות - הקלאסיקות", short: "ביצועים נוספים" },
  e2:   { label: "גרסאות נוספות - אלבומים והרכבים", short: "ביצועים נוספים" },
  e3:   { label: "גרסאות נוספות - פנינים נדירות", short: "ביצועים נוספים" },
  posthumous: { label: "לחנים מאוחרים (לאחר מותה)", short: "לחנים מאוחרים" },
  tail: { label: "סקיצות אולפן וראיונות ארכיוניים", short: "סקיצות" },
  tv:   { label: "תוכניות טלוויזיה ומופעים מלאים", short: "תוכניות מלאות" }
}, COMPOSER_CFG.block_meta || {});
const JUMP_GROUPS = (Array.isArray(COMPOSER_CFG.jump_groups) && COMPOSER_CFG.jump_groups.length) ? COMPOSER_CFG.jump_groups : [
  { id: "p1",     blocks: ["p1"],             short: "קלאסיקות",       title: "הקלאסיקות הגדולות" },
  { id: "p2",     blocks: ["p2"],             short: "אלבומים והרכבים", title: "אלבומים, הצגות והרכבים" },
  { id: "p3",     blocks: ["p3"],             short: "פנינים נדירות",   title: "פנינים נדירות וארכיון" },
  { id: "extras", blocks: ["e1", "e2", "e3"], short: "ביצועים נוספים",  title: "גרסאות וביצועים נוספים" },
  { id: "tail",   blocks: ["tail"],           short: "סקיצות",         title: "סקיצות אולפן וראיונות ארכיוניים" },
  { id: "tv",     blocks: ["tv"],             short: "תוכניות מלאות",   title: "תוכניות טלוויזיה ומופעים מלאים" }
];

function normHeb(str) {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .replace(/[\u0591-\u05C7]/g, "")
    .replace(/["'״׳”’‘“]/g, "")
    .replace(/[־\-–—,.!:;?()\[\]\/\\]/g, " ")
    .replace(/וו+/g, "ו")
    .replace(/יי+/g, "י")
    .replace(/\s+/g, " ")
    .trim();
}

SONGS.forEach(s => {
  const joined = [
    s.title,
    s.raw_title,
    (s.alt_titles || []).join(" "),
    s.vtitle,
    s.perf,
    s.perf_detail,
    s.perf_members,
    s.alb,
    s.alb_group,
    s.musical,
    s.orig_title,
    s.orig_lang,
    s.ch,
    s.role_label,
    s.co_creators,
    s.opening_line,
    s.rec_year || s.year,
    s.song_year,
    String(s.n)
  ].filter(Boolean).join(" ");
  s._sRaw = joined.toLowerCase();
  s._sNorm = normHeb(joined);
});

function normAltText(str) {
  return normHeb(String(str || "").replace(/\|/g, " "));
}

function stripHeArticle(tok) {
  return tok.length >= 4 && tok.startsWith("ה") ? tok.slice(1) : tok;
}

const PERF_STOP_WORDS = new Set(["עם", "את", "של", "משתתפי", "המחזמר", "שחקני", "ילדי"]);
const PERF_ENSEMBLE_WORDS = new Set(["להקת", "שלישיית", "שלישית", "מקהלת", "צמד", "תזמורת", "חבורת"]);

function getPerformerTokens(perf) {
  const n = normAltText(perf);
  if (!n) return [];
  const toks = n.split(/\s+/).filter(t => t.length >= 2).map(stripHeArticle);
  const core = toks.filter(t => !PERF_STOP_WORDS.has(t));
  const noEns = core.filter(t => !PERF_ENSEMBLE_WORDS.has(t));
  if (noEns.length >= 2) return noEns;
  return core.length ? core : toks;
}

function performersMatch(p1, p2) {
  if (!p1 || !p2) return false;
  if (p1 === p2) return true;
  const t1 = new Set(getPerformerTokens(p1));
  const t2 = new Set(getPerformerTokens(p2));
  if (!t1.size || !t2.size) return false;
  if (t1.size === t2.size && [...t1].every(t => t2.has(t))) return true;
  if (t1.size >= 2 && [...t1].every(t => t2.has(t))) return true;
  if (t2.size >= 2 && [...t2].every(t => t1.has(t))) return true;
  return false;
}

const VID_TO_PERFS = new Map();
const TITLE_TO_PERFS = new Map();
const ALL_NORM_PERFS = new Set();
const CREATOR_NORM_NAME = normAltText(CREATOR_NAME_HE);
const ALT_COVER_RE = /(?:^|\s)(?:קאבר|cover|קריוקי|karaoke|פלייבק|playback|אינסטרומנטלי|instrumental|רמיקס|remix)(?:\s|$)/i;

SONGS.forEach(s => {
  const np = normAltText(s.perf || "");
  const rt = normAltText(s.raw_title || s.title || "");
  if (np) {
    ALL_NORM_PERFS.add(np);
    if (!VID_TO_PERFS.has(s.vid)) VID_TO_PERFS.set(s.vid, new Set());
    VID_TO_PERFS.get(s.vid).add(np);
  }
  if (rt && np) {
    if (!TITLE_TO_PERFS.has(rt)) TITLE_TO_PERFS.set(rt, new Set());
    TITLE_TO_PERFS.get(rt).add(np);
  }
});

/** Return true only if backup `alt` clearly belongs to the same performer as `song`. */
function isSamePerformerAlt(song, alt) {
  if (!song || !alt || !alt.vid) return false;
  if (alt.src === "same_song_performance") return false;
  const sp = normAltText(song.perf || "");
  if (!sp) return false;

  const owners = VID_TO_PERFS.get(alt.vid);
  if (owners && ![...owners].some(owner => performersMatch(sp, owner))) {
    return false;
  }

  const vtNorm = normAltText(alt.vtitle || "");
  if (ALT_COVER_RE.test(vtNorm) && !ALT_COVER_RE.test(normAltText(song.vtitle || ""))) {
    return false;
  }

  const chNorm = normAltText(String(alt.ch || "").replace(/\s*-\s*topic$/i, ""));
  const rt = normAltText(song.raw_title || song.title || "");
  const vtNoTitle = rt.length >= 4 ? vtNorm.split(rt).join(" ") : vtNorm;
  let vtForMatch = vtNoTitle;
  if (CREATOR_NORM_NAME && sp === CREATOR_NORM_NAME) {
    const escapedCreator = CREATOR_NORM_NAME.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const creditRe = new RegExp(`(?:מילים\\s+ולחן|מלים\\s+ולחן|מילים|מלים|ולחן|לחן|מאת|משירי|שיר\\s+של)\\s+${escapedCreator}`, "g");
    vtForMatch = vtForMatch.replace(creditRe, " ");
  }

  const tokenizeHay = (str) => new Set(
    str.trim().split(/\s+/).filter(t => t.length >= 2).map(stripHeArticle)
  );
  const fullHayToks = tokenizeHay(`${vtNoTitle} ${chNorm}`);
  const hayToks = tokenizeHay(`${vtForMatch} ${chNorm}`);
  const spToks = getPerformerTokens(sp);
  if (!spToks.length) return false;

  const titlePerfs = TITLE_TO_PERFS.get(rt);
  if (titlePerfs) {
    for (const op of titlePerfs) {
      if (performersMatch(sp, op)) continue;
      if (CREATOR_NORM_NAME && op === CREATOR_NORM_NAME) {
        if (chNorm === op) return false;
        continue;
      }
      const opToks = getPerformerTokens(op);
      if (opToks.length && opToks.every(t => fullHayToks.has(t))) {
        return false;
      }
    }
  }

  if (CREATOR_NORM_NAME && sp === CREATOR_NORM_NAME) {
    for (const op of ALL_NORM_PERFS) {
      if (performersMatch(sp, op)) continue;
      const opToks = getPerformerTokens(op);
      if (opToks.length >= 2 && opToks.every(t => fullHayToks.has(t))) {
        return false;
      }
    }
  }

  return spToks.every(t => hayToks.has(t));
}

function getSamePerformerAlts(song) {
  return song && Array.isArray(song.alts)
    ? song.alts.filter(a => isSamePerformerAlt(song, a))
    : [];
}

ARCHIVE_SONGS.forEach(s => {
  const joined = [
    s.title,
    (s.alt_titles || []).join(" "),
    s.perfs,
    s.albums,
    s.musical,
    s.orig_title,
    s.orig_lang,
    s.role_label,
    s.co_creators,
    s.opening_line,
    s.year
  ].filter(Boolean).join(" ");
  s._sRaw = joined.toLowerCase();
  s._sNorm = normHeb(joined);
});

let favoriteVids = new Set();
try {
  if (window.localStorage) {
    const rawFavs = JSON.parse(localStorage.getItem(STORAGE_PREFIX + "favorites") || "[]");
    if (Array.isArray(rawFavs)) {
      rawFavs.forEach(v => { if (typeof v === "string" && v) favoriteVids.add(v); });
    }
  }
} catch (e) {}

let filteredSongs = [...SONGS];
let playingSong = SONGS[0] || null;
let currentIndex = 0; // Index of playingSong inside filteredSongs (-1 when hidden by active filters)
let currentAltIdx = -1; // -1 = primary video, 0..N = index in getSamePerformerAlts(s)
let failoverSkipTimer = null;
let playHistory = [];
let ytPlayer = null;
let ytApiReady = false;
let ytApiFailed = false;
let pendingVideoLoad = null;
let shuffleEnabled = false;
let repeatOneEnabled = false;
let onePerSongOnly = false;
let favOnly = false;
let sharedFavVids = null;
let archAudioOnly = false;
let exactSongTitle = "";
let activeCollectionId = "";
let lastRenderedSearchQ = "";
let lastRenderedExactTitle = "";
const collapsedSections = new Set();
let currentTab = "yt";
let isMainPlayerVisible = true;
let hasUserStartedPlayback = false;
let shareToastTimer = null;
let lastMiniVid = "";

function getActiveSong() {
  return playingSong || filteredSongs[0] || SONGS[0] || null;
}

function formatSec(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const total = Math.floor(sec);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${mins}:${String(s).padStart(2, "0")}`;
}

function updatePlaybackProgress() {
  const fill = document.getElementById("miniProgressFill");
  const timeEl = document.getElementById("miniTimeText");
  if (!fill && !timeEl) return;
  if (!ytApiReady || !ytPlayer || typeof ytPlayer.getCurrentTime !== "function" || typeof ytPlayer.getDuration !== "function") return;
  const st = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
  if (st !== 1 && st !== 2) return;
  const dur = ytPlayer.getDuration();
  const cur = ytPlayer.getCurrentTime();
  if (dur > 0 && Number.isFinite(dur)) {
    const pct = Math.max(0, Math.min(100, (cur / dur) * 100));
    if (fill) fill.style.width = pct.toFixed(2) + "%";
    if (timeEl) timeEl.textContent = `${formatSec(cur)} / ${formatSec(dur)}`;
  }
}

function seekFromMiniBar(ev) {
  if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
  if (!ytApiReady || !ytPlayer || typeof ytPlayer.getDuration !== "function" || typeof ytPlayer.seekTo !== "function") return;
  const dur = ytPlayer.getDuration();
  if (!dur || dur <= 0) return;
  const wrap = document.getElementById("miniProgressWrap");
  if (!wrap) return;
  const rect = wrap.getBoundingClientRect();
  if (!rect.width) return;
  const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
  const targetSec = ratio * dur;
  ytPlayer.seekTo(targetSec, true);
  const fill = document.getElementById("miniProgressFill");
  const timeEl = document.getElementById("miniTimeText");
  if (fill) fill.style.width = (ratio * 100).toFixed(2) + "%";
  if (timeEl) timeEl.textContent = `${formatSec(targetSec)} / ${formatSec(dur)}`;
}

function updateBackToTopVisibility() {
  const btn = document.getElementById("backToTopBtn");
  if (!btn) return;
  const y = window.scrollY || window.pageYOffset || 0;
  btn.classList.toggle("visible", y > 700);
  const mini = document.getElementById("miniPlayerBar");
  btn.classList.toggle("with-mini", Boolean(mini && mini.classList.contains("visible")));
}

function updateMiniPlayerVisibility() {
  const bar = document.getElementById("miniPlayerBar");
  if (!bar) return;
  const st = (ytApiReady && ytPlayer && typeof ytPlayer.getPlayerState === "function") ? ytPlayer.getPlayerState() : -1;
  const isActivePlayback = (st === 1 || st === 2 || st === 3 || hasUserStartedPlayback);
  const shouldShow = (currentTab === "yt" && !isMainPlayerVisible) || (currentTab !== "yt" && isActivePlayback);
  bar.classList.toggle("visible", Boolean(shouldShow));
  updateBackToTopVisibility();
}

function formatDisplayAlbum(alb, perf = "", recYear = "") {
  let out = String(alb || "").trim();
  if (!out) return "";
  out = out.replace(/\s*\(#\d+\)\s*$/, "").trim();
  const p = String(perf || "").trim();
  if (p) {
    const pEsc = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`\\s*\\(${pEsc}\\)\\s*$`), "").trim();
    if (recYear) {
      const yEsc = String(recYear).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out = out.replace(new RegExp(`\\s*\\(${pEsc},\\s*${yEsc}\\)\\s*$`), "").trim();
    }
    out = out.replace(new RegExp(`\\(${pEsc},\\s*`), "(").trim();
  }
  return out;
}

function scrollToTopPlayer() {
  if (currentTab !== "yt") switchTab("yt");
  const el = document.querySelector(".sticky-player") || document.getElementById("ytFrameWrap");
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

function getRecYear(s) {
  return (s && (s.rec_year !== undefined ? s.rec_year : s.year)) || "";
}

function getSongYear(s) {
  return (s && s.song_year) || "";
}

function formatYearShort(s) {
  const ry = getRecYear(s);
  return ry ? `(${ry})` : "";
}

function formatTableYearHtml(s) {
  const ry = getRecYear(s);
  const sy = getSongYear(s);
  if (ry && sy && ry !== sy) {
    return `<span class="song-year" title="שנת ביצוע: ${esc(ry)} · שנת השיר המקורי: ${esc(sy)}">(${esc(ry)})</span>`;
  }
  if (ry) return `<span class="song-year">(${esc(ry)})</span>`;
  return "";
}

function updateMiniPlayerCard(s, vidOverride) {
  if (!s) return;
  const activeVid = vidOverride || s.vid;
  const thumb = document.getElementById("miniThumb");
  const titleEl = document.getElementById("miniTitle");
  const perfEl = document.getElementById("miniPerf");
  if (thumb) thumb.src = `https://i.ytimg.com/vi/${encodeURIComponent(activeVid)}/mqdefault.jpg`;
  const yrShort = formatYearShort(s);
  const cleanAlb = formatDisplayAlbum(s.alb, s.perf || s.ch || "", getRecYear(s));
  if (titleEl) titleEl.textContent = `${s.raw_title}${yrShort ? " " + yrShort : ""}`;
  if (perfEl) perfEl.textContent = `${s.perf || s.ch}${cleanAlb ? " · " + cleanAlb : ""}`;
  if (activeVid !== lastMiniVid) {
    lastMiniVid = activeVid;
    const fill = document.getElementById("miniProgressFill");
    const timeEl = document.getElementById("miniTimeText");
    if (fill) fill.style.width = "0%";
    if (timeEl) timeEl.textContent = s.dur ? `0:00 / ${s.dur}` : "";
  }
}

function updateMediaSession(s, vidOverride) {
  if (!s || typeof navigator === "undefined" || !("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
  try {
    const activeVid = vidOverride || s.vid;
    const artistParts = [s.perf || s.ch || CREATOR_NAME_HE];
    const yrShortMs = formatYearShort(s);
    if (yrShortMs) artistParts.push(yrShortMs);
    const albTitle = (s.alb && !s.alb.startsWith("סינגל")) ? s.alb : COLLECTION_PREFIX_HE;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: s.raw_title || s.title,
      artist: artistParts.join(" "),
      album: albTitle,
      artwork: [
        { src: `https://i.ytimg.com/vi/${encodeURIComponent(activeVid)}/mqdefault.jpg`, sizes: "320x180", type: "image/jpeg" },
        { src: `https://i.ytimg.com/vi/${encodeURIComponent(activeVid)}/hqdefault.jpg`, sizes: "480x360", type: "image/jpeg" }
      ]
    });
  } catch (e) {}
}

function initMediaSessionHandlers() {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  const handlers = [
    ["play", () => { if (ytApiReady && ytPlayer && typeof ytPlayer.playVideo === "function") ytPlayer.playVideo(); else startPlaylistPlayback(); }],
    ["pause", () => { if (ytApiReady && ytPlayer && typeof ytPlayer.pauseVideo === "function") ytPlayer.pauseVideo(); }],
    ["previoustrack", () => playPrev()],
    ["nexttrack", () => playNext()]
  ];
  handlers.forEach(([action, fn]) => {
    try {
      navigator.mediaSession.setActionHandler(action, fn);
    } catch (e) {}
  });
}

function getIdlePlayBtnHtml() {
  if (filteredSongs.length === SONGS.length) return `${SVG_ICONS.play} <span>נגן פלייליסט</span>`;
  if (favOnly) return `${SVG_ICONS.play} <span>נגן ${filteredSongs.length} מועדפים</span>`;
  return `${SVG_ICONS.play} <span>נגן ${filteredSongs.length} תוצאות</span>`;
}

function updateOutOfFilterBanner() {
  const el = document.getElementById("outOfFilterBanner");
  if (!el) return;
  if (playingSong && currentIndex < 0 && filteredSongs.length < SONGS.length) {
    el.innerHTML = `<span>מתנגן מחוץ לסינון הנוכחי: <strong>${esc(playingSong.raw_title)}</strong></span><button type="button" class="btn btn-outline btn-sm" onclick="scrollToActiveRow(true)">הצג בפלייליסט</button>`;
    el.style.display = "flex";
  } else {
    el.style.display = "none";
    el.innerHTML = "";
  }
}

function syncPlayButtonUI() {
  const btn = document.getElementById("playPlaylistBtn");
  const miniBtn = document.getElementById("miniPlayBtn");
  const mainBtn = document.getElementById("mainPlayPauseBtn");
  const idleHtml = getIdlePlayBtnHtml();
  if (!ytApiReady || !ytPlayer || typeof ytPlayer.getPlayerState !== "function") {
    if (btn) btn.innerHTML = idleHtml;
    if (miniBtn) miniBtn.innerHTML = SVG_ICONS.play;
    if (mainBtn) mainBtn.innerHTML = SVG_ICONS.play;
    updateMiniPlayerVisibility();
    return;
  }
  const st = ytPlayer.getPlayerState();
  if (st === 1) {
    if (btn) btn.innerHTML = `${SVG_ICONS.pause} <span>עצור</span>`;
    if (miniBtn) miniBtn.innerHTML = SVG_ICONS.pause;
    if (mainBtn) mainBtn.innerHTML = SVG_ICONS.pause;
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing";
  } else if (st === 2) {
    if (btn) btn.innerHTML = `${SVG_ICONS.play} <span>המשך ניגון</span>`;
    if (miniBtn) miniBtn.innerHTML = SVG_ICONS.play;
    if (mainBtn) mainBtn.innerHTML = SVG_ICONS.play;
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused";
  } else {
    if (btn) btn.innerHTML = idleHtml;
    if (miniBtn) miniBtn.innerHTML = SVG_ICONS.play;
    if (mainBtn) mainBtn.innerHTML = SVG_ICONS.play;
  }
  updateMiniPlayerVisibility();
}

function startPlaylistPlayback() {
  if (currentTab !== "yt") switchTab("yt");
  if (!filteredSongs.length) return;
  hasUserStartedPlayback = true;
  if (currentIndex < 0) {
    playSongAt(0, true, false);
    return;
  }
  if (ytApiReady && ytPlayer && typeof ytPlayer.getPlayerState === "function") {
    const st = ytPlayer.getPlayerState();
    if (st === 1) {
      ytPlayer.pauseVideo();
    } else {
      ytPlayer.playVideo();
    }
    syncPlayButtonUI();
    return;
  }
  playSongAt(currentIndex >= 0 ? currentIndex : 0, true, true);
}

function loadYouTubeIframeAPI() {
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  tag.onerror = function() {
    ytApiFailed = true;
    if (pendingVideoLoad) {
      const req = pendingVideoLoad;
      pendingVideoLoad = null;
      loadVideoByIdOrSrc(req.vid, req.autoplay);
    }
  };
  document.head.appendChild(tag);
  setTimeout(() => {
    if (!ytApiReady && !ytApiFailed) {
      ytApiFailed = true;
      if (pendingVideoLoad) {
        const req = pendingVideoLoad;
        pendingVideoLoad = null;
        loadVideoByIdOrSrc(req.vid, req.autoplay);
      }
    }
  }, 6000);
}

let trimEndTimer = null;
let activePlaybackToken = 0;
let trimHandledToken = -1;

function formatSecClock(sec) {
  const n = Math.max(0, Math.floor(Number(sec) || 0));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
}

function getActiveVid() {
  const s = getActiveSong();
  if (!s) return "";
  const alts = getSamePerformerAlts(s);
  if (currentAltIdx >= 0 && alts[currentAltIdx]) {
    return alts[currentAltIdx].vid || s.vid;
  }
  return s.vid;
}

function getVideoTrimBounds(vid) {
  const s = getActiveSong();
  if (!s || s.vid !== vid) return { start: 0, end: 0 };
  return { start: Number(s.start) || 0, end: Number(s.end) || 0 };
}

function stopTrimEndWatcher() {
  if (trimEndTimer) {
    clearInterval(trimEndTimer);
    trimEndTimer = null;
  }
}

function triggerTrimEndOrNext(token) {
  if (trimHandledToken === token) return;
  trimHandledToken = token;
  stopTrimEndWatcher();
  const curVid = getActiveVid();
  const bounds = getVideoTrimBounds(curVid);
  if (repeatOneEnabled && ytPlayer) {
    if (bounds.start > 0 || bounds.end > 0) {
      loadVideoByIdOrSrc(curVid, true);
    } else if (typeof ytPlayer.seekTo === "function") {
      ytPlayer.seekTo(0, true);
      ytPlayer.playVideo();
    }
    return;
  }
  playNext();
}

function startTrimEndWatcher(token) {
  stopTrimEndWatcher();
  const bounds = getVideoTrimBounds(getActiveVid());
  if (bounds.end <= 0) return;
  trimEndTimer = setInterval(() => {
    if (!ytPlayer || typeof ytPlayer.getCurrentTime !== "function" || trimHandledToken === token) {
      stopTrimEndWatcher();
      return;
    }
    const state = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : 1;
    if (state === 1) {
      const t = Number(ytPlayer.getCurrentTime() || 0);
      if (t >= bounds.end - 0.15) {
        triggerTrimEndOrNext(token);
      }
    }
  }, 350);
}

window.onYouTubeIframeAPIReady = function() {
  try {
    const activeInit = getActiveSong();
    const initReq = pendingVideoLoad || { vid: activeInit ? activeInit.vid : "", autoplay: false };
    pendingVideoLoad = null;
    const initBounds = getVideoTrimBounds(initReq.vid);
    const playerVars = {
      rel: 0,
      enablejsapi: 1,
      playsinline: 1,
      autoplay: initReq.autoplay ? 1 : 0
    };
    if (initBounds.start > 0) playerVars.start = initBounds.start;
    if (initBounds.end > 0) playerVars.end = initBounds.end;
    ytPlayer = new YT.Player("ytFrame", {
      width: "100%",
      height: "100%",
      videoId: initReq.vid,
      playerVars,
      events: {
        onReady: function() {
          ytApiReady = true;
          const req = pendingVideoLoad || initReq;
          pendingVideoLoad = null;
          if (req && req.autoplay) {
            if (req.vid !== initReq.vid) {
              loadVideoByIdOrSrc(req.vid, true);
            } else {
              activePlaybackToken++;
              trimHandledToken = -1;
              ytPlayer.playVideo();
            }
          } else if (req && req.vid !== initReq.vid) {
            loadVideoByIdOrSrc(req.vid, false);
          }
          syncPlayButtonUI();
        },
        onStateChange: function(ev) {
          if (ev.data === 1) {
            hasUserStartedPlayback = true;
            startTrimEndWatcher(activePlaybackToken);
          } else if (ev.data === 2) {
            stopTrimEndWatcher();
          } else if (ev.data === 0) { // YT.PlayerState.ENDED
            triggerTrimEndOrNext(activePlaybackToken);
          }
          syncPlayButtonUI();
        },
        onError: function(ev) {
          handleVideoPlaybackError(ev.data);
        }
      }
    });
  } catch (e) {
    ytApiFailed = true;
    if (pendingVideoLoad) {
      const req = pendingVideoLoad;
      pendingVideoLoad = null;
      loadVideoByIdOrSrc(req.vid, req.autoplay);
    }
  }
};

function handleVideoPlaybackError(errCode) {
  const s = getActiveSong();
  if (!s) return;
  const alts = getSamePerformerAlts(s);
  const nextAltIdx = currentAltIdx + 1;
  const banner = document.getElementById("failoverBanner");
  const openYtEl = document.getElementById("openOnYt");
  if (nextAltIdx < alts.length) {
    currentAltIdx = nextAltIdx;
    const alt = alts[currentAltIdx];
    if (banner) {
      banner.style.display = "block";
      banner.innerHTML = `הסרטון הראשי אינו זמין כעת (קוד ${esc(errCode)}). הנגן עבר אוטומטית לגיבוי של אותו מבצע (#${currentAltIdx + 1}): <strong>${esc(alt.vtitle || alt.vid)}</strong>`;
    }
    loadVideoByIdOrSrc(alt.vid, true);
    updateMiniPlayerCard(s, alt.vid);
    updateMediaSession(s, alt.vid);
    if (openYtEl) openYtEl.href = `https://www.youtube.com/watch?v=${encodeURIComponent(alt.vid)}`;
  } else {
    const startQ = Number(s.start) > 0 ? `&t=${Number(s.start)}s` : "";
    const ytHref = `https://www.youtube.com/watch?v=${encodeURIComponent(s.vid)}${startQ}`;
    if (banner) {
      banner.style.display = "block";
      banner.innerHTML = `הסרטון אינו זמין כעת להטמעה (קוד ${esc(errCode)}) ולא נמצא גיבוי של אותו מבצע. עובר לשיר הבא... <a class="failover-yt-link" href="${esc(ytHref)}" target="_blank" rel="noopener noreferrer">פתח ביוטיוב ↗</a>`;
    }
    const errToken = activePlaybackToken;
    if (failoverSkipTimer) clearTimeout(failoverSkipTimer);
    failoverSkipTimer = setTimeout(() => {
      failoverSkipTimer = null;
      if (activePlaybackToken === errToken) playNext();
    }, 2200);
  }
}

function loadVideoByIdOrSrc(vid, autoplay) {
  if (failoverSkipTimer) {
    clearTimeout(failoverSkipTimer);
    failoverSkipTimer = null;
  }
  activePlaybackToken++;
  trimHandledToken = -1;
  stopTrimEndWatcher();
  const bounds = getVideoTrimBounds(vid);
  const hasTrim = bounds.start > 0 || bounds.end > 0;
  if (ytApiReady && ytPlayer && typeof ytPlayer.loadVideoById === "function") {
    const arg = hasTrim
      ? {
          videoId: vid,
          ...(bounds.start > 0 ? { startSeconds: bounds.start } : {}),
          ...(bounds.end > 0 ? { endSeconds: bounds.end } : {})
        }
      : vid;
    if (autoplay) {
      ytPlayer.loadVideoById(arg);
    } else {
      ytPlayer.cueVideoById(arg);
    }
    if (typeof syncPlayButtonUI === "function") syncPlayButtonUI();
    return;
  }
  if (!ytApiFailed) {
    pendingVideoLoad = { vid, autoplay };
    return;
  }
  const wrap = document.getElementById("ytFrameWrap");
  const originParam = window.location.origin && window.location.origin !== "null" ? `&origin=${encodeURIComponent(window.location.origin)}` : "";
  const trimParams = `${bounds.start > 0 ? `&start=${bounds.start}` : ""}${bounds.end > 0 ? `&end=${bounds.end}` : ""}`;
  const srcUrl = `https://www.youtube.com/embed/${encodeURIComponent(vid)}?enablejsapi=1&rel=0${autoplay ? "&autoplay=1" : ""}${trimParams}${originParam}`;
  let frame = document.getElementById("ytFrame");
  if (!frame || frame.tagName.toLowerCase() !== "iframe") {
    if (wrap) {
      wrap.innerHTML = `<iframe id="ytFrame" src="${srcUrl}" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    }
  } else {
    frame.src = srcUrl;
  }
}

function syncStickyOffsets() {
  if (typeof document === "undefined" || !document.documentElement || !document.documentElement.style) return;
  const rootStyle = document.documentElement.style;
  const keys = ["--hdr-h", "--search-h", "--ctrl-h", "--th-h", "--arch-ctrl-h", "--arch-th-h", "--sticky-list-top"];
  if (typeof window.innerWidth === "number" && window.innerWidth <= 980) {
    keys.forEach(k => rootStyle.removeProperty(k));
    return;
  }
  const measureH = (sel) => {
    const el = document.querySelector(sel);
    if (!el || typeof el.getBoundingClientRect !== "function") return 0;
    return Math.floor(el.getBoundingClientRect().height || 0);
  };
  const hdrH = measureH("header.top-header");
  const searchH = measureH(".player-search-area");
  const ctrlH = measureH("#ytStickyControls");
  const thH = measureH("#tabYtContent .songs-table thead");
  const archCtrlH = measureH("#archStickyControls");
  const archThH = measureH("#tabArchContent .archive-table thead");

  rootStyle.setProperty("--hdr-h", hdrH + "px");
  rootStyle.setProperty("--search-h", searchH + "px");
  rootStyle.setProperty("--ctrl-h", ctrlH + "px");
  rootStyle.setProperty("--th-h", thH + "px");
  if (archCtrlH > 0) rootStyle.setProperty("--arch-ctrl-h", archCtrlH + "px");
  if (archThH > 0) rootStyle.setProperty("--arch-th-h", archThH + "px");
  rootStyle.setProperty("--sticky-list-top", Math.max(0, hdrH + searchH + ctrlH - 6) + "px");
}

const tabScrollY = { yt: 0, arch: 0, sp: 0 };

function switchTab(tab, skipSync = false) {
  const prevTab = currentTab;
  if (!skipSync && prevTab) {
    tabScrollY[prevTab] = window.scrollY || window.pageYOffset || 0;
  }
  const hasSpTab = Boolean(document.getElementById("tabSpContent"));
  currentTab = (tab === "arch") ? "arch" : (tab === "sp" && hasSpTab) ? "sp" : "yt";
  const isYt = currentTab === "yt";
  const isArch = currentTab === "arch";
  const isSp = currentTab === "sp";
  const ytTabEl = document.getElementById("tabYtContent");
  if (ytTabEl) {
    ytTabEl.style.display = "block";
    ytTabEl.classList.toggle("tab-offscreen", !isYt);
  }
  const archTabEl = document.getElementById("tabArchContent");
  if (archTabEl) archTabEl.style.display = isArch ? "block" : "none";
  const spTabEl = document.getElementById("tabSpContent");
  if (spTabEl) spTabEl.style.display = isSp ? "block" : "none";
  const tabBtnYt = document.getElementById("tabBtnYt");
  if (tabBtnYt) {
    tabBtnYt.classList.toggle("active", isYt);
    tabBtnYt.setAttribute("aria-selected", isYt ? "true" : "false");
  }
  const tabBtnArch = document.getElementById("tabBtnArch");
  if (tabBtnArch) {
    tabBtnArch.classList.toggle("active", isArch);
    tabBtnArch.setAttribute("aria-selected", isArch ? "true" : "false");
  }
  const tabBtnSp = document.getElementById("tabBtnSp");
  if (tabBtnSp) {
    tabBtnSp.classList.toggle("active", isSp);
    tabBtnSp.setAttribute("aria-selected", isSp ? "true" : "false");
  }
  if (isSp) {
    const emb = document.getElementById("spotifyEmbedFrame");
    if (emb && !emb.getAttribute("src") && emb.getAttribute("data-src")) {
      emb.setAttribute("src", emb.getAttribute("data-src"));
    }
    if (!spotifyTableRendered) {
      spotifyTableRendered = true;
      renderSpotifyTable();
    }
  }
  updateMiniPlayerVisibility();
  syncStickyOffsets();
  if (!skipSync) {
    syncUrlAndStorageState();
    const targetY = tabScrollY[currentTab] || 0;
    window.scrollTo({ top: targetY, behavior: "auto" });
  }
}

function saveFavorites() {
  try {
    if (window.localStorage) {
      localStorage.setItem(STORAGE_PREFIX + "favorites", JSON.stringify(Array.from(favoriteVids)));
    }
  } catch (e) {}
}

function syncFavUI() {
  const cntEl = document.getElementById("favCountSpan");
  if (cntEl) {
    const sz = favoriteVids.size;
    cntEl.textContent = sz > 0 ? String(sz) : "";
    cntEl.style.display = sz > 0 ? "" : "none";
  }
  const favFilterBtn = document.getElementById("favOnlyBtn");
  if (favFilterBtn) {
    favFilterBtn.classList.toggle("btn-active", favOnly);
    favFilterBtn.setAttribute("aria-pressed", favOnly ? "true" : "false");
  }
  const curSong = getActiveSong();
  const npFav = document.getElementById("npFavBtn");
  const miniFav = document.getElementById("miniFavBtn");
  if (curSong) {
    const isFav = favoriteVids.has(curSong.vid);
    const heartHtml = isFav ? SVG_ICONS.heartFilled : SVG_ICONS.heart;
    if (npFav) {
      npFav.innerHTML = heartHtml;
      npFav.classList.toggle("is-fav", isFav);
      npFav.setAttribute("aria-pressed", isFav ? "true" : "false");
    }
    if (miniFav) {
      miniFav.innerHTML = heartHtml;
      miniFav.classList.toggle("is-fav", isFav);
      miniFav.setAttribute("aria-pressed", isFav ? "true" : "false");
    }
  }
}

function toggleFavorite(ev, vid) {
  if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
  if (!vid) return;
  if (favoriteVids.has(vid)) favoriteVids.delete(vid);
  else favoriteVids.add(vid);
  saveFavorites();
  if (favOnly) {
    renderTable();
  } else {
    const isFav = favoriteVids.has(vid);
    const heartHtml = isFav ? SVG_ICONS.heartFilled : SVG_ICONS.heart;
    document.querySelectorAll(".fav-btn").forEach(btn => {
      if (btn.getAttribute("data-vid") === vid) {
        btn.classList.toggle("is-fav", isFav);
        btn.innerHTML = heartHtml;
        btn.setAttribute("aria-pressed", isFav ? "true" : "false");
      }
    });
    syncFavUI();
  }
}

function toggleCurrentFavorite() {
  const curSong = getActiveSong();
  if (!curSong) return;
  toggleFavorite(null, curSong.vid);
}

function toggleFavOnly() {
  favOnly = !favOnly;
  if (favOnly) sharedFavVids = null;
  syncFavUI();
  renderTable();
}

function syncOnePerSongUI() {
  const btn = document.getElementById("onePerSongBtn");
  if (!btn) return;
  btn.classList.toggle("btn-active", onePerSongOnly);
  btn.setAttribute("aria-pressed", onePerSongOnly ? "true" : "false");
}

function toggleOnePerSong() {
  onePerSongOnly = !onePerSongOnly;
  syncOnePerSongUI();
  renderTable();
}

function syncArchAudioOnlyUI() {
  const btn = document.getElementById("archAudioOnlyBtn");
  if (!btn) return;
  btn.classList.toggle("btn-active", archAudioOnly);
  btn.setAttribute("aria-pressed", archAudioOnly ? "true" : "false");
}

function toggleArchAudioOnly() {
  archAudioOnly = !archAudioOnly;
  syncArchAudioOnlyUI();
  renderArchiveTable();
}

function toggleAdvancedFilters() {
  const drw = document.getElementById("advancedDrawer");
  const btn = document.getElementById("advFilterBtn");
  if (!drw) return;
  const isOpen = drw.classList.toggle("open");
  if (btn) {
    btn.classList.toggle("btn-active", isOpen);
    btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
  }
  syncStickyOffsets();
}

function updateSearchClearUI(which) {
  const map = {
    arch: ["archSearchInput", "archSearchClearBtn", "archSearchKbd"],
    sp: ["spSearchInput", "spSearchClearBtn", "spSearchKbd"],
    yt: ["searchInput", "searchClearBtn", "searchKbd"]
  };
  const ids = map[which] || map.yt;
  const inp = document.getElementById(ids[0]);
  const clr = document.getElementById(ids[1]);
  const kbd = document.getElementById(ids[2]);
  const hasVal = inp && inp.value.length > 0;
  if (clr) clr.style.display = hasVal ? "inline-flex" : "none";
  if (kbd) kbd.style.display = hasVal ? "none" : "inline";
}

function onSearchInput(which) {
  updateSearchClearUI(which);
  if (which === "arch") renderArchiveTable();
  else if (which === "sp") renderSpotifyTable();
  else renderTable();
}

function clearSearch(which) {
  if (which === "arch") {
    const inp = document.getElementById("archSearchInput");
    if (inp) { inp.value = ""; inp.focus(); }
    updateSearchClearUI("arch");
    renderArchiveTable();
  } else if (which === "sp") {
    const inp = document.getElementById("spSearchInput");
    if (inp) { inp.value = ""; inp.focus(); }
    updateSearchClearUI("sp");
    renderSpotifyTable();
  } else {
    const inp = document.getElementById("searchInput");
    if (inp) {
      inp.value = "";
      try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
    }
    updateSearchClearUI("yt");
    renderTable();
  }
}

function filterByExactSong(ev, rawTitle) {
  if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
  if (!rawTitle) return;
  if (exactSongTitle === rawTitle) {
    exactSongTitle = "";
  } else {
    exactSongTitle = rawTitle;
  }
  renderTable();
  if (playingSong) {
    const npVerBtn = document.querySelector("#nowPlayingVersions .np-ver-lbl-btn");
    if (npVerBtn) npVerBtn.classList.toggle("active-ver-filter", exactSongTitle === playingSong.raw_title);
  }
}

function filterBySongTitle(ev, text) {
  if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
  const inp = document.getElementById("searchInput");
  if (!inp) return;
  exactSongTitle = "";
  if (inp.value.trim() === text) {
    inp.value = "";
  } else {
    inp.value = text;
  }
  updateSearchClearUI("yt");
  renderTable();
}

function filterArchiveByText(ev, text) {
  if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
  const inp = document.getElementById("archSearchInput");
  if (!inp) return;
  inp.value = (inp.value.trim() === text) ? "" : text;
  updateSearchClearUI("arch");
  renderArchiveTable();
}

function renderMusicalBadge(musical, handlerFn, queryRaw) {
  if (!musical) return "";
  const attrEsc = JSON.stringify(musical).replace(/"/g, "&quot;");
  const textHtml = queryRaw ? highlightText(musical, queryRaw) : esc(musical);
  return `<span class="row-sub-link" role="button" tabindex="0" onclick="${handlerFn}(event, ${attrEsc})" onkeydown="handleActivatableKey(event)" title="לחץ לסינון כל שירי ${esc(musical)}">מתוך ${textHtml}</span>`;
}

function getActiveCollection() {
  return activeCollectionId ? (COLLECTIONS_BY_ID.get(activeCollectionId) || null) : null;
}

function syncCollectionSelectUI() {
  const sel = document.getElementById("collectionSelect");
  if (!sel) return;
  sel.value = activeCollectionId && COLLECTIONS_BY_ID.has(activeCollectionId) ? activeCollectionId : "";
  sel.classList.toggle("is-active-collection", Boolean(sel.value));
}

function onCollectionChange() {
  const sel = document.getElementById("collectionSelect");
  activeCollectionId = sel ? (sel.value || "") : "";
  collapsedSections.clear();
  if (activeCollectionId) {
    document.getElementById("sortSelect").value = "canonical";
    exactSongTitle = "";
    favOnly = false;
    sharedFavVids = null;
    syncFavUI();
  }
  syncCollectionSelectUI();
  renderTable();
}

function toggleNowPlayingDetails(btn) {
  const card = document.querySelector(".sticky-player");
  if (!card) return;
  const open = card.classList.toggle("np-expanded");
  if (btn) {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? "הסתר פרטים ▴" : "פרטי השיר והביצועים ▾";
  }
}

function openCollectionFromChapter(ev, cid) {
  if (ev) ev.stopPropagation();
  const sel = document.getElementById("collectionSelect");
  if (!sel || !COLLECTIONS_BY_ID.has(cid)) return;
  sel.value = cid;
  onCollectionChange();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function copyCollectionShareUrl() {
  const col = getActiveCollection();
  if (!col) return;
  const shareUrlObj = new URL(window.location.href);
  ["q", "exact", "decade", "tier", "role", "oneper", "fav", "favs", "tab", "v", "song"].forEach(k => shareUrlObj.searchParams.delete(k));
  shareUrlObj.searchParams.set("collection", col.id);
  const shareStr = shareUrlObj.toString();
  const customMsg = `הועתק קישור לאוסף "${col.title}" (${col.vids.length} שירים)`;
  const isCoarseTouch = Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  if (isCoarseTouch && typeof navigator !== "undefined" && typeof navigator.share === "function") {
    navigator.share({
      title: `${col.title} - ${COLLECTION_PREFIX_HE}`,
      url: shareStr
    }).catch(err => {
      if (err && err.name === "AbortError") return;
      copyTextWithToast(shareStr, null, customMsg);
    });
    return;
  }
  copyTextWithToast(shareStr, null, customMsg);
}

function clearSingleFilter(kind) {
  if (kind === "exact") exactSongTitle = "";
  else if (kind === "collection") {
    activeCollectionId = "";
    syncCollectionSelectUI();
  } else if (kind === "q") {
    document.getElementById("searchInput").value = "";
    updateSearchClearUI("yt");
  } else if (kind === "decade") document.getElementById("decadeFilter").value = "ALL";
  else if (kind === "tier") document.getElementById("tierFilter").value = "ALL";
  else if (kind === "role") document.getElementById("roleFilter").value = "ALL";
  else if (kind === "oneper") {
    onePerSongOnly = false;
    syncOnePerSongUI();
  } else if (kind === "fav") {
    favOnly = false;
    sharedFavVids = null;
    syncFavUI();
  }
  renderTable();
  if (playingSong) {
    const npVerBtn = document.querySelector("#nowPlayingVersions .np-ver-lbl-btn");
    if (npVerBtn) npVerBtn.classList.toggle("active-ver-filter", exactSongTitle === playingSong.raw_title);
  }
}

function resetAllFilters() {
  exactSongTitle = "";
  activeCollectionId = "";
  syncCollectionSelectUI();
  collapsedSections.clear();
  document.getElementById("searchInput").value = "";
  updateSearchClearUI("yt");
  document.getElementById("sortSelect").value = "canonical";
  document.getElementById("decadeFilter").value = "ALL";
  document.getElementById("tierFilter").value = "ALL";
  document.getElementById("roleFilter").value = "ALL";
  onePerSongOnly = false;
  favOnly = false;
  sharedFavVids = null;
  syncOnePerSongUI();
  syncFavUI();
  renderTable();
  if (playingSong) {
    const npVerBtn = document.querySelector("#nowPlayingVersions .np-ver-lbl-btn");
    if (npVerBtn) npVerBtn.classList.remove("active-ver-filter");
  }
}

function syncUrlAndStorageState() {
  try {
    const url = new URL(window.location.href);
    const s = getActiveSong();
    if (s) {
      url.searchParams.set("v", s.vid);
      url.searchParams.delete("song");
    }
    const q = document.getElementById("searchInput").value.trim();
    const sortBy = document.getElementById("sortSelect").value;
    const tf = document.getElementById("tierFilter").value;
    const rf = document.getElementById("roleFilter").value;
    const df = document.getElementById("decadeFilter").value;

    const setOrDel = (k, val, defVal) => {
      if (val && val !== defVal) url.searchParams.set(k, val);
      else url.searchParams.delete(k);
    };
    setOrDel("q", q, "");
    setOrDel("exact", exactSongTitle, "");
    setOrDel("collection", activeCollectionId, "");
    setOrDel("sort", sortBy, "canonical");
    setOrDel("tier", tf, "ALL");
    setOrDel("role", rf, "ALL");
    setOrDel("decade", df, "ALL");
    setOrDel("tab", currentTab, "yt");
    setOrDel("shuffle", shuffleEnabled ? "1" : "", "");
    setOrDel("repeat", repeatOneEnabled ? "1" : "", "");
    setOrDel("oneper", onePerSongOnly ? "1" : "", "");
    setOrDel("fav", favOnly ? "1" : "", "");
    setOrDel("favs", (sharedFavVids && sharedFavVids.size > 0) ? Array.from(sharedFavVids).join(",") : "", "");
    setOrDel("archaudio", archAudioOnly ? "1" : "", "");

    window.history.replaceState({}, "", url.toString());
    if (window.localStorage) {
      localStorage.setItem(STORAGE_PREFIX + "state", JSON.stringify({
        vid: s ? s.vid : "",
        song: s ? s.n : 1,
        sort: sortBy,
        tier: tf,
        role: rf,
        decade: df,
        tab: currentTab,
        shuffle: shuffleEnabled,
        repeat: repeatOneEnabled,
        oneper: onePerSongOnly,
        fav: favOnly,
        archaudio: archAudioOnly
      }));
    }
  } catch (e) {}
}

function copyShareUrl() {
  syncUrlAndStorageState();
  const s = getActiveSong();
  const shareUrlObj = new URL(window.location.href);
  if (s) {
    shareUrlObj.searchParams.set("v", s.vid);
    shareUrlObj.searchParams.delete("song");
  }
  const shareStr = shareUrlObj.toString();
  const isCoarseTouch = Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  if (isCoarseTouch && typeof navigator !== "undefined" && typeof navigator.share === "function") {
    const shareTitle = s ? `${s.raw_title} - ${s.perf || COLLECTION_PREFIX_HE}` : document.title;
    navigator.share({
      title: shareTitle,
      url: shareStr
    }).catch(err => {
      if (err && err.name === "AbortError") return;
      copyTextWithToast(shareStr, s);
    });
    return;
  }
  copyTextWithToast(shareStr, s);
}

function copyFavoritesShareUrl() {
  const validSet = new Set(SONGS.map(x => x.vid));
  const vids = (sharedFavVids && sharedFavVids.size > 0)
    ? Array.from(sharedFavVids).filter(v => validSet.has(v))
    : Array.from(favoriteVids).filter(v => validSet.has(v));
  if (!vids.length) return;
  const shareUrlObj = new URL(window.location.href);
  ["q", "exact", "decade", "tier", "role", "oneper", "fav", "tab", "v", "song"].forEach(k => shareUrlObj.searchParams.delete(k));
  shareUrlObj.searchParams.set("favs", vids.join(","));
  const shareStr = shareUrlObj.toString();
  const customMsg = `הועתק קישור לרשימת המועדפים (${vids.length} שירים)`;
  const isCoarseTouch = Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  if (isCoarseTouch && typeof navigator !== "undefined" && typeof navigator.share === "function") {
    navigator.share({
      title: `מועדפים - ${COLLECTION_PREFIX_HE}`,
      url: shareStr
    }).catch(err => {
      if (err && err.name === "AbortError") return;
      copyTextWithToast(shareStr, null, customMsg);
    });
    return;
  }
  copyTextWithToast(shareStr, null, customMsg);
}

function copyTextWithToast(shareStr, s, customMsg = "") {
  const showOk = () => {
    const toast = document.getElementById("shareToast");
    if (toast) {
      toast.textContent = customMsg || (s ? `הועתק קישור ישיר ל"${s.raw_title}"` : "הקישור הישיר לשיר הועתק");
      toast.classList.add("show");
      if (shareToastTimer) clearTimeout(shareToastTimer);
      shareToastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
    }
  };
  const fallbackCopy = () => {
    try {
      const ta = document.createElement("textarea");
      ta.value = shareStr;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showOk();
    } catch (e) {}
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareStr).then(showOk).catch(fallbackCopy);
  } else {
    fallbackCopy();
  }
}

function formatOrigLangLabel(rawLabel) {
  const s = String(rawLabel || "").trim();
  if (!s) return "ביצוע בשפת המקור";
  return s
    .replace(/^ביצוע מקורי ביוטיוב/, "ביצוע בשפת המקור")
    .replace(/^ביצוע במקור ביוטיוב/, "ביצוע בשפת המקור");
}

function injectOrigLangIntoRoleLabel(roleLabel, origLang) {
  const rl = String(roleLabel || "");
  const lang = String(origLang || "").trim();
  if (!rl || !lang) return { text: rl, injected: false };
  if (rl.includes(`(${lang})`)) return { text: rl, injected: true };
  for (const marker of ["מילים ולחן במקור:", "מילים במקור:", "לחן במקור:"]) {
    if (rl.includes(marker)) {
      const bare = marker.slice(0, -1);
      return { text: rl.replace(marker, `${bare} (${lang}):`), injected: true };
    }
  }
  return { text: rl, injected: false };
}

function buildOrigLinkOrTagHtml(s, opts = {}) {
  const orig = (s.links || []).find(l => String(l.source || "") === "youtube_original" && l.url);
  const lang = String(s.orig_lang || "").trim();
  const title = String(s.orig_title || "").trim();
  const langAlreadyShown = Boolean(opts.langAlreadyShown);
  const showLang = Boolean(lang && !langAlreadyShown);
  const hasSearchQ = Boolean(opts.hasSearchQ && opts.rawInput);
  const isLtrTitle = /^[A-Za-zÀ-ÖØ-öø-ÿ\u0370-\u03ff]/.test(title);
  const titleHtml = title
    ? `<bdi dir="${isLtrTitle ? "ltr" : "auto"}">${hasSearchQ ? highlightText(title, opts.rawInput) : esc(title)}</bdi>`
    : "";
  if (orig) {
    const fullLabel = formatOrigLangLabel(orig.label);
    const stopAttr = opts.stopProp ? 'onclick="event.stopPropagation()"' : "";
    let inner = titleHtml || esc(fullLabel);
    if (showLang && titleHtml) {
      inner = `<span>${esc(lang)} ·</span> ${titleHtml}`;
    } else if (showLang && !titleHtml) {
      inner = `<span>${esc(lang)} ·</span> <span>${esc(fullLabel)}</span>`;
    }
    return `<a class="arch-pill orig-lang-pill" href="${esc(orig.url)}" target="_blank" rel="noopener noreferrer" ${stopAttr} title="${esc(fullLabel)}">${inner} ↗</a>`;
  }
  if (!title && !showLang) return "";
  const cls = opts.tagClass || "row-tag";
  const prefix = showLang ? `מקור (${esc(lang)})` : "מקור";
  const body = titleHtml ? `: ${titleHtml}` : "";
  return `<span class="${cls}">${prefix}${body}</span>`;
}

function buildArchivePillsInner(links, stopProp = false) {
  if (!links || !links.length) return "";
  const onclickAttr = stopProp ? 'onclick="event.stopPropagation()"' : "";
  return links.map(l => {
    let cls = "arch-pill";
    const src = String(l.source || "");
    let label = l.label || "";
    let iconPrefix = "";
    if (src === "nli_audio") {
      cls += " audio-listen";
      iconPrefix = `${SVG_ICONS.headphones} `;
      label = label ? label.replace(/^🎧\s*/, "") : "האזנה להקלטה בספרייה הלאומית";
    } else if (src === "zemereshet_audio") {
      cls += " audio-listen";
      iconPrefix = `${SVG_ICONS.headphones} `;
      label = label ? label.replace(/^🎧\s*/, "") : "האזנה להקלטה בזמרשת";
    } else if (src === "youtube_original") {
      cls += " orig-lang-pill";
      label = formatOrigLangLabel(label);
    } else if (src === "nli_manuscript") {
      label = "כתב יד (הספרייה הלאומית)";
    } else if (src === "nli_manuscript_extra") {
      label = l.label || "כתב יד נוסף (הספרייה הלאומית)";
    } else if (src.startsWith("nli")) {
      label = "הספרייה הלאומית";
    } else if (src === "acum") {
      label = 'אקו"ם';
    } else if (src === "shironet") {
      label = "שירונט";
    } else if (src === "zemereshet") {
      label = "זמרשת";
    }
    return `<a class="${cls}" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" ${onclickAttr}>${iconPrefix}${esc(label)} ↗</a>`;
  }).join("");
}

function renderArchivePills(links, stopProp = false) {
  const inner = buildArchivePillsInner(links, stopProp);
  return inner ? `<div class="archive-pills">${inner}</div>` : "";
}

function updateNowPlayingCard(s) {
  const npYr = formatYearShort(s);
  document.getElementById("nowPlayingTitle").textContent = `${s.raw_title}${npYr ? " " + npYr : ""}`;
  const perfText = s.perf || s.ch || "";
  const perfSub = s.perf_detail || s.perf_members || "";
  const perfEscAttr = JSON.stringify(perfText).replace(/"/g, "&quot;");
  const perfTitleNp = (s.perf_detail && s.perf_members)
    ? `לחץ לסינון כל השירים של מבצע זה · חברי ההרכב: ${s.perf_members}`
    : "לחץ לסינון כל השירים של מבצע זה";
  const ryNp = getRecYear(s);
  const syNp = getSongYear(s);
  const cleanAlb = formatDisplayAlbum(s.alb, perfText, ryNp);
  const albEscAttr = JSON.stringify(cleanAlb).replace(/"/g, "&quot;");
  const perfSpan = perfText
    ? `<span class="clickable-meta" role="button" tabindex="0" onclick="filterBySongTitle(event, ${perfEscAttr})" onkeydown="handleActivatableKey(event)" title="${esc(perfTitleNp)}">${esc(perfText)}</span>${perfSub ? ` <span class="perf-detail">(${esc(perfSub)})</span>` : ""}`
    : "";
  const albSpan = cleanAlb
    ? ` · <span class="clickable-meta" role="button" tabindex="0" onclick="filterBySongTitle(event, ${albEscAttr})" onkeydown="handleActivatableKey(event)" title="לחץ לסינון כל שירי האלבום">${esc(cleanAlb)}</span>`
    : "";
  const songYrSpan = (ryNp && syNp && ryNp !== syNp)
    ? ` · <span class="song-year">שיר מ־${esc(syNp)}</span>`
    : "";
  const trimSpan = (Number(s.start) > 0 || Number(s.end) > 0)
    ? ` · <span class="song-year" title="חיתוך אוטומטי בנגן (דילוג על קטעי פתיחה/סיום שאינם חלק מהשיר)">קטע ${formatSecClock(s.start || 0)}-${Number(s.end) > 0 ? formatSecClock(s.end) : esc(s.dur || "")}</span>`
    : "";
  document.getElementById("nowPlayingMeta").innerHTML = `${perfSpan}${albSpan}${songYrSpan}${trimSpan}`;
  syncFavUI();

  const creditsEl = document.getElementById("nowPlayingCredits");
  if (creditsEl) {
    const creditParts = [];
    const npRoleInfo = injectOrigLangIntoRoleLabel(s.role_label, s.orig_lang);
    if (npRoleInfo.text) {
      creditParts.push(
        s.role_cat !== "words_and_music"
          ? `<span class="meta-tag">${esc(npRoleInfo.text)}</span>`
          : `<span>${esc(npRoleInfo.text)}</span>`
      );
    }
    if (s.co_creators) {
      const rl = s.role_label || "";
      const rem = s.co_creators.split("·").map(p => p.trim()).filter(p => {
        if (!p) return false;
        if (rl.includes(p)) return false;
        const val = p.includes(":") ? p.split(":").slice(1).join(":").trim() : p;
        return !val || !rl.includes(val);
      });
      if (rem.length) {
        creditParts.push(`<span>שותפים ליצירה: ${esc(rem.join(" · "))}</span>`);
      }
    }
    if (s.musical) {
      creditParts.push(renderMusicalBadge(s.musical, "filterBySongTitle", ""));
    }
    const npOrigHtml = buildOrigLinkOrTagHtml(s, {
      langAlreadyShown: npRoleInfo.injected,
      stopProp: false,
      tagClass: "row-tag",
    });
    if (npOrigHtml) {
      creditParts.push(`<div class="np-orig-row">${npOrigHtml}</div>`);
    }
    if (s.note) {
      creditParts.push(`<span>${esc(s.note)}</span>`);
    }
    creditsEl.innerHTML = creditParts.join("");
  }

  const verBox = document.getElementById("nowPlayingVersions");
  if (verBox) {
    const sameVers = s.ver_total > 1 ? SONGS.filter(x => x.raw_title === s.raw_title) : [];
    if (sameVers.length > 1) {
      const baseLabels = sameVers.map(v => {
        const raw = (v.perf || v.ch || `ביצוע ${v.ver_idx}`);
        return raw.replace(/\s*\([^)]*\)\s*$/, "").trim() || raw;
      });
      const baseCounts = {};
      const baseYearCounts = {};
      sameVers.forEach((v, idx) => {
        const lbl = baseLabels[idx];
        const yk = `${lbl}|${getRecYear(v)}`;
        baseCounts[lbl] = (baseCounts[lbl] || 0) + 1;
        baseYearCounts[yk] = (baseYearCounts[yk] || 0) + 1;
      });
      const fullPerfCounts = {};
      sameVers.forEach(v => {
        const fp = v.perf || v.ch || `ביצוע ${v.ver_idx}`;
        fullPerfCounts[fp] = (fullPerfCounts[fp] || 0) + 1;
      });
      const pills = sameVers.map((v, idx) => {
        const isCur = v.vid === s.vid;
        let dispLbl = baseLabels[idx];
        const yrV = getRecYear(v);
        if (baseCounts[dispLbl] > 1 && baseYearCounts[`${dispLbl}|${yrV}`] > 1) {
          const fp = v.perf || v.ch || "";
          const cleanAlb = formatDisplayAlbum(v.alb, dispLbl, yrV);
          if (fp && fp !== dispLbl && fullPerfCounts[fp] === 1) {
            dispLbl = fp;
          } else if (cleanAlb && !cleanAlb.startsWith("סינגל")) {
            dispLbl = `${dispLbl} (${cleanAlb})`;
          } else if (v.ch) {
            dispLbl = `${dispLbl} (${v.ch})`;
          } else {
            dispLbl = `${dispLbl} (#${v.ver_idx})`;
          }
        }
        const lbl = yrV ? `${dispLbl} · ${yrV}` : dispLbl;
        const tip = `${v.perf || v.ch}${v.alb ? " · " + v.alb : ""} (#${v.n})`;
        return `<button type="button" class="np-ver-pill ${isCur ? "active" : ""}" onclick="playSongByVid('${esc(v.vid)}')" title="${esc(tip)}">${esc(lbl)}</button>`;
      }).join("");
      const isExactActive = (exactSongTitle && exactSongTitle === s.raw_title);
      const rawTitleAttr = JSON.stringify(s.raw_title).replace(/"/g, "&quot;");
      verBox.innerHTML = `<button type="button" class="np-ver-lbl-btn${isExactActive ? " active-ver-filter" : ""}" onclick="filterByExactSong(event, ${rawTitleAttr})" title="לחץ להצגת כל ${sameVers.length} הביצועים של שיר זה בטבלה">ביצועים (${sameVers.length})</button>${pills}`;
      verBox.style.display = "flex";
    } else {
      verBox.style.display = "none";
      verBox.innerHTML = "";
    }
  }

  const startQ = Number(s.start) > 0 ? `&t=${Number(s.start)}s` : "";
  const ytHref = `https://www.youtube.com/watch?v=${encodeURIComponent(s.vid)}${startQ}`;
  const npOtherLinks = (s.links || []).filter(l => String(l.source || "") !== "youtube_original");
  const linksHtml = buildArchivePillsInner(npOtherLinks, false);
  const ytLinkHtml = `<a id="openOnYt" class="arch-pill" href="${esc(ytHref)}" target="_blank" rel="noopener noreferrer" title="פתח ביוטיוב">YouTube ↗</a>`;
  document.getElementById("nowPlayingLinks").innerHTML = `${ytLinkHtml}${linksHtml}`;

  const banner = document.getElementById("failoverBanner");
  if (banner) banner.style.display = "none";
  updateMiniPlayerCard(s, s.vid);
  updateMediaSession(s, s.vid);
}

function syncBlockJumpHighlight() {
  const rawBlk = playingSong ? playingSong.blk : "";
  const activeGroup = EXTRAS_BLOCKS.has(rawBlk) ? "extras" : rawBlk;
  document.querySelectorAll("#blockJumpBar .block-jump-pill").forEach(btn => {
    btn.classList.toggle("active-blk", btn.getAttribute("data-blk") === activeGroup);
  });
}

/** Collapse or expand all rows belonging to `sectionKey` in `#songsBody`. */
function setSectionCollapsed(sectionKey, collapsed, persist = true) {
  if (!sectionKey) return;
  if (persist) {
    if (collapsed) collapsedSections.add(sectionKey);
    else collapsedSections.delete(sectionKey);
  }
  const rows = document.querySelectorAll("#songsBody tr[data-section-key]");
  rows.forEach(tr => {
    if (tr.getAttribute("data-section-key") !== sectionKey) return;
    if (tr.classList.contains("album-group-header")) {
      tr.classList.toggle("is-collapsed", collapsed);
      const toggleEl = tr.querySelector(".section-header-inner[role='button']");
      if (toggleEl) toggleEl.setAttribute("aria-expanded", collapsed ? "false" : "true");
    } else {
      tr.classList.toggle("section-collapsed-row", collapsed);
    }
  });
}

/** Toggle a section header's collapsed state, persisting only outside active search. */
function toggleSectionCollapse(sectionKey) {
  if (!sectionKey) return;
  const headers = document.querySelectorAll("#songsBody tr.album-group-header[data-section-key]");
  let targetHeader = null;
  for (const h of headers) {
    if (h.getAttribute("data-section-key") === sectionKey) {
      targetHeader = h;
      break;
    }
  }
  if (!targetHeader) return;
  const nextCollapsed = !targetHeader.classList.contains("is-collapsed");
  const qVal = (document.getElementById("searchInput")?.value || "").trim();
  const persist = qVal.length < 2 && !exactSongTitle;
  setSectionCollapsed(sectionKey, nextCollapsed, persist);
}

function onSectionHeaderKeydown(ev, sectionKey) {
  if (ev.key === "Enter" || ev.key === " ") {
    ev.preventDefault();
    toggleSectionCollapse(sectionKey);
  }
}

function buildCollapsibleSectionHeaderRow(sectionKey, innerHtml, isCollapsed, blockId = "", trailingHtml = "") {
  const blkAttr = blockId ? ` data-block-header="${esc(blockId)}"` : "";
  const keyAttr = esc(sectionKey);
  return `
          <tr class="album-group-header is-collapsible${isCollapsed ? " is-collapsed" : ""}"${blkAttr} data-section-key="${keyAttr}" onclick="toggleSectionCollapse(this.getAttribute('data-section-key'))">
            <td colspan="4">
              <div class="section-header-row">
                <div class="section-header-inner" role="button" tabindex="0" aria-expanded="${isCollapsed ? "false" : "true"}" onkeydown="onSectionHeaderKeydown(event, '${keyAttr}')" title="לחץ לקיפול או פתיחה של חלק זה">
                  <span class="section-chevron" aria-hidden="true">▾</span>
                  <span class="section-header-label">${innerHtml}</span>
                </div>${trailingHtml}
              </div>
            </td>
          </tr>
        `;
}

function jumpToBlock(blkId) {
  const target = document.querySelector(`tr[data-block-header="${blkId}"]`);
  if (!target) return;
  const secKey = target.getAttribute("data-section-key");
  if (secKey && target.classList.contains("is-collapsed")) {
    setSectionCollapsed(secKey, false, true);
  }
  const wrap = document.querySelector("#tabYtContent .table-wrap");
  if (wrap && wrap.scrollHeight > wrap.clientHeight + 20 && window.getComputedStyle(wrap).overflowY !== "visible") {
    const th = wrap.querySelector("thead");
    const thH = th ? th.offsetHeight : 0;
    wrap.scrollTo({ top: Math.max(0, target.offsetTop - thH), behavior: "smooth" });
  } else {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function centerActiveRowInView(smooth = true) {
  const activeRow = document.querySelector("tr.song-row.active");
  if (!activeRow) return false;
  if (activeRow.classList.contains("section-collapsed-row")) {
    const secKey = activeRow.getAttribute("data-section-key");
    if (secKey) setSectionCollapsed(secKey, false, true);
  }
  const wrap = document.querySelector("#tabYtContent .table-wrap");
  if (wrap && wrap.scrollHeight > wrap.clientHeight + 20 && window.getComputedStyle && window.getComputedStyle(wrap).overflowY !== "visible") {
    const targetTop = Math.max(0, activeRow.offsetTop - Math.floor((wrap.clientHeight - activeRow.offsetHeight) / 2));
    if (typeof wrap.scrollTo === "function") {
      wrap.scrollTo({ top: targetTop, behavior: smooth ? "smooth" : "auto" });
    } else {
      wrap.scrollTop = targetTop;
    }
  } else {
    activeRow.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: smooth ? "center" : "nearest" });
  }
  return true;
}

function scrollToActiveRow(smooth = true) {
  if (currentTab !== "yt") switchTab("yt", true);
  let activeRow = document.querySelector("tr.song-row.active");
  if (!activeRow && playingSong && currentIndex < 0) {
    resetAllFilters();
  }
  centerActiveRowInView(smooth);
}

function playSongByVid(vid, shouldScroll = false) {
  const nextSong = SONGS.find(x => x.vid === vid);
  if (!nextSong) return;
  hasUserStartedPlayback = true;
  if (playingSong && playingSong.vid !== nextSong.vid) {
    playHistory.push(playingSong.vid);
    if (playHistory.length > 100) playHistory.shift();
  }
  playingSong = nextSong;
  currentIndex = filteredSongs.findIndex(x => x.vid === nextSong.vid);
  currentAltIdx = -1;
  updateNowPlayingCard(nextSong);
  loadVideoByIdOrSrc(nextSong.vid, true);
  document.querySelectorAll("tr.song-row").forEach((tr, i) => {
    tr.classList.toggle("active", i === currentIndex);
  });
  if (shouldScroll && currentIndex >= 0) scrollToActiveRow(true);
  syncBlockJumpHighlight();
  updateOutOfFilterBanner();
  syncUrlAndStorageState();
}

function onSongRowKeydown(ev, idx) {
  if (ev.target !== ev.currentTarget) return;
  if (ev.key === "Enter" || ev.key === " ") {
    ev.preventDefault();
    playSongAt(idx, false);
  }
}

function playSongAt(idx, shouldScroll = true, skipHistory = false) {
  if (idx < 0 || idx >= filteredSongs.length) return;
  hasUserStartedPlayback = true;
  const nextSong = filteredSongs[idx];
  if (!skipHistory && playingSong && playingSong.vid !== nextSong.vid) {
    playHistory.push(playingSong.vid);
    if (playHistory.length > 100) playHistory.shift();
  }
  playingSong = nextSong;
  currentIndex = idx;
  currentAltIdx = -1;
  updateNowPlayingCard(nextSong);
  loadVideoByIdOrSrc(nextSong.vid, true);
  document.querySelectorAll("tr.song-row").forEach((tr, i) => {
    tr.classList.toggle("active", i === idx);
  });
  if (shouldScroll) scrollToActiveRow(true);
  syncBlockJumpHighlight();
  updateOutOfFilterBanner();
  syncUrlAndStorageState();
}

function toggleShuffle() {
  shuffleEnabled = !shuffleEnabled;
  const btn = document.getElementById("shuffleBtn");
  if (btn) {
    btn.classList.toggle("btn-active", shuffleEnabled);
    btn.setAttribute("aria-pressed", shuffleEnabled ? "true" : "false");
  }
  syncUrlAndStorageState();
}

function toggleRepeatOne() {
  repeatOneEnabled = !repeatOneEnabled;
  const btn = document.getElementById("repeatBtn");
  if (btn) {
    btn.classList.toggle("btn-active", repeatOneEnabled);
    btn.setAttribute("aria-pressed", repeatOneEnabled ? "true" : "false");
  }
  syncUrlAndStorageState();
}

function togglePlayPause() {
  hasUserStartedPlayback = true;
  if (ytApiReady && ytPlayer && typeof ytPlayer.getPlayerState === "function") {
    const st = ytPlayer.getPlayerState();
    if (st === 1) ytPlayer.pauseVideo();
    else ytPlayer.playVideo();
    if (typeof syncPlayButtonUI === "function") syncPlayButtonUI();
  } else {
    startPlaylistPlayback();
  }
}

function playNext() {
  if (!filteredSongs.length) return;
  if (shuffleEnabled && filteredSongs.length > 1) {
    let randIdx = currentIndex;
    while (randIdx === currentIndex || randIdx < 0) {
      randIdx = Math.floor(Math.random() * filteredSongs.length);
    }
    playSongAt(randIdx);
    return;
  }
  if (currentIndex < 0) {
    if (playingSong) {
      const sameTitleIdx = filteredSongs.findIndex(x => x.raw_title === playingSong.raw_title);
      if (sameTitleIdx >= 0) {
        playSongAt((sameTitleIdx + 1) % filteredSongs.length);
        return;
      }
      const afterIdx = filteredSongs.findIndex(x => x.n > playingSong.n);
      if (afterIdx >= 0) {
        playSongAt(afterIdx);
        return;
      }
    }
    playSongAt(0);
    return;
  }
  playSongAt((currentIndex + 1) % filteredSongs.length);
}

function playPrev() {
  if (!filteredSongs.length) return;
  if (shuffleEnabled && playHistory.length > 0) {
    const prevVid = playHistory.pop();
    const prevIdx = filteredSongs.findIndex(x => x.vid === prevVid);
    if (prevIdx >= 0) {
      playSongAt(prevIdx, true, true);
      return;
    }
  }
  if (currentIndex < 0) {
    if (playingSong) {
      const sameTitleIdx = filteredSongs.findIndex(x => x.raw_title === playingSong.raw_title);
      if (sameTitleIdx >= 0) {
        playSongAt((sameTitleIdx - 1 + filteredSongs.length) % filteredSongs.length, true, true);
        return;
      }
    }
    playSongAt(filteredSongs.length - 1, true, true);
    return;
  }
  playSongAt((currentIndex - 1 + filteredSongs.length) % filteredSongs.length, true, true);
}

function getSelectedOptionLabel(selId) {
  const el = document.getElementById(selId);
  if (!el || el.selectedIndex < 0) return "";
  const txt = el.options[el.selectedIndex].text || "";
  return txt.replace(/\s*\([^)]*\)\s*$/, "").trim();
}

function renderTable(skipSync = false) {
  const activeVid = playingSong ? playingSong.vid : null;
  const rawInput = document.getElementById("searchInput").value;
  const qRaw = rawInput.trim().toLowerCase();
  const prevSearchQ = lastRenderedSearchQ;
  const prevExactTitle = lastRenderedExactTitle;
  lastRenderedSearchQ = qRaw;
  lastRenderedExactTitle = exactSongTitle;
  const clearedFilterToFull = Boolean((prevSearchQ && !qRaw) || (prevExactTitle && !exactSongTitle));
  const qNorm = normHeb(rawInput);
  const sortBy = document.getElementById("sortSelect").value;
  const tf = document.getElementById("tierFilter").value;
  const rf = document.getElementById("roleFilter").value;
  const df = document.getElementById("decadeFilter").value;

  const activeCol = getActiveCollection();
  const colVidOrder = activeCol ? new Map(activeCol.vids.map((v, idx) => [v, idx])) : null;
  filteredSongs = SONGS.filter(s => {
    if (colVidOrder && !colVidOrder.has(s.vid)) return false;
    if (exactSongTitle && s.raw_title !== exactSongTitle) return false;
    if (sharedFavVids && sharedFavVids.size > 0 && !sharedFavVids.has(s.vid)) return false;
    if (favOnly && !favoriteVids.has(s.vid)) return false;
    if (!colVidOrder && !exactSongTitle && !sharedFavVids && onePerSongOnly && (s.ver_idx !== 1 || s.blk === "tv")) return false;
    if (tf !== "ALL" && s.tier !== tf) return false;
    if (rf !== "ALL" && s.role_cat !== rf) return false;
    if (df !== "ALL" && s.decade !== df) return false;
    if (!qRaw) return true;
    return s._sRaw.includes(qRaw) || (qNorm.length > 0 && s._sNorm.includes(qNorm));
  });

  const TV_GRP_NAME = "תוכניות טלוויזיה ומופעים מלאים";
  const albCatRank = (ag) => {
    if (!ag || ag.startsWith("סינגל") || ag.startsWith("ביצוע ")) return 2;
    if (ag === TV_GRP_NAME) return 1;
    return 0;
  };

  filteredSongs.sort((a, b) => {
    if (sortBy === "canonical") {
      if (colVidOrder) return (colVidOrder.get(a.vid) ?? 9999) - (colVidOrder.get(b.vid) ?? 9999);
      return a.n - b.n;
    }
    if (sortBy === "chrono_asc") return (a.chrono_n || a.n) - (b.chrono_n || b.n);
    if (sortBy === "chrono_desc") return (b.chrono_n || b.n) - (a.chrono_n || a.n);
    if (sortBy === "popularity") return (b.canon_score - a.canon_score) || (a.n - b.n);
    if (sortBy === "title_asc") return a.raw_title.localeCompare(b.raw_title, "he") || (a.n - b.n);
    if (sortBy === "perf_asc") return (a.perf || a.ch).localeCompare(b.perf || b.ch, "he") || (a.n - b.n);
    if (sortBy === "albums") {
      const aCat = albCatRank(a.alb_group);
      const bCat = albCatRank(b.alb_group);
      if (aCat !== bCat) return aCat - bCat;
      if (aCat === 0) {
        const aCreator = CREATOR_ALBUM_TIERS.has(a.tier) ? 0 : 1;
        const bCreator = CREATOR_ALBUM_TIERS.has(b.tier) ? 0 : 1;
        if (aCreator !== bCreator) return aCreator - bCreator;
        const grpCmp = (a.alb_group || "").localeCompare(b.alb_group || "", "he");
        if (grpCmp !== 0) return grpCmp;
        const trkCmp = (a.alb_trk || 999) - (b.alb_trk || 999);
        if (trkCmp !== 0) return trkCmp;
      }
      return (a.chrono_n || a.n) - (b.chrono_n || b.n);
    }
    return a.n - b.n;
  });

  currentIndex = playingSong ? filteredSongs.indexOf(playingSong) : -1;

  const ytChip = document.getElementById("ytCountChip");
  if (ytChip) {
    if (filteredSongs.length === SONGS.length) {
      ytChip.style.display = "none";
      ytChip.textContent = "";
    } else {
      ytChip.style.display = "";
      ytChip.textContent = exactSongTitle
        ? `${filteredSongs.length} ביצועים של "${exactSongTitle}"`
        : (activeCol
            ? `${filteredSongs.length} · ${activeCol.dur || ""}`
            : ((favOnly || sharedFavVids)
                ? `${filteredSongs.length} מועדפים`
                : `${filteredSongs.length} מתוך ${SONGS.length}`));
    }
  }

  const activeAdvCount = [df !== "ALL", tf !== "ALL", rf !== "ALL"].filter(Boolean).length;
  const advBadge = document.getElementById("activeFiltersBadge");
  if (advBadge) {
    if (activeAdvCount > 0) {
      advBadge.textContent = activeAdvCount;
      advBadge.style.display = "inline-flex";
    } else {
      advBadge.style.display = "none";
    }
  }

  const chipsBox = document.getElementById("activeFilterChips");
  if (chipsBox) {
    const chips = [];
    if (activeCol) chips.push({ kind: "collection", text: `אוסף: ${activeCol.title}` });
    if (exactSongTitle) chips.push({ kind: "exact", text: `כל הביצועים: "${exactSongTitle}"` });
    if (rawInput.trim()) chips.push({ kind: "q", text: `חיפוש: "${rawInput.trim()}"` });
    if (df !== "ALL") chips.push({ kind: "decade", text: getSelectedOptionLabel("decadeFilter") });
    if (tf !== "ALL") chips.push({ kind: "tier", text: getSelectedOptionLabel("tierFilter") });
    if (rf !== "ALL") chips.push({ kind: "role", text: getSelectedOptionLabel("roleFilter") });
    if (onePerSongOnly && !activeCol && !exactSongTitle && !sharedFavVids) chips.push({ kind: "oneper", text: "ביצוע אחד לשיר" });
    if (sharedFavVids && sharedFavVids.size > 0) chips.push({ kind: "fav", text: `מועדפים משותפים (${sharedFavVids.size})` });
    else if (favOnly) chips.push({ kind: "fav", text: "מועדפים בלבד" });

    if (chips.length > 0) {
      const pillsHtml = chips.map(c =>
        `<button type="button" class="filter-chip" onclick="clearSingleFilter('${c.kind}')">${esc(c.text)} <span aria-hidden="true">×</span></button>`
      ).join("");
      const shareColHtml = activeCol
        ? `<button type="button" class="filter-chip filter-chip-share" onclick="copyCollectionShareUrl()">שתף אוסף</button>`
        : "";
      const colYtHtml = (activeCol && activeCol.yt_id)
        ? `<a class="filter-chip filter-chip-yt" href="https://www.youtube.com/playlist?list=${encodeURIComponent(activeCol.yt_id)}" target="_blank" rel="noopener">YouTube ↗</a>`
        : "";
      const colExtraYtHtml = (activeCol && activeCol.extra_yt && activeCol.extra_yt.yt_id)
        ? `<a class="arch-pill orig-lang-pill" href="https://www.youtube.com/playlist?list=${encodeURIComponent(activeCol.extra_yt.yt_id)}" target="_blank" rel="noopener noreferrer">${esc(activeCol.extra_yt.label)}${activeCol.extra_yt.count ? ` (${activeCol.extra_yt.count})` : ""} ↗</a>`
        : "";
      const colSpHtml = (activeCol && activeCol.sp_url)
        ? `<a class="filter-chip filter-chip-sp" href="${esc(activeCol.sp_url)}" target="_blank" rel="noopener">Spotify ↗</a>`
        : "";
      const shareFavHtml = ((favOnly || (sharedFavVids && sharedFavVids.size > 0)) && filteredSongs.length > 0)
        ? `<button type="button" class="filter-chip filter-chip-share" onclick="copyFavoritesShareUrl()">שתף מועדפים</button>`
        : "";
      const colDescHtml = (activeCol && activeCol.desc)
        ? `<div class="collection-desc-line">${esc(activeCol.desc)}</div>`
        : "";
      chipsBox.innerHTML = `<span class="chips-lbl">סינון:</span>${pillsHtml}${colYtHtml}${colExtraYtHtml}${colSpHtml}${shareColHtml}${shareFavHtml}<button type="button" class="filter-chip filter-chip-reset" onclick="resetAllFilters()">נקה הכול</button>${colDescHtml}`;
      chipsBox.style.display = "flex";
    } else {
      chipsBox.style.display = "none";
      chipsBox.innerHTML = "";
    }
  }

  const blockCounts = {};
  const chCounts = {};
  if (sortBy === "canonical") {
    filteredSongs.forEach(s => {
      const b = s.blk || "p1";
      blockCounts[b] = (blockCounts[b] || 0) + 1;
      if (b === "p2" && s.ch_lbl) {
        chCounts[s.ch_lbl] = (chCounts[s.ch_lbl] || 0) + 1;
      }
    });
  }
  const CHAPTER_TO_COLLECTION = {};
  const BLOCK_TO_COLLECTION = {};
  COLLECTIONS.forEach(c => {
    if (c.ch_prefix) CHAPTER_TO_COLLECTION[c.ch_prefix] = c.id;
    if (c.main_blk) BLOCK_TO_COLLECTION[c.main_blk] = c.id;
  });
  const renderChapterCollectionBtn = (cid) => {
    const col = cid ? COLLECTIONS_BY_ID.get(cid) : null;
    if (!col) return "";
    const n = Array.isArray(col.vids) ? col.vids.length : (col.count || "");
    const nTxt = n ? ` (${n})` : "";
    const extraBtn = (col.extra_yt && col.extra_yt.yt_id)
      ? ` <a class="arch-pill orig-lang-pill" href="https://www.youtube.com/playlist?list=${encodeURIComponent(col.extra_yt.yt_id)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${esc(col.extra_yt.label)}${col.extra_yt.count ? ` (${col.extra_yt.count})` : ""} ↗</a>`
      : "";
    return `<button type="button" class="chapter-col-link" onclick="openCollectionFromChapter(event, '${esc(cid)}')" title="פתח את אוסף המשנה המלא כולל קלאסיקות">לאוסף המלא${nTxt} ↗</button>${extraBtn}`;
  };
  const hasPromotedChapters = Object.keys(chCounts).length > 0;
  let markedFirstP2Header = false;
  const formatChapterTitle = (lbl) => String(lbl || "").replace(/^פרק\s+\d+:\s*/, "").trim();
  const presentGroups = JUMP_GROUPS.map(g => {
    const count = g.blocks.reduce((sum, b) => sum + (blockCounts[b] || 0), 0);
    const firstBlk = g.blocks.find(b => blockCounts[b] > 0) || "";
    return { ...g, count, firstBlk };
  }).filter(g => g.count > 0);
  const jumpBar = document.getElementById("blockJumpBar");
  if (jumpBar) {
    if (!activeCol && sortBy === "canonical" && presentGroups.length >= 2) {
      const rawBlk = playingSong ? playingSong.blk : "";
      const activeGroup = EXTRAS_BLOCKS.has(rawBlk) ? "extras" : rawBlk;
      jumpBar.innerHTML = presentGroups.map(g => {
        const isAct = g.id === activeGroup;
        return `<button type="button" class="block-jump-pill ${isAct ? "active-blk" : ""}" data-blk="${esc(g.id)}" onclick="jumpToBlock('${esc(g.firstBlk)}')" title="${esc(g.title)} (${g.count})">${esc(g.short)}</button>`;
      }).join("");
      jumpBar.style.display = "flex";
    } else {
      jumpBar.style.display = "none";
      jumpBar.innerHTML = "";
    }
  }

  const normalizeAlbGrp = (ag) => (!ag || ag.startsWith("סינגל") || ag.startsWith("ביצוע "))
    ? "סינגלים וביצועים בודדים"
    : ag;

  const albumCounts = {};
  if (sortBy === "albums") {
    filteredSongs.forEach(s => {
      const g = normalizeAlbGrp(s.alb_group);
      albumCounts[g] = (albumCounts[g] || 0) + 1;
    });
  }

  const colGroupCounts = {};
  if (activeCol && activeCol.groups && sortBy === "canonical") {
    filteredSongs.forEach(s => {
      const g = activeCol.groups[s.vid] || "";
      if (g) colGroupCounts[g] = (colGroupCounts[g] || 0) + 1;
    });
  }
  let lastColGroup = null;
  let lastAlbGroup = null;
  let lastBlockId = null;
  let lastSubChapter = null;
  let currentSectionKey = "";
  let isCurrentSectionCollapsed = false;
  const ignoreCollapsed = (qRaw.length >= 2) || Boolean(exactSongTitle);
  const tbody = document.getElementById("songsBody");
  const htmlRows = [];
  if (filteredSongs.length === 0) {
    const isEmptyFav = (favOnly && favoriteVids.size === 0);
    const emptyMsg = isEmptyFav
      ? "עדיין לא סימנת ביצועים מועדפים - לחץ על כפתור הלב ליד כל שיר כדי לשמור אותו ברשימה האישית שלך."
      : "לא נמצאו שירים התואמים לחיפוש או לסינון שנבחר.";
    const resetAction = isEmptyFav
      ? `<button type="button" class="btn btn-outline btn-sm" onclick="clearSingleFilter('fav')" style="margin-top:10px;">← חזרה לכל הפלייליסט</button>`
      : `<button type="button" class="btn btn-outline btn-sm" onclick="resetAllFilters()" style="margin-top:10px;">נקה את כל המסננים</button>`;
    htmlRows.push(`<tr class="empty-row"><td colspan="4" class="empty-state-cell"><div>${esc(emptyMsg)}</div>${resetAction}</td></tr>`);
  }
  filteredSongs.forEach((s, i) => {
    if (sortBy === "canonical" && activeCol && activeCol.groups) {
      const grp = activeCol.groups[s.vid] || "נוסף";
      currentSectionKey = "col:" + activeCol.id + ":" + grp;
      isCurrentSectionCollapsed = !ignoreCollapsed && collapsedSections.has(currentSectionKey);
      if (grp !== lastColGroup) {
        lastColGroup = grp;
        htmlRows.push(buildCollapsibleSectionHeaderRow(
          currentSectionKey,
          `${esc(grp)} <span class="album-group-count">${colGroupCounts[grp] || 0}</span>`,
          isCurrentSectionCollapsed
        ));
      }
    } else if (sortBy === "canonical" && !activeCol && filteredSongs.length > 1) {
      const bId = s.blk || "p1";
      if (bId === "p2" && hasPromotedChapters && s.ch_lbl) {
        currentSectionKey = "ch:" + bId + ":" + s.ch_lbl;
        isCurrentSectionCollapsed = !ignoreCollapsed && collapsedSections.has(currentSectionKey);
        if (bId !== lastBlockId || s.ch_lbl !== lastSubChapter) {
          lastBlockId = bId;
          lastSubChapter = s.ch_lbl;
          const jumpTag = markedFirstP2Header ? "" : bId;
          markedFirstP2Header = true;
          const chPrefix = Object.keys(CHAPTER_TO_COLLECTION).find(p => s.ch_lbl.startsWith(p));
          const chColBtn = chPrefix ? renderChapterCollectionBtn(CHAPTER_TO_COLLECTION[chPrefix]) : "";
          htmlRows.push(buildCollapsibleSectionHeaderRow(
            currentSectionKey,
            `${esc(formatChapterTitle(s.ch_lbl))} <span class="album-group-count">${chCounts[s.ch_lbl] || 0}</span>`,
            isCurrentSectionCollapsed,
            jumpTag,
            chColBtn
          ));
        }
      } else {
        currentSectionKey = "blk:" + bId;
        isCurrentSectionCollapsed = !ignoreCollapsed && collapsedSections.has(currentSectionKey);
        if (bId !== lastBlockId) {
          lastBlockId = bId;
          lastSubChapter = null;
          const bMeta = BLOCK_META[bId] || { label: bId };
          const blkColBtn = BLOCK_TO_COLLECTION[bId] ? renderChapterCollectionBtn(BLOCK_TO_COLLECTION[bId]) : "";
          htmlRows.push(buildCollapsibleSectionHeaderRow(
            currentSectionKey,
            `${esc(bMeta.label)} <span class="album-group-count">${blockCounts[bId]}</span>`,
            isCurrentSectionCollapsed,
            bId,
            blkColBtn
          ));
        }
      }
    } else if (sortBy === "albums") {
      const grp = normalizeAlbGrp(s.alb_group);
      currentSectionKey = "alb:" + grp;
      isCurrentSectionCollapsed = !ignoreCollapsed && collapsedSections.has(currentSectionKey);
      if (grp !== lastAlbGroup) {
        lastAlbGroup = grp;
        htmlRows.push(buildCollapsibleSectionHeaderRow(
          currentSectionKey,
          `${esc(grp)} <span class="album-group-count">${albumCounts[grp]}</span>`,
          isCurrentSectionCollapsed
        ));
      }
    } else {
      currentSectionKey = "";
      isCurrentSectionCollapsed = false;
    }
    const rowRoleInfo = injectOrigLangIntoRoleLabel(s.role_label, s.orig_lang);
    const roleSub = s.role_cat !== "words_and_music" ? `<span class="row-tag">${esc(rowRoleInfo.text)}</span>` : "";
    const titleAttrEsc = JSON.stringify(s.raw_title).replace(/"/g, "&quot;");
    const perfDisp = s.perf || s.ch || "";
    const perfSub = s.perf_detail || s.perf_members || "";
    const perfAttrEsc = JSON.stringify(perfDisp).replace(/"/g, "&quot;");
    const perfTitleAttr = (s.perf_detail && s.perf_members)
      ? `לחץ לסינון כל השירים של מבצע זה · חברי ההרכב: ${s.perf_members}`
      : "לחץ לסינון כל השירים של מבצע זה";
    const cleanAlbDisp = formatDisplayAlbum(s.alb, perfDisp, getRecYear(s));
    const albAttrEsc = JSON.stringify(cleanAlbDisp).replace(/"/g, "&quot;");
    const subNumHtml = (sortBy === "albums" && s.alb_trk && s.alb_trk < 999)
      ? `<div style="font-size:10.5px; color:var(--gold-soft); opacity:0.85;">#${s.alb_trk}</div>`
      : (sortBy !== "canonical" || filteredSongs.length !== SONGS.length ? `<div style="font-size:10.5px; opacity:0.65;">#${s.n}</div>` : "");
    const isFav = favoriteVids.has(s.vid);
    const isVerFiltered = (exactSongTitle && exactSongTitle === s.raw_title);
    const hasSearchQ = qRaw.length >= 2;
    const titleHtml = hasSearchQ ? highlightText(s.raw_title, rawInput) : esc(s.raw_title);
    const perfHtml = hasSearchQ ? highlightText(perfDisp, rawInput) : esc(perfDisp);
    const perfSubHtml = perfSub ? (hasSearchQ ? highlightText(perfSub, rawInput) : esc(perfSub)) : "";
    const albHtml = cleanAlbDisp ? (hasSearchQ ? highlightText(cleanAlbDisp, rawInput) : esc(cleanAlbDisp)) : "";
    const musicalSub = renderMusicalBadge(s.musical, "filterBySongTitle", hasSearchQ ? rawInput : "");
    const origBlockHtml = buildOrigLinkOrTagHtml(s, {
      langAlreadyShown: rowRoleInfo.injected,
      stopProp: true,
      hasSearchQ,
      rawInput,
      tagClass: "row-tag",
    });
    const noteSub = s.note ? `<span class="row-tag">${esc(s.note)}</span>` : "";
    const secKeyAttr = currentSectionKey ? ` data-section-key="${esc(currentSectionKey)}"` : "";
    htmlRows.push(`
    <tr class="song-row ${i === currentIndex ? "active" : ""}${isCurrentSectionCollapsed ? " section-collapsed-row" : ""}"${secKeyAttr} tabindex="0" onclick="playSongAt(${i}, false)" onkeydown="onSongRowKeydown(event, ${i})">
      <td class="row-num">
        <div><span class="playing-ind">▶</span>${i + 1}</div>
        ${subNumHtml}
      </td>
      <td class="col-song">
        <div class="song-main-title">
          <span>${titleHtml}</span>
          ${formatTableYearHtml(s)}
          ${s.ver_total > 1 ? `<span class="ver-badge ${isVerFiltered ? "active-ver-filter" : ""}" role="button" tabindex="0" onclick="filterByExactSong(event, ${titleAttrEsc})" onkeydown="handleActivatableKey(event)" title="לחץ להצגת כל ${s.ver_total} הביצועים של שיר זה בלבד">${s.ver_idx}/${s.ver_total}</span>` : ""}
          ${roleSub}
          ${musicalSub}
          ${origBlockHtml}
          ${noteSub}
        </div>
      </td>
      <td class="col-perf">
        <div class="perf-primary"><span class="clickable-meta" role="button" tabindex="0" onclick="filterBySongTitle(event, ${perfAttrEsc})" onkeydown="handleActivatableKey(event)" title="${esc(perfTitleAttr)}">${perfHtml}</span>${perfSub ? ` <span class="perf-detail">(${perfSubHtml})</span>` : ""}</div>
        ${cleanAlbDisp ? `<div class="perf-album"><span class="clickable-meta" role="button" tabindex="0" onclick="filterBySongTitle(event, ${albAttrEsc})" onkeydown="handleActivatableKey(event)" title="לחץ לסינון כל שירי האלבום">${albHtml}</span></div>` : ""}
      </td>
      <td class="col-meta">
        <div class="dur-fav-wrap">
          <span class="dur-text">${esc(s.dur)}</span>
          <button class="fav-btn ${isFav ? "is-fav" : ""}" type="button" data-vid="${esc(s.vid)}" aria-label="הוסף או הסר מהמועדפים" aria-pressed="${isFav ? "true" : "false"}" onclick="toggleFavorite(event, '${esc(s.vid)}')" title="הוסף / הסר מהמועדפים">${isFav ? SVG_ICONS.heartFilled : SVG_ICONS.heart}</button>
        </div>
      </td>
    </tr>`);
  });
  tbody.innerHTML = htmlRows.join("");
  syncFavUI();
  syncPlayButtonUI();
  updateOutOfFilterBanner();
  syncStickyOffsets();

  if (!skipSync) {
    const wrap = document.querySelector("#tabYtContent .table-wrap");
    const jumpedToActive = clearedFilterToFull && playingSong && currentIndex >= 0 && centerActiveRowInView(true);
    if (!jumpedToActive && wrap && wrap.scrollHeight > wrap.clientHeight + 20 && window.getComputedStyle(wrap).overflowY !== "visible") {
      wrap.scrollTop = 0;
    }
    syncUrlAndStorageState();
  }
}

function clearSingleArchiveFilter(kind) {
  if (kind === "q") {
    document.getElementById("archSearchInput").value = "";
    updateSearchClearUI("arch");
  } else if (kind === "audio") {
    archAudioOnly = false;
    syncArchAudioOnlyUI();
  } else if (kind === "role") {
    document.getElementById("archRoleFilter").value = "ALL";
  } else if (kind === "source") {
    document.getElementById("archSourceFilter").value = "ALL";
  }
  renderArchiveTable();
}

function resetArchiveFilters() {
  const inp = document.getElementById("archSearchInput");
  if (inp) inp.value = "";
  updateSearchClearUI("arch");
  archAudioOnly = false;
  syncArchAudioOnlyUI();
  document.getElementById("archRoleFilter").value = "ALL";
  document.getElementById("archSourceFilter").value = "ALL";
  renderArchiveTable();
}

function renderArchiveTable(skipSync = false) {
  const rawInput = document.getElementById("archSearchInput").value;
  const qRaw = rawInput.trim().toLowerCase();
  const qNorm = normHeb(rawInput);
  const rf = document.getElementById("archRoleFilter").value;
  const sf = document.getElementById("archSourceFilter").value;

  const filteredArch = ARCHIVE_SONGS.filter(s => {
    if (archAudioOnly && !s.has_audio) return false;
    if (rf !== "ALL" && s.role_cat !== rf) return false;
    if (sf !== "ALL") {
      const hasSource = (s.links || []).some(l => {
        const src = String(l.source || "");
        if (sf === "nli") return src.startsWith("nli");
        if (sf === "zemereshet") return src.startsWith("zemereshet");
        return src === sf;
      });
      if (!hasSource) return false;
    }
    if (!qRaw) return true;
    return s._sRaw.includes(qRaw) || (qNorm.length > 0 && s._sNorm.includes(qNorm));
  });

  const archCountChip = document.getElementById("archCountChip");
  if (archCountChip) {
    if (filteredArch.length === ARCHIVE_SONGS.length && !archAudioOnly) {
      archCountChip.style.display = "none";
      archCountChip.textContent = "";
    } else {
      archCountChip.style.display = "";
      archCountChip.textContent = archAudioOnly
        ? `${filteredArch.length} עם הקלטה להאזנה`
        : `${filteredArch.length} מתוך ${ARCHIVE_SONGS.length}`;
    }
  }

  const archChipsBox = document.getElementById("archActiveFilterChips");
  const archResetBtn = document.getElementById("archResetBtn");
  const archChips = [];
  if (rawInput.trim()) archChips.push({ kind: "q", text: `חיפוש: "${rawInput.trim()}"` });
  if (archAudioOnly) archChips.push({ kind: "audio", text: "קיימת הקלטה להאזנה" });
  if (rf !== "ALL") archChips.push({ kind: "role", text: getSelectedOptionLabel("archRoleFilter") });
  if (sf !== "ALL") archChips.push({ kind: "source", text: getSelectedOptionLabel("archSourceFilter") });
  if (archResetBtn) archResetBtn.style.display = archChips.length > 0 ? "" : "none";
  if (archChipsBox) {
    if (archChips.length > 0) {
      const pillsHtml = archChips.map(c =>
        `<button type="button" class="filter-chip" onclick="clearSingleArchiveFilter('${c.kind}')">${esc(c.text)} <span aria-hidden="true">×</span></button>`
      ).join("");
      archChipsBox.innerHTML = `<span class="chips-lbl">סינון:</span>${pillsHtml}<button type="button" class="filter-chip filter-chip-reset" onclick="resetArchiveFilters()">נקה הכול</button>`;
      archChipsBox.style.display = "flex";
    } else {
      archChipsBox.style.display = "none";
      archChipsBox.innerHTML = "";
    }
  }

  const tbody = document.getElementById("archiveBody");
  if (filteredArch.length === 0) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="4" class="empty-state-cell"><div>לא נמצאו שירי ארכיון התואמים לחיפוש או לסינון שנבחר.</div><button type="button" class="btn btn-outline btn-sm" onclick="resetArchiveFilters()" style="margin-top:10px;">נקה את כל מסנני הארכיון</button></td></tr>`;
  } else {
    const hasSearchQ = qRaw.length >= 2;
    tbody.innerHTML = filteredArch.map((s, idx) => {
      let compactRole = s.role_label || "";
      if (s.co_creators) {
        compactRole = compactRole
          .replace(` (${s.co_creators})`, "")
          .replace(` · ${s.co_creators}`, "")
          .trim();
      }
      const titleHtml = hasSearchQ ? highlightText(s.title, rawInput) : esc(s.title);
      const archMusicalSub = renderMusicalBadge(s.musical, "filterArchiveByText", hasSearchQ ? rawInput : "");
      let archCoCreators = s.co_creators || "";
      const archRoleInfo = injectOrigLangIntoRoleLabel(compactRole, s.orig_lang);
      compactRole = archRoleInfo.text;
      let langShownInArch = archRoleInfo.injected;
      if (!langShownInArch && archCoCreators && s.orig_lang) {
        const coInfo = injectOrigLangIntoRoleLabel(archCoCreators, s.orig_lang);
        archCoCreators = coInfo.text;
        langShownInArch = coInfo.injected;
      }
      const archOrigBlockHtml = buildOrigLinkOrTagHtml(s, {
        langAlreadyShown: langShownInArch,
        stopProp: false,
        hasSearchQ,
        rawInput,
        tagClass: "row-orig-muted",
      });
      const archOtherLinks = (s.links || []).filter(l => String(l.source || "") !== "youtube_original");
      const perfsHtml = s.perfs
        ? `<div class="perf-primary">${hasSearchQ ? highlightText(s.perfs, rawInput) : esc(s.perfs)}</div>`
        : "";
      const showArchCo = Boolean(archCoCreators && (!compactRole || !compactRole.includes(s.co_creators)));
      return `
      <tr>
        <td class="row-num">${idx + 1}</td>
        <td class="col-arch-title">
          <div class="song-main-title">
            <span class="arch-mobile-num">#${idx + 1}</span>
            <span>${titleHtml}</span>
            ${s.year && s.year !== "ללא שנה" ? `<span class="song-year">(${esc(s.year)})</span>` : ""}
            ${archMusicalSub}
            ${archOrigBlockHtml}
          </div>
          ${s.alt_titles && s.alt_titles.length ? `<div class="perf-album">שמות נוספים: ${esc(s.alt_titles.join(", "))}</div>` : ""}
          ${s.note ? `<div class="perf-album" style="margin-top:3px;">${esc(s.note)}</div>` : ""}
        </td>
        <td class="col-arch-perf">
          ${perfsHtml}
          <div${perfsHtml ? ' style="margin-top:3px;"' : ""}><span class="row-tag">${esc(compactRole)}</span></div>
          ${showArchCo ? `<div class="perf-album" style="margin-top:3px;">${s.role_cat === "performance_only" ? "יוצרי השיר" : "שותפים ליצירה"}: ${esc(archCoCreators)}</div>` : ""}
        </td>
        <td class="col-arch-links">${renderArchivePills(archOtherLinks, false)}</td>
      </tr>`;
    }).join("");
  }

  syncStickyOffsets();
  if (!skipSync) {
    const archWrap = document.querySelector("#tabArchContent .table-wrap");
    if (archWrap && archWrap.scrollHeight > archWrap.clientHeight + 20 && window.getComputedStyle(archWrap).overflowY !== "visible") {
      archWrap.scrollTop = 0;
    }
    syncUrlAndStorageState();
  }
}

document.addEventListener("keydown", function(ev) {
  if (ev.key === "Escape") {
    const openModalEl = document.querySelector(".modal-backdrop:not([hidden])");
    if (openModalEl) {
      ev.preventDefault();
      closeModal(openModalEl.id);
      return;
    }
  }
  const target = ev.target;
  const tag = (target && target.tagName) ? target.tagName.toLowerCase() : "";
  if (tag === "input" || tag === "textarea" || tag === "select" || (target && target.isContentEditable)) {
    if (ev.key === "Escape") {
      if (target.id === "searchInput" && target.value) {
        clearSearch("yt");
      } else if (target.id === "archSearchInput" && target.value) {
        clearSearch("arch");
      } else if (target.id === "spSearchInput" && target.value) {
        clearSearch("sp");
      } else {
        target.blur();
      }
    }
    return;
  }
  if (document.querySelector(".modal-backdrop:not([hidden])")) return;
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const roleAttr = target && target.getAttribute ? target.getAttribute("role") : "";
  const isInteractive = tag === "button" || tag === "a" || tag === "summary" || roleAttr === "button" || roleAttr === "tab" || roleAttr === "slider" || Boolean(target && target.classList && target.classList.contains("song-row"));
  if (ev.key === " " && isInteractive) return;
  if (ev.key === "/" ) {
    ev.preventDefault();
    const inp = currentTab === "arch"
      ? document.getElementById("archSearchInput")
      : currentTab === "sp"
        ? document.getElementById("spSearchInput")
        : document.getElementById("searchInput");
    if (inp) { inp.focus(); inp.select(); }
  } else if (ev.key === " " || ev.key === "k" || ev.key === "K") {
    ev.preventDefault();
    togglePlayPause();
  } else if (ev.key === "n" || ev.key === "N") {
    ev.preventDefault();
    playNext();
  } else if (ev.key === "p" || ev.key === "P") {
    ev.preventDefault();
    playPrev();
  } else if (ev.key === "s" || ev.key === "S") {
    ev.preventDefault();
    toggleShuffle();
  } else if (ev.key === "r" || ev.key === "R") {
    ev.preventDefault();
    toggleRepeatOne();
  } else if (ev.key === "f" || ev.key === "F") {
    ev.preventDefault();
    toggleCurrentFavorite();
  }
});

(function initTabKeyNav() {
  const bar = document.querySelector(".tabs-bar");
  if (!bar) return;
  bar.addEventListener("keydown", function(ev) {
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight" && ev.key !== "Home" && ev.key !== "End") return;
    ev.preventDefault();
    const order = document.getElementById("tabBtnSp") ? ["yt", "arch", "sp"] : ["yt", "arch"];
    const curIdx = Math.max(0, order.indexOf(currentTab));
    let nextTab = currentTab;
    if (ev.key === "Home") nextTab = order[0];
    else if (ev.key === "End") nextTab = order[order.length - 1];
    else if (ev.key === "ArrowLeft") nextTab = order[(curIdx + 1) % order.length];
    else nextTab = order[(curIdx - 1 + order.length) % order.length];
    switchTab(nextTab);
    const btnId = nextTab === "arch" ? "tabBtnArch" : nextTab === "sp" ? "tabBtnSp" : "tabBtnYt";
    const nextBtn = document.getElementById(btnId);
    if (nextBtn) nextBtn.focus();
  });
})();

function renderSpotifyTable() {
  const tbody = document.getElementById("spBody");
  if (!tbody) return;
  const qRaw = ((document.getElementById("spSearchInput") || {}).value || "").trim();
  const qLow = qRaw.toLowerCase();
  const filt = ((document.getElementById("spFilterSelect") || {}).value) || "ALL";
  const rows = SPOTIFY_TRACKS.filter(t => {
    if (filt === "isrc" && !t.isrc) return false;
    if (filt === "yt" && !t.yt_vid) return false;
    if (filt === "arch" && !t.arch) return false;
    if (!qLow) return true;
    const blob = `${t.title} ${t.stitle} ${t.perf} ${t.sartist} ${t.salbum} ${t.isrc} ${t.year}`.toLowerCase();
    return blob.includes(qLow);
  });
  const chip = document.getElementById("spCountChip");
  if (chip) {
    if (qRaw || filt !== "ALL") {
      chip.textContent = `${rows.length} / ${SPOTIFY_TRACKS.length}`;
      chip.style.display = "inline-flex";
    } else {
      chip.style.display = "none";
    }
  }
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:26px 12px;">לא נמצאו רצועות תואמות לחיפוש.</td></tr>';
    return;
  }
  tbody.innerHTML = rows.map(t => {
    const spQuery = encodeURIComponent(`${t.sartist || t.perf} ${t.stitle || t.title}`.trim());
    const spHref = `https://open.spotify.com/search/${spQuery}`;
    const provLbl = (t.prov || "").startsWith("deezer") ? "Deezer ↗" : (t.prov || "").startsWith("itunes") ? "Apple ↗" : "מקור ↗";
    const provHtml = t.purl ? `<a class="arch-pill" href="${esc(t.purl)}" target="_blank" rel="noopener noreferrer">${provLbl}</a>` : "";
    const ytBtn = t.yt_vid ? `<button type="button" class="arch-pill sp-yt-jump" onclick="openSpotifyTrackInYt('${esc(t.yt_vid)}')" title="נגן ביצוע זה בנגן YouTube">▶ YT</button>` : "";
    const isrcHtml = t.isrc ? `<span class="sp-isrc-pill" title="קוד ISRC מאומת">${esc(t.isrc)}</span>` : "";
    const archBadge = t.arch ? '<span class="sp-arch-badge">תגלית ארכיון</span>' : "";
    const yrHtml = t.year ? `<span class="song-year">(${esc(t.year)})</span>` : "";
    return `<tr>
      <td style="text-align:center;color:var(--muted);font-size:12px;">${t.n}</td>
      <td><div class="song-title-cell"><span class="song-name">${highlightText(t.title, qRaw)}</span> ${yrHtml} ${archBadge}</div>${t.stitle && t.stitle !== t.title ? `<div class="sp-sub-title">${highlightText(t.stitle, qRaw)}</div>` : ""}</td>
      <td><div class="perf-primary">${highlightText(t.perf || t.sartist, qRaw)}</div>${t.salbum ? `<div class="perf-album">${highlightText(t.salbum, qRaw)}</div>` : ""}</td>
      <td class="dur-cell">${esc(t.dur || "")}</td>
      <td><div class="archive-pills"><a class="arch-pill sp-search-pill" href="${spHref}" target="_blank" rel="noopener noreferrer">Spotify ↗</a>${provHtml}${ytBtn}${isrcHtml}</div></td>
    </tr>`;
  }).join("");
}

function openSpotifyTrackInYt(vid) {
  if (!vid) return;
  switchTab("yt");
  playSongByVid(vid);
}

let lastModalTrigger = null;

function openModal(modalId, triggerEl) {
  const el = document.getElementById(modalId);
  if (!el) return;
  document.querySelectorAll(".modal-backdrop:not([hidden])").forEach(m => {
    if (m.id !== modalId) m.hidden = true;
  });
  lastModalTrigger = triggerEl || document.activeElement || null;
  el.hidden = false;
  document.body.classList.add("modal-open");
  const focusTarget = el.querySelector("select, input, textarea, button, a");
  if (focusTarget) {
    setTimeout(() => { try { focusTarget.focus(); } catch (e) {} }, 20);
  }
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (!el) return;
  el.hidden = true;
  if (!document.querySelector(".modal-backdrop:not([hidden])")) {
    document.body.classList.remove("modal-open");
  }
  if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
    try { lastModalTrigger.focus(); } catch (e) {}
    lastModalTrigger = null;
  }
}

function onModalBackdropClick(ev, modalId) {
  if (ev.target && ev.target.id === modalId) closeModal(modalId);
}

function openReportModal(mode, triggerEl) {
  const typeEl = document.getElementById("reportType");
  const songEl = document.getElementById("reportSongInput");
  if (typeEl) {
    if (mode === "song") typeEl.value = "metadata";
  }
  if (songEl) {
    if (mode === "song" && playingSong) {
      const yr = playingSong.year ? ` (${playingSong.year})` : "";
      const perf = playingSong.perf ? ` - ${playingSong.perf}` : "";
      songEl.value = `#${playingSong.n} ${playingSong.raw_title || playingSong.title}${perf}${yr}`;
    } else if (mode === "general" && !songEl.value && playingSong) {
      songEl.value = "";
    }
  }
  updateReportPreview();
  openModal("reportModal", triggerEl);
}

function buildReportPayload() {
  const typeEl = document.getElementById("reportType");
  const songEl = document.getElementById("reportSongInput");
  const detailsEl = document.getElementById("reportDetails");
  const typeLabels = {
    metadata: "תיקון פרטים",
    broken: "סרטון שבור / לא זמין",
    suggest: "הצעת ביצוע / שיר",
    order: "סדר / פלייליסט משנה",
    other: "הערה כללית"
  };
  const typeKey = (typeEl && typeEl.value) || "metadata";
  const typeLabel = typeLabels[typeKey] || "דיווח";
  const songText = (songEl && songEl.value || "").trim();
  const detailsText = (detailsEl && detailsEl.value || "").trim();
  const composerName = COMPOSER_CFG.name_he || COMPOSER_CFG.playlist_title_he || "";
  const includeVid = Boolean(songText && playingSong && playingSong.vid && songText.includes(playingSong.raw_title || playingSong.title));
  const title = `[${composerName}] ${typeLabel}${songText ? `: ${songText}` : ""}`;
  const lines = [
    `**סוג פנייה:** ${typeLabel}`,
    composerName ? `**אוסף:** ${composerName} (\`${COMPOSER_CFG.slug || ""}\`)` : "",
    songText ? `**שיר / ביצוע:** ${songText}` : "",
    includeVid ? `**מזהה סרטון:** \`${playingSong.vid}\` (https://www.youtube.com/watch?v=${playingSong.vid})` : "",
    `**קישור עמוד:** ${window.location.href}`,
    "",
    "**פרטים:**",
    detailsText || "_(השלימו כאן את פרטי התיקון או הקישור לביצוע)_"
  ].filter((l, i, arr) => l !== "" || (i > 0 && arr[i - 1] !== ""));
  return { title, body: lines.join("\n") };
}

function updateReportPreview() {
  const link = document.getElementById("reportGithubLink");
  if (!link) return;
  const repoUrl = (COMPOSER_CFG.repo_url || "https://github.com/DMTsurel/playlists").replace(/\/+$/, "");
  const payload = buildReportPayload();
  const url = `${repoUrl}/issues/new?title=${encodeURIComponent(payload.title)}&body=${encodeURIComponent(payload.body)}`;
  link.href = url;
}

function submitReportForm(ev) {
  ev.preventDefault();
  updateReportPreview();
  const link = document.getElementById("reportGithubLink");
  if (link && link.href) window.open(link.href, "_blank", "noopener,noreferrer");
  return false;
}

function copyReportText() {
  const payload = buildReportPayload();
  const txt = `${payload.title}\n\n${payload.body}`;
  copyTextWithToast(txt, null, "פרטי הדיווח הועתקו ללוח");
}

(function initApp() {
  let saved = {};
  try {
    if (window.localStorage) {
      saved = JSON.parse(localStorage.getItem(STORAGE_PREFIX + "state") || "{}") || {};
    }
  } catch (e) {}

  const params = new URLSearchParams(window.location.search);
  const qParam = params.get("q");
  const exactParam = params.get("exact");
  const collectionParam = params.get("collection");
  const sortParam = params.get("sort") || saved.sort;
  const tierParam = params.get("tier") || saved.tier;
  const roleParam = params.get("role") || saved.role;
  const decadeParam = params.get("decade") || saved.decade;
  const tabParam = params.get("tab") || saved.tab;
  const shufParam = params.get("shuffle");
  const repParam = params.get("repeat");
  const onePerParam = params.get("oneper");
  const favParam = params.get("fav");
  const favsParam = params.get("favs");
  const archAudioParam = params.get("archaudio");

  if (SONGS.length > 0) {
    const reqVid = params.get("v") || (!params.get("song") ? saved.vid : "");
    const reqSongNum = parseInt(params.get("song") || saved.song || "1", 10);
    if (reqVid) {
      playingSong = SONGS.find(x => x.vid === reqVid) || SONGS.find(x => x.n === reqSongNum) || SONGS[0];
    } else {
      playingSong = SONGS.find(x => x.n === reqSongNum) || SONGS[0];
    }
  }

  if (collectionParam && COLLECTIONS_BY_ID.has(collectionParam)) {
    activeCollectionId = collectionParam;
    syncCollectionSelectUI();
  }
  if (exactParam) {
    exactSongTitle = exactParam;
  }
  if (qParam !== null) {
    document.getElementById("searchInput").value = qParam;
    updateSearchClearUI("yt");
  }
  if (sortParam) document.getElementById("sortSelect").value = sortParam;
  if (tierParam) document.getElementById("tierFilter").value = tierParam;
  if (roleParam) document.getElementById("roleFilter").value = roleParam;
  if (decadeParam) document.getElementById("decadeFilter").value = decadeParam;
  if ((decadeParam && decadeParam !== "ALL") || (tierParam && tierParam !== "ALL") || (roleParam && roleParam !== "ALL")) {
    const drw = document.getElementById("advancedDrawer");
    const btn = document.getElementById("advFilterBtn");
    if (drw) drw.classList.add("open");
    if (btn) {
      btn.classList.add("btn-active");
      btn.setAttribute("aria-expanded", "true");
    }
  }
  if (shufParam === "1" || (shufParam === null && saved.shuffle)) {
    shuffleEnabled = true;
    const btn = document.getElementById("shuffleBtn");
    if (btn) {
      btn.classList.add("btn-active");
      btn.setAttribute("aria-pressed", "true");
    }
  }
  if (repParam === "1" || (repParam === null && saved.repeat)) {
    repeatOneEnabled = true;
    const btn = document.getElementById("repeatBtn");
    if (btn) {
      btn.classList.add("btn-active");
      btn.setAttribute("aria-pressed", "true");
    }
  }
  if (onePerParam === "1" || (onePerParam === null && saved.oneper)) {
    onePerSongOnly = true;
    syncOnePerSongUI();
  }
  if (favsParam) {
    const validSet = new Set(SONGS.map(x => x.vid));
    const parsedFavs = favsParam.split(",").map(v => v.trim()).filter(v => validSet.has(v));
    if (parsedFavs.length > 0) {
      sharedFavVids = new Set(parsedFavs);
      favOnly = false;
    }
  } else if (favParam === "1" || (favParam === null && saved.fav && favoriteVids.size > 0)) {
    favOnly = true;
  }
  syncFavUI();
  if (archAudioParam === "1" || (archAudioParam === null && saved.archaudio)) {
    archAudioOnly = true;
    syncArchAudioOnlyUI();
  }
  if (tabParam === "arch") switchTab("arch", true);
  else if (tabParam === "sp") switchTab("sp", true);

  renderTable(true);
  renderArchiveTable(true);
  syncStickyOffsets();
  updateBackToTopVisibility();

  if (typeof window.addEventListener === "function") {
    window.addEventListener("resize", syncStickyOffsets);
    window.addEventListener("load", syncStickyOffsets);
    window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
  }
  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
    document.fonts.ready.then(syncStickyOffsets);
  }
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(syncStickyOffsets);
    ["header.top-header", ".player-search-area", "#ytStickyControls", "#archStickyControls"].forEach(sel => {
      const el = document.querySelector(sel);
      if (el) ro.observe(el);
    });
  }

  initMediaSessionHandlers();
  setInterval(updatePlaybackProgress, 500);
  const ytWrapEl = document.getElementById("ytFrameWrap");
  if (ytWrapEl && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => {
      if (entries && entries.length > 0) {
        isMainPlayerVisible = entries[0].isIntersecting;
        updateMiniPlayerVisibility();
      }
    }, { threshold: 0.08 });
    obs.observe(ytWrapEl);
  }
  if (SONGS.length > 0) {
    if (!playingSong) playingSong = filteredSongs[0] || SONGS[0];
    currentIndex = filteredSongs.indexOf(playingSong);
    currentAltIdx = -1;
    updateNowPlayingCard(playingSong);
    syncBlockJumpHighlight();
    pendingVideoLoad = { vid: playingSong.vid, autoplay: false };
    loadYouTubeIframeAPI();
    document.querySelectorAll("tr.song-row").forEach((tr, i) => {
      tr.classList.toggle("active", i === currentIndex);
    });
    if (currentIndex > 0) setTimeout(() => scrollToActiveRow(false), 150);
  }
})();
