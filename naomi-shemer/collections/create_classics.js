// ============================================================================
// יצירת פלייליסט משנה: "נעמי שמר - הקלאסיקות הגדולות" (112 קטעים, ~5:38 שע')
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// ============================================================================
(async function createCollection_classics() {
  const VIDEO_IDS = ["IUxt7faTExY", "9xETAic8buQ", "KaovY--ET14", "V4QSoLFj-NM", "mw9uiMMvFGk", "Xe4H1sCCAJo", "Zr-iKRNRzQk", "TFIrOcriazY", "zN2CRXhVJ3o", "unyzPkoPBEs", "85QDrN6FB8Q", "dwUst6vBhs0", "ryXmue6dutA", "sFB_B3wTXLE", "4_Laz5PQV-Y", "tWs6g7hg0BI", "BfKQ4bj0JJk", "gTXgnxD6Cuc", "JfJ3DrI7-6w", "NxoJzDVw4cc", "-4bnvgAYqmo", "MFrjlagc8rE", "07aL8h1LyJk", "418kExn65Ug", "ei2FcAMuRAw", "oNmwW4s3AuI", "vrJcb0mauz8", "dDXngW-5jV0", "6OWfRHNgEtg", "2iljNf6XqsA", "whmUk6hiVE4", "-nzLbN3sFRQ", "5kl6qHnbp9Y", "kF5Lpl7IL6w", "zZHynZGet5g", "e9lQpiSO6XM", "2QMxLPxD25g", "_NylGW8syfw", "0IPY0etp8eE", "pWGF4nqxi9c", "AxnQ3qrsp64", "08Z_uYA9PLc", "XsDAsNDqHW4", "Ce_cSMB0Ri8", "5TZvR7wFlVo", "DdET9qVDfRI", "_DujVVkqqQ0", "neYlxPR8-WA", "zRQLXqjeRoE", "4ZFF3v39RD4", "YQc4x6hGSyg", "Q5N5gxqjDFc", "eCRBb3h6mz8", "9Er1RvAuM7M", "7PxG0jfZX6k", "2aQJz8v_KkU", "XUR6jL3D6N8", "QPPugl_l2ak", "mYfdJkb1gqg", "XKbvfLzHms4", "4HZWNJzXTm4", "Okw-ktcRVr0", "UwhEUsWVdPg", "jMlzihkguOU", "CeRvSDeJx-I", "8y5KQ8UWi0A", "2BfY0duzEpE", "neNKCSaT1T8", "6hhQ_4omcKs", "Gi7-feW4FfE", "aKAvYLWF97U", "06dUzmJF7H0", "MQOaZBQeo6U", "Xoh_DVe4WcA", "ufIj60iGZqM", "sLvHms2BClA", "H3h-755AwoI", "0ga6HoypSJU", "DATGdPiFqVA", "pKGFC7qoGBA", "D13BJwfsQu8", "l1b8s6ZGXhQ", "dYYGjAoIU_E", "bZI8gT-VbT0", "_lds9E6qEQg", "z-OpnBf-JNI", "kF_MJiReEn0", "Y8ob5jdoYBw", "qpbBemLcsUE", "aDZqwcq7eVI", "qrvKQtQgb2s", "SDCkIuEiWWY", "0XhvBFzatFc", "MtwqXXIN6Xs", "T5o_o8lO-1M", "zV4aK_XyPW8", "yXzElXsHH38", "wO3U1xG7Um0", "KO7lZhbeFDs", "P7eGfaq3E_s", "vVQ0Xmtb9_Q", "CYwiq1Uu5Ng", "pDLQ_FrzKL4", "i9bIVfz1HBw", "sJFfiL_Y1_E", "g-477LqGTr4", "A1BCQuWuvTE", "B7oZ2GPHhEU", "CMhfrA5uDjE", "Ba1W41IDnhI", "vbG5B1wswQc", "DZCXER0nGaM"];
  const PLAYLIST_TITLE = "נעמי שמר - הקלאסיקות הגדולות";
  const PLAYLIST_DESC = "כל הקלאסיקות הגדולות של נעמי שמר - ביצוע אחד נבחר לכל שיר, ללא חזרות.";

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
