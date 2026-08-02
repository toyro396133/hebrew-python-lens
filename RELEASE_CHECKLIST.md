# 🚀 Release Checklist — Hebrew Python Lens

**קרא את הקובץ הזה לפני כל הפצה.** הוא מפרט את כל ה-placeholders במאגר
(היכן כל אחד הוחלף), אילו secrets יש להגדיר ב-GitHub, ומה לוודא לפני שחרור —
כדי שהשחרור לא יופץ עם publisher/מאגר בדויים.

> **כלל זהב:** לפני שחרור, הרץ:
>
> ```bash
> node scripts/check_placeholders.js
> ```
>
> הסקריפט סורק את כל הקבצים המעקבים ומדפיס דוח של כל placeholder שנותר.
> אם הוא יוצא עם סטטוס שגיאה — **אל תשחרר** עד שהכל מוחלף.
>
> **הסקריפט הוא המקור הסמכותי** — מספרי השורות להלן עלולים לזוז עם עריכות
> ועיצוב מחדש; בדוק תמיד את המיקום המדויק לפי הפלט של הסקריפט.

---

## 1. Placeholders — ✅ הושלם (מולאו ב-2026-08-02)

כל ה-placeholders הוחלפו בערכים האמיתיים:

- **publisher**: `hebrewpythonlens`
- **owner (GitHub)**: `toyro396133`
- **author**: `Hebrew Python Lens`
- **email**: `contact@hebrewpythonlens.com`
- **דומיין Vercel**: `https://hebrew-python-lens.vercel.app` (אומת — תואם לשם הפרויקט)

> ✅ **config.ts במעקב git:** `packages/web/src/config.ts` הוא מקור האמת של
> ערכי ה-publisher/REPO באתר, והוא כבר נוסף למעקב (4 קבצים מייבאים אותו:
> `App.tsx`, `Hero.tsx`, `ReleasesDashboard.tsx`, `releases.ts`). אם הוא מופיע
> פעם נוספת כ-untracked — הוסף אותו מיד (`git add packages/web/src/config.ts`),
> אחרת ה-web build ב-CI ייכשל ב-checkout נקי.

> אם תשנה בעתיד את שם ה-publisher/מאגר, עדכן את הערכים להלן והרץ שוב את
> `node scripts/check_placeholders.js`.

### 1.1 `PUBLISHER` — מזהה ה-publisher

| קובץ | שורה | ערך נוכחי | סטטוס |
| -------------------------------- | ---- | -------------------------------------------- | ----- || `packages/web/src/config.ts` | 14 | `hebrewpythonlens` | ✅ |
| `extensions/vscode/package.json` | 6 | `hebrewpythonlens` | ✅ |
| `TUTORIAL.md` | 20 | `hebrewpythonlens.hebrew-python-lens-vscode` | ✅ |

> **חשוב:** `EXTENSION_ID` באתר (config.ts), קישורי ה-Marketplace/Open VSX
> וה-VS Code Dev URL נגזרים אוטומטית מ-`PUBLISHER` — שני הקבצים
> (config.ts + vscode/package.json) חייבים להישאר שווים.

### 1.2 `REPO` / `owner` — כתובת המאגר ב-GitHub

| קובץ | שורה | ערך נוכחי | סטטוס |
| ------------------------------------------------------------- | ------- | ------------------------------------------------------- | ----- || `packages/web/src/config.ts` | 15 | `https://github.com/toyro396133/hebrew-python-lens` | ✅ |
| `package.json` | 37 | `https://github.com/toyro396133/hebrew-python-lens.git` | ✅ |
| `package.json` | 47 | `Hebrew Python Lens` | ✅ |
| `packages/core/package.json` | 20 | `Hebrew Python Lens` | ✅ |
| `CHANGELOG.md` | 61–63 | `toyro396133` בקישורי ה-compare/tag | ✅ |
| `extensions/neovim/README.md` | 19, 34 | `toyro396133/hebrew-python-lens` | ✅ |
| `TUTORIAL.md` | 43, 240 | `toyro396133/hebrew-python-lens` | ✅ |
| `extensions/jetbrains/src/main/resources/META-INF/plugin.xml` | 4 | `https://github.com/toyro396133/hebrew-python-lens` | ✅ |
| `extensions/jetbrains/src/main/resources/META-INF/plugin.xml` | 4 | `contact@hebrewpythonlens.com` | ✅ |

