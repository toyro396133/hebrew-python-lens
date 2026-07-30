# Hebrew Python Lens for VS Code

הרחבה ל-VS Code המאפשרת לכתוב קוד Python בעברית.

## תכונות

- תרגום אוטומטי של מילות מפתח ופונקציות מובנות לעברית
- תרגום בזמן אמת עם debouncing
- מצב תצוגה דו-כיווני (הקוד נשמר באנגלית, מוצג בעברית)
- פקודות לתרגום ידני של קבצים שלמים

## התקנה

1. הורד את ההרחבה מ-VS Code Marketplace
2. או התקן מקובץ `.vsix` מקומי

## שימוש

ההרחבה פועלת אוטומטית בקבצי Python. להפעלה/כיבוי:

- השתמש בפקודה `Toggle Hebrew Python Lens` מה-palette (Ctrl+Shift+P)
- או לחץ לחיצה ימנית בעורך ובחר את הפקודה מהתפריט

## הגדרות

- `hebrewPythonLens.enabled`: הפעלה/כיבוי של ההרחבה (ברירת מחדל: true)
- `hebrewPythonLens.debounceDelay`: זמן המתנה לתרגום במילישניות (ברירת מחדל: 300)
- `hebrewPythonLens.showOriginalOnHover`: הצגת הקוד המקורי באנגלית על hover (ברירת מחדל: true)

## פיתוח

```bash
# התקנת תלויות
npm install

# בנייה
npm run compile

צפייה בשינויים
npm run watch

# בדיקות
npm test
```

## אריזה להפצה

```bash
npm install -g vsce
vsce package
```

## רישיון

MIT