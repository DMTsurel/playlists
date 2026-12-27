// ============================================================================
// יצירת פלייליסט משנה: "נעמי שמר - הלהקות הצבאיות" (56 קטעים, ~2:41 שע')
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// ============================================================================
(async function createCollection_military() {
  const VIDEO_IDS = ["jOpau37GjhY", "neNKCSaT1T8", "0XhvBFzatFc", "Pxm7UgJ1JiE", "-eINxqt2z0A", "_aoBikUYiBY", "Ya2SuHzZAXo", "OfsdkuisiNo", "ZSYQh_YatoU", "IXn5sqpAhqc", "DtlDXf6tveY", "acNmIrbrp0k", "XixXG6ffyy0", "_6La2mK-PqU", "8y5KQ8UWi0A", "LR_zCS48QV0", "sCQfgFoAQu4", "cITPhRNWoq0", "hSaod2F6TA8", "tWs6g7hg0BI", "0IPY0etp8eE", "UwhEUsWVdPg", "wO3U1xG7Um0", "g-477LqGTr4", "CMhfrA5uDjE", "C-rohkw6OX8", "EEq9IuWDBlM", "pUFhGuyD6j4", "LYoIOT8VvK0", "SfPOduJnKvk", "R-oz2dlpbvY", "-nzLbN3sFRQ", "0pdyuulvbzo", "Eff5K5VrmKE", "BfKQ4bj0JJk", "2aQJz8v_KkU", "TFIrOcriazY", "kx96l5hmqUA", "FZrRqLdaH5E", "COoXTOZQYQ4", "vQPSLn2e4FY", "ODiGoN812iE", "2iljNf6XqsA", "oNmwW4s3AuI", "sFB_B3wTXLE", "UeP8K2lXml8", "Xoh_DVe4WcA", "ITgt-B5IdFk", "S9QL3kDf8gA", "MtwqXXIN6Xs", "s0923q2OCPM", "UOD51gynvJQ", "CeRvSDeJx-I", "URuGgQXkQpQ", "MMvUubXAI4Y", "7yMw3vG4_kU"];
  const PLAYLIST_TITLE = "נעמי שמר - הלהקות הצבאיות";
  const PLAYLIST_DESC = "הביצועים של להקת הנח\"ל, פיקוד המרכז, פיקוד הצפון, פיקוד הדרום, גייסות השריון, חיל הים וחיל האוויר - בסדר כרונולוגי.";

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
