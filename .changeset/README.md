# Changesets — ניהול גרסאות אוטומטי

מאגר זה משתמש ב-[Changesets](https://github.com/changesets/changesets) לניהול
גרסאות ושחרורים אוטומטי בכל מונוריפו (core + web + הרחבות).

## כיצד זה עובד

1. **כתיבת שינוי** — כל PR שמשנה חבילה (בעיקר `packages/*`) צריך לכלול קובץ
   changeset חדש תחת `.changeset/`:

   ```bash
   pnpm changeset
   ```

   הקובץ מציין את החבילות המושפעות ואת גודל השינוי (`patch` / `minor` / `major`),
   יחד עם תיאור השינוי שיופיע ב-changelog.

2. **מיזוג ל-main** — ברגע שה-PR ממוזג, התהליך `release.yml` (GitHub Actions)
   מריץ אוטומטית:

   ```bash
   pnpm changeset:version    # = pnpm changeset version && pnpm install
   ```

   שלב זה:
   - מעדכן את הגרסאות ב-`package.json` לפי ה-changesets (בהתאם להגדרת `fixed`
     ב-`.changeset/config.json`, core ו-web מתעדכנים יחד).
   - כותב/מעדכן את קבצי ה-`CHANGELOG.md` של החבילות עם הערכים המתוארים.
   - **מוחק את קבצי ה-changeset שנצרכו** (`.changeset/*.md`).
   - מסנכרן את `pnpm-lock.yaml` כך שסקשן ה-version לעולם לא משחרר lockfile מיושן.

   התוצאה נדחפת כ-PR בשם **"chore(release): version packages"**.

3. **פרסום** — לאחר מיזוג PR הגרסאות, אותו תהליך מפרסם:

   ```bash
   pnpm changeset:publish    # = pnpm --filter @hebrew-python-lens/core publish
   ```

   רק `@hebrew-python-lens/core` מתפרסם ל-npm. חבילת ה-web היא `private`,
   והרחבת VS Code מתפרסמת ל-Marketplace דרך `vsce` (ולא ל-npm).

## כללים חשובים

- **אין לכתוב ערכי `[Unreleased]` ידניים** ב-`CHANGELOG.md` של החבילות או בזה
  הראשי — ה-changelog נוצר אוטומטית מה-changesets. כתיבה ידנית תיצור כפילויות
  עם מה ש-`pnpm changeset version` יפיק.
- שמות קבצים אקראיים (כמו `brave-editors-walk.md`) נוצרים על ידי
  `pnpm changeset` — אין צורך לשנות אותם.
- שינוי ללא changeset ייכשל ב-CI: העבודה `changeset` ב-`ci.yml` מריצה
  `pnpm changeset status --since=origin/main`.

## סקריפטים שימושיים

| פקודה                    | פעולה                                                            |
| ------------------------ | ---------------------------------------------------------------- |
| `pnpm changeset`         | יצירת קובץ changeset חדש (אינטראקטיבי)                           |
| `pnpm changeset:version` | יישום ה-changesets: גרסאות + changelogs + מחיקת קבצים + lockfile |
| `pnpm changeset:publish` | פרסום `@hebrew-python-lens/core` ל-npm                           |
| `pnpm changeset status`  | בדיקת תקינות ה-changesets (משמש את ה-CI)                         |

לתיעוד המלא של Changesets ראה
[את המאגר הרשמי](https://github.com/changesets/changesets).
