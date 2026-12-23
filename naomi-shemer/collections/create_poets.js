// ============================================================================
// יצירת פלייליסט משנה: "נעמי שמר - שירי משוררים" (58 קטעים, ~2:49 שע')
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// ============================================================================
(async function createCollection_poets() {
  const VIDEO_IDS = ["3iQEC7mO3YY", "vbG5B1wswQc", "Zr-iKRNRzQk", "DEKLsquUP34", "Im8ze1yI8Aw", "V2eI7l5c3nc", "G5RVx22SVzs", "Xoh_DVe4WcA", "B7oZ2GPHhEU", "dsZYpHVPjv0", "QYW7YCydh3s", "WBfuFYdOQT4", "-nzLbN3sFRQ", "sLvHms2BClA", "pKGFC7qoGBA", "Bujd3-vDfE8", "A1BCQuWuvTE", "2GD7HJfapWM", "aNWtipsXBEc", "JH-1IrNb_P4", "nOl7AAouxVc", "ITgt-B5IdFk", "dGSCRDVe9NE", "wk0pllJl1nU", "MMvUubXAI4Y", "ayGm66VtLMk", "3baTH55vISI", "s0923q2OCPM", "418kExn65Ug", "X0EHaEth0TQ", "C-ZXUfY8c4U", "neYlxPR8-WA", "ax7p4AggiqY", "zZHynZGet5g", "URL56lbFmr8", "COoXTOZQYQ4", "xam-JFkXggk", "2QMxLPxD25g", "7uxKafYsUrU", "mxCqvGI5iu0", "71Pqy6HKns8", "piH6EOOP7cY", "DZCXER0nGaM", "0re6w_ZITxg", "JvQBz3CHrK0", "XUR6jL3D6N8", "WFOhRFYM1wM", "cAOakJcPmGs", "SOOmGDRVIK8", "-dNwuLchpWg", "WDQyD0VHt68", "r97YIa4BDnM", "4ZFF3v39RD4", "3a8B5imZV8o", "D13BJwfsQu8", "7t6dTKHZY6U", "wONNxGvP9S4", "BAliJ1ieJrI"];
  const PLAYLIST_TITLE = "נעמי שמר - שירי משוררים";
  const PLAYLIST_DESC = "לחניה של נעמי שמר למיטב המשוררים (אלתרמן, רחל, טשרניחובסקי, לאה גולדברג, ביאליק, ע. הלל ועוד) ולפסוקים מן המקורות - מקובצים לפי משורר.";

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
