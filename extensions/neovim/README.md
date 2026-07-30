# Hebrew Python Lens for Neovim

פלאגין ל-Neovim המאפשר לכתוב קוד Python בעברית.

## תכונות

- תרגום אוטומטי של מילות מפתח ופונקציות מובנות לעברית
- תרגום בזמן אמת עם debouncing
- מצב תצוגה דו-כיווני (הקוד נשמר באנגלית, מוצג בעברית)
- פקודות לתרגום ידני של קבצים שלמים
- שימוש ב-extmarks ו-virtual text של Neovim

## התקנה

### עם packer.nvim

```lua
use {
  'yourusername/hebrew-python-lens',
  config = function()
    require('hebrew_python_lens').setup({
      enabled = true,
      debounce_delay = 300,
      show_original_on_hover = true,
    })
  end
}
```

### עם lazy.nvim

```lua
{
  'yourusername/hebrew-python-lens',
  config = function()
    require('hebrew_python_lens').setup({
      enabled = true,
      debounce_delay = 300,
      show_original_on_hover = true,
    })
  end
}
```

### התקנה ידנית

1. העתק את הקובץ `plugin/hebrew_python_lens.lua` לתיקייה `~/.config/nvim/plugin/`
2. הוסף את ההגדרות הרצויות ל-`init.lua`

## שימוש

הפלאגין פועל אוטומטית בקבצי Python. להפעלה/כיבוי:

```vim
:HebrewPythonLensToggle
```

### פקודות

- `:HebrewPythonLensToggle` - הפעלה/כיבוי של הפלאגין
- `:HebrewPythonLensTranslateToHebrew` - תרגום הקובץ הנוכחי לעברית
- `:HebrewPythonLensTranslateToEnglish` - תרגום הקובץ הנוכחי לאנגלית

## הגדרות

```lua
require('hebrew_python_lens').setup({
  enabled = true,              -- הפעלה/כיבוי של הפלאגין
  debounce_delay = 300,       -- זמן המתנה לתרגום במילישניות
  show_original_on_hover = true, -- הצגת הקוד המקורי באנגלית על hover
})
```

## דרישות מערכת

- Neovim 0.8 ומעלה
- Lua support

## פיתוח

לבדיקות ופיתוח:

```bash
# העתק את הפלאגין לתיקיית ה-plugins שלך
# טען מחדש את Neovim
:source ~/.config/nvim/init.lua
```

## אריכיטקטורה

- מילון מילים מלא בעברית ואנגלית
- AST Parser פשוט לזיהוי מילות מפתח
- Debounced translation לביצועים טובים יותר
- Extmarks לתצוגה וירטואלית

## רישיון

MIT