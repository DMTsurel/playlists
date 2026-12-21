// ============================================================================
// יצירה ועדכון אוטומטי של כל 10 פלייליסטי המשנה (אלף שירים ושיר – שירי נעמי שמר) בהדבקה אחת!
// אידמפוטנטי: פלייליסט שכבר קיים לא ישוכפל — אם הוא מעודכן הוא יידלג (0 כתיבות),
// ואם השתנו שירים הוא יעודכן במקום לסדר המדויק!
//
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// 4. בסיום תקבל ב-Console אובייקט JSON עם כל המזהים (PL...) — הדבק אותו חזרה בשיחה
//    כדי שנשמור אותם קבוע ב-composer.json וגם באתר!
// ============================================================================
(async function syncAllCollections_naomi_shemer() {
  const COLLECTIONS = [
  {
    "id": "top40",
    "title": "נעמי שמר - 40 הגדולים",
    "description": "שער הכניסה המרוכז ליצירת נעמי שמר - 40 הקלאסיקות הגדולות, ביצוע מוביל אחד לכל שיר (כשעתיים של האזנה).",
    "playlistId": "PLMCIQ3pAyWB8",
    "videoIds": [
      "IUxt7faTExY",
      "9xETAic8buQ",
      "PL0HmLqbxpw",
      "V4QSoLFj-NM",
      "mw9uiMMvFGk",
      "jk6lOLldgT4",
      "Zr-iKRNRzQk",
      "TFIrOcriazY",
      "zN2CRXhVJ3o",
      "unyzPkoPBEs",
      "85QDrN6FB8Q",
      "dwUst6vBhs0",
      "ryXmue6dutA",
      "sFB_B3wTXLE",
      "4_Laz5PQV-Y",
      "tWs6g7hg0BI",
      "BfKQ4bj0JJk",
      "gTXgnxD6Cuc",
      "JfJ3DrI7-6w",
      "NxoJzDVw4cc",
      "zpFGk2nz_-A",
      "MFrjlagc8rE",
      "M38vdprLLok",
      "418kExn65Ug",
      "ei2FcAMuRAw",
      "oNmwW4s3AuI",
      "vrJcb0mauz8",
      "Zs1s0_fs9EI",
      "vQjWwS6X7CI",
      "2iljNf6XqsA",
      "whmUk6hiVE4",
      "-nzLbN3sFRQ",
      "5kl6qHnbp9Y",
      "BnKrb-46CNI",
      "zZHynZGet5g",
      "e9lQpiSO6XM",
      "2QMxLPxD25g",
      "_NylGW8syfw",
      "0IPY0etp8eE",
      "pWGF4nqxi9c"
    ]
  },
  {
    "id": "classics",
    "title": "נעמי שמר - הקלאסיקות הגדולות",
    "description": "כל שירי הקלאסיקות הגדולות של נעמי שמר, כולל ביצועיה האישיים של נעמי שמר עצמה לצד המבצעים המקוריים.",
    "playlistId": "PLSYgp5Op8Ez0",
    "videoIds": [
      "IUxt7faTExY",
      "H8V8yhc2eYI",
      "9xETAic8buQ",
      "hBlEx2bIRNI",
      "PL0HmLqbxpw",
      "KaovY--ET14",
      "cpp8XENcuBk",
      "V4QSoLFj-NM",
      "mw9uiMMvFGk",
      "jk6lOLldgT4",
      "Xe4H1sCCAJo",
      "Zr-iKRNRzQk",
      "DEKLsquUP34",
      "TFIrOcriazY",
      "My9HiZIPsak",
      "zN2CRXhVJ3o",
      "bfQeAbF8-4A",
      "unyzPkoPBEs",
      "85QDrN6FB8Q",
      "dwUst6vBhs0",
      "ryXmue6dutA",
      "sFB_B3wTXLE",
      "-T6mxux7wKM",
      "4_Laz5PQV-Y",
      "tWs6g7hg0BI",
      "5Hz8UIWRADU",
      "BfKQ4bj0JJk",
      "gTXgnxD6Cuc",
      "1_dsV0afFgA",
      "JfJ3DrI7-6w",
      "NxoJzDVw4cc",
      "zpFGk2nz_-A",
      "-4bnvgAYqmo",
      "MFrjlagc8rE",
      "AvJZwh25uZ4",
      "M38vdprLLok",
      "07aL8h1LyJk",
      "418kExn65Ug",
      "ei2FcAMuRAw",
      "oNmwW4s3AuI",
      "vrJcb0mauz8",
      "Zs1s0_fs9EI",
      "dDXngW-5jV0",
      "vQjWwS6X7CI",
      "6OWfRHNgEtg",
      "2iljNf6XqsA",
      "whmUk6hiVE4",
      "I00dlNJc6BI",
      "-nzLbN3sFRQ",
      "5kl6qHnbp9Y",
      "BnKrb-46CNI",
      "kF5Lpl7IL6w",
      "zZHynZGet5g",
      "URL56lbFmr8",
      "e9lQpiSO6XM",
      "2QMxLPxD25g",
      "7uxKafYsUrU",
      "_NylGW8syfw",
      "BgpoI6q79Lw",
      "0IPY0etp8eE",
      "pWGF4nqxi9c",
      "AxnQ3qrsp64",
      "08Z_uYA9PLc",
      "XsDAsNDqHW4",
      "Ce_cSMB0Ri8",
      "5TZvR7wFlVo",
      "DdET9qVDfRI",
      "_DujVVkqqQ0",
      "neYlxPR8-WA",
      "ax7p4AggiqY",
      "zRQLXqjeRoE",
      "isxLekbAFHw",
      "4ZFF3v39RD4",
      "YQc4x6hGSyg",
      "q3XGUpCCTJs",
      "Q5N5gxqjDFc",
      "eCRBb3h6mz8",
      "9Er1RvAuM7M",
      "bzl8G_GQJKE",
      "7PxG0jfZX6k",
      "2aQJz8v_KkU",
      "XUR6jL3D6N8",
      "WFOhRFYM1wM",
      "QPPugl_l2ak",
      "mYfdJkb1gqg",
      "XKbvfLzHms4",
      "tk3zQs8gDTM",
      "4HZWNJzXTm4",
      "Okw-ktcRVr0",
      "UwhEUsWVdPg",
      "VCDKtBt4xb4",
      "jMlzihkguOU",
      "CeRvSDeJx-I",
      "8y5KQ8UWi0A",
      "2BfY0duzEpE",
      "7cZaZp3xfDM",
      "neNKCSaT1T8",
      "6hhQ_4omcKs",
      "Gi7-feW4FfE",
      "FkSHlF212BA",
      "aKAvYLWF97U",
      "GgYxh_MoCDA",
      "06dUzmJF7H0",
      "gkPyKqEFNSE",
      "MQOaZBQeo6U",
      "YY8vUjMWzEc",
      "Xoh_DVe4WcA",
      "ufIj60iGZqM",
      "sLvHms2BClA",
      "H3h-755AwoI",
      "0ga6HoypSJU",
      "DATGdPiFqVA",
      "ZcKAuoZSzWQ",
      "pKGFC7qoGBA",
      "D13BJwfsQu8",
      "l1b8s6ZGXhQ",
      "l8uDRKHspac",
      "dYYGjAoIU_E",
      "bZI8gT-VbT0",
      "ArRyqOnlQ3k",
      "_lds9E6qEQg",
      "z-OpnBf-JNI",
      "KOecGqpq-f0",
      "kF_MJiReEn0",
      "Y8ob5jdoYBw",
      "VkgQyNxNQqw",
      "qpbBemLcsUE",
      "aDZqwcq7eVI",
      "B0EO7nYCdu0",
      "SDCkIuEiWWY",
      "0XhvBFzatFc",
      "MtwqXXIN6Xs",
      "5v77wNxd8Kw",
      "SgzeIwaaGMU",
      "T5o_o8lO-1M",
      "zV4aK_XyPW8",
      "wO3U1xG7Um0",
      "EFIwG44Egek",
      "P7eGfaq3E_s",
      "vVQ0Xmtb9_Q",
      "CYwiq1Uu5Ng",
      "pDLQ_FrzKL4",
      "i9bIVfz1HBw",
      "B7oZ2GPHhEU",
      "Ba1W41IDnhI",
      "vbG5B1wswQc",
      "DZCXER0nGaM"
    ]
  },
  {
    "id": "naomi_sings",
    "title": "נעמי שמר - שרה משיריה",
    "description": "מסע כרונולוגי בקולה של נעמי שמר עצמה - סולו ודואטים נבחרים לאורך הקריירה.",
    "playlistId": "PLWpFtNA948gU",
    "videoIds": [
      "5xj4ycn0TY8",
      "ZcKAuoZSzWQ",
      "_lds9E6qEQg",
      "85QDrN6FB8Q",
      "MhIbjL4Hghc",
      "cV-WsBBOwto",
      "xdj8UWyGpFg",
      "tk3zQs8gDTM",
      "VsVv0OOIARQ",
      "l8uDRKHspac",
      "CJ8_MISsRxg",
      "I00dlNJc6BI",
      "OkWKy3URsDg",
      "bzl8G_GQJKE",
      "5Hz8UIWRADU",
      "VCDKtBt4xb4",
      "EFIwG44Egek",
      "eGrPQv3g9ps",
      "FkSHlF212BA",
      "ArRyqOnlQ3k",
      "B0EO7nYCdu0",
      "H8V8yhc2eYI",
      "XsDAsNDqHW4",
      "6hhQ_4omcKs",
      "AnWiRbrejHg",
      "p64TXGU2ipM",
      "jqQTqr1gHEI",
      "-rGr-thBmjs",
      "07aL8h1LyJk",
      "2GD7HJfapWM",
      "vQPSLn2e4FY",
      "He8KKInGwAE",
      "49G3RbluTLU",
      "URL56lbFmr8",
      "-T6mxux7wKM",
      "m58C3mRgm5E",
      "ud8TFvfUJ8M",
      "hw_SJRb1uEk",
      "G5RVx22SVzs",
      "CLDelMZYKC8",
      "T5o_o8lO-1M",
      "yKAUdNGyVpA",
      "vczM9eWy1yw",
      "OLQITmFP3Xo",
      "04AcSZS8K3s",
      "cpp8XENcuBk",
      "Brq81oCuNKc",
      "gkPyKqEFNSE",
      "A6RoASKhCNU",
      "-7qKw4AIGP4",
      "dDXngW-5jV0",
      "5v77wNxd8Kw",
      "dC2fS3vZAPY",
      "UgXcD55HXzc",
      "-4bnvgAYqmo",
      "kF5Lpl7IL6w",
      "e9lQpiSO6XM",
      "AxnQ3qrsp64",
      "SDCkIuEiWWY",
      "sdlmzqJiT5M",
      "pjCtGobuuSE",
      "BBUtEBZLJFQ",
      "2o1uo7sstSI",
      "RqHN-so83M4",
      "OEVLRDRUxyc",
      "Q5N5gxqjDFc",
      "wly5oxW3C6Y",
      "1_dsV0afFgA",
      "qpbBemLcsUE",
      "5-8BIb9KyNk",
      "VXLKQYTYShc",
      "0u--FHf-LHU",
      "DEKLsquUP34",
      "Xe4H1sCCAJo",
      "6OWfRHNgEtg",
      "ax7p4AggiqY",
      "7cZaZp3xfDM",
      "hBlEx2bIRNI",
      "unyzPkoPBEs",
      "pDLQ_FrzKL4",
      "mzrn0p-yRSM",
      "dsZYpHVPjv0",
      "SzfqrHxbpug",
      "isxLekbAFHw",
      "1uRrLed3pZc",
      "AvJZwh25uZ4",
      "7uxKafYsUrU",
      "BgpoI6q79Lw",
      "GgYxh_MoCDA",
      "YY8vUjMWzEc",
      "24JJpjDS8QY",
      "JfJ3DrI7-6w",
      "0XHUVfPJlak",
      "QYW7YCydh3s",
      "sKkBNzdlFvE",
      "VkgQyNxNQqw",
      "bfQeAbF8-4A",
      "E3V70DpK_EI",
      "mpPxqJrum-M",
      "KOecGqpq-f0",
      "My9HiZIPsak",
      "ayGm66VtLMk",
      "NGtt4OBuh2E",
      "WFOhRFYM1wM",
      "WxdVdudBKeE",
      "6hTkFqKThes",
      "l4y16i5NwwQ",
      "jzNc8KFQ4S4",
      "OvN5nJ9bn2Y",
      "AoGcmpu5D4Y",
      "nvaUD-WzYDQ",
      "iz3Et-1Ywe8",
      "H9f2NJOxcz0",
      "ydCddPTqZmo"
    ]
  },
  {
    "id": "translated",
    "title": "נעמי שמר - השירים המתורגמים",
    "description": "תרגומי נעמי שמר משנסונים צרפתיים, פולק אנגלי, הביטלס, מחזות זמר ('המלך ואני') ושירי עולם - מקובצים לפי שפת מקור.",
    "playlistId": "PLQzyghM6uHGs",
    "videoIds": [
      "_LilpxfdvKc",
      "HH2wou4FvsA",
      "7e6hGajTOaE",
      "whmUk6hiVE4",
      "VnReHM2MOuo",
      "KeyC9tw1VGc",
      "2aQJz8v_KkU",
      "oNZG3NUzB3U",
      "DGUHUGnDYn0",
      "YWwJ1O6fQQs",
      "7PxG0jfZX6k",
      "O4OhUorCxX8",
      "OFBBD-EuEfA",
      "6sR4GRdyZZ8",
      "Lg-Can0ZrXM",
      "g57hoYLobng",
      "tNga0kZsgXY",
      "yEG2trB0IxU",
      "-2f28ACy-Gk",
      "morcvF-aFsg",
      "sJFfiL_Y1_E",
      "WILLlFVs8K4",
      "ut3moC4G-QI",
      "6BfneC2-IvA",
      "cD2GgbFD_Yo",
      "0XhvBFzatFc",
      "Hv0SuDUsjyc",
      "6xpROKMcQus",
      "R-oz2dlpbvY",
      "bnl-cjqYOwk",
      "E-jZMuDEvLQ",
      "Vimcno4QbUw",
      "E-G-dnLO99U",
      "cCftnvA1iJo",
      "KEOx2onVNDs",
      "Ur53Ai6WISA",
      "nOa7P6X2I-8",
      "e1c2MjdU9T8",
      "zUWmMkqQMQg",
      "t6jXzPCR0NA",
      "L7_tsGSLGTs",
      "Ae_oPwsp_P0",
      "ZKGMTf5XLCk",
      "eCRBb3h6mz8",
      "g_QXbJmWWO0",
      "S9QL3kDf8gA",
      "Rh-AfNJC1AY",
      "7ziQJmP02M0",
      "sKkBNzdlFvE",
      "F6syH8W0EGA",
      "YQc4x6hGSyg",
      "3H9EF4ZzVy8",
      "ufIj60iGZqM",
      "EikdgimAjd8",
      "O5In5PJnEr8",
      "mZxh2vHIBcs",
      "OBkMzEHYA3c",
      "CYwiq1Uu5Ng",
      "oQLUlVqXkpo",
      "wcy425HOqro",
      "9o-4qxrv584",
      "KXjJoVHJsQw",
      "YMdqSo7wMUk",
      "LR_zCS48QV0"
    ]
  },
  {
    "id": "poets",
    "title": "נעמי שמר - שירי משוררים",
    "description": "לחניה של נעמי שמר למיטב המשוררים (אלתרמן, רחל, טשרניחובסקי, לאה גולדברג, ביאליק, ע. הלל ועוד) ולפסוקים מן המקורות - מקובצים לפי משורר.",
    "playlistId": "PLeNh9Vxs97xE",
    "videoIds": [
      "3iQEC7mO3YY",
      "vbG5B1wswQc",
      "Zr-iKRNRzQk",
      "Im8ze1yI8Aw",
      "V2eI7l5c3nc",
      "G5RVx22SVzs",
      "Xoh_DVe4WcA",
      "B7oZ2GPHhEU",
      "dsZYpHVPjv0",
      "QYW7YCydh3s",
      "WBfuFYdOQT4",
      "-nzLbN3sFRQ",
      "sLvHms2BClA",
      "pKGFC7qoGBA",
      "Bujd3-vDfE8",
      "A1BCQuWuvTE",
      "aNWtipsXBEc",
      "JH-1IrNb_P4",
      "ITgt-B5IdFk",
      "dGSCRDVe9NE",
      "wk0pllJl1nU",
      "MMvUubXAI4Y",
      "ayGm66VtLMk",
      "s0923q2OCPM",
      "418kExn65Ug",
      "X0EHaEth0TQ",
      "C-ZXUfY8c4U",
      "neYlxPR8-WA",
      "71Pqy6HKns8",
      "piH6EOOP7cY",
      "DZCXER0nGaM",
      "zZHynZGet5g",
      "COoXTOZQYQ4",
      "xam-JFkXggk",
      "0re6w_ZITxg",
      "JvQBz3CHrK0",
      "cAOakJcPmGs",
      "SOOmGDRVIK8",
      "2QMxLPxD25g",
      "mxCqvGI5iu0",
      "-dNwuLchpWg",
      "WDQyD0VHt68",
      "ud8TFvfUJ8M",
      "XUR6jL3D6N8",
      "r97YIa4BDnM",
      "4ZFF3v39RD4",
      "3a8B5imZV8o",
      "nOl7AAouxVc",
      "D13BJwfsQu8",
      "7t6dTKHZY6U",
      "wONNxGvP9S4",
      "BAliJ1ieJrI"
    ]
  },
  {
    "id": "musicals",
    "title": "נעמי שמר - הצגות, מחזות זמר וקולנוע",
    "description": "שירים שנכתבו או תורגמו להפקות במה, מחזות זמר וסרטים (חמש חמש, המלך ואני, שייקספיר איננו, מסעות בנימין השלישי, דליה והמלחים ועוד) - מסודרים לפי הפקה.",
    "playlistId": "PLXVRSb1D-t84",
    "videoIds": [
      "_6La2mK-PqU",
      "jOpau37GjhY",
      "erKzXsvfheA",
      "2vq22hm-TnI",
      "PEamc15DDeY",
      "z91zsr8vHnU",
      "J1mbZ9eGho0",
      "kRxN5b9yhKU",
      "GZW3RhiQeyY",
      "q3XGUpCCTJs",
      "DATGdPiFqVA",
      "R1tJE7-evoQ",
      "Kc3Z01Zqr24",
      "3iQEC7mO3YY",
      "jYVg9ERVMv0",
      "9XgKm2xg3iA",
      "eUam8viOqxs",
      "jMlzihkguOU",
      "k8u50w4T-1g",
      "L8jFWAH86Hw",
      "SnARDknXrZQ",
      "_nDa2esEWJk",
      "tWs6g7hg0BI",
      "0IPY0etp8eE",
      "UwhEUsWVdPg",
      "C-rohkw6OX8",
      "EEq9IuWDBlM",
      "pUFhGuyD6j4",
      "LYoIOT8VvK0",
      "CMhfrA5uDjE",
      "g-477LqGTr4",
      "SfPOduJnKvk",
      "MFrjlagc8rE",
      "NhX0XzGmv9A",
      "XKbvfLzHms4",
      "cAOakJcPmGs",
      "Y5aCrfJLjIM",
      "xypLh9F1IXk",
      "GMvIdyO0Poc",
      "yWVoMYXeBpM",
      "t_qzuM6V2Co",
      "rGRBY2iPjpk",
      "bnl-cjqYOwk",
      "E-jZMuDEvLQ",
      "Vimcno4QbUw",
      "E-G-dnLO99U",
      "cCftnvA1iJo",
      "KEOx2onVNDs",
      "Ur53Ai6WISA",
      "nOa7P6X2I-8",
      "e1c2MjdU9T8",
      "zUWmMkqQMQg",
      "t6jXzPCR0NA",
      "L7_tsGSLGTs",
      "8UcwA-Zk3JQ",
      "xam-JFkXggk",
      "jk6lOLldgT4",
      "aKAvYLWF97U",
      "hZirnyIx1Tw",
      "VeeEHBwsyQw",
      "Ti6nFst0JaE",
      "P35Ek5tTy4I",
      "DLilbBb5C-k",
      "sdqrr4rdUPA",
      "0yT4idCIsSE",
      "qiWE67WQSBY",
      "1D4_GtYfmUE",
      "gfYmkBTQVD4",
      "kA1Gl5w3ydI",
      "JfJ3DrI7-6w"
    ]
  },
  {
    "id": "kids",
    "title": "נעמי שמר - שירי ילדים",
    "description": "שירי הילדים האהובים של נעמי שמר - מהטיול הקטן ושירים מכנרת ועד אלף בית, שלום כיתה א' וכיצד שוברים חמסין.",
    "playlistId": "PLHBJV--xVBNk",
    "videoIds": [
      "dZtHel6cUW8",
      "tz4ISVJyEfI",
      "06dUzmJF7H0",
      "SgzeIwaaGMU",
      "V8CR6u84pXU",
      "RJd_8iW_4AQ",
      "yKAUdNGyVpA",
      "-7qKw4AIGP4",
      "6EEIW68j5lY",
      "pCK483hwY-0",
      "85QDrN6FB8Q",
      "_nDa2esEWJk",
      "sCRw6hfgQTM",
      "R-oz2dlpbvY",
      "UgXcD55HXzc",
      "49G3RbluTLU",
      "qrvKQtQgb2s",
      "zZHynZGet5g",
      "D13BJwfsQu8",
      "COoXTOZQYQ4",
      "7t6dTKHZY6U",
      "zpFGk2nz_-A",
      "-T6mxux7wKM",
      "m58C3mRgm5E",
      "ud8TFvfUJ8M",
      "hw_SJRb1uEk",
      "G5RVx22SVzs",
      "BnKrb-46CNI",
      "Ue8yK2cnLTA",
      "xam-JFkXggk",
      "e9lQpiSO6XM",
      "AxnQ3qrsp64",
      "SDCkIuEiWWY",
      "sdlmzqJiT5M",
      "pjCtGobuuSE",
      "BBUtEBZLJFQ",
      "2o1uo7sstSI",
      "RqHN-so83M4",
      "zuYjR6RNeIw",
      "chw7OpsTH1A",
      "kF_MJiReEn0",
      "qpbBemLcsUE",
      "vQjWwS6X7CI",
      "KXjJoVHJsQw",
      "pDLQ_FrzKL4",
      "E3V70DpK_EI",
      "JvQBz3CHrK0",
      "Luu_LIPtx-M",
      "WxdVdudBKeE",
      "OzrUXu1pKkg",
      "OxafdSA-QkE"
    ]
  },
  {
    "id": "holidays",
    "title": "נעמי שמר - חגים, שבת ועונות",
    "description": "שירי חגים, שבת ועונות השנה של נעמי שמר - מסודרים לאורך מעגל השנה העברי, מראש השנה ותשרי ועד סוף הקיץ.",
    "playlistId": "PLd7OWfq047X8",
    "videoIds": [
      "85QDrN6FB8Q",
      "V8CR6u84pXU",
      "Jl0WahK00lU",
      "NxoJzDVw4cc",
      "BnKrb-46CNI",
      "OvN5nJ9bn2Y",
      "zpFGk2nz_-A",
      "XUR6jL3D6N8",
      "06dUzmJF7H0",
      "sFB_B3wTXLE",
      "E3V70DpK_EI",
      "OBkMzEHYA3c",
      "_NylGW8syfw",
      "OzrUXu1pKkg",
      "sdlmzqJiT5M",
      "9XgKm2xg3iA",
      "ydCddPTqZmo",
      "Luu_LIPtx-M",
      "G5RVx22SVzs",
      "KXjJoVHJsQw",
      "dgC-AI1O_a8",
      "_aoBikUYiBY",
      "SzfqrHxbpug",
      "vQjWwS6X7CI"
    ]
  },
  {
    "id": "military",
    "title": "נעמי שמר - הלהקות הצבאיות",
    "description": "הביצועים של להקת הנח\"ל, פיקוד המרכז, פיקוד הצפון, פיקוד הדרום, גייסות השריון, חיל הים וחיל האוויר - בסדר כרונולוגי.",
    "playlistId": "PLPll4FoW-B0k",
    "videoIds": [
      "jOpau37GjhY",
      "neNKCSaT1T8",
      "0XhvBFzatFc",
      "_6La2mK-PqU",
      "Pxm7UgJ1JiE",
      "-eINxqt2z0A",
      "_aoBikUYiBY",
      "Ya2SuHzZAXo",
      "OfsdkuisiNo",
      "ZSYQh_YatoU",
      "IXn5sqpAhqc",
      "DtlDXf6tveY",
      "acNmIrbrp0k",
      "XixXG6ffyy0",
      "8y5KQ8UWi0A",
      "LR_zCS48QV0",
      "sCQfgFoAQu4",
      "cITPhRNWoq0",
      "hSaod2F6TA8",
      "tWs6g7hg0BI",
      "0IPY0etp8eE",
      "UwhEUsWVdPg",
      "wO3U1xG7Um0",
      "R-oz2dlpbvY",
      "C-rohkw6OX8",
      "EEq9IuWDBlM",
      "pUFhGuyD6j4",
      "LYoIOT8VvK0",
      "CMhfrA5uDjE",
      "g-477LqGTr4",
      "SfPOduJnKvk",
      "-nzLbN3sFRQ",
      "0pdyuulvbzo",
      "Eff5K5VrmKE",
      "BfKQ4bj0JJk",
      "2aQJz8v_KkU",
      "TFIrOcriazY",
      "FZrRqLdaH5E",
      "COoXTOZQYQ4",
      "vQPSLn2e4FY",
      "2iljNf6XqsA",
      "oNmwW4s3AuI",
      "sFB_B3wTXLE",
      "UeP8K2lXml8",
      "Xoh_DVe4WcA",
      "ITgt-B5IdFk",
      "S9QL3kDf8gA",
      "MtwqXXIN6Xs",
      "s0923q2OCPM",
      "UOD51gynvJQ",
      "CeRvSDeJx-I",
      "MMvUubXAI4Y"
    ]
  },
  {
    "id": "tv_sketches",
    "title": "נעמי שמר - תוכניות טלוויזיה וסקיצות",
    "description": "הקלטות נדירות, סקיצות אולפן, ראיונות ותוכניות טלוויזיה ומופעים מלאים ביוטיוב בלבד.",
    "playlistId": "PLQRVWsgIkmVM",
    "videoIds": [
      "k0RE3k8k1pQ",
      "qgyoXwMKJXg",
      "Yk82zpkqZjw",
      "oo8IRR00H30",
      "YJKhOidPJhc",
      "6Z2BOKloo7k",
      "SdrmUgN92O4",
      "lmTSkGSnxzw",
      "YYVengVA5V8",
      "nMxKk66pAzc",
      "oMZHElIjza4",
      "mnXZeefSK8w",
      "fs14OduKHd4",
      "9d8hI1wc_Bs",
      "gNm10K_0jXk",
      "XTAB4420mHg",
      "ZPxXDfuBLKQ",
      "TrELISx_z3w",
      "k_zZebapVsw",
      "A0Gr0L_E3UQ"
    ]
  }
];
  const STORAGE_KEY = "playlists_yt_col_ids_naomi-shemer";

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
      body: JSON.stringify({ context: window.ytcfg.get("INNERTUBE_CONTEXT"), ...bodyObj })
    });
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error("HTTP " + resp.status + ": " + txt.slice(0, 300));
    }
    return resp.json();
  }

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  function loadStoredIds() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {}; }
    catch (e) { return {}; }
  }
  function saveStoredIds(map) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(map)); } catch (e) {}
  }

  function findSetVideoId(node, depth = 0) {
    if (!node || typeof node !== "object" || depth > 22) return null;
    if (typeof node.setVideoId === "string" && node.setVideoId) return node.setVideoId;
    if (Array.isArray(node)) {
      for (const el of node) { const f = findSetVideoId(el, depth + 1); if (f) return f; }
      return null;
    }
    for (const k of Object.keys(node)) { const f = findSetVideoId(node[k], depth + 1); if (f) return f; }
    return null;
  }

  function findWatchVideoId(node, depth = 0) {
    if (!node || typeof node !== "object" || depth > 10) return null;
    if (node.watchEndpoint && typeof node.watchEndpoint.videoId === "string" && node.watchEndpoint.videoId) {
      return node.watchEndpoint.videoId;
    }
    if (Array.isArray(node)) {
      for (const el of node) { const f = findWatchVideoId(el, depth + 1); if (f) return f; }
      return null;
    }
    for (const k of Object.keys(node)) {
      if (k === "menuButton") continue;
      const f = findWatchVideoId(node[k], depth + 1); if (f) return f;
    }
    return null;
  }

  function nodeBelongsToPlaylist(node, plId, depth = 0) {
    if (!node || typeof node !== "object" || depth > 14) return false;
    if (node.playlistId === plId) return true;
    if (Array.isArray(node)) return node.some(el => nodeBelongsToPlaylist(el, plId, depth + 1));
    for (const k of Object.keys(node)) { if (nodeBelongsToPlaylist(node[k], plId, depth + 1)) return true; }
    return false;
  }

  function findContinuationTokens(node, tokensOut, seenTokens, depth = 0) {
    if (!node || typeof node !== "object" || depth > 16) return;
    if (node.continuationCommand && typeof node.continuationCommand.token === "string") {
      const tok = node.continuationCommand.token;
      if (tok && tok.startsWith("4qmF") && !seenTokens.has(tok)) { seenTokens.add(tok); tokensOut.push(tok); }
    }
    if (node.nextContinuationData && typeof node.nextContinuationData.continuation === "string") {
      const tok = node.nextContinuationData.continuation;
      if (tok && !seenTokens.has(tok)) { seenTokens.add(tok); tokensOut.push(tok); }
    }
    if (Array.isArray(node)) {
      for (const el of node) findContinuationTokens(el, tokensOut, seenTokens, depth + 1);
      return;
    }
    for (const k of Object.keys(node)) findContinuationTokens(node[k], tokensOut, seenTokens, depth + 1);
  }

  function extractVideosAndContinuation(obj, plId, itemsOut, tokensOut, seenTokens) {
    if (!obj || typeof obj !== "object") return;
    if (Array.isArray(obj)) {
      for (const el of obj) extractVideosAndContinuation(el, plId, itemsOut, tokensOut, seenTokens);
      return;
    }
    if (obj.reelShelfRenderer || obj.shelfRenderer || obj.horizontalCardListRenderer) return;
    if (obj.playlistVideoRenderer) {
      const r = obj.playlistVideoRenderer;
      const svid = r.setVideoId || findSetVideoId(r) || null;
      if ((r.videoId || svid) && (svid || nodeBelongsToPlaylist(r, plId))) {
        itemsOut.push({ videoId: r.videoId || null, setVideoId: svid });
      }
      return;
    }
    if (obj.lockupViewModel) {
      const lv = obj.lockupViewModel;
      const vid = lv.contentId || findWatchVideoId(lv);
      const svid = findSetVideoId(lv);
      const isVidType = lv.contentType === "LOCKUP_CONTENT_TYPE_VIDEO" || !lv.contentType;
      if (((vid && isVidType) || svid) && (svid || nodeBelongsToPlaylist(lv, plId))) {
        itemsOut.push({ videoId: vid || null, setVideoId: svid });
      }
      return;
    }
    if (obj.continuationItemRenderer || obj.continuationItemViewModel) {
      findContinuationTokens(obj, tokensOut, seenTokens);
      return;
    }
    if (obj.continuations && Array.isArray(obj.continuations)) {
      findContinuationTokens(obj.continuations, tokensOut, seenTokens);
    }
    for (const k of Object.keys(obj)) extractVideosAndContinuation(obj[k], plId, itemsOut, tokensOut, seenTokens);
  }

  function getFirstSectionRoot(browseData) {
    const sc = browseData?.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents;
    return (Array.isArray(sc) && sc.length > 0) ? sc[0] : browseData;
  }

  async function fetchPlaylistItems(plId) {
    const items = [];
    const tokens = [];
    const seenTokens = new Set();
    const first = await ytPost("/youtubei/v1/browse", { browseId: "VL" + plId, params: "wgYCCAA=" });
    const curTitle = (
      first?.metadata?.playlistMetadataRenderer?.title ||
      first?.header?.playlistHeaderRenderer?.title?.simpleText ||
      (first?.header?.playlistHeaderRenderer?.title?.runs || []).map(r => r.text).join("") ||
      ""
    ).trim();
    extractVideosAndContinuation(getFirstSectionRoot(first), plId, items, tokens, seenTokens);
    while (tokens.length > 0) {
      const next = await ytPost("/youtubei/v1/browse", { continuation: tokens.shift() });
      extractVideosAndContinuation(next, plId, items, tokens, seenTokens);
    }
    return { items, curTitle };
  }

  function findLibraryTitleToId(node, mapOut, depth = 0) {
    if (!node || typeof node !== "object" || depth > 18) return;
    if (node.playlistRenderer && node.playlistRenderer.playlistId) {
      const title = node.playlistRenderer.title?.simpleText || (node.playlistRenderer.title?.runs || []).map(r => r.text).join("");
      if (title && !mapOut[title]) mapOut[title] = node.playlistRenderer.playlistId;
    }
    if (node.gridPlaylistRenderer && node.gridPlaylistRenderer.playlistId) {
      const title = node.gridPlaylistRenderer.title?.simpleText || (node.gridPlaylistRenderer.title?.runs || []).map(r => r.text).join("");
      if (title && !mapOut[title]) mapOut[title] = node.gridPlaylistRenderer.playlistId;
    }
    if (node.lockupViewModel && node.lockupViewModel.contentType === "LOCKUP_CONTENT_TYPE_PLAYLIST" && node.lockupViewModel.contentId) {
      const title = node.lockupViewModel.metadata?.lockupMetadataViewModel?.title?.content || "";
      if (title && !mapOut[title]) mapOut[title] = node.lockupViewModel.contentId;
    }
    if (Array.isArray(node)) {
      for (const el of node) findLibraryTitleToId(el, mapOut, depth + 1);
      return;
    }
    for (const k of Object.keys(node)) findLibraryTitleToId(node[k], mapOut, depth + 1);
  }

  async function discoverLibraryPlaylists() {
    const map = {};
    for (const browseId of ["FEplaylist_aggregation", "FElibrary"]) {
      try {
        const data = await ytPost("/youtubei/v1/browse", { browseId });
        findLibraryTitleToId(data, map);
      } catch (e) {}
    }
    return map;
  }

  async function addVideosInBatches(plId, videoIds) {
    const BATCH = 50;
    for (let i = 0; i < videoIds.length; i += BATCH) {
      const chunk = videoIds.slice(i, i + BATCH);
      await ytPost("/youtubei/v1/browse/edit_playlist", {
        playlistId: plId,
        actions: chunk.map(videoId => ({ action: "ACTION_ADD_VIDEO", addedVideoId: videoId }))
      });
      await sleep(300);
    }
  }

  async function clearPlaylist(plId, items) {
    const actions = [];
    const seenVid = new Set();
    for (const it of items) {
      if (it.setVideoId) actions.push({ action: "ACTION_REMOVE_VIDEO", setVideoId: it.setVideoId });
      else if (it.videoId && !seenVid.has(it.videoId)) {
        seenVid.add(it.videoId);
        actions.push({ action: "ACTION_REMOVE_VIDEO_BY_VIDEO_ID", removedVideoId: it.videoId });
      }
    }
    const BATCH = 50;
    for (let i = 0; i < actions.length; i += BATCH) {
      const batch = actions.slice(i, i + BATCH);
      try {
        await ytPost("/youtubei/v1/browse/edit_playlist", { playlistId: plId, actions: batch });
      } catch (err) {
        for (const act of batch) {
          try { await ytPost("/youtubei/v1/browse/edit_playlist", { playlistId: plId, actions: [act] }); }
          catch (e) {}
          await sleep(120);
        }
      }
      await sleep(250);
    }
  }

  console.log(`🚀 מסנכרן ${COLLECTIONS.length} פלייליסטי משנה ביוטיוב...`);
  const stored = loadStoredIds();
  const byTitle = await discoverLibraryPlaylists();
  const resultIds = {};
  const summary = [];

  for (let idx = 0; idx < COLLECTIONS.length; idx++) {
    const col = COLLECTIONS[idx];
    const label = `[${idx + 1}/${COLLECTIONS.length}] ${col.title}`;
    let plId = col.playlistId || stored[col.id] || byTitle[col.title] || "";
    let status = "";

    try {
      if (plId) {
        // Check if playlist still exists & inspect current items
        let curItems = null;
        let curTitle = "";
        try {
          const fetched = await fetchPlaylistItems(plId);
          curItems = fetched.items;
          curTitle = fetched.curTitle;
        } catch (e) {
          console.warn(`⚠️ ${label}: מזהה ${plId} לא נגיש, יוצר מחדש...`);
          plId = "";
        }
        if (plId && curItems !== null) {
          const curIds = curItems.map(x => x.videoId || "");
          const isExact = (curIds.length === col.videoIds.length) && curIds.every((v, i) => v === col.videoIds[i]);
          const needsRename = curTitle !== col.title;
          if (isExact && !needsRename) {
            status = `ללא שינוי (${col.videoIds.length})`;
            console.log(`✅ ${label} - ${status}`);
          } else if (isExact && needsRename) {
            await ytPost("/youtubei/v1/browse/edit_playlist", {
              playlistId: plId,
              actions: [
                { action: "ACTION_SET_PLAYLIST_NAME", playlistName: col.title },
                { action: "ACTION_SET_PLAYLIST_DESCRIPTION", playlistDescription: col.description },
              ]
            });
            status = `שם עודכן (${col.videoIds.length})`;
            console.log(`🏷️ ${label} - ${status} (מ-"${curTitle || "לא ידוע"}")`);
          } else {
            console.log(`🔄 ${label}: מעדכן (${curIds.length} → ${col.videoIds.length})...`);
            try {
              await ytPost("/youtubei/v1/browse/edit_playlist", {
                playlistId: plId,
                actions: [
                  { action: "ACTION_SET_PLAYLIST_NAME", playlistName: col.title },
                  { action: "ACTION_SET_PLAYLIST_DESCRIPTION", playlistDescription: col.description },
                ]
              });
            } catch (e) {}
            if (curItems.length > 0) await clearPlaylist(plId, curItems);
            await addVideosInBatches(plId, col.videoIds);
            const after = (await fetchPlaylistItems(plId)).items;
            const ok = after.length === col.videoIds.length && after.every((x, i) => x.videoId === col.videoIds[i]);
            status = ok ? `עודכן ואומת (${after.length})` : `עודכן (${after.length}/${col.videoIds.length})`;
            console.log(`${ok ? "✅" : "⚠️"} ${label} - ${status}`);
          }
        }
      }

      if (!plId) {
        console.log(`🆕 ${label}: יוצר פלייליסט חדש (${col.videoIds.length} קטעים)...`);
        const createRes = await ytPost("/youtubei/v1/playlist/create", {
          title: col.title,
          description: col.description,
          privacyStatus: "UNLISTED"
        });
        plId = createRes.playlistId;
        if (!plId) throw new Error("לא התקבל playlistId מיוטיוב");
        stored[col.id] = plId;
        saveStoredIds(stored);
        await addVideosInBatches(plId, col.videoIds);
        status = `נוצר חדש (${col.videoIds.length})`;
        console.log(`✅ ${label} — ${status}`);
      } else {
        stored[col.id] = plId;
        saveStoredIds(stored);
      }

      resultIds[col.id] = plId;
      summary.push({ id: col.id, title: col.title, status, url: "https://www.youtube.com/playlist?list=" + plId });
    } catch (err) {
      console.error(`❌ ${label}: שגיאה:`, err);
      summary.push({ id: col.id, title: col.title, status: "שגיאה: " + err.message, url: "" });
    }
    await sleep(400);
  }

  console.table(summary);
  console.log("📋 העתק את הבלוק הזה והדבק בשיחה כדי לשמור את כל המזהים קבוע ב-composer.json ובאתר:");
  console.log(JSON.stringify(resultIds, null, 2));
})();
