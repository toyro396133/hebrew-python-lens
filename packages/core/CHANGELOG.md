# @hebrew-python-lens/core

## 1.1.0

### Minor Changes

- [`fcb94fd`](https://github.com/toyro396133/hebrew-python-lens/commit/fcb94fdeefda9ee7002349dba05ec3d0b67aecc4) - 📚 **הרחבת המילון ל-100% כיסוי ספריית ה-stdlib** — המילון גדל מ-85 ל-**320 מודולים** ומכסה כעת את כל המודולים הניתנים לייבוא בכל גרסאות CPython הנתמכות (3.12, 3.13 ו-3.14). כל מודול ציבורי קיבל תרגום עברי סמנטי כתוב ידנית.

  🐛 **תיקון כיסוי Python 3.12** — נוספו 22 מודולים שהיו חסרים (מודולי ה-"PEP 594" שהוסרו מ-3.13: `cgi`, `telnetlib`, `nntplib`, `audioop`, `imghdr` ועוד), כך שהמילון מכסה גם את ה-Python 3.12 שהוא ברירת המחדל ב-GitHub Actions runners — ובדיקת הכיסוי (`verify_stdlib_coverage.js`) עוברת בכל הסביבות.

  🧰 **אימות כיסוי אוטומטי** — סקריפט חדש `verify_stdlib_coverage.js` משווה את המילון מול `sys.stdlib_module_names` של Python חי (עם snapshot מגובה ל-CI ללא Python), ומחובר ל-CI. ה-snapshot משמש גם "משמר חודשי" שבודק מול הגרסה החדשה ביותר של CPython.

  📊 **דוח איכות התרגומים** — כלי חדש (`report_translation_quality.js`) מייצר ביקורת על כל התרגומים ומסמן תעתיקים פונטיים באיכות נמוכה הדורשים בדיקה אנושית.

### Patch Changes

- [`91fbe44`](https://github.com/toyro396133/hebrew-python-lens/commit/91fbe4467d136e5d2d14cb661d0daba3fd26b9dc) - 🎛️ **ריכוז קונפיגורציית האתר** — כל ה-placeholders (publisher/repo) רוכזו לקובץ `config.ts` אחד, כך שהחלפתם לערכים אמיתיים לפני הפצה נעשית במקום אחד.

  📦 **איגוד Monaco מקומית (ללא CDN)** — העורך נטען כעת מה-bundle המקומי (slim `editor.api` + תרומת שפת Python בלבד) במקום מ-jsDelivr, מה שמאפשר עבודה אופליין עם ה-PWA ומנתק את התלות ברשת חיצונית.

  🐛 **תיקון זיהוי `#` בתוך מחרוזות** — מחרוזת כמו `x = "#notacomment"` כבר לא מטופלת כהערה (גם ב-core `ast_parser.ts` וגם ב-web `translator.ts`), כך שתרגום מילות מפתח באותה שורה פועל נכון.

  🧪 **בדיקות רגרסיה** — נוספו בדיקות E2E לניווט בין סקשנים (מונעות את באג העמוד הריק תחת HashRouter).
