// ============================================================================
// סנכרון מלא בהדבקה אחת: הפלייליסט הראשי + כל 10 פלייליסטי המשנה (אלף שירים ושיר - שירי נעמי שמר)
// אידמפוטנטי: פלייליסט שכבר קיים לא ישוכפל - אם הוא מעודכן הוא יידלג (0 כתיבות),
// ואם השתנו שירים או כותרת הוא יעודכן במקום לסדר המדויק ויאומת מול יוטיוב!
//
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console.
// 3. הדבק את כל הקוד ולחץ Enter.
// הפלייליסט הראשי מוגן (לא ייווצר כפול במקרה של שגיאת רשת). אין רענון דף באמצע הריצה.
// ============================================================================
(async function syncEverything_naomi_shemer() {
  const COLLECTIONS = [
  {
    "id": "main",
    "title": "אלף שירים ושיר - שירי נעמי שמר",
    "description": "אוסף מקיף של שירי נעמי שמר (אלבומיה של נעמי שמר, ביצועים מקוריים מתוך אלבומים, הקלטות ארכיון וקאברים נבחרים). נוצר מתוך איחוד 9 מאגרים (אקו\"ם, הספרייה הלאומית, שירונט, ויקיפדיה, סטריאו ומונו, פזמונט, זמרשת, Discogs ו-MusicBrainz).",
    "playlistId": "PLFHErlX6i22g",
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
      "Hn3qURvHgUE",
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
      "qrvKQtQgb2s",
      "04AcSZS8K3s",
      "SDCkIuEiWWY",
      "0XhvBFzatFc",
      "MtwqXXIN6Xs",
      "5v77wNxd8Kw",
      "SgzeIwaaGMU",
      "T5o_o8lO-1M",
      "zV4aK_XyPW8",
      "yXzElXsHH38",
      "wO3U1xG7Um0",
      "EFIwG44Egek",
      "KO7lZhbeFDs",
      "P7eGfaq3E_s",
      "vVQ0Xmtb9_Q",
      "CYwiq1Uu5Ng",
      "pDLQ_FrzKL4",
      "i9bIVfz1HBw",
      "sJFfiL_Y1_E",
      "g-477LqGTr4",
      "A1BCQuWuvTE",
      "2GD7HJfapWM",
      "B7oZ2GPHhEU",
      "CMhfrA5uDjE",
      "Ba1W41IDnhI",
      "vbG5B1wswQc",
      "DZCXER0nGaM",
      "ubenw8IJ9dE",
      "zAkePmmUq1Q",
      "Pxm7UgJ1JiE",
      "5-8BIb9KyNk",
      "-eINxqt2z0A",
      "_aoBikUYiBY",
      "Ya2SuHzZAXo",
      "OfsdkuisiNo",
      "ZSYQh_YatoU",
      "IXn5sqpAhqc",
      "DtlDXf6tveY",
      "acNmIrbrp0k",
      "XixXG6ffyy0",
      "sCQfgFoAQu4",
      "cITPhRNWoq0",
      "hSaod2F6TA8",
      "UeP8K2lXml8",
      "cV-WsBBOwto",
      "jqQTqr1gHEI",
      "C-rohkw6OX8",
      "EEq9IuWDBlM",
      "pUFhGuyD6j4",
      "LYoIOT8VvK0",
      "xdj8UWyGpFg",
      "SfPOduJnKvk",
      "0pdyuulvbzo",
      "OLQITmFP3Xo",
      "Eff5K5VrmKE",
      "gEacqh5DPk4",
      "dgC-AI1O_a8",
      "-rGr-thBmjs",
      "RU68BDHHZJo",
      "UOD51gynvJQ",
      "-p0EvZ_T_AY",
      "AoGcmpu5D4Y",
      "4ApYhj2Mqeo",
      "XeD27Barwbk",
      "6yrG087cato",
      "Jzkgm9A3Ooc",
      "PIqHAidM99g",
      "dfPBgVKT_H8",
      "J1mbZ9eGho0",
      "kRxN5b9yhKU",
      "GZW3RhiQeyY",
      "R1tJE7-evoQ",
      "Kc3Z01Zqr24",
      "9XgKm2xg3iA",
      "3iQEC7mO3YY",
      "jYVg9ERVMv0",
      "k8u50w4T-1g",
      "L8jFWAH86Hw",
      "cAOakJcPmGs",
      "Y5aCrfJLjIM",
      "CJ8_MISsRxg",
      "xypLh9F1IXk",
      "VsVv0OOIARQ",
      "GMvIdyO0Poc",
      "yWVoMYXeBpM",
      "CLDelMZYKC8",
      "t_qzuM6V2Co",
      "rGRBY2iPjpk",
      "NhX0XzGmv9A",
      "gU6tE4TqExI",
      "LBTf6IMt2X8",
      "ukOWgL-9mlw",
      "ZLzkd2ui6PM",
      "nNFb0CPT7Js",
      "doXUEtdMaxc",
      "tpe1wARxPSs",
      "Xw4qL0j_9Vs",
      "xam-JFkXggk",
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
      "_LilpxfdvKc",
      "HH2wou4FvsA",
      "7e6hGajTOaE",
      "1uRrLed3pZc",
      "VnReHM2MOuo",
      "KeyC9tw1VGc",
      "VXLKQYTYShc",
      "oNZG3NUzB3U",
      "DGUHUGnDYn0",
      "YWwJ1O6fQQs",
      "O4OhUorCxX8",
      "OFBBD-EuEfA",
      "6sR4GRdyZZ8",
      "Lg-Can0ZrXM",
      "g57hoYLobng",
      "tNga0kZsgXY",
      "yEG2trB0IxU",
      "-2f28ACy-Gk",
      "morcvF-aFsg",
      "WILLlFVs8K4",
      "ut3moC4G-QI",
      "6BfneC2-IvA",
      "cD2GgbFD_Yo",
      "3H9EF4ZzVy8",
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
      "g_QXbJmWWO0",
      "S9QL3kDf8gA",
      "Rh-AfNJC1AY",
      "7ziQJmP02M0",
      "sKkBNzdlFvE",
      "F6syH8W0EGA",
      "EikdgimAjd8",
      "O5In5PJnEr8",
      "mZxh2vHIBcs",
      "OBkMzEHYA3c",
      "oQLUlVqXkpo",
      "wcy425HOqro",
      "9o-4qxrv584",
      "KXjJoVHJsQw",
      "YMdqSo7wMUk",
      "LR_zCS48QV0",
      "dZtHel6cUW8",
      "Brq81oCuNKc",
      "tz4ISVJyEfI",
      "RJd_8iW_4AQ",
      "A6RoASKhCNU",
      "yKAUdNGyVpA",
      "-7qKw4AIGP4",
      "6EEIW68j5lY",
      "pCK483hwY-0",
      "vczM9eWy1yw",
      "UgXcD55HXzc",
      "OkWKy3URsDg",
      "m58C3mRgm5E",
      "ud8TFvfUJ8M",
      "hw_SJRb1uEk",
      "pjCtGobuuSE",
      "2o1uo7sstSI",
      "RqHN-so83M4",
      "zuYjR6RNeIw",
      "JvQBz3CHrK0",
      "WxdVdudBKeE",
      "V8CR6u84pXU",
      "Jl0WahK00lU",
      "OvN5nJ9bn2Y",
      "E3V70DpK_EI",
      "OzrUXu1pKkg",
      "sdlmzqJiT5M",
      "nOl7AAouxVc",
      "4MJ1vA3znA4",
      "ydCddPTqZmo",
      "Luu_LIPtx-M",
      "BBUtEBZLJFQ",
      "G5RVx22SVzs",
      "SzfqrHxbpug",
      "sFbghpqy0Lo",
      "QKmscJgKCYs",
      "ITgt-B5IdFk",
      "dGSCRDVe9NE",
      "wk0pllJl1nU",
      "MMvUubXAI4Y",
      "ayGm66VtLMk",
      "Im8ze1yI8Aw",
      "V2eI7l5c3nc",
      "dsZYpHVPjv0",
      "QYW7YCydh3s",
      "WBfuFYdOQT4",
      "Bujd3-vDfE8",
      "aNWtipsXBEc",
      "JH-1IrNb_P4",
      "s0923q2OCPM",
      "X0EHaEth0TQ",
      "C-ZXUfY8c4U",
      "COoXTOZQYQ4",
      "mxCqvGI5iu0",
      "71Pqy6HKns8",
      "piH6EOOP7cY",
      "0re6w_ZITxg",
      "SOOmGDRVIK8",
      "-dNwuLchpWg",
      "WDQyD0VHt68",
      "r97YIa4BDnM",
      "3a8B5imZV8o",
      "7t6dTKHZY6U",
      "wONNxGvP9S4",
      "BAliJ1ieJrI",
      "38jU5bVcNzo",
      "MhIbjL4Hghc",
      "41VIMNNssjw",
      "hdskywcJSMo",
      "k0LjOdjBdYU",
      "Z-JxFdJcoB4",
      "chw7OpsTH1A",
      "V_AZsXtgxvY",
      "2smvtZlQSEg",
      "hZwuhnWXkLE",
      "lfB0Y5mJ1qk",
      "omNa4PW1lU8",
      "kO9D3crjEsU",
      "l4y16i5NwwQ",
      "jzNc8KFQ4S4",
      "iz3Et-1Ywe8",
      "OxafdSA-QkE",
      "wFYq_Is8wJk",
      "1dAeJminXHM",
      "me0k188YXNw",
      "YMrwmCzH330",
      "3f8E0O3culE",
      "eGrPQv3g9ps",
      "kLf2ybtWLCI",
      "AnWiRbrejHg",
      "p64TXGU2ipM",
      "yzSOpEPUXWw",
      "gkP9-OqJETY",
      "61RF4uejHJE",
      "X3GCh50sW8A",
      "n2t3bDiJcMk",
      "4gYlHwrMV50",
      "Yd63Irvr-Q0",
      "mzrn0p-yRSM",
      "0XHUVfPJlak",
      "24JJpjDS8QY",
      "tnNhOpq6MqI",
      "o9ElrJy3fmk",
      "p3PIKVi8goc",
      "tBL2uGdMMZ4",
      "bzLl7TH_VxQ",
      "9aIw7qJAOA4",
      "sgMLsWRX7SI",
      "VaztQIe75Ns",
      "JAh-XgpCIEo",
      "X-KSBs_Lsd8",
      "PXL8ltjFDCk",
      "gpo_GVko6OA",
      "nz7sT486EYw",
      "ORPN8djCQws",
      "ZYTJPE70ifA",
      "_FhoSjLL61A",
      "8d9khSRpSkk",
      "UfIj78lym1I",
      "UsNNGSI6qzk",
      "d8h9EDhbixA",
      "3v9rvDklaxc",
      "ldmMVGr-syE",
      "NGtt4OBuh2E",
      "OdbpJIdes4Q",
      "0Yn3EvME2ko",
      "VhBycovusXA",
      "3oB1QegwRqk",
      "nvaUD-WzYDQ",
      "IWaGaO6VD4c",
      "XWOGYjtgJG0",
      "H9f2NJOxcz0",
      "T3qo2SYP52U",
      "K1DBCpPxqeM",
      "OdYRuoXrHHw",
      "fCi5ISYIy1U",
      "qvBk0IVkKRE",
      "aG2s9Sp7tKg",
      "W6i7v9rr12o",
      "ciO3saZTmVs",
      "3-9PdBSxyvg",
      "QUF8MiDp4O4",
      "_lIQdZryBCs",
      "oxzR9Z-kG6Q",
      "dWp4KgvyPYw",
      "VbIHsjgvE2g",
      "mLDm7Eqpj48",
      "dV91YmIuHV4",
      "_GD1f91Erg8",
      "E452vwyyVjQ",
      "_eq2jnCdcyA",
      "-Db1ucwfr1o",
      "Yk82zpkqZjw",
      "oo8IRR00H30",
      "erGG9tlYbBk",
      "sFfgH0oJdwE",
      "A-6m6CKOdC4",
      "mypB2220Rfk",
      "7T8wbdYlAbQ",
      "XHdb6YDvHII",
      "gRclcNmJ9fQ",
      "OF3m2vE5ehI",
      "_nDa2esEWJk",
      "HgMGNLc5ir8",
      "AuYOGchQ6XI",
      "J41YP1kDIKw",
      "7yMw3vG4_kU",
      "BLpTR9p0mkY",
      "aO1sboxdmno",
      "dC2fS3vZAPY",
      "7kj9X6BnPKE",
      "FZp12hlp4gk",
      "HvE1Ib25iDk",
      "6hTkFqKThes",
      "cRAhfb9Ypw8",
      "L-qU-BInVno",
      "T6uA3caQekc",
      "Tcbt187iAcQ",
      "e4cc_kptHk8",
      "vQPSLn2e4FY",
      "w2E3hxhbAc4",
      "EoHoiD_n7t4",
      "iPj5rmj8GZQ",
      "EdfxwaHVnAk",
      "-P0Gnvk5Kmk",
      "HlUl3uS6T6Q",
      "WK3WmcATcd0",
      "aFqHSgB3zLQ",
      "RUtnIPiwvgs",
      "Ue8yK2cnLTA",
      "He8KKInGwAE",
      "PkF2Y0bbbCo",
      "Jg42GYm1qv0",
      "eSmhtnivpvY",
      "49G3RbluTLU",
      "HTMwVk8pQiY",
      "o1ih9z_fgnA",
      "jd4eLSSa1Xs",
      "Xc6coB1-EPw",
      "06SSkPFTjfM",
      "Ar_Ua0MBt_w",
      "vrJcb0mauz8",
      "eUam8viOqxs",
      "jAnSY8gxLRg",
      "9l5mx2VVa2E",
      "ZGxfJ1ba5IQ",
      "sCRw6hfgQTM",
      "AcZZ7fqUNTc",
      "kkJPYVGy31o",
      "yscdF17IT_Y",
      "_F3EdZ51O-Q",
      "gdIqoGUnMkA",
      "Pef5mRmx0fA",
      "Uwi4o3fwQwc",
      "1RCLqQ5Jsjo",
      "1dDug8M2AYs",
      "L7SIZBSQ6DM",
      "wly5oxW3C6Y",
      "Picy0oa0wl0",
      "jfy9Pml8UZg",
      "dLDcWMN-Fbw",
      "0viBWDlQ9KE",
      "kA1Gl5w3ydI",
      "jfvSQpek00g",
      "kx96l5hmqUA",
      "J8vmTovE2x0",
      "ziATm-51Zc0",
      "OEVLRDRUxyc",
      "3iaTDb1K41o",
      "0u--FHf-LHU",
      "ms-YfEQM9E8",
      "SnARDknXrZQ",
      "3CdoBLw1V9w",
      "Sn0vSoeVXpI",
      "rbQ0DR-jMcE",
      "0jTNUUzeRFs",
      "9NbtBvkX2TI",
      "vLhN2olc06o",
      "aHVLk_SWyd0",
      "QeX9yVM_izg",
      "zEG-AcszgpQ",
      "nxdNt68-S4I",
      "TQwpuggfQWw",
      "_Yz2RSzE7c8",
      "6qiFa7eU34M",
      "O9CoiUnwJ5A",
      "f18phGNSyBg",
      "dFgoc8M87Ww",
      "5yDnz_UrH-s",
      "WA8fVawaHuw",
      "n6qfNKmjutM",
      "jvZPz3tpWPw",
      "5xj4ycn0TY8",
      "8hKBFliAjqQ",
      "sVEvT4pZeyQ",
      "1gUgA5_iv5g",
      "yT6IAbFTErU",
      "JDThzHJWt4o",
      "vIF2MqBbbfk",
      "0mcp9JqqJ1k",
      "99iIWvXtsqc",
      "ymL0Whh7V_I",
      "8UcwA-Zk3JQ",
      "GoWmzpyfv0Y",
      "uqOoO342wNg",
      "xkGxvP-tw1w",
      "qEYW8pnCu48",
      "upipvN8Xw-c",
      "8327s02-Wzg",
      "p_OfoN-B_xw",
      "cYZArmDfKnA",
      "HBZpHQRKrFM",
      "s1SR4hmgC4U",
      "g6clciS1riA",
      "H9uNgJUABMg",
      "gXM9-IpEzEc",
      "MuQ745D-jaE",
      "7m9YwTJwFrE",
      "pTlgYtrDSPI",
      "s1Ac_TvGdAU",
      "3st5EgoczRM",
      "TmFdkd0YmjU",
      "05G_fobbhb0",
      "ZFFJR9iTSuo",
      "NN94T8M3qk0",
      "IuNrMMNXQR0",
      "TGRVtcThDf4",
      "p320GUpKgkQ",
      "Rskau0pu4qo",
      "lxr0_Ey9-vM",
      "OS9uUlfBrbA",
      "YgYyQjI4UeY",
      "qWja9N_I04I",
      "SiN-Wkyvj4w",
      "_Fxy_CFR78Q",
      "C1PjhOZQxMU",
      "narkCrS3_GA",
      "lKhxVjkSa84",
      "XWnWPkDHGz4",
      "Byb-b4-j3Bc",
      "ZwmQsPJCvrA",
      "PrntU87z0n8",
      "R-bu_zssUEk",
      "wzrVRxyd5a4",
      "vUmuxcvyGrM",
      "3G8xlTapGQo",
      "0rZlNPF_utQ",
      "-2N-WzrLzCc",
      "0krT8xzNbyM",
      "FZrRqLdaH5E",
      "XBrUmJLCkEw",
      "YrJtArqXavk",
      "TsA3LycTPSo",
      "9bfiWAv4HSU",
      "YS6EfEQu1ik",
      "hDqbO57hnyQ",
      "KvBOUWSO1PM",
      "Okj7fK4VSOA",
      "GyiSOeKOK8s",
      "DJFWTrj5sO8",
      "AIvWs1y1jLc",
      "T9Q-EXevnts",
      "JAY_uZjqmIA",
      "XIs2ZIJ2oZw",
      "U-30oT8Nsww",
      "4g6cymurqY0",
      "XOJchlUhps0",
      "RoUjcDIWqwc",
      "Pk0mm0ly7Og",
      "cXln3eAat5g",
      "_6La2mK-PqU",
      "INHBTa-HfSM",
      "jOpau37GjhY",
      "erKzXsvfheA",
      "2vq22hm-TnI",
      "PEamc15DDeY",
      "F25xFwezdxw",
      "l7qYqiPBzDY",
      "z91zsr8vHnU",
      "_JG62QmM-QE",
      "F7KHn6M2VGk",
      "ZMAdkTaAhqw",
      "sgVtXugsDtE",
      "d9pbNfB26wc",
      "lXCnVOsgJwo",
      "EEkIbuhQ9dw",
      "nNMmAneQsLs",
      "B86J0eynF9A",
      "UB35E3hE65E",
      "xyiYZRhJsSo",
      "vxQcorAdAXA",
      "chuU4lFZ5iA",
      "pPE_eIQYtgY",
      "c0WSmr4tlLY",
      "6rlo1KZ0qok",
      "F-tHf-vPBxQ",
      "ExOobxzS4tc",
      "_33ng3euFJI",
      "mMEXXehlL54",
      "weX6vsG96ZY",
      "JUiRv74kgHU",
      "CwORk-NwrQM",
      "_qb0WUb7i5A",
      "Yd3_uDW6i4w",
      "WhoJgSteCmI",
      "-1__PIJhhPI",
      "agChJ2Ho124",
      "XteReGQom40",
      "W6iBl_lvP1s",
      "i9KzXu-Nhx0",
      "rLucwp89lnE",
      "x0IPLHoV9Yc",
      "ycWudyVJdOU",
      "vAT50nuKMh8",
      "mpPxqJrum-M",
      "3baTH55vISI",
      "losUGtP6fxI",
      "BncSM_l0_P8",
      "gsf0t-VihvE",
      "-xNyTz_yvRU",
      "URuGgQXkQpQ",
      "evAV9e6QUlI",
      "uITVQ8JRMg4",
      "8c_AnTBL4sI",
      "A9erliXTS6o",
      "YfFNug5ZOac",
      "vNw21mQVfKM",
      "cmQ9upI0aG8",
      "dT5g0VRp7jE",
      "U3xSpmrTgXc",
      "SZhwVVZuRkY",
      "k0RE3k8k1pQ",
      "qgyoXwMKJXg",
      "YJKhOidPJhc",
      "B7rC1GyPlqM",
      "m6ZFQWlWoHs",
      "00a8dnVXUQo",
      "6Z2BOKloo7k",
      "xBefeBX_CF0",
      "SdrmUgN92O4",
      "TNzlK01hYmg",
      "lmTSkGSnxzw",
      "YYVengVA5V8",
      "W0ARhiqhPIs",
      "GbvUpPax2j0",
      "nMxKk66pAzc",
      "oMZHElIjza4",
      "mnXZeefSK8w",
      "fs14OduKHd4",
      "9d8hI1wc_Bs",
      "3-QLyYLBu5E",
      "WCzv4VzHDRQ",
      "gNm10K_0jXk",
      "XTAB4420mHg",
      "ZPxXDfuBLKQ",
      "TrELISx_z3w",
      "Q0j47mLVqN8",
      "TJne24h78rU",
      "6C9I3fgIhK4",
      "QPObZFbUQj0",
      "n5HghZ-V9yQ",
      "A0Gr0L_E3UQ",
      "pzcuXadJHQA",
      "xAMVQ4B0l0M",
      "Zq1LsQ6jFXA",
      "si7eByK-wB8",
      "2P6ZjdlrAdk",
      "KlNMKmj6x1I"
    ],
    "protectExisting": true
  },
  {
    "id": "classics",
    "title": "נעמי שמר - הקלאסיקות הגדולות",
    "description": "כל הקלאסיקות הגדולות של נעמי שמר - ביצוע אחד נבחר לכל שיר, ללא חזרות.",
    "playlistId": "PLSYgp5Op8Ez0",
    "videoIds": [
      "IUxt7faTExY",
      "9xETAic8buQ",
      "KaovY--ET14",
      "V4QSoLFj-NM",
      "mw9uiMMvFGk",
      "Xe4H1sCCAJo",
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
      "-4bnvgAYqmo",
      "MFrjlagc8rE",
      "07aL8h1LyJk",
      "418kExn65Ug",
      "ei2FcAMuRAw",
      "oNmwW4s3AuI",
      "Hn3qURvHgUE",
      "dDXngW-5jV0",
      "6OWfRHNgEtg",
      "2iljNf6XqsA",
      "whmUk6hiVE4",
      "-nzLbN3sFRQ",
      "5kl6qHnbp9Y",
      "kF5Lpl7IL6w",
      "zZHynZGet5g",
      "e9lQpiSO6XM",
      "2QMxLPxD25g",
      "_NylGW8syfw",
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
      "zRQLXqjeRoE",
      "4ZFF3v39RD4",
      "YQc4x6hGSyg",
      "Q5N5gxqjDFc",
      "eCRBb3h6mz8",
      "9Er1RvAuM7M",
      "7PxG0jfZX6k",
      "2aQJz8v_KkU",
      "XUR6jL3D6N8",
      "QPPugl_l2ak",
      "mYfdJkb1gqg",
      "XKbvfLzHms4",
      "4HZWNJzXTm4",
      "Okw-ktcRVr0",
      "UwhEUsWVdPg",
      "jMlzihkguOU",
      "CeRvSDeJx-I",
      "8y5KQ8UWi0A",
      "2BfY0duzEpE",
      "neNKCSaT1T8",
      "6hhQ_4omcKs",
      "Gi7-feW4FfE",
      "aKAvYLWF97U",
      "06dUzmJF7H0",
      "MQOaZBQeo6U",
      "Xoh_DVe4WcA",
      "ufIj60iGZqM",
      "sLvHms2BClA",
      "H3h-755AwoI",
      "0ga6HoypSJU",
      "DATGdPiFqVA",
      "pKGFC7qoGBA",
      "D13BJwfsQu8",
      "l1b8s6ZGXhQ",
      "dYYGjAoIU_E",
      "bZI8gT-VbT0",
      "_lds9E6qEQg",
      "z-OpnBf-JNI",
      "kF_MJiReEn0",
      "Y8ob5jdoYBw",
      "qpbBemLcsUE",
      "aDZqwcq7eVI",
      "qrvKQtQgb2s",
      "SDCkIuEiWWY",
      "0XhvBFzatFc",
      "MtwqXXIN6Xs",
      "T5o_o8lO-1M",
      "zV4aK_XyPW8",
      "yXzElXsHH38",
      "wO3U1xG7Um0",
      "KO7lZhbeFDs",
      "P7eGfaq3E_s",
      "vVQ0Xmtb9_Q",
      "CYwiq1Uu5Ng",
      "pDLQ_FrzKL4",
      "i9bIVfz1HBw",
      "sJFfiL_Y1_E",
      "g-477LqGTr4",
      "A1BCQuWuvTE",
      "B7oZ2GPHhEU",
      "CMhfrA5uDjE",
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
      "bzl8G_GQJKE",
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
      "5Hz8UIWRADU",
      "VCDKtBt4xb4",
      "EFIwG44Egek",
      "eGrPQv3g9ps",
      "FkSHlF212BA",
      "ArRyqOnlQ3k",
      "B0EO7nYCdu0",
      "H8V8yhc2eYI",
      "6hhQ_4omcKs",
      "jqQTqr1gHEI",
      "AnWiRbrejHg",
      "p64TXGU2ipM",
      "-rGr-thBmjs",
      "07aL8h1LyJk",
      "2GD7HJfapWM",
      "vQPSLn2e4FY",
      "49G3RbluTLU",
      "URL56lbFmr8",
      "-T6mxux7wKM",
      "m58C3mRgm5E",
      "hw_SJRb1uEk",
      "G5RVx22SVzs",
      "CLDelMZYKC8",
      "T5o_o8lO-1M",
      "yKAUdNGyVpA",
      "vczM9eWy1yw",
      "04AcSZS8K3s",
      "OLQITmFP3Xo",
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
      "pjCtGobuuSE",
      "2o1uo7sstSI",
      "RqHN-so83M4",
      "sdlmzqJiT5M",
      "BBUtEBZLJFQ",
      "OEVLRDRUxyc",
      "Q5N5gxqjDFc",
      "wly5oxW3C6Y",
      "1_dsV0afFgA",
      "qpbBemLcsUE",
      "XsDAsNDqHW4",
      "ydCddPTqZmo",
      "5-8BIb9KyNk",
      "VXLKQYTYShc",
      "DEKLsquUP34",
      "Xe4H1sCCAJo",
      "0u--FHf-LHU",
      "6OWfRHNgEtg",
      "ax7p4AggiqY",
      "7cZaZp3xfDM",
      "hBlEx2bIRNI",
      "unyzPkoPBEs",
      "pDLQ_FrzKL4",
      "SzfqrHxbpug",
      "dsZYpHVPjv0",
      "mzrn0p-yRSM",
      "isxLekbAFHw",
      "1uRrLed3pZc",
      "AvJZwh25uZ4",
      "7uxKafYsUrU",
      "BgpoI6q79Lw",
      "GgYxh_MoCDA",
      "YY8vUjMWzEc",
      "24JJpjDS8QY",
      "JfJ3DrI7-6w",
      "sKkBNzdlFvE",
      "QYW7YCydh3s",
      "0XHUVfPJlak",
      "VkgQyNxNQqw",
      "bfQeAbF8-4A",
      "E3V70DpK_EI",
      "KOecGqpq-f0",
      "My9HiZIPsak",
      "ayGm66VtLMk",
      "NGtt4OBuh2E",
      "WFOhRFYM1wM",
      "WxdVdudBKeE",
      "nvaUD-WzYDQ",
      "Yk82zpkqZjw",
      "6hTkFqKThes",
      "l4y16i5NwwQ",
      "jzNc8KFQ4S4",
      "OvN5nJ9bn2Y",
      "AoGcmpu5D4Y",
      "iz3Et-1Ywe8",
      "H9f2NJOxcz0"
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
      "1uRrLed3pZc",
      "whmUk6hiVE4",
      "I00dlNJc6BI",
      "VnReHM2MOuo",
      "KeyC9tw1VGc",
      "VXLKQYTYShc",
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
      "3H9EF4ZzVy8",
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
      "DEKLsquUP34",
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
      "2GD7HJfapWM",
      "aNWtipsXBEc",
      "JH-1IrNb_P4",
      "nOl7AAouxVc",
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
      "ax7p4AggiqY",
      "zZHynZGet5g",
      "URL56lbFmr8",
      "COoXTOZQYQ4",
      "xam-JFkXggk",
      "2QMxLPxD25g",
      "7uxKafYsUrU",
      "mxCqvGI5iu0",
      "71Pqy6HKns8",
      "piH6EOOP7cY",
      "DZCXER0nGaM",
      "0re6w_ZITxg",
      "JvQBz3CHrK0",
      "XUR6jL3D6N8",
      "WFOhRFYM1wM",
      "cAOakJcPmGs",
      "SOOmGDRVIK8",
      "-dNwuLchpWg",
      "WDQyD0VHt68",
      "r97YIa4BDnM",
      "4ZFF3v39RD4",
      "3a8B5imZV8o",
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
      "4ApYhj2Mqeo",
      "XeD27Barwbk",
      "6yrG087cato",
      "Jzkgm9A3Ooc",
      "PIqHAidM99g",
      "dfPBgVKT_H8",
      "J1mbZ9eGho0",
      "kRxN5b9yhKU",
      "GZW3RhiQeyY",
      "q3XGUpCCTJs",
      "DATGdPiFqVA",
      "R1tJE7-evoQ",
      "Kc3Z01Zqr24",
      "9XgKm2xg3iA",
      "3iQEC7mO3YY",
      "jYVg9ERVMv0",
      "eUam8viOqxs",
      "k8u50w4T-1g",
      "L8jFWAH86Hw",
      "jMlzihkguOU",
      "SnARDknXrZQ",
      "_nDa2esEWJk",
      "tWs6g7hg0BI",
      "C-rohkw6OX8",
      "EEq9IuWDBlM",
      "pUFhGuyD6j4",
      "LYoIOT8VvK0",
      "CMhfrA5uDjE",
      "g-477LqGTr4",
      "0IPY0etp8eE",
      "UwhEUsWVdPg",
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
      "gU6tE4TqExI",
      "LBTf6IMt2X8",
      "ukOWgL-9mlw",
      "ZLzkd2ui6PM",
      "nNFb0CPT7Js",
      "doXUEtdMaxc",
      "tpe1wARxPSs",
      "Xw4qL0j_9Vs",
      "xam-JFkXggk",
      "hZirnyIx1Tw",
      "VeeEHBwsyQw",
      "kA1Gl5w3ydI",
      "Ti6nFst0JaE",
      "P35Ek5tTy4I",
      "DLilbBb5C-k",
      "sdqrr4rdUPA",
      "jk6lOLldgT4",
      "0yT4idCIsSE",
      "qiWE67WQSBY",
      "1D4_GtYfmUE",
      "gfYmkBTQVD4",
      "aKAvYLWF97U",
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
      "Brq81oCuNKc",
      "06dUzmJF7H0",
      "SgzeIwaaGMU",
      "RJd_8iW_4AQ",
      "V8CR6u84pXU",
      "T5o_o8lO-1M",
      "yKAUdNGyVpA",
      "A6RoASKhCNU",
      "-7qKw4AIGP4",
      "6EEIW68j5lY",
      "pCK483hwY-0",
      "_lds9E6qEQg",
      "vczM9eWy1yw",
      "85QDrN6FB8Q",
      "_nDa2esEWJk",
      "qrvKQtQgb2s",
      "04AcSZS8K3s",
      "dDXngW-5jV0",
      "R-oz2dlpbvY",
      "UgXcD55HXzc",
      "OkWKy3URsDg",
      "49G3RbluTLU",
      "zZHynZGet5g",
      "D13BJwfsQu8",
      "URL56lbFmr8",
      "-4bnvgAYqmo",
      "m58C3mRgm5E",
      "ud8TFvfUJ8M",
      "hw_SJRb1uEk",
      "G5RVx22SVzs",
      "BnKrb-46CNI",
      "kF5Lpl7IL6w",
      "Ue8yK2cnLTA",
      "xam-JFkXggk",
      "e9lQpiSO6XM",
      "AxnQ3qrsp64",
      "SDCkIuEiWWY",
      "pjCtGobuuSE",
      "2o1uo7sstSI",
      "RqHN-so83M4",
      "zuYjR6RNeIw",
      "sdlmzqJiT5M",
      "BBUtEBZLJFQ",
      "kF_MJiReEn0",
      "qpbBemLcsUE",
      "vQjWwS6X7CI",
      "6OWfRHNgEtg",
      "pDLQ_FrzKL4",
      "E3V70DpK_EI",
      "JvQBz3CHrK0",
      "Luu_LIPtx-M",
      "WxdVdudBKeE",
      "OzrUXu1pKkg"
    ]
  },
  {
    "id": "holidays",
    "title": "נעמי שמר - שירי חגים, שבת ועונות",
    "description": "שירי חגים, שבת ועונות השנה של נעמי שמר - מסודרים לאורך מעגל השנה העברי, מראש השנה ותשרי ועד סוף הקיץ.",
    "playlistId": "PLd7OWfq047X8",
    "videoIds": [
      "85QDrN6FB8Q",
      "V8CR6u84pXU",
      "Jl0WahK00lU",
      "NxoJzDVw4cc",
      "kF5Lpl7IL6w",
      "OvN5nJ9bn2Y",
      "Ba1W41IDnhI",
      "-4bnvgAYqmo",
      "XUR6jL3D6N8",
      "WFOhRFYM1wM",
      "06dUzmJF7H0",
      "gkPyKqEFNSE",
      "sFB_B3wTXLE",
      "-T6mxux7wKM",
      "E3V70DpK_EI",
      "OBkMzEHYA3c",
      "_NylGW8syfw",
      "BgpoI6q79Lw",
      "OzrUXu1pKkg",
      "sdlmzqJiT5M",
      "nOl7AAouxVc",
      "4MJ1vA3znA4",
      "9XgKm2xg3iA",
      "ydCddPTqZmo",
      "Luu_LIPtx-M",
      "BBUtEBZLJFQ",
      "aDZqwcq7eVI",
      "B0EO7nYCdu0",
      "G5RVx22SVzs",
      "KXjJoVHJsQw",
      "dgC-AI1O_a8",
      "-rGr-thBmjs",
      "_aoBikUYiBY",
      "SzfqrHxbpug",
      "sFbghpqy0Lo",
      "QKmscJgKCYs",
      "vQjWwS6X7CI",
      "6OWfRHNgEtg"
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
      "_6La2mK-PqU",
      "8y5KQ8UWi0A",
      "LR_zCS48QV0",
      "sCQfgFoAQu4",
      "cITPhRNWoq0",
      "hSaod2F6TA8",
      "tWs6g7hg0BI",
      "0IPY0etp8eE",
      "UwhEUsWVdPg",
      "wO3U1xG7Um0",
      "g-477LqGTr4",
      "CMhfrA5uDjE",
      "C-rohkw6OX8",
      "EEq9IuWDBlM",
      "pUFhGuyD6j4",
      "LYoIOT8VvK0",
      "SfPOduJnKvk",
      "R-oz2dlpbvY",
      "-nzLbN3sFRQ",
      "0pdyuulvbzo",
      "Eff5K5VrmKE",
      "BfKQ4bj0JJk",
      "2aQJz8v_KkU",
      "TFIrOcriazY",
      "kx96l5hmqUA",
      "FZrRqLdaH5E",
      "COoXTOZQYQ4",
      "vQPSLn2e4FY",
      "NN94T8M3qk0",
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
      "URuGgQXkQpQ",
      "MMvUubXAI4Y",
      "7yMw3vG4_kU"
    ]
  },
  {
    "id": "tv_sketches",
    "title": "נעמי שמר - תוכניות טלוויזיה וראיונות",
    "description": "ראיונות ארכיוניים, תוכניות טלוויזיה ומופעים מלאים ביוטיוב בלבד.",
    "playlistId": "PLQRVWsgIkmVM",
    "videoIds": [
      "k0RE3k8k1pQ",
      "qgyoXwMKJXg",
      "YJKhOidPJhc",
      "B7rC1GyPlqM",
      "m6ZFQWlWoHs",
      "00a8dnVXUQo",
      "6Z2BOKloo7k",
      "xBefeBX_CF0",
      "SdrmUgN92O4",
      "TNzlK01hYmg",
      "lmTSkGSnxzw",
      "YYVengVA5V8",
      "W0ARhiqhPIs",
      "GbvUpPax2j0",
      "nMxKk66pAzc",
      "oMZHElIjza4",
      "mnXZeefSK8w",
      "fs14OduKHd4",
      "9d8hI1wc_Bs",
      "3-QLyYLBu5E",
      "WCzv4VzHDRQ",
      "gNm10K_0jXk",
      "XTAB4420mHg",
      "ZPxXDfuBLKQ",
      "TrELISx_z3w",
      "Q0j47mLVqN8",
      "TJne24h78rU",
      "6C9I3fgIhK4",
      "QPObZFbUQj0",
      "n5HghZ-V9yQ",
      "A0Gr0L_E3UQ",
      "pzcuXadJHQA",
      "xAMVQ4B0l0M",
      "Zq1LsQ6jFXA",
      "si7eByK-wB8",
      "2P6ZjdlrAdk",
      "KlNMKmj6x1I"
    ]
  },
  {
    "id": "translated_originals_pairs",
    "title": "נעמי שמר - תרגומים מול המקור",
    "description": "61 זוגות של שירים מתורגמים של נעמי שמר: בכל זוג מופיע הביצוע המקורי/הקאנוני בשפת המקור ומיד אחריו התרגום העברי. מסודר לפי שפת מקור.",
    "playlistId": "PLY_LQ2rSoJ-w",
    "videoIds": [
      "O0JJ5oBW1vY",
      "whmUk6hiVE4",
      "dU-OD5_Dxrs",
      "7PxG0jfZX6k",
      "ltvF0faSKjA",
      "2aQJz8v_KkU",
      "QpPOuX0o8OI",
      "_LilpxfdvKc",
      "oyZOIJxVByE",
      "HH2wou4FvsA",
      "TYKXGOIQBxo",
      "7e6hGajTOaE",
      "m0bkT1RBlVI",
      "VnReHM2MOuo",
      "APETnq65rq4",
      "KeyC9tw1VGc",
      "Ao2bFDfmz_8",
      "oNZG3NUzB3U",
      "T-8SJcCyZxU",
      "DGUHUGnDYn0",
      "mphNiTh3FoM",
      "YWwJ1O6fQQs",
      "Xo7e0UkT4XA",
      "O4OhUorCxX8",
      "mMLJ2G7-2Hs",
      "OFBBD-EuEfA",
      "zGCVWLAQf1k",
      "6sR4GRdyZZ8",
      "TAPPUZKkXoI",
      "Lg-Can0ZrXM",
      "yfcQnUp1II4",
      "g57hoYLobng",
      "J2KwXjXQTcw",
      "tNga0kZsgXY",
      "MBMumv4UrHg",
      "yEG2trB0IxU",
      "2_6cFY4QtWw",
      "-2f28ACy-Gk",
      "6_KJxoh3X7E",
      "morcvF-aFsg",
      "oR_SZR_tmxM",
      "sJFfiL_Y1_E",
      "r1jUmqel1Is",
      "WILLlFVs8K4",
      "O1aVWu2rBhE",
      "ut3moC4G-QI",
      "bhKPe0EWF0E",
      "6BfneC2-IvA",
      "HSAymj4hp7Y",
      "YQc4x6hGSyg",
      "NTMRQFkDKag",
      "eCRBb3h6mz8",
      "xZbKHDPPrrc",
      "cD2GgbFD_Yo",
      "ew40GYVWopY",
      "3H9EF4ZzVy8",
      "3mh6YZ6K1lc",
      "6xpROKMcQus",
      "lt3YNdfuedA",
      "R-oz2dlpbvY",
      "IDvvz2YT-1I",
      "bnl-cjqYOwk",
      "-PNzdbtUldU",
      "E-jZMuDEvLQ",
      "EhiwY9nUYzs",
      "Vimcno4QbUw",
      "OCSLO6ih-GQ",
      "E-G-dnLO99U",
      "h4X17cn2L40",
      "cCftnvA1iJo",
      "JOkm_Lu1NYs",
      "KEOx2onVNDs",
      "D8tbD57C9YQ",
      "Ur53Ai6WISA",
      "viS0v0ahMO0",
      "nOa7P6X2I-8",
      "RXJ4W-ssCqk",
      "e1c2MjdU9T8",
      "K0bB_fn9_2c",
      "zUWmMkqQMQg",
      "ivBPb4FODF8",
      "t6jXzPCR0NA",
      "QgVPnWmUqd4",
      "L7_tsGSLGTs",
      "B7X1oUfa8uE",
      "Ae_oPwsp_P0",
      "5en2JMLA8Z0",
      "ZKGMTf5XLCk",
      "nKdt76QWTmI",
      "g_QXbJmWWO0",
      "vs7U4xfkAfI",
      "S9QL3kDf8gA",
      "svitEEpI07E",
      "Rh-AfNJC1AY",
      "4nivSNcGrqs",
      "7ziQJmP02M0",
      "MMFj8uDubsE",
      "sKkBNzdlFvE",
      "vx89iQZCYjE",
      "F6syH8W0EGA",
      "HxhQXPdF3ec",
      "ufIj60iGZqM",
      "ukaFk3JXZdw",
      "O5In5PJnEr8",
      "qdD0CbK159U",
      "mZxh2vHIBcs",
      "45KYqWpZKso",
      "CYwiq1Uu5Ng",
      "aJ72DfVfq2Q",
      "OBkMzEHYA3c",
      "QE6dBC_Nw9M",
      "oQLUlVqXkpo",
      "BzF07_WwImM",
      "wcy425HOqro",
      "To2Rfrs375w",
      "9o-4qxrv584",
      "n1oKv_Yaaeo",
      "KXjJoVHJsQw",
      "rAzOP2al27U",
      "YMdqSo7wMUk",
      "RCejssOYXKg",
      "LR_zCS48QV0"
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
          if (col.protectExisting) {
            throw new Error("לא ניתן לקרוא את הפלייליסט הקיים " + plId + " (מדלג כדי למנוע שכפול): " + e.message);
          }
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
                  { action: "ACTION_SET_PLAYLIST_PRIVACY", playlistPrivacy: "PUBLIC" },
                ]
              });
            } catch (e) {}
            if (curItems.length > 0) {
              await clearPlaylist(plId, curItems);
              if (curItems.length > 100) await sleep(1000);
            }
            await addVideosInBatches(plId, col.videoIds);
            if (col.videoIds.length > 100) await sleep(1200);
            let after = (await fetchPlaylistItems(plId)).items;
            let afterIds = after.map(x => x.videoId || "");
            let ok = afterIds.length === col.videoIds.length && afterIds.every((v, i) => v === col.videoIds[i]);
            if (!ok) {
              const afterSet = new Set(afterIds);
              const missing = col.videoIds.filter(v => !afterSet.has(v));
              if (missing.length > 0 && missing.length <= 40) {
                console.log(`🔧 ${label}: מנסה להוסיף שוב ${missing.length} סרטונים חסרים...`);
                for (const vid of missing) {
                  try {
                    await ytPost("/youtubei/v1/browse/edit_playlist", {
                      playlistId: plId,
                      actions: [{ action: "ACTION_ADD_VIDEO", addedVideoId: vid }]
                    });
                  } catch (err) {
                    console.error(`  ❌ יוטיוב דחה את ${vid}:`, err.message);
                  }
                  await sleep(250);
                }
                await sleep(1000);
                after = (await fetchPlaylistItems(plId)).items;
                afterIds = after.map(x => x.videoId || "");
                ok = afterIds.length === col.videoIds.length && afterIds.every((v, i) => v === col.videoIds[i]);
              }
              if (!ok) {
                const finalSet = new Set(afterIds);
                const stillMissing = col.videoIds.filter(v => !finalSet.has(v));
                if (stillMissing.length > 0) {
                  console.warn(`⚠️ ${label} - סרטונים חסרים:`, stillMissing);
                }
              }
            }
            status = ok ? `עודכן ואומת (${afterIds.length})` : `עודכן (${afterIds.length}/${col.videoIds.length})`;
            console.log(`${ok ? "✅" : "⚠️"} ${label} - ${status}`);
          }
        }
      }

      if (!plId) {
        console.log(`🆕 ${label}: יוצר פלייליסט חדש (${col.videoIds.length} קטעים)...`);
        const createRes = await ytPost("/youtubei/v1/playlist/create", {
          title: col.title,
          description: col.description,
          privacyStatus: "PUBLIC"
        });
        plId = createRes.playlistId;
        if (!plId) throw new Error("לא התקבל playlistId מיוטיוב");
        stored[col.id] = plId;
        saveStoredIds(stored);
        await addVideosInBatches(plId, col.videoIds);
        status = `נוצר חדש (${col.videoIds.length})`;
        console.log(`✅ ${label} - ${status}`);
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
