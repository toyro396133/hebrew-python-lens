# Hebrew Python Lens — מדריך שימוש 📖

## 🎯 מה זה?

Hebrew Python Lens היא שכבת תצוגה דו-כיוונית:

- **אתה רואה** — Python בעברית (`אם`, `עבור`, `הדפס`)
- **הדיסק שומר** — Python באנגלית תקנית (`if`, `for`, `print`)
- **Git מראה** — אנגלית בלבד. הצוות לא צריך לדעת עברית.

---

## 📥 התקנה

### VS Code (דסקטופ)

```bash
# Marketplace → חפש "Hebrew Python Lens" → Install
# או משורת הפקודה:
code --install-extension hebrewpythonlens.hebrew-python-lens-vscode
```

### VS Code for the Web (vscode.dev / github.dev)

1. פתח [vscode.dev](https://vscode.dev)
2. לחץ על סמל ההרחבות (Extensions) בצד שמאל
3. חפש "Hebrew Python Lens"
4. לחץ Install
5. פתח קובץ `.py` והתחל להקליד בעברית!

> **💡 טיפ**: ההרחבה עובדת גם ב-[github.dev](https://github.dev) וב-[Codespaces](https://github.com/features/codespaces) — אין צורך בהתקנה נפרדת.

### JetBrains (PyCharm)

```bash
# Settings → Plugins → Marketplace → חפש "Hebrew Python Lens"
```

### Neovim

```lua
-- עם lazy.nvim:
{ 'toyro396133/hebrew-python-lens', dir = 'extensions/neovim' }
```

---

## 🚀 שימוש בסיסי

### 1. הקלדה חיה (Live Typing)

פשוט **תתחיל להקליד בעברית** והמערכת תחליף אוטומטית:

```
אתה מקליד:     אם True:
המערכת שומרת:  if True:
אתה רואה:      if ← אם True:
```

**חשוב**: הקש **רווח**, **נקודתיים** או **סוגר** אחרי המילה העברית — זה הטריגר להחלפה.

### 2. מצב הפעלה/כיבוי

- לחץ `Ctrl+Alt+H` (Windows/Linux) או `Cmd+Alt+H` (Mac)
- או: Command Palette → `Toggle Hebrew Python Lens`
- או: קליק ימני על קובץ Python → `Toggle Hebrew Python Lens`

### 3. תרגום קובץ שלם

**מאנגלית לעברית** (לתצוגה בלבד):

- Command Palette → `Translate Current File to Hebrew`
- יוצר קובץ חדש לא-שמור עם הקוד בעברית

**מעברית לאנגלית** (לשמירה/שיתוף):

- Command Palette → `Translate Current File to English`
- יוצר קובץ חדש לא-שמור עם הקוד באנגלית תקנית

### 4. הצצה על המקור (Hover)

רחף עם העכבר מעל מילה בעברית → תראה את התרגום לאנגלית:

```
אם   ←→   if
הדפס ←→   print
```

### 5. InlayHint (הצגה בשורה)

ליד כל מילת מפתח תופיע ההקבלה בעברית:

```
if ← אם   True ← אמת
```

---

## 🔧 תצורה מתקדמת

### קובץ .hebrewlensrc

צור קובץ `.hebrewlensrc` בשורש הפרויקט שלך:

```json
{
  "customTranslations": {
    "python_keywords": {
      "print": "הדפס_למסך"
    }
  },
  "ignoredKeywords": ["lambda"],
  "showOriginalOnHover": true
}
```

### הגדרות VS Code

| הגדרה                                  | ברירת מחדל | תיאור                |
| -------------------------------------- | ---------- | -------------------- |
| `hebrewPythonLens.enabled`             | `true`     | הפעלה/כיבוי          |
| `hebrewPythonLens.debounceDelay`       | `300`      | השהיה בתרגום (ms)    |
| `hebrewPythonLens.showOriginalOnHover` | `true`     | הצגת אנגלית על hover |

---

## 📐 דוגמאות קוד

### תנאים

```python
# מה שאתה רואה:
אם True:
    הדפס("שלום")
אחרת:
    הדפס("להתראות")

# מה שנשמר בדיסק:
if True:
    print("שלום")
else:
    print("להתראות")
```

### לולאות

```python
# מה שאתה רואה:
עבור i בטווח(10):
    הדפס(i)

# מה שנשמר בדיסק:
for i in range(10):
    print(i)
```

### פונקציות

```python
# מה שאתה רואה:
הגדר חיבור(א, ב):
    החזר א + ב

הדפס(חיבור(3, 4))

# מה שנשמר בדיסק:
def add(a, b):
    return a + b

print(add(3, 4))
```

### מודולים

```python
# מה שאתה רואה:
ייבא מערכת_הפעלה
מערכת_הפעלה.רשום_תיקיות(".")

# מה שנשמר בדיסק:
import os
os.listdir(".")
```

---

## 🧪 איך לבדוק שהכל עובד

### בדיקה מהירה

1. פתח קובץ Python חדש
2. הקלד `אם` + רווח
3. האם `אם` הפך ל-`if`? ✅
4. האם אתה רואה `if ← אם` ליד הקוד? ✅

### בדיקת vscode.dev

1. פתח [vscode.dev](https://vscode.dev)
2. צור קובץ `test.py`
3. אמת שההרחבה נטענה (חפש בתחתית החלון או ב-Extensions)
4. הקלד `הדפס("test")` ← אמור להפוך ל-`print("test")` ✅

### בדיקת Hover

1. רחף מעל `אם` ← תראה "if" ב-tooltip ✅
2. רחף מעל `הדפס` ← תראה "print" ב-tooltip ✅

---

## 🎥 סרטון הדרכה

_🎬 סרטון הדרכה קצר (2 דקות) יוצר בקרוב!_

בינתיים, הנה השלבים המהירים:

1. התקן את ההרחבה
2. פתח קובץ Python
3. הקלד `אם` + רווח → צפה בקסם
4. נסה: `עבור`, `הדפס`, `אורך`, `טווח`
5. לחץ `Ctrl+Alt+H` לכיבוי/הדלקה

---

## ❓ שאלות נפוצות

**ש: האם הקוד באמת נשמר כאנגלית?**
ת: כן! מה שנשמר בדיסק הוא Python תקני לחלוטין. ה-Git history מראה רק אנגלית.

**ש: האם ההרחבה עובדת עם כל ספריות Python?**
ת: כן. מילות המפתח והפונקציות המובנות מתורגמות. שמות משתנים, מחרוזות והערות לא מושפעים.

**ש: מה אם אני רוצה לראות את הקוד האנגלי?**
ת: לחץ `Ctrl+Alt+H` לכיבוי זמני, או רחף מעל מילה עברית לראות את המקבילה האנגלית.

**ש: האם אפשר להתאים אישית תרגומים?**
ת: כן! צור קובץ `.hebrewlensrc` בפרויקט עם תרגומים מותאמים.

---

> 💡 **מצאת באג? יש רעיון לשיפור?** פתח Issue ב-[GitHub](https://github.com/toyro396133/hebrew-python-lens)

> 📦 **רוצה לפרסם גרסה?** עקוב אחרי [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) — כל ה-placeholders וה-secrets הדרושים לפני הפצה.
