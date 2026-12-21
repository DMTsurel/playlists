# פלייליסטי משנה — אלף שירים ושיר - שירי נעמי שמר

קובצי ייצוא אוטומטיים לכל אוסף (יוטיוב + ספוטיפיי/Soundiiz), נוצרים אוטומטית על ידי `python3 -I scripts/cli.py build --all` מתוך ההגדרות ב־`composer.json`.

> **סנכרון מלא בהדבקה אחת (ראשי + כל פלייליסטי המשנה):**
> [`../sync_everything_in_browser.js`](../sync_everything_in_browser.js)

> **הרצה אחת לכל 9 אוספי המשנה בלבד:**
> [`sync_all_collections_in_browser.js`](./sync_all_collections_in_browser.js)

| # | אוסף | סרטונים ביוטיוב | משך | ספוטיפיי (ISRC) | סקריפט YouTube | CSV לספוטיפיי |
|---|---|---|---|---|---|---|
| 1 | **נעמי שמר - הקלאסיקות הגדולות** | `105` | 5:19 שע' | `81` | [YouTube ↗](https://www.youtube.com/playlist?list=PLSYgp5Op8Ez0) · [`create_classics.js`](./create_classics.js) | [`classics_spotify.csv`](./classics_spotify.csv) |
| 2 | **נעמי שמר - שרה משיריה** | `111` | 4:55 שע' | `64` | [YouTube ↗](https://www.youtube.com/playlist?list=PLWpFtNA948gU) · [`create_naomi_sings.js`](./create_naomi_sings.js) | [`naomi_sings_spotify.csv`](./naomi_sings_spotify.csv) |
| 3 | **נעמי שמר - השירים המתורגמים** | `63` | 3:11 שע' | `43` | [YouTube ↗](https://www.youtube.com/playlist?list=PLQzyghM6uHGs) · [`create_translated.js`](./create_translated.js) | [`translated_spotify.csv`](./translated_spotify.csv) |
| 4 | **נעמי שמר - שירי משוררים** | `51` | 2:25 שע' | `24` | [YouTube ↗](https://www.youtube.com/playlist?list=PLeNh9Vxs97xE) · [`create_poets.js`](./create_poets.js) | [`poets_spotify.csv`](./poets_spotify.csv) |
| 5 | **נעמי שמר - הצגות, מחזות זמר וקולנוע** | `70` | 3:02 שע' | `42` | [YouTube ↗](https://www.youtube.com/playlist?list=PLXVRSb1D-t84) · [`create_musicals.js`](./create_musicals.js) | [`musicals_spotify.csv`](./musicals_spotify.csv) |
| 6 | **נעמי שמר - שירי ילדים** | `45` | 1:38 שע' | `32` | [YouTube ↗](https://www.youtube.com/playlist?list=PLHBJV--xVBNk) · [`create_kids.js`](./create_kids.js) | [`kids_spotify.csv`](./kids_spotify.csv) |
| 7 | **נעמי שמר - שירי חגים, שבת ועונות** | `24` | 1:05 שע' | `15` | [YouTube ↗](https://www.youtube.com/playlist?list=PLd7OWfq047X8) · [`create_holidays.js`](./create_holidays.js) | [`holidays_spotify.csv`](./holidays_spotify.csv) |
| 8 | **נעמי שמר - הלהקות הצבאיות** | `55` | 2:39 שע' | `26` | [YouTube ↗](https://www.youtube.com/playlist?list=PLPll4FoW-B0k) · [`create_military.js`](./create_military.js) | [`military_spotify.csv`](./military_spotify.csv) |
| 9 | **נעמי שמר - תוכניות טלוויזיה וסקיצות** | `21` | 12:12 שע' | — | [YouTube ↗](https://www.youtube.com/playlist?list=PLQRVWsgIkmVM) · [`create_tv_sketches.js`](./create_tv_sketches.js) | יוטיוב בלבד |
