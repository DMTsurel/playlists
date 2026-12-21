// ============================================================================
// יצירת פלייליסט משנה: "נעמי שמר - שרה משיריה" (114 קטעים, ~5:05 שע')
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// ============================================================================
(async function createCollection_naomi_sings() {
  const VIDEO_IDS = ["5xj4ycn0TY8", "ZcKAuoZSzWQ", "_lds9E6qEQg", "85QDrN6FB8Q", "MhIbjL4Hghc", "cV-WsBBOwto", "xdj8UWyGpFg", "tk3zQs8gDTM", "VsVv0OOIARQ", "l8uDRKHspac", "CJ8_MISsRxg", "I00dlNJc6BI", "OkWKy3URsDg", "bzl8G_GQJKE", "5Hz8UIWRADU", "VCDKtBt4xb4", "EFIwG44Egek", "eGrPQv3g9ps", "FkSHlF212BA", "ArRyqOnlQ3k", "B0EO7nYCdu0", "H8V8yhc2eYI", "XsDAsNDqHW4", "6hhQ_4omcKs", "AnWiRbrejHg", "p64TXGU2ipM", "jqQTqr1gHEI", "-rGr-thBmjs", "07aL8h1LyJk", "2GD7HJfapWM", "vQPSLn2e4FY", "He8KKInGwAE", "49G3RbluTLU", "URL56lbFmr8", "-T6mxux7wKM", "m58C3mRgm5E", "ud8TFvfUJ8M", "hw_SJRb1uEk", "G5RVx22SVzs", "CLDelMZYKC8", "T5o_o8lO-1M", "yKAUdNGyVpA", "vczM9eWy1yw", "04AcSZS8K3s", "OLQITmFP3Xo", "cpp8XENcuBk", "Brq81oCuNKc", "gkPyKqEFNSE", "A6RoASKhCNU", "-7qKw4AIGP4", "dDXngW-5jV0", "5v77wNxd8Kw", "dC2fS3vZAPY", "UgXcD55HXzc", "-4bnvgAYqmo", "kF5Lpl7IL6w", "e9lQpiSO6XM", "AxnQ3qrsp64", "SDCkIuEiWWY", "sdlmzqJiT5M", "pjCtGobuuSE", "BBUtEBZLJFQ", "2o1uo7sstSI", "RqHN-so83M4", "OEVLRDRUxyc", "Q5N5gxqjDFc", "wly5oxW3C6Y", "1_dsV0afFgA", "qpbBemLcsUE", "5-8BIb9KyNk", "VXLKQYTYShc", "0u--FHf-LHU", "DEKLsquUP34", "Xe4H1sCCAJo", "6OWfRHNgEtg", "ax7p4AggiqY", "7cZaZp3xfDM", "hBlEx2bIRNI", "unyzPkoPBEs", "pDLQ_FrzKL4", "mzrn0p-yRSM", "dsZYpHVPjv0", "SzfqrHxbpug", "isxLekbAFHw", "1uRrLed3pZc", "AvJZwh25uZ4", "7uxKafYsUrU", "BgpoI6q79Lw", "GgYxh_MoCDA", "YY8vUjMWzEc", "24JJpjDS8QY", "JfJ3DrI7-6w", "0XHUVfPJlak", "QYW7YCydh3s", "sKkBNzdlFvE", "VkgQyNxNQqw", "bfQeAbF8-4A", "E3V70DpK_EI", "mpPxqJrum-M", "KOecGqpq-f0", "My9HiZIPsak", "ayGm66VtLMk", "NGtt4OBuh2E", "WFOhRFYM1wM", "WxdVdudBKeE", "6hTkFqKThes", "l4y16i5NwwQ", "jzNc8KFQ4S4", "OvN5nJ9bn2Y", "AoGcmpu5D4Y", "nvaUD-WzYDQ", "iz3Et-1Ywe8", "H9f2NJOxcz0", "ydCddPTqZmo"];
  const PLAYLIST_TITLE = "נעמי שמר - שרה משיריה";
  const PLAYLIST_DESC = "מסע כרונולוגי בקולה של נעמי שמר עצמה - סולו ודואטים נבחרים לאורך הקריירה.";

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
