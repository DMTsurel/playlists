// ============================================================================
// יצירת פלייליסט משנה: "נעמי שמר - שירי ילדים" (64 קטעים, ~2:24 שע')
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// ============================================================================
(async function createCollection_kids() {
  const VIDEO_IDS = ["dZtHel6cUW8", "tz4ISVJyEfI", "Brq81oCuNKc", "06dUzmJF7H0", "SgzeIwaaGMU", "RJd_8iW_4AQ", "V8CR6u84pXU", "T5o_o8lO-1M", "yKAUdNGyVpA", "A6RoASKhCNU", "-7qKw4AIGP4", "6EEIW68j5lY", "Yd3_uDW6i4w", "pCK483hwY-0", "_lds9E6qEQg", "YrJtArqXavk", "vczM9eWy1yw", "85QDrN6FB8Q", "aO1sboxdmno", "_nDa2esEWJk", "qrvKQtQgb2s", "04AcSZS8K3s", "dDXngW-5jV0", "R-oz2dlpbvY", "UgXcD55HXzc", "agChJ2Ho124", "49G3RbluTLU", "zZHynZGet5g", "D13BJwfsQu8", "URL56lbFmr8", "-4bnvgAYqmo", "m58C3mRgm5E", "hw_SJRb1uEk", "G5RVx22SVzs", "BnKrb-46CNI", "kF5Lpl7IL6w", "Ue8yK2cnLTA", "xam-JFkXggk", "e9lQpiSO6XM", "AxnQ3qrsp64", "SDCkIuEiWWY", "pjCtGobuuSE", "2o1uo7sstSI", "RqHN-so83M4", "zuYjR6RNeIw", "sdlmzqJiT5M", "BBUtEBZLJFQ", "OEVLRDRUxyc", "jfy9Pml8UZg", "YS6EfEQu1ik", "XteReGQom40", "i9KzXu-Nhx0", "ycWudyVJdOU", "kF_MJiReEn0", "qpbBemLcsUE", "vQjWwS6X7CI", "6OWfRHNgEtg", "pDLQ_FrzKL4", "E3V70DpK_EI", "mpPxqJrum-M", "JvQBz3CHrK0", "Luu_LIPtx-M", "WxdVdudBKeE", "OzrUXu1pKkg"];
  const PLAYLIST_TITLE = "נעמי שמר - שירי ילדים";
  const PLAYLIST_DESC = "שירי הילדים האהובים של נעמי שמר - מהטיול הקטן ושירים מכנרת ועד אלף בית, שלום כיתה א' וכיצד שוברים חמסין.";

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
