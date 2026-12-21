# פלייליסטי משנה — אלף שירים ושיר – שירי נעמי שמר

קובצי ייצוא אוטומטיים לכל אוסף (יוטיוב + ספוטיפיי/Soundiiz), נוצרים אוטומטית על ידי `python3 -I scripts/cli.py build --all` מתוך ההגדרות ב־`composer.json`.

> **⚡ הרצה אחת לכל 10 האוספים ביוטיוב (ליצירה וגם לעדכון חוזר בלי כפילויות):**
> [`sync_all_collections_in_browser.js`](./sync_all_collections_in_browser.js)

| # | אוסף | סרטונים ביוטיוב | משך | ספוטיפיי (ISRC) | סקריפט YouTube | CSV לספוטיפיי |
|---|---|---|---|---|---|---|
| 1 | **מיטב נעמי שמר — 40 הגדולים** | `40` | 2:03 שע' | `33` | [`create_top40.js`](./create_top40.js) | [`top40_spotify.csv`](./top40_spotify.csv) |
| 2 | **הקלאסיקות הגדולות** | `147` | 7:15 שע' | `106` | [`create_classics.js`](./create_classics.js) | [`classics_spotify.csv`](./classics_spotify.csv) |
| 3 | **נעמי שמר שרה נעמי שמר** | `114` | 5:05 שע' | `67` | [`create_naomi_sings.js`](./create_naomi_sings.js) | [`naomi_sings_spotify.csv`](./naomi_sings_spotify.csv) |
| 4 | **השירים המתורגמים** | `64` | 3:14 שע' | `43` | [`create_translated.js`](./create_translated.js) | [`translated_spotify.csv`](./translated_spotify.csv) |
| 5 | **נעמי שמר מלחינה משוררים ומקורות** | `52` | 2:26 שע' | `25` | [`create_poets.js`](./create_poets.js) | [`poets_spotify.csv`](./poets_spotify.csv) |
| 6 | **הצגות, מחזות זמר וקולנוע** | `70` | 3:02 שע' | `42` | [`create_musicals.js`](./create_musicals.js) | [`musicals_spotify.csv`](./musicals_spotify.csv) |
| 7 | **שירי ילדים** | `51` | 1:59 שע' | `35` | [`create_kids.js`](./create_kids.js) | [`kids_spotify.csv`](./kids_spotify.csv) |
| 8 | **מעגל השנה — חגים, שבת ועונות** | `24` | 1:05 שע' | `14` | [`create_holidays.js`](./create_holidays.js) | [`holidays_spotify.csv`](./holidays_spotify.csv) |
| 9 | **נעמי שמר והלהקות הצבאיות** | `52` | 2:31 שע' | `24` | [`create_military.js`](./create_military.js) | [`military_spotify.csv`](./military_spotify.csv) |
| 10 | **תוכניות טלוויזיה וסקיצות** | `20` | 12:05 שע' | — | [`create_tv_sketches.js`](./create_tv_sketches.js) | יוטיוב בלבד |
