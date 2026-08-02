# תרומה לפרויקט Hebrew Python Lens

תודה על העניין שלך לתרום לפרויקט Hebrew Python Lens! 🎉

## איך להתחיל

### דרישות מוקדמות

- Node.js 18 ומעלה
- pnpm 8 ומעלה
- Java 17 (לפיתוח הפלאגין ל-JetBrains)
- Git

### התקנת הסביבה המקומית

1. Fork את המאגר ו-clone אותו למחשב שלך
2. עבור לתיקיית הפרויקט
3. התקן את התלויות:

```bash
pnpm install
```

4. בנה את הפרויקט:

```bash
pnpm build
```

## מבנה הפרויקט

```
hebrew-python-lens/
├── packages/
│   └── core/               # ספריית הליבה (מילון ולוגיקה)
├── extensions/
│   ├── vscode/             # הרחבה ל-VS Code
│   ├── jetbrains/          # פלאגין ל-JetBrains
│   └── neovim/             # פלאגין ל-Neovim
├── .github/
│   └── workflows/          # פעולות אוטומטיות (CI/CD)
└── scripts/                # סקריפטים לפיתוח
```

## פיתוח

### פיתוח ספריית הליבה

```bash
# עבור לתיקיית הליבה
cd packages/core

# בנייה
pnpm build

# הרצת בדיקות
pnpm test

# צפייה בשינויים
pnpm watch
```

### פיתוח הרחבת VS Code

```bash
# עבור לתיקיית ההרחבה
cd extensions/vscode

# בנייה
pnpm compile

# צפייה בשינויים
pnpm watch

# הרצת ההרחבה ב-Debug Mode
# פתח את VS Code, לחץ על F5 ובחר "Run Extension"
```

### פיתוח פלאגין JetBrains

```bash
# עבור לתיקיית הפלאגין
cd extensions/jetbrains

# בנייה
./gradlew build

# הרצת בדיקות
./gradlew test

# הרצת בסביבת פיתוח
./gradlew runIde
```

### פיתוח פלאגין Neovim

```bash
# העתק את הקובץ העדכני לתיקיית ה-plugins של Neovim
cp extensions/neovim/plugin/hebrew_python_lens.lua ~/.config/nvim/plugin/

# טען מחדש את Neovim
nvim
```

## הוספת מילים חדשות למילון

### שלב 1: עדכון קובץ המילון

ערוך את הקובץ `packages/core/src/hebrew_map.json`:

```json
{
  "python_keywords": {
    "new_keyword": "תרגום_חדש"
  },
  "builtin_functions": {
    "new_function": "תרגום_חדש"
  },
  "operators": {
    "new_operator": "תרגום_חדש"
  }
}
```

### שלב 2: עדכון הפלאגין JetBrains

העתק את הקובץ המעודכן לתיקיית המשאבים:

```bash
cp packages/core/src/hebrew_map.json extensions/jetbrains/src/main/resources/hebrew_map.json
```

### שלב 3: ולידציה

הרץ את סקריפט הוולידציה:

```bash
node scripts/validate_dictionary.js
```

### שלב 4: בדיקה

```bash
# בדוק את התרגום בכל ההרחבות
pnpm test
```

## בדיקות

### בדיקות ספריית הליבה

```bash
pnpm --filter @hebrew-python-lens/core test
```

### בדיקות הרחבת VS Code

```bash
cd extensions/vscode
pnpm test
```

### בדיקות פלאגין JetBrains

```bash
cd extensions/jetbrains
./gradlew test
```

### בדיקות מלאות

```bash
pnpm test
```

## קוד וסטייל

- השתמש ב-TypeScript לכל הקוד החדש
- השתמש ב-Kotlin לפלאגין JetBrains
- השתמש ב-Lua לפלאגין Neovim
- השתמש ב-ESLint ו-Prettier לפורמטינג
- השתמש ב-EditorConfig לקונסיסטנטיות

## תהליך ה-Pull Request