### 1.3 דומיין האתר (Vercel) — אומת

| קובץ                             | שורה | ערך נוכחי                                                    | סטטוס |
| -------------------------------- | ---- | ------------------------------------------------------------ | ----- |
| `.github/workflows/release.yml`  | 199  | `url: https://hebrew-python-lens.vercel.app`                 | ✅    |
| `.github/workflows/release.yml`  | 274  | `echo "- **Web**: https://hebrew-python-lens.vercel.app"`    | ✅    |
| `packages/web/public/robots.txt` | 9    | `Sitemap: https://hebrew-python-lens.vercel.app/sitemap.xml` | ✅    |

---

## 2. Secrets שיש להגדיר ב-GitHub (Settings → Secrets and variables → Actions)

| Secret                        | איפה משמש                          | תיאור                                                                                |
| ----------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------ |
| `NPM_TOKEN`                   | `release.yml` (npm publish)        | token עם הרשאת publish לחבילת `@hebrew-python-lens/core`                             |
| `OVSX_TOKEN`                  | `release.yml` (Open VSX)           | token מ-[open-vsx.org](https://open-vsx.org)                                         |
| `AZURE_CLIENT_ID`             | `release.yml` (vsce via Entra ID)  | Service Principal (Entra ID) ל-Marketplace                                           |
| `AZURE_TENANT_ID`             | `release.yml`                      | Tenant של ה-Service Principal                                                        |
| `AZURE_SUBSCRIPTION_ID`       | `release.yml`                      | Subscription של ה-Service Principal                                                  |
| `VERCEL_TOKEN`                | `release.yml` (Vercel deploy)      | Personal Access Token מ-Vercel                                                       |
| `VERCEL_ORG_ID`               | `release.yml`                      | Organization ID של ה-Vercel project                                                  |
| `VERCEL_PROJECT_ID`           | `release.yml`                      | Project ID של ה-Vercel project                                                       |
| `JETBRAINS_MARKETPLACE_TOKEN` | `release.yml`/`cd.yml` (JetBrains) | token מפרסום ב-JetBrains Marketplace                                                 |
| `VSCE_PAT`                    | `cd.yml` (vsce publish, legacy)    | PAT פרסום ל-Marketplace — נדרש רק אם משתמשים בתהליך `cd.yml` ה-legacy במקום Entra ID |
| `CERTIFICATE_CHAIN`           | `cd.yml` (חתימת פלאגין)            | שרשרת האישורים לחתימה                                                                |
| `PRIVATE_KEY`                 | `cd.yml`                           | מפתח פרטי לחתימה                                                                     |
| `PRIVATE_KEY_PASSWORD`        | `cd.yml`                           | סיסמת המפתח                                                                          |

---

## 3. סדר פעולות לפני ההפצה

1. **ודא** שה-placeholders מולאו (הריצו):
   ```bash
   node scripts/check_placeholders.js
   ```
2. **ודא** שכל ה-secrets מ-Section 2 מוגדרים ב-GitHub Actions secrets.
3. **ודא** ש-`packages/web/src/config.ts` במעקב git (`git add` + commit).
4. **בדוק** שה-branch של ה-workflows (`.github/workflows/*.yml`) ו-`baseBranch`
   ב-`.changeset/config.json` תואמים ל-default branch של ה-GitHub repo (`main`).
5. **ודא** שליבת `@hebrew-python-lens/core` נבנתה (`pnpm build`) לפני פרסום.
6. **הרץ** את הוולידציה המלאה: `pnpm test`, `npx turbo run build`,
   ובדיקות ה-E2E של ה-web (`npx playwright test` ב-`packages/web`).
7. **אשר** שה-CHANGELOG מנוהל דרך Changesets בלבד (אין עריכות ידניות של
   `[Unreleased]` — ראה [`.changeset/README.md`](.changeset/README.md)).
8. פרסם! 🎉

---

## 4. אימות אוטומטי ב-CI

התהליך `release.yml` כולל צעד guard שמריץ `node scripts/check_placeholders.js`
לפני הפרסום — אם נותרו placeholders, השחרור ייכשל עם הודעה ברורה
(ראה `.github/workflows/release.yml`, שלב "Check for remaining placeholders").
