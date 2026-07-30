# Hebrew Python Lens for JetBrains

פלאגין לסביבות JetBrains (PyCharm, IntelliJ IDEA, WebStorm וכו') המאפשר לכתוב קוד Python בעברית.

## תכונות

- תרגום אוטומטי של מילות מפתח ופונקציות מובנות לעברית
- תרגום בזמן אמת עם debouncing
- מצב תצוגה דו-כיווני (הקוד נשמר באנגלית, מוצג בעברית)
- פקודות לתרגום ידני של קבצים שלמים
- תמיכה בכל סביבות JetBrains התומכות ב-Python

## התקנה

1. הורד את הפלאגין מ-JetBrains Marketplace
2. או התקן מקובץ `.zip` מקומי

## שימוש

הפלאגין פועל אוטומטית בקבצי Python. להפעלה/כיבוי:

- השתמש בפקודה `Toggle Hebrew Python Lens` מהתפריט (Ctrl+Shift+H)
- או לחץ לחיצה ימנית בעורך ובחר את הפקודה מהתפריט

## פקודות

- `Toggle Hebrew Python Lens` - הפעלה/כיבוי של הפלאגין
- `Translate to Hebrew` - תרגום הקובץ הנוכחי לעברית
- `Translate to English` - תרגום הקובץ הנוכחי לאנגלית

## פיתוח

```bash
# בנייה
./gradlew build

# הרצת בדיקות
./gradlew test

# אריזה להפצה
./gradlew buildPlugin
```

## אריכיטקטורה

- `core/` - ספריית הליבה (מילון ומנתח AST)
- `editor/` - מנגנוני עריכה ותצוגה
- `actions/` - פקודות ופעולות משתמש

## דרישות מערכת

- IntelliJ Platform 2023.3 ומעלה
- Java 17 ומעלה
- תמיכה ב-Python

## רישיון

MIT