# שישי רגוע

לוח משפחתי להכנות לשבת: מי עושה מה, כמה זמן זה לוקח, וכמה עוד נשאר.

![המסך הראשי](screenshot-desktop.jpg)

<img src="screenshot-mobile.jpg" alt="בטלפון" width="280">

- `client` – צד לקוח, React
- `server` – צד שרת, Node.js ו-Express, פורט 4000
- `deploy` – הגדרות nginx, ה-service וסקריפטי ההתקנה
- `.github/workflows/deploy.yml` – תהליך ה-CI/CD

## בדיקת העדכון האוטומטי

1. פותחים את `client/src/config.js` ומשנים את `TITLE`.
2. שומרים ל-`main`.
3. אחרי דקה-שתיים מרעננים את האתר. הכותרת ומספר הגרסה בתחתית העמוד מתעדכנים.

## הרצה מקומית

בשני חלונות נפרדים: `npm install` ואז `npm start` בתיקיית `server`, ו-`npm install` ואז `npm run dev` בתיקיית `client`.

## האתר בענן

http://51.21.202.223