1. Fork את המאגר
2. צור branch חדש: `git checkout -b feature/my-new-feature`
3. בצע את השינויים
4. הרץ את הבדיקות: `pnpm test`
5. הוסף קובץ changeset (ראה להלן)
6. Commit את השינויים: `git commit -m 'Add some feature'`
7. Push ל-branch: `git push origin feature/my-new-feature`
8. פתח Pull Request

### הוספת changeset (חובה לכל PR שמשנה חבילה)

הפרויקט משתמש ב-Changesets לניהול גרסאות ושחרורים אוטומטיים. כל PR שמשנה
חבילה (`packages/*`) חייב לכלול קובץ changeset — אחרת ה-CI ייכשל
(`pnpm changeset status --since=origin/main`).

```bash
pnpm changeset
```

בחר את גודל השינוי (`patch` לתיקון באג, `minor` לתכונה חדשה, `major` לשבירת
תאימות) ותאר את השינוי — התיאור יופיע אוטומטית ב-CHANGELOG בעת השחרור.

**חשוב:** אין לערוך ידנית את סקשן ה-`[Unreleased]` ב-CHANGELOG — הערכים נוצרים
אוטומטית מה-changesets בתהליך השחרור (`pnpm changeset:version`), וכתיבה ידנית
תיצור כפילויות.

### תהליך השחרור (אוטומטי)

ברגע שה-PR ממוזג ל-main, תהליך `release.yml` מבצע אוטומטית:

1. `pnpm changeset:version` — עדכון גרסאות, כתיבת CHANGELOG ומחיקת קבצי
   ה-changeset שנצרכו, כולל סנכרון ה-lockfile.
2. פתיחת PR בשם "chore(release): version packages" עם השינויים.
3. לאחר מיזוגו — פרסום `@hebrew-python-lens/core` ל-npm, הרחבת VS Code
   ל-Marketplace/Open VSX, אריזת ה-.vsix/פלאגין JetBrains, ושחרור GitHub עם
   הקבצים.

פרטים נוספים: [`.changeset/README.md`](.changeset/README.md).

## דיווח באגים

לפני דיווח באג, אנא:

1. חפש אם הבאג כבר דווח
2. בדוק אם הבאג קיים בגרסה העדכנית
3. צור דיווח עם:
   - תיאור מפורט של הבאג
   - שלבים לשחזור
   - סביבת הפיתוח (מערכת הפעלה, גרסת IDE, גרסת Python)
   - לוגים רלוונטיים

## הצעת תכונות חדשות

אנחנו מקבלים בשמחה הצעות לתכונות חדשות! אנא:

1. פתח issue ותאר את התכונה המבוקשת
2. הסבר למה התכונה חשובה
3. תאר איך התכונה צריכה לעבוד
4. אם אתה יכול לממש אותה בעצמך, זה יהיה מעולה!

## תיעוד

אם אתה מוסיף תכונה חדשה, אנא עדכן את התיעוד:

- עדכן את ה-README הראשי
- הוסף הערות לקוד במקומות המתאימים
- עדכן את קובצי ה-README של ההרחבות

## רישיון

על ידי תרומה לפרויקט, אתה מסכים שהתרומה שלך תהיה תחת רישיון MIT.

## לפני הפצה

לפני כל שחרור, קרא את [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) — הוא מפרט
את כל ה-placeholders הנותרים, ה-secrets שיש להגדיר ב-GitHub, וצעדי הוולידציה
הנדרשים. הריצו גם `node scripts/check_placeholders.js` לוודא שלא נותרו
placeholders.

## קהילה

- הצטרף לדיונים ב-GitHub Issues
- שתף אותנו בפידבק ורעיונות
- עזור למשתמשים אחרים ב-issues

## קישורים חשובים

- [דוקומנטציה ראשית](README.md)
- [מדריך התקנה](#התקנת-הסביבה-המקומית)
- [מדריך פיתוח](#פיתוח)

---

תודה על התרומה שלך! 🙏
