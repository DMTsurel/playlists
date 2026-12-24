// ============================================================================
// יצירת פלייליסט משנה: "נעמי שמר - הצגות, מחזות זמר וקולנוע" (82 קטעים, ~3:29 שע')
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// ============================================================================
(async function createCollection_musicals() {
  const VIDEO_IDS = ["4ApYhj2Mqeo", "XeD27Barwbk", "6yrG087cato", "Jzkgm9A3Ooc", "PIqHAidM99g", "dfPBgVKT_H8", "J1mbZ9eGho0", "kRxN5b9yhKU", "GZW3RhiQeyY", "q3XGUpCCTJs", "Q5N5gxqjDFc", "DATGdPiFqVA", "ZcKAuoZSzWQ", "R1tJE7-evoQ", "Kc3Z01Zqr24", "vrJcb0mauz8", "9XgKm2xg3iA", "3iQEC7mO3YY", "jYVg9ERVMv0", "k8u50w4T-1g", "L8jFWAH86Hw", "jMlzihkguOU", "SnARDknXrZQ", "My9HiZIPsak", "tWs6g7hg0BI", "C-rohkw6OX8", "5Hz8UIWRADU", "EEq9IuWDBlM", "pUFhGuyD6j4", "LYoIOT8VvK0", "CMhfrA5uDjE", "g-477LqGTr4", "0IPY0etp8eE", "UwhEUsWVdPg", "VCDKtBt4xb4", "SfPOduJnKvk", "xdj8UWyGpFg", "AvJZwh25uZ4", "MFrjlagc8rE", "NhX0XzGmv9A", "XKbvfLzHms4", "tk3zQs8gDTM", "cAOakJcPmGs", "Y5aCrfJLjIM", "CJ8_MISsRxg", "xypLh9F1IXk", "VsVv0OOIARQ", "GMvIdyO0Poc", "yWVoMYXeBpM", "CLDelMZYKC8", "t_qzuM6V2Co", "rGRBY2iPjpk", "bnl-cjqYOwk", "E-jZMuDEvLQ", "Vimcno4QbUw", "E-G-dnLO99U", "cCftnvA1iJo", "KEOx2onVNDs", "Ur53Ai6WISA", "nOa7P6X2I-8", "e1c2MjdU9T8", "zUWmMkqQMQg", "t6jXzPCR0NA", "L7_tsGSLGTs", "2aQJz8v_KkU", "xam-JFkXggk", "hZirnyIx1Tw", "GgYxh_MoCDA", "VeeEHBwsyQw", "Ti6nFst0JaE", "P35Ek5tTy4I", "Xe4H1sCCAJo", "DLilbBb5C-k", "sdqrr4rdUPA", "jk6lOLldgT4", "BgpoI6q79Lw", "0yT4idCIsSE", "qiWE67WQSBY", "1D4_GtYfmUE", "gfYmkBTQVD4", "aKAvYLWF97U", "JfJ3DrI7-6w"];
  const PLAYLIST_TITLE = "נעמי שמר - הצגות, מחזות זמר וקולנוע";
  const PLAYLIST_DESC = "שירים שנכתבו או תורגמו להפקות במה, מחזות זמר וסרטים (חמש חמש, המלך ואני, שייקספיר איננו, מסעות בנימין השלישי, דליה והמלחים ועוד) - מסודרים לפי הפקה.";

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
