// ============================================================================
// יצירת פלייליסט משנה: "נעמי שמר - תוכניות טלוויזיה וראיונות" (37 קטעים, ~26:27 שע')
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// ============================================================================
(async function createCollection_tv_sketches() {
  const VIDEO_IDS = ["k0RE3k8k1pQ", "qgyoXwMKJXg", "YJKhOidPJhc", "B7rC1GyPlqM", "m6ZFQWlWoHs", "00a8dnVXUQo", "6Z2BOKloo7k", "xBefeBX_CF0", "SdrmUgN92O4", "TNzlK01hYmg", "lmTSkGSnxzw", "YYVengVA5V8", "W0ARhiqhPIs", "GbvUpPax2j0", "nMxKk66pAzc", "oMZHElIjza4", "mnXZeefSK8w", "fs14OduKHd4", "9d8hI1wc_Bs", "3-QLyYLBu5E", "WCzv4VzHDRQ", "gNm10K_0jXk", "XTAB4420mHg", "ZPxXDfuBLKQ", "TrELISx_z3w", "Q0j47mLVqN8", "TJne24h78rU", "6C9I3fgIhK4", "QPObZFbUQj0", "n5HghZ-V9yQ", "A0Gr0L_E3UQ", "pzcuXadJHQA", "xAMVQ4B0l0M", "Zq1LsQ6jFXA", "si7eByK-wB8", "2P6ZjdlrAdk", "KlNMKmj6x1I"];
  const PLAYLIST_TITLE = "נעמי שמר - תוכניות טלוויזיה וראיונות";
  const PLAYLIST_DESC = "ראיונות ארכיוניים, תוכניות טלוויזיה ומופעים מלאים ביוטיוב בלבד.";

  if (!window.ytcfg || typeof window.ytcfg.get !== "function") {
    alert("שגיאה: יש להריץ את הסקריפט מתוך לשונית פתוחה של https://www.youtube.com");
    return;
  }

  function getCookie(name) {
    const m = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/([.$?*|{}()\[\]\\/+^])/g, "\\$1") + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : null;
  }

  const sapisid = getCookie("SAPISID") || getCookie("__Secure-3PAPISID");
  if (!sapisid) {
    alert("שגיאה: לא נמצא חיבור לחשבון יוטיוב. אנא התחבר ב-https://www.youtube.com ונסה שוב.");
    return;
  }

  async function makeSapisidHash(origin) {
    const ts = Math.floor(Date.now() / 1000);
    const input = ts + " " + sapisid + " " + origin;
    const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(input));
    const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    return "SAPISIDHASH " + ts + "_" + hex;
  }

  async function ytPost(endpoint, bodyObj) {
    const origin = window.location.origin;
    const auth = await makeSapisidHash(origin);
    const headers = {
      "Content-Type": "application/json",
      "Authorization": auth,
      "X-Origin": origin,
      "X-Goog-AuthUser": String(window.ytcfg.get("SESSION_INDEX") ?? "0"),
    };
    const visitor = window.ytcfg.get("VISITOR_DATA");
    if (visitor) headers["X-Goog-Visitor-Id"] = visitor;

    const resp = await fetch(origin + endpoint + "?prettyPrint=false", {
      method: "POST",
      credentials: "same-origin",
      headers,
      body: JSON.stringify({
        context: window.ytcfg.get("INNERTUBE_CONTEXT"),
        ...bodyObj
      })
    });
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error("HTTP " + resp.status + ": " + txt.slice(0, 300));
    }
    return resp.json();
  }

  console.log("🚀 יוצר פלייליסט משנה ביוטיוב:", PLAYLIST_TITLE);
  const createRes = await ytPost("/youtubei/v1/playlist/create", {
    title: PLAYLIST_TITLE,
    description: PLAYLIST_DESC,
    privacyStatus: "PUBLIC"
  });

  const playlistId = createRes.playlistId;
  if (!playlistId) throw new Error("לא התקבל playlistId מיוטיוב.");

  const BATCH_SIZE = 50;
  for (let i = 0; i < VIDEO_IDS.length; i += BATCH_SIZE) {
    const chunk = VIDEO_IDS.slice(i, i + BATCH_SIZE);
    await ytPost("/youtubei/v1/browse/edit_playlist", {
      playlistId,
      actions: chunk.map(videoId => ({ action: "ACTION_ADD_VIDEO", addedVideoId: videoId }))
    });
    console.log(`  ➕ נוספו ${Math.min(i + BATCH_SIZE, VIDEO_IDS.length)}/${VIDEO_IDS.length}`);
  }

  const url = "https://www.youtube.com/playlist?list=" + playlistId;
  console.log("🎉 הושלם! פלייליסט חדש:", url);
  window.open(url, "_blank");
})();
