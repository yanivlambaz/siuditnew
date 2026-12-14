# מאמר יומי אוטומטי

כל בוקר ב-06:00 (שעון ישראל) GitHub Actions מריץ את `scripts/autoblog/generate.mjs`:

1. **נושא:** לוקח את מילת המפתח הבאה מ-`keywords.json`. הרשימה ממוינת לפי נפחי חיפוש מ-Google Ads Keyword Planner ולפי הקשר לשירות. לכל אתר יש תחום מילים משלו, כדי שהאתרים לא יתחרו זה בזה בגוגל.
2. **כתיבה:** Claude כותב מאמר של 900–1,500 מילים, עם 5 שאלות נפוצות וקישורים לשירותים ולערים של האתר.
3. **בקרת איכות:** מודל שני עורך את המאמר, ובמקביל רצות בדיקות קוד. מאמר נפסל אם יש בו מחירים, אחוזים, טלפונים, קישורים, הוראות רפואיות, כותרת שדומה למאמר קיים או אורך לא תקין. יש ניסיון תיקון אחד, ואם גם הוא נכשל התהליך עובר למילת המפתח הבאה.
4. **פרסום:** המאמר נוסף ל-`content/auto-articles/index.json`, נעשה commit ו-push, ו-Vercel מעלה אותו לאוויר בעיצוב הקיים של האתר, כולל Schema, FAQ ו-Sitemap.

## הפעלה (פעם אחת)
1. יוצרים מפתח API ב-console.anthropic.com (Settings → API Keys) ומגדירים מגבלת הוצאה חודשית.
2. ב-GitHub: בריפו → Settings → Secrets and variables → Actions → New repository secret. שם: `ANTHROPIC_API_KEY`, ערך: המפתח.
3. לשונית Actions → "Daily SEO article" → Run workflow. כך מריצים את המאמר הראשון מיד.

## תחזוקה
- **להוסיף נושאים:** להוסיף שורות ל-`keywords.json` עם `"status": "pending"`. השורות נקראות לפי הסדר מלמעלה.
- **מאמר שנפסל:** מסומן `rejected` עם הסיבות. כדי לנסות אותו שוב, משנים חזרה ל-`pending`.
- **להוריד מאמר:** מוחקים את הרשומה שלו מ-`content/auto-articles/index.json`.
- **כישלון טכני:** GitHub שולח מייל אוטומטי.
- **בדיקה בלי API:** `MOCK=1 DRY_RUN=1 node scripts/autoblog/generate.mjs`
