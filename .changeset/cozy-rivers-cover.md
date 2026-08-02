---
"@hebrew-python-lens/core": minor
"hebrew-python-lens-web": minor
---

📚 **הרחבת המילון ל-100% כיסוי ספריית ה-stdlib** — המילון גדל מ-85 ל-**320 מודולים** ומכסה כעת את כל המודולים הניתנים לייבוא בכל גרסאות CPython הנתמכות (3.12, 3.13 ו-3.14). כל מודול ציבורי קיבל תרגום עברי סמנטי כתוב ידנית.

🐛 **תיקון כיסוי Python 3.12** — נוספו 22 מודולים שהיו חסרים (מודולי ה-"PEP 594" שהוסרו מ-3.13: `cgi`, `telnetlib`, `nntplib`, `audioop`, `imghdr` ועוד), כך שהמילון מכסה גם את ה-Python 3.12 שהוא ברירת המחדל ב-GitHub Actions runners — ובדיקת הכיסוי (`verify_stdlib_coverage.js`) עוברת בכל הסביבות.

🧰 **אימות כיסוי אוטומטי** — סקריפט חדש `verify_stdlib_coverage.js` משווה את המילון מול `sys.stdlib_module_names` של Python חי (עם snapshot מגובה ל-CI ללא Python), ומחובר ל-CI. ה-snapshot משמש גם "משמר חודשי" שבודק מול הגרסה החדשה ביותר של CPython.

📊 **דוח איכות התרגומים** — כלי חדש (`report_translation_quality.js`) מייצר ביקורת על כל התרגומים ומסמן תעתיקים פונטיים באיכות נמוכה הדורשים בדיקה אנושית.
