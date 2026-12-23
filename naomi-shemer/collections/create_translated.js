// ============================================================================
// יצירת פלייליסט משנה: "נעמי שמר - השירים המתורגמים" (66 קטעים, ~3:19 שע')
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// ============================================================================
(async function createCollection_translated() {
  const VIDEO_IDS = ["_LilpxfdvKc", "HH2wou4FvsA", "7e6hGajTOaE", "1uRrLed3pZc", "whmUk6hiVE4", "I00dlNJc6BI", "VnReHM2MOuo", "KeyC9tw1VGc", "VXLKQYTYShc", "2aQJz8v_KkU", "oNZG3NUzB3U", "DGUHUGnDYn0", "YWwJ1O6fQQs", "7PxG0jfZX6k", "O4OhUorCxX8", "OFBBD-EuEfA", "6sR4GRdyZZ8", "Lg-Can0ZrXM", "g57hoYLobng", "tNga0kZsgXY", "yEG2trB0IxU", "-2f28ACy-Gk", "morcvF-aFsg", "sJFfiL_Y1_E", "WILLlFVs8K4", "ut3moC4G-QI", "6BfneC2-IvA", "cD2GgbFD_Yo", "3H9EF4ZzVy8", "Hv0SuDUsjyc", "6xpROKMcQus", "R-oz2dlpbvY", "bnl-cjqYOwk", "E-jZMuDEvLQ", "Vimcno4QbUw", "E-G-dnLO99U", "cCftnvA1iJo", "KEOx2onVNDs", "Ur53Ai6WISA", "nOa7P6X2I-8", "e1c2MjdU9T8", "zUWmMkqQMQg", "t6jXzPCR0NA", "L7_tsGSLGTs", "Ae_oPwsp_P0", "ZKGMTf5XLCk", "eCRBb3h6mz8", "g_QXbJmWWO0", "S9QL3kDf8gA", "Rh-AfNJC1AY", "7ziQJmP02M0", "sKkBNzdlFvE", "F6syH8W0EGA", "YQc4x6hGSyg", "ufIj60iGZqM", "EikdgimAjd8", "O5In5PJnEr8", "mZxh2vHIBcs", "OBkMzEHYA3c", "CYwiq1Uu5Ng", "oQLUlVqXkpo", "wcy425HOqro", "9o-4qxrv584", "KXjJoVHJsQw", "YMdqSo7wMUk", "LR_zCS48QV0"];
  const PLAYLIST_TITLE = "נעמי שמר - השירים המתורגמים";
  const PLAYLIST_DESC = "תרגומי נעמי שמר משנסונים צרפתיים, פולק אנגלי, הביטלס, מחזות זמר ('המלך ואני') ושירי עולם - מקובצים לפי שפת מקור.";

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
    privacyStatus: "UNLISTED"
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
