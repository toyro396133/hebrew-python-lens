# Hebrew Python Lens

שכבת תצוגה דו-כיוונית בעברית לכתיבת קוד Python

## החזון

הפרויקט מאפשר לדוברי עברית לכתוב קוד Python בשפה האם שלהם, מבלי לשבור את הסטנדרטים הבינלאומיים של עולם התוכנה.

**איך זה עובד:**
- **על הדיסק וב-Git:** הקוד נשמר כ-Python תקני, נקי ובאנגלית 100%
- **על המסך (ב-IDE):** המתכנת רואה, קורא וכותב את מילות המפתח בעברית מלאה
- **בזמן הקלדה:** העורך מתרגם בלייב את המילים בעברית לאנגלית בקובץ הפיזי, ומלביש עליהן מיידית ציפוי ויזואלי בעברית

## ארכיטקטורה

```
┌────────────────────────────────────────────────────────────────────────┐
│                        פרויקט HEBREW PYTHON LENS                       │
│                                                                        │
│  ┌────────────────────┐   ┌────────────────────┐   ┌─────────────────┐ │
│  │     Core Logic     │   │   IDE Extensions   │   │ Automation & CI │ │
│  │ (מילון & AST Parser)│   │(VS Code, JetBrains)│   │ (GitHub Actions)│ │
│  └─────────┬──────────┘   └─────────┬──────────┘   └────────┬────────┘ │
└────────────┼────────────────────────┼───────────────────────┼──────────┘
             ▼                        ▼                       ▼
      [npm / PyPI Core]       [Marketplaces]         [Auto Release]
```

## מבנה הפרויקט

```
hebrew-python-lens/
├── packages/
│   └── core/               # ספריית הליבה (מילון ולוגיקה)
├── extensions/
│   ├── vscode/             # קוד המקור של ההרחבה ל-VS Code
│   ├── jetbrains/          # קוד המקור של הפלאגין ל-PyCharm
│   └── neovim/             # קוד המקור ל-Neovim
├── .github/
│   └── workflows/          # פעולות אוטומטיות (CI/CD)
└── README.md
```

## רכיבי הפרויקט

### 1. Core Library (packages/core)
- מילון מילות מפתח מורחב (עברית ↔ אנגלית)
- AST Parser לזיהוי מדויק של מילות מפתח לעומת מחרוזות והערות
- מנגנון תרגום בזמן אמת (Debounced Parser)

### 2. IDE Extensions
- **VS Code:** שימוש ב-`TextEditorDecorationType` ו-`InlayHintsProvider`
- **JetBrains:** Plugin ב-Kotlin עם `InlayModel` ו-`FoldRegion`
- **Neovim:** Plugin ב-Lua עם `extmarks` ו-`virtual text`

### 3. CI/CD
- בדיקות איכות אוטומטיות בכל Pull Request
- הפצה אוטומטית ל-marketplaces בכל Release

## תרומה

למידע מלא על איך לתרום לפרויקט, ראו את הקובץ [CONTRIBUTING.md](CONTRIBUTING.md)

## רישיון

MIT License