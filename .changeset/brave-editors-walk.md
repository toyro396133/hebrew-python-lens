---
'@hebrew-python-lens/core': patch
'hebrew-python-lens-web': patch
---

🎛️ **ריכוז קונפיגורציית האתר** — כל ה-placeholders (publisher/repo) רוכזו לקובץ `config.ts` אחד, כך שהחלפתם לערכים אמיתיים לפני הפצה נעשית במקום אחד.

📦 **איגוד Monaco מקומית (ללא CDN)** — העורך נטען כעת מה-bundle המקומי (slim `editor.api` + תרומת שפת Python בלבד) במקום מ-jsDelivr, מה שמאפשר עבודה אופליין עם ה-PWA ומנתק את התלות ברשת חיצונית.

🐛 **תיקון זיהוי `#` בתוך מחרוזות** — מחרוזת כמו `x = "#notacomment"` כבר לא מטופלת כהערה (גם ב-core `ast_parser.ts` וגם ב-web `translator.ts`), כך שתרגום מילות מפתח באותה שורה פועל נכון.

🧪 **בדיקות רגרסיה** — נוספו בדיקות E2E לניווט בין סקשנים (מונעות את באג העמוד הריק תחת HashRouter).
