// ============================================================================
// יצירת פלייליסט משנה: "נעמי שמר - שירי חגים, שבת ועונות" (38 קטעים, ~1:41 שע')
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// ============================================================================
(async function createCollection_holidays() {
  const VIDEO_IDS = ["85QDrN6FB8Q", "V8CR6u84pXU", "Jl0WahK00lU", "NxoJzDVw4cc", "kF5Lpl7IL6w", "OvN5nJ9bn2Y", "Ba1W41IDnhI", "-4bnvgAYqmo", "XUR6jL3D6N8", "WFOhRFYM1wM", "06dUzmJF7H0", "gkPyKqEFNSE", "sFB_B3wTXLE", "-T6mxux7wKM", "E3V70DpK_EI", "OBkMzEHYA3c", "_NylGW8syfw", "BgpoI6q79Lw", "OzrUXu1pKkg", "sdlmzqJiT5M", "nOl7AAouxVc", "4MJ1vA3znA4", "9XgKm2xg3iA", "ydCddPTqZmo", "Luu_LIPtx-M", "BBUtEBZLJFQ", "aDZqwcq7eVI", "B0EO7nYCdu0", "G5RVx22SVzs", "KXjJoVHJsQw", "dgC-AI1O_a8", "-rGr-thBmjs", "_aoBikUYiBY", "SzfqrHxbpug", "sFbghpqy0Lo", "QKmscJgKCYs", "vQjWwS6X7CI", "6OWfRHNgEtg"];
  const PLAYLIST_TITLE = "נעמי שמר - שירי חגים, שבת ועונות";
  const PLAYLIST_DESC = "שירי חגים, שבת ועונות השנה של נעמי שמר - מסודרים לאורך מעגל השנה העברי, מראש השנה ותשרי ועד סוף הקיץ.";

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
