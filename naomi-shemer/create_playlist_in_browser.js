// ============================================================================
// יצירת פלייליסט "אלף שירים ושיר - שירי נעמי שמר - האוסף המקיף" (725 ביצועים) בחשבון היוטיוב שלך
// הוראות הפעלה:
// 1. פתח את https://www.youtube.com בדפדפן וודא שאתה מחובר לחשבון היוטיוב שלך.
// 2. לחץ Cmd+Option+J (במק) או F12 כדי לפתוח את ה-Console של הדפדפן.
// 3. הדבק את כל הקוד הזה ב-Console ולחץ Enter.
// תוך כ-10 שניות הפלייליסט ייווצר וייפתח אוטומטית!
// ============================================================================
(async function createNaomiShemerPlaylist() {
  const VIDEO_IDS = ["IUxt7faTExY", "H8V8yhc2eYI", "9xETAic8buQ", "hBlEx2bIRNI", "PL0HmLqbxpw", "KaovY--ET14", "cpp8XENcuBk", "V4QSoLFj-NM", "mw9uiMMvFGk", "jk6lOLldgT4", "Xe4H1sCCAJo", "Zr-iKRNRzQk", "DEKLsquUP34", "TFIrOcriazY", "My9HiZIPsak", "zN2CRXhVJ3o", "bfQeAbF8-4A", "unyzPkoPBEs", "85QDrN6FB8Q", "dwUst6vBhs0", "ryXmue6dutA", "sFB_B3wTXLE", "-T6mxux7wKM", "4_Laz5PQV-Y", "tWs6g7hg0BI", "5Hz8UIWRADU", "BfKQ4bj0JJk", "gTXgnxD6Cuc", "1_dsV0afFgA", "JfJ3DrI7-6w", "NxoJzDVw4cc", "zpFGk2nz_-A", "-4bnvgAYqmo", "MFrjlagc8rE", "AvJZwh25uZ4", "M38vdprLLok", "07aL8h1LyJk", "418kExn65Ug", "ei2FcAMuRAw", "oNmwW4s3AuI", "Hn3qURvHgUE", "Zs1s0_fs9EI", "dDXngW-5jV0", "vQjWwS6X7CI", "6OWfRHNgEtg", "2iljNf6XqsA", "whmUk6hiVE4", "I00dlNJc6BI", "-nzLbN3sFRQ", "5kl6qHnbp9Y", "BnKrb-46CNI", "kF5Lpl7IL6w", "zZHynZGet5g", "URL56lbFmr8", "e9lQpiSO6XM", "2QMxLPxD25g", "7uxKafYsUrU", "_NylGW8syfw", "BgpoI6q79Lw", "0IPY0etp8eE", "pWGF4nqxi9c", "AxnQ3qrsp64", "08Z_uYA9PLc", "XsDAsNDqHW4", "Ce_cSMB0Ri8", "5TZvR7wFlVo", "DdET9qVDfRI", "_DujVVkqqQ0", "neYlxPR8-WA", "ax7p4AggiqY", "zRQLXqjeRoE", "isxLekbAFHw", "4ZFF3v39RD4", "YQc4x6hGSyg", "q3XGUpCCTJs", "Q5N5gxqjDFc", "eCRBb3h6mz8", "9Er1RvAuM7M", "bzl8G_GQJKE", "7PxG0jfZX6k", "2aQJz8v_KkU", "XUR6jL3D6N8", "WFOhRFYM1wM", "QPPugl_l2ak", "mYfdJkb1gqg", "XKbvfLzHms4", "tk3zQs8gDTM", "4HZWNJzXTm4", "Okw-ktcRVr0", "UwhEUsWVdPg", "VCDKtBt4xb4", "jMlzihkguOU", "CeRvSDeJx-I", "8y5KQ8UWi0A", "2BfY0duzEpE", "7cZaZp3xfDM", "neNKCSaT1T8", "6hhQ_4omcKs", "Gi7-feW4FfE", "FkSHlF212BA", "aKAvYLWF97U", "GgYxh_MoCDA", "06dUzmJF7H0", "gkPyKqEFNSE", "MQOaZBQeo6U", "YY8vUjMWzEc", "Xoh_DVe4WcA", "ufIj60iGZqM", "sLvHms2BClA", "H3h-755AwoI", "0ga6HoypSJU", "DATGdPiFqVA", "ZcKAuoZSzWQ", "pKGFC7qoGBA", "D13BJwfsQu8", "l1b8s6ZGXhQ", "l8uDRKHspac", "dYYGjAoIU_E", "bZI8gT-VbT0", "ArRyqOnlQ3k", "_lds9E6qEQg", "z-OpnBf-JNI", "KOecGqpq-f0", "kF_MJiReEn0", "Y8ob5jdoYBw", "VkgQyNxNQqw", "qpbBemLcsUE", "aDZqwcq7eVI", "B0EO7nYCdu0", "qrvKQtQgb2s", "04AcSZS8K3s", "SDCkIuEiWWY", "0XhvBFzatFc", "MtwqXXIN6Xs", "5v77wNxd8Kw", "SgzeIwaaGMU", "T5o_o8lO-1M", "zV4aK_XyPW8", "yXzElXsHH38", "wO3U1xG7Um0", "EFIwG44Egek", "KO7lZhbeFDs", "P7eGfaq3E_s", "vVQ0Xmtb9_Q", "CYwiq1Uu5Ng", "pDLQ_FrzKL4", "i9bIVfz1HBw", "sJFfiL_Y1_E", "g-477LqGTr4", "A1BCQuWuvTE", "2GD7HJfapWM", "B7oZ2GPHhEU", "CMhfrA5uDjE", "Ba1W41IDnhI", "vbG5B1wswQc", "DZCXER0nGaM", "ubenw8IJ9dE", "zAkePmmUq1Q", "Pxm7UgJ1JiE", "5-8BIb9KyNk", "-eINxqt2z0A", "_aoBikUYiBY", "Ya2SuHzZAXo", "OfsdkuisiNo", "ZSYQh_YatoU", "IXn5sqpAhqc", "DtlDXf6tveY", "acNmIrbrp0k", "XixXG6ffyy0", "sCQfgFoAQu4", "cITPhRNWoq0", "hSaod2F6TA8", "UeP8K2lXml8", "cV-WsBBOwto", "jqQTqr1gHEI", "C-rohkw6OX8", "EEq9IuWDBlM", "pUFhGuyD6j4", "LYoIOT8VvK0", "xdj8UWyGpFg", "SfPOduJnKvk", "0pdyuulvbzo", "OLQITmFP3Xo", "Eff5K5VrmKE", "gEacqh5DPk4", "dgC-AI1O_a8", "-rGr-thBmjs", "RU68BDHHZJo", "UOD51gynvJQ", "-p0EvZ_T_AY", "AoGcmpu5D4Y", "4ApYhj2Mqeo", "XeD27Barwbk", "6yrG087cato", "Jzkgm9A3Ooc", "PIqHAidM99g", "dfPBgVKT_H8", "J1mbZ9eGho0", "kRxN5b9yhKU", "GZW3RhiQeyY", "R1tJE7-evoQ", "Kc3Z01Zqr24", "9XgKm2xg3iA", "3iQEC7mO3YY", "jYVg9ERVMv0", "k8u50w4T-1g", "L8jFWAH86Hw", "cAOakJcPmGs", "Y5aCrfJLjIM", "CJ8_MISsRxg", "xypLh9F1IXk", "VsVv0OOIARQ", "GMvIdyO0Poc", "yWVoMYXeBpM", "CLDelMZYKC8", "t_qzuM6V2Co", "rGRBY2iPjpk", "NhX0XzGmv9A", "gU6tE4TqExI", "LBTf6IMt2X8", "ukOWgL-9mlw", "ZLzkd2ui6PM", "nNFb0CPT7Js", "doXUEtdMaxc", "tpe1wARxPSs", "Xw4qL0j_9Vs", "xam-JFkXggk", "hZirnyIx1Tw", "VeeEHBwsyQw", "Ti6nFst0JaE", "P35Ek5tTy4I", "DLilbBb5C-k", "sdqrr4rdUPA", "0yT4idCIsSE", "qiWE67WQSBY", "1D4_GtYfmUE", "gfYmkBTQVD4", "_LilpxfdvKc", "HH2wou4FvsA", "7e6hGajTOaE", "1uRrLed3pZc", "VnReHM2MOuo", "KeyC9tw1VGc", "VXLKQYTYShc", "oNZG3NUzB3U", "DGUHUGnDYn0", "YWwJ1O6fQQs", "O4OhUorCxX8", "OFBBD-EuEfA", "6sR4GRdyZZ8", "Lg-Can0ZrXM", "g57hoYLobng", "tNga0kZsgXY", "yEG2trB0IxU", "-2f28ACy-Gk", "morcvF-aFsg", "WILLlFVs8K4", "ut3moC4G-QI", "6BfneC2-IvA", "cD2GgbFD_Yo", "3H9EF4ZzVy8", "Hv0SuDUsjyc", "6xpROKMcQus", "R-oz2dlpbvY", "bnl-cjqYOwk", "E-jZMuDEvLQ", "Vimcno4QbUw", "E-G-dnLO99U", "cCftnvA1iJo", "KEOx2onVNDs", "Ur53Ai6WISA", "nOa7P6X2I-8", "e1c2MjdU9T8", "zUWmMkqQMQg", "t6jXzPCR0NA", "L7_tsGSLGTs", "Ae_oPwsp_P0", "ZKGMTf5XLCk", "g_QXbJmWWO0", "S9QL3kDf8gA", "Rh-AfNJC1AY", "7ziQJmP02M0", "sKkBNzdlFvE", "F6syH8W0EGA", "EikdgimAjd8", "O5In5PJnEr8", "mZxh2vHIBcs", "OBkMzEHYA3c", "oQLUlVqXkpo", "wcy425HOqro", "9o-4qxrv584", "KXjJoVHJsQw", "YMdqSo7wMUk", "LR_zCS48QV0", "dZtHel6cUW8", "Brq81oCuNKc", "tz4ISVJyEfI", "RJd_8iW_4AQ", "A6RoASKhCNU", "yKAUdNGyVpA", "-7qKw4AIGP4", "6EEIW68j5lY", "pCK483hwY-0", "vczM9eWy1yw", "UgXcD55HXzc", "OkWKy3URsDg", "m58C3mRgm5E", "ud8TFvfUJ8M", "hw_SJRb1uEk", "pjCtGobuuSE", "2o1uo7sstSI", "RqHN-so83M4", "zuYjR6RNeIw", "JvQBz3CHrK0", "WxdVdudBKeE", "V8CR6u84pXU", "Jl0WahK00lU", "OvN5nJ9bn2Y", "E3V70DpK_EI", "OzrUXu1pKkg", "sdlmzqJiT5M", "nOl7AAouxVc", "4MJ1vA3znA4", "ydCddPTqZmo", "Luu_LIPtx-M", "BBUtEBZLJFQ", "G5RVx22SVzs", "SzfqrHxbpug", "sFbghpqy0Lo", "QKmscJgKCYs", "ITgt-B5IdFk", "dGSCRDVe9NE", "wk0pllJl1nU", "MMvUubXAI4Y", "ayGm66VtLMk", "Im8ze1yI8Aw", "V2eI7l5c3nc", "dsZYpHVPjv0", "QYW7YCydh3s", "WBfuFYdOQT4", "Bujd3-vDfE8", "aNWtipsXBEc", "JH-1IrNb_P4", "s0923q2OCPM", "X0EHaEth0TQ", "C-ZXUfY8c4U", "COoXTOZQYQ4", "mxCqvGI5iu0", "71Pqy6HKns8", "piH6EOOP7cY", "0re6w_ZITxg", "SOOmGDRVIK8", "-dNwuLchpWg", "WDQyD0VHt68", "r97YIa4BDnM", "3a8B5imZV8o", "7t6dTKHZY6U", "wONNxGvP9S4", "BAliJ1ieJrI", "38jU5bVcNzo", "MhIbjL4Hghc", "41VIMNNssjw", "hdskywcJSMo", "k0LjOdjBdYU", "Z-JxFdJcoB4", "chw7OpsTH1A", "V_AZsXtgxvY", "2smvtZlQSEg", "hZwuhnWXkLE", "lfB0Y5mJ1qk", "omNa4PW1lU8", "kO9D3crjEsU", "l4y16i5NwwQ", "jzNc8KFQ4S4", "iz3Et-1Ywe8", "OxafdSA-QkE", "wFYq_Is8wJk", "1dAeJminXHM", "me0k188YXNw", "YMrwmCzH330", "3f8E0O3culE", "eGrPQv3g9ps", "kLf2ybtWLCI", "AnWiRbrejHg", "p64TXGU2ipM", "yzSOpEPUXWw", "gkP9-OqJETY", "61RF4uejHJE", "X3GCh50sW8A", "n2t3bDiJcMk", "4gYlHwrMV50", "Yd63Irvr-Q0", "mzrn0p-yRSM", "0XHUVfPJlak", "24JJpjDS8QY", "tnNhOpq6MqI", "o9ElrJy3fmk", "p3PIKVi8goc", "tBL2uGdMMZ4", "bzLl7TH_VxQ", "9aIw7qJAOA4", "sgMLsWRX7SI", "VaztQIe75Ns", "JAh-XgpCIEo", "X-KSBs_Lsd8", "PXL8ltjFDCk", "gpo_GVko6OA", "nz7sT486EYw", "ORPN8djCQws", "ZYTJPE70ifA", "_FhoSjLL61A", "8d9khSRpSkk", "UfIj78lym1I", "UsNNGSI6qzk", "d8h9EDhbixA", "3v9rvDklaxc", "ldmMVGr-syE", "NGtt4OBuh2E", "OdbpJIdes4Q", "0Yn3EvME2ko", "VhBycovusXA", "3oB1QegwRqk", "nvaUD-WzYDQ", "IWaGaO6VD4c", "XWOGYjtgJG0", "H9f2NJOxcz0", "T3qo2SYP52U", "K1DBCpPxqeM", "OdYRuoXrHHw", "fCi5ISYIy1U", "qvBk0IVkKRE", "aG2s9Sp7tKg", "W6i7v9rr12o", "ciO3saZTmVs", "3-9PdBSxyvg", "QUF8MiDp4O4", "_lIQdZryBCs", "oxzR9Z-kG6Q", "dWp4KgvyPYw", "VbIHsjgvE2g", "mLDm7Eqpj48", "dV91YmIuHV4", "_GD1f91Erg8", "E452vwyyVjQ", "_eq2jnCdcyA", "-Db1ucwfr1o", "Yk82zpkqZjw", "oo8IRR00H30", "erGG9tlYbBk", "sFfgH0oJdwE", "A-6m6CKOdC4", "mypB2220Rfk", "7T8wbdYlAbQ", "XHdb6YDvHII", "gRclcNmJ9fQ", "OF3m2vE5ehI", "_nDa2esEWJk", "HgMGNLc5ir8", "AuYOGchQ6XI", "J41YP1kDIKw", "7yMw3vG4_kU", "BLpTR9p0mkY", "aO1sboxdmno", "dC2fS3vZAPY", "7kj9X6BnPKE", "FZp12hlp4gk", "HvE1Ib25iDk", "6hTkFqKThes", "cRAhfb9Ypw8", "L-qU-BInVno", "T6uA3caQekc", "Tcbt187iAcQ", "e4cc_kptHk8", "vQPSLn2e4FY", "w2E3hxhbAc4", "EoHoiD_n7t4", "iPj5rmj8GZQ", "EdfxwaHVnAk", "-P0Gnvk5Kmk", "HlUl3uS6T6Q", "WK3WmcATcd0", "aFqHSgB3zLQ", "RUtnIPiwvgs", "Ue8yK2cnLTA", "He8KKInGwAE", "PkF2Y0bbbCo", "Jg42GYm1qv0", "eSmhtnivpvY", "49G3RbluTLU", "HTMwVk8pQiY", "o1ih9z_fgnA", "jd4eLSSa1Xs", "Xc6coB1-EPw", "06SSkPFTjfM", "Ar_Ua0MBt_w", "vrJcb0mauz8", "eUam8viOqxs", "jAnSY8gxLRg", "9l5mx2VVa2E", "ZGxfJ1ba5IQ", "sCRw6hfgQTM", "AcZZ7fqUNTc", "kkJPYVGy31o", "yscdF17IT_Y", "_F3EdZ51O-Q", "gdIqoGUnMkA", "Pef5mRmx0fA", "Uwi4o3fwQwc", "1RCLqQ5Jsjo", "1dDug8M2AYs", "L7SIZBSQ6DM", "wly5oxW3C6Y", "Picy0oa0wl0", "jfy9Pml8UZg", "dLDcWMN-Fbw", "0viBWDlQ9KE", "kA1Gl5w3ydI", "jfvSQpek00g", "kx96l5hmqUA", "J8vmTovE2x0", "ziATm-51Zc0", "OEVLRDRUxyc", "3iaTDb1K41o", "0u--FHf-LHU", "ms-YfEQM9E8", "SnARDknXrZQ", "3CdoBLw1V9w", "Sn0vSoeVXpI", "rbQ0DR-jMcE", "0jTNUUzeRFs", "9NbtBvkX2TI", "vLhN2olc06o", "aHVLk_SWyd0", "QeX9yVM_izg", "zEG-AcszgpQ", "nxdNt68-S4I", "TQwpuggfQWw", "_Yz2RSzE7c8", "6qiFa7eU34M", "O9CoiUnwJ5A", "f18phGNSyBg", "dFgoc8M87Ww", "5yDnz_UrH-s", "WA8fVawaHuw", "n6qfNKmjutM", "jvZPz3tpWPw", "5xj4ycn0TY8", "8hKBFliAjqQ", "sVEvT4pZeyQ", "1gUgA5_iv5g", "yT6IAbFTErU", "JDThzHJWt4o", "vIF2MqBbbfk", "0mcp9JqqJ1k", "99iIWvXtsqc", "ymL0Whh7V_I", "8UcwA-Zk3JQ", "GoWmzpyfv0Y", "uqOoO342wNg", "xkGxvP-tw1w", "qEYW8pnCu48", "upipvN8Xw-c", "8327s02-Wzg", "p_OfoN-B_xw", "cYZArmDfKnA", "HBZpHQRKrFM", "s1SR4hmgC4U", "g6clciS1riA", "H9uNgJUABMg", "gXM9-IpEzEc", "MuQ745D-jaE", "7m9YwTJwFrE", "pTlgYtrDSPI", "s1Ac_TvGdAU", "3st5EgoczRM", "TmFdkd0YmjU", "05G_fobbhb0", "ZFFJR9iTSuo", "NN94T8M3qk0", "IuNrMMNXQR0", "TGRVtcThDf4", "p320GUpKgkQ", "Rskau0pu4qo", "lxr0_Ey9-vM", "OS9uUlfBrbA", "YgYyQjI4UeY", "qWja9N_I04I", "SiN-Wkyvj4w", "_Fxy_CFR78Q", "C1PjhOZQxMU", "narkCrS3_GA", "lKhxVjkSa84", "XWnWPkDHGz4", "Byb-b4-j3Bc", "ZwmQsPJCvrA", "PrntU87z0n8", "R-bu_zssUEk", "wzrVRxyd5a4", "vUmuxcvyGrM", "3G8xlTapGQo", "0rZlNPF_utQ", "-2N-WzrLzCc", "0krT8xzNbyM", "FZrRqLdaH5E", "XBrUmJLCkEw", "YrJtArqXavk", "TsA3LycTPSo", "9bfiWAv4HSU", "YS6EfEQu1ik", "hDqbO57hnyQ", "KvBOUWSO1PM", "Okj7fK4VSOA", "GyiSOeKOK8s", "DJFWTrj5sO8", "AIvWs1y1jLc", "T9Q-EXevnts", "JAY_uZjqmIA", "XIs2ZIJ2oZw", "U-30oT8Nsww", "4g6cymurqY0", "XOJchlUhps0", "RoUjcDIWqwc", "Pk0mm0ly7Og", "cXln3eAat5g", "_6La2mK-PqU", "INHBTa-HfSM", "jOpau37GjhY", "erKzXsvfheA", "2vq22hm-TnI", "PEamc15DDeY", "F25xFwezdxw", "l7qYqiPBzDY", "z91zsr8vHnU", "_JG62QmM-QE", "F7KHn6M2VGk", "ZMAdkTaAhqw", "sgVtXugsDtE", "d9pbNfB26wc", "lXCnVOsgJwo", "EEkIbuhQ9dw", "nNMmAneQsLs", "B86J0eynF9A", "UB35E3hE65E", "xyiYZRhJsSo", "vxQcorAdAXA", "chuU4lFZ5iA", "pPE_eIQYtgY", "c0WSmr4tlLY", "6rlo1KZ0qok", "F-tHf-vPBxQ", "ExOobxzS4tc", "_33ng3euFJI", "mMEXXehlL54", "weX6vsG96ZY", "JUiRv74kgHU", "CwORk-NwrQM", "_qb0WUb7i5A", "Yd3_uDW6i4w", "WhoJgSteCmI", "-1__PIJhhPI", "agChJ2Ho124", "XteReGQom40", "W6iBl_lvP1s", "i9KzXu-Nhx0", "rLucwp89lnE", "x0IPLHoV9Yc", "ycWudyVJdOU", "vAT50nuKMh8", "mpPxqJrum-M", "3baTH55vISI", "losUGtP6fxI", "BncSM_l0_P8", "gsf0t-VihvE", "-xNyTz_yvRU", "URuGgQXkQpQ", "evAV9e6QUlI", "uITVQ8JRMg4", "8c_AnTBL4sI", "A9erliXTS6o", "YfFNug5ZOac", "vNw21mQVfKM", "cmQ9upI0aG8", "dT5g0VRp7jE", "U3xSpmrTgXc", "SZhwVVZuRkY", "k0RE3k8k1pQ", "qgyoXwMKJXg", "YJKhOidPJhc", "B7rC1GyPlqM", "m6ZFQWlWoHs", "00a8dnVXUQo", "6Z2BOKloo7k", "xBefeBX_CF0", "SdrmUgN92O4", "TNzlK01hYmg", "lmTSkGSnxzw", "YYVengVA5V8", "W0ARhiqhPIs", "GbvUpPax2j0", "nMxKk66pAzc", "oMZHElIjza4", "mnXZeefSK8w", "fs14OduKHd4", "9d8hI1wc_Bs", "3-QLyYLBu5E", "WCzv4VzHDRQ", "gNm10K_0jXk", "XTAB4420mHg", "ZPxXDfuBLKQ", "TrELISx_z3w", "Q0j47mLVqN8", "TJne24h78rU", "6C9I3fgIhK4", "QPObZFbUQj0", "n5HghZ-V9yQ", "A0Gr0L_E3UQ", "pzcuXadJHQA", "xAMVQ4B0l0M", "Zq1LsQ6jFXA", "si7eByK-wB8", "2P6ZjdlrAdk", "KlNMKmj6x1I"];
  const PLAYLIST_TITLE = "אלף שירים ושיר - שירי נעמי שמר";
  const PLAYLIST_DESC = "אוסף מקיף של שירי נעמי שמר (אלבומיה של נעמי שמר, ביצועים מקוריים מתוך אלבומים, הקלטות ארכיון וקאברים נבחרים). נוצר מתוך איחוד 9 מאגרים (אקו\"ם, הספרייה הלאומית, שירונט, ויקיפדיה, סטריאו ומונו, פזמונט, זמרשת, Discogs ו-MusicBrainz).";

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
    alert("שגיאה: לא נמצא חיבור לחשבון יוטיוב. אנא התחבר לחשבון היוטיוב שלך ב-https://www.youtube.com ונסה שוב.");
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

  console.log("🚀 יוצר פלייליסט חדש ביוטיוב:", PLAYLIST_TITLE);
  const createRes = await ytPost("/youtubei/v1/playlist/create", {
    title: PLAYLIST_TITLE,
    description: PLAYLIST_DESC,
    privacyStatus: "PUBLIC"
  });

  const playlistId = createRes.playlistId;
  if (!playlistId) {
    console.error("תגובת שרת:", createRes);
    throw new Error("לא התקבל playlistId מיוטיוב.");
  }
  console.log("✅ הפלייליסט נוצר בהצלחה! מזהה:", playlistId);

  const BATCH_SIZE = 50;
  for (let i = 0; i < VIDEO_IDS.length; i += BATCH_SIZE) {
    const batch = VIDEO_IDS.slice(i, i + BATCH_SIZE);
    console.log(`⏳ מוסיף שירים ${i + 1} עד ${Math.min(i + BATCH_SIZE, VIDEO_IDS.length)} מתוך ${VIDEO_IDS.length}...`);
    await ytPost("/youtubei/v1/browse/edit_playlist", {
      playlistId: playlistId,
      actions: batch.map(vid => ({
        action: "ACTION_ADD_VIDEO",
        addedVideoId: vid
      }))
    });
    await new Promise(r => setTimeout(r, 600));
  }

  const url = "https://www.youtube.com/playlist?list=" + playlistId;
  console.log("🎉 סיימנו! כל " + VIDEO_IDS.length + " השירים נוספו לפלייליסט:");
  console.log(url);
  window.open(url, "_blank");
})();
