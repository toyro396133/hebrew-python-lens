# Changelog

כל השינויים המשמעותיים לפרויקט יתועדו בקובץ זה.

הפורמט מבוסס על [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
והפרויקט עוקב אחר [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

> ניהול ה-changelog מתבצע דרך **Changesets**: כל שינוי חדש מתועד בקובץ
> `.changeset/*.md`, ובעת השחרור `pnpm changeset:version` (בתהליך `release.yml`)
> מעדכן את הגרסאות, כותב את סקשן ה-changelog של החבילה ומסיר את קבצי
> ה-changeset שנצרכו — באופן אוטומטי וללא עריכות ידניות.
> לכן, אין לכתוב כאן ערכי `[Unreleased]` ידניים — הם יופיעו אוטומטית
> בקובצי ה-`CHANGELOG.md` של החבילות עם השחרור.

### שינויים ממתינים (מנוהלים ב-Changesets)

- ראה את קבצי `.changeset/*.md` הפעילים לתיאור השינויים הצפויים
- להוספת שינוי חדש לרשימה: `pnpm changeset`

## [1.0.0] - 2026-07-30

### תכונות חדשות

- שחרור ראשוני של Hebrew Python Lens
- ספריית ליבה עם מילון מלא של מילות מפתח ב-Python
- AST Parser לזיהוי מדויק של מילות מפתח לעומת מחרוזות והערות
- מנגנון תרגום בזמן אמת עם debouncing
- הרחבה מלאה ל-VS Code עם תמיכה ב-TextEditorDecorationType
- פלאגין מלא ל-JetBrains (PyCharm, IntelliJ IDEA) עם InlayModel
- פלאגין מלא ל-Neovim עם extmarks ו-virtual text
- ניהול גרסאות עם monorepo ו-pnpm workspaces
- CI/CD אוטומטי עם GitHub Actions
- תיעוד מלא בעברית
- מערכת ניהול מילון גמישה עם תמיכה בתרגומים חלופיים
- קובץ הגדרות מקומי (.hebrewlensrc) להתאמה אישית ברמת פרויקט

### תמיכה

- Python 3.8 ומעלה
- VS Code 1.85 ומעלה
- JetBrains 2023.3 ומעלה
- Neovim 0.8 ומעלה

### מילון

- 39 מילות מפתח של Python
- 43 פונקציות מובנות
- 24 אופרטורים
- תמיכה בתרגומים חלופיים למילים שנויות במחלוקת

## [0.1.0] - 2026-07-15

### תכונות חדשות

- גרסת הדגמה ראשונית
- מילון בסיסי של מילות מפתח
- הוכחת התכלית של המושג

[Unreleased]: https://github.com/toyro396133/hebrew-python-lens/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/toyro396133/hebrew-python-lens/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/toyro396133/hebrew-python-lens/releases/tag/v0.1.0
