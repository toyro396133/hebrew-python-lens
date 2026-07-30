/**
 * Hebrew Python Lens — Browser Translation Engine
 * Pure-JS, no Node.js dependencies
 */

export const hebrewMap: Record<string, Record<string, string>> = {
  python_keywords: {
    if: "אם", else: "אחרת", elif: "או_אם", for: "עבור",
    while: "בזמן_ש", def: "הגדר", class: "מחלקה", return: "החזר",
    import: "ייבא", from: "מ", as: "כ", pass: "דלג",
    break: "שבור", continue: "המשך", try: "נסה", except: "תפוס",
    finally: "לבסוף", raise: "זרוק", with: "עם", lambda: "למדא",
    yield: "תן", global: "גלובלי", nonlocal: "לא_מקומי",
    assert: "ודא", del: "מחק", in: "ב", is: "הוא", not: "לא",
    and: "וגם", or: "או", True: "אמת", False: "שקר", None: "ריק",
    async: "אסינכרוני", await: "חכה", match: "התאם", case: "מקרה",
  },
  builtin_functions: {
    print: "הדפס", len: "אורך", range: "טווח", input: "קלט",
    int: "מספר_שלם", float: "מספר_צף", str: "מחרוזת", list: "רשימה",
    dict: "מילון", set: "קבוצה", tuple: "זוג", bool: "בוליאני",
    type: "סוג", isinstance: "האם_מופע", issubclass: "האם_תת_מחלקה",
    open: "פתח", close: "סגור", read: "קרא", write: "כתוב",
    append: "הוסף_לסוף", sort: "מיין", reverse: "הפוך",
    sum: "סכום", max: "מקסימום", min: "מינימום", abs: "ערך_מוחלט",
    round: "עגל", pow: "חישוב_חזקה", enumerate: "מנה",
    zip: "צמד", map: "מפה", filter: "סנן", reduce: "צמצם",
    all: "הכל", any: "כלשהו", help: "עזרה", dir: "תיקייה",
    id: "זהות", hash: "גיבוב", hex: "הקסדצימלי", oct: "אוקטלי",
    bin: "בינארי", chr: "תו", ord: "מספר_תו", format: "פורמט",
    slice: "חתוך", iter: "איטרטור", next: "הבא", object: "אובייקט",
    property: "מאפיין", super: "על", self: "עצמי",
  },
  operators: {
    "==": "שווה_ל", "!=": "לא_שווה_ל", "<": "קטן_מ", ">": "גדול_מ",
    "<=": "קטן_או_שווה_ל", ">=": "גדול_או_שווה_ל",
    "+": "פלוס", "-": "מינוס", "*": "כפול", "/": "חלק",
    "//": "חלק_שלם", "%": "שארית", "**": "חזקה",
    "=": "שווה", "+=": "פלוס_שווה", "-=": "מינוס_שווה",
    "*=": "כפול_שווה", "/=": "חלק_שווה", "%=": "שארית_שווה",
    "&": "וגם_ביטי", "|": "או_ביטי", "^": "אקס_אור_ביטי",
    "~": "לא_ביטי", "<<": "הזז_שמאלה", ">>": "הזז_ימינה",
    "not in": "לא_ב",
  },
}

export const moduleTranslations: Record<string, string> = {
  os: "מערכת_הפעלה", sys: "מערכת", re: "ביטוי_רגולרי",
  json: "ג'ייסון", datetime: "תאריך_שעה", math: "מתמטיקה",
  collections: "אוספים", itertools: "איטרטורים", functools: "כלי_פונקציות",
  pathlib: "נתיב", typing: "טיפוסים", logging: "תיעוד",
  random: "אקראי", statistics: "סטטיסטיקה", subprocess: "תהליכי_משנה",
  threading: "הברגות", unittest: "בדיקות_יחידה",
  time: "זמן", io: "קלט_פלט", hashlib: "ספריית_גיבוב",
  csv: "קובץ_CSV", sqlite3: "מסד_SQLite", http: "פרוטוקול_HTTP",
  urllib: "ספריית_URL", email: "דואר_אלקטרוני", socket: "שקע",
  html: "HTML", xml: "XML", base64: "בסיס_64", copy: "העתקה",
  pprint: "הדפסה_מסודרת", uuid: "מזהה_ייחודי", tempfile: "קובץ_זמני",
  glob: "התאמת_נתיבים", shutil: "כלי_מערכת", pickle: "כבישה",
  configparser: "מנתח_תצורה", enum: "מניה", fractions: "שברים",
  decimal: "מספר_עשרוני", calendar: "לוח_שנה",
}

export class Translator {
  private keywordToHebrew = new Map<string, string>()
  private hebrewToKeyword = new Map<string, string>()
  private moduleToHebrew = new Map<string, string>()
  private hebrewToModule = new Map<string, string>()

  constructor() {
    for (const [eng, heb] of Object.entries(hebrewMap.python_keywords)) {
      this.keywordToHebrew.set(eng, heb); this.hebrewToKeyword.set(heb, eng)
    }
    for (const [eng, heb] of Object.entries(hebrewMap.builtin_functions)) {
      this.keywordToHebrew.set(eng, heb); this.hebrewToKeyword.set(heb, eng)
    }
    for (const [eng, heb] of Object.entries(hebrewMap.operators)) {
      this.keywordToHebrew.set(eng, heb); this.hebrewToKeyword.set(heb, eng)
    }
    for (const [eng, heb] of Object.entries(moduleTranslations)) {
      this.moduleToHebrew.set(eng, heb); this.hebrewToModule.set(heb, eng)
    }
  }

  isModule(name: string): boolean { return this.moduleToHebrew.has(name) }
  translateKeyword(word: string): string | null { return this.keywordToHebrew.get(word) || null }
  reverseTranslate(hebrew: string): string | null { return this.hebrewToKeyword.get(hebrew) || null }
  translateModule(name: string): string | null { return this.moduleToHebrew.get(name) || null }
  reverseTranslateModule(hebrew: string): string | null { return this.hebrewToModule.get(hebrew) || null }

  /** Check if a position in code is inside a string or comment (simple line-based) */
  private isInsideStringOrComment(code: string, position: number): boolean {
    // Find the start of the current line
    const lineStart = code.lastIndexOf('\n', position - 1) + 1
    const line = code.substring(lineStart, position)
    
    // Check if there's a # before the position on this line (comment)
    // TODO: This false-positives for `#` inside strings like x = "#notacomment"
    // For a production demo, use tokenizer-based string detection
    if (line.includes('#')) return true
    
    // Check if we're inside quotes by scanning the line
    let inString = false
    let stringChar = ''
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '\\') { i++; continue } // Skip escaped chars
      if (ch === "'" || ch === '"') {
        if (!inString) {
          inString = true
          stringChar = ch
        } else if (ch === stringChar) {
          inString = false
        }
      }
    }
    return inString
  }

  /** Translate an entire code string to Hebrew display */
  translateCode(code: string): { hebrew: string; tokens: Array<{ from: number; to: number; hebrew: string; original: string }> } {
    const tokens: Array<{ from: number; to: number; hebrew: string; original: string }> = []
    const skippedRanges: Array<{ from: number; to: number }> = []

    // 1. Find module.function() calls
    const moduleCallRegex = /([a-zA-Z_]\w*)\.([a-zA-Z_]\w*(?:\.\w+)*)(?=\s*\()/g
    moduleCallRegex.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = moduleCallRegex.exec(code)) !== null) {
      const moduleName = m[1]
      if (this.isModule(moduleName) && !this.isInsideStringOrComment(code, m.index)) {
        const hebModule = this.translateModule(moduleName)
        if (hebModule) {
          tokens.push({ from: m.index, to: m.index + moduleName.length, hebrew: hebModule, original: moduleName })
          skippedRanges.push({ from: m.index, to: m.index + m[0].length })
        }
      }
    }

    // 2. Find keywords (skip if inside a module call or string/comment)
    const keywordRegex = /\b([a-zA-Z_]\w*)\b/g
    keywordRegex.lastIndex = 0
    while ((m = keywordRegex.exec(code)) !== null) {
      const word = m[1]
      const heb = this.translateKeyword(word)
      if (!heb) continue

      const pos = m.index
      const isSkipped = skippedRanges.some(r => pos >= r.from && pos < r.to)
      if (isSkipped || this.isInsideStringOrComment(code, pos)) continue

      tokens.push({ from: pos, to: pos + word.length, hebrew: heb, original: word })
    }

    // Apply replacements in reverse order
    tokens.sort((a, b) => b.from - a.from)
    let result = code
    for (const token of tokens) {
      result = result.substring(0, token.from) + token.hebrew + result.substring(token.to)
    }

    return { hebrew: result, tokens }
  }

  /** Translate Hebrew display back to English code */
  translateToEnglish(code: string): string {
    let result = code

    // 1. Reverse module calls
    for (const [heb, eng] of this.hebrewToModule.entries()) {
      const escaped = heb.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      result = result.replace(new RegExp(`(?<=^|[^\\w\\u0590-\\u05FF])${escaped}(?=[. \\t])`, 'g'), eng)
    }

    // 2. Reverse keywords
    for (const [heb, eng] of this.hebrewToKeyword.entries()) {
      const escaped = heb.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      result = result.replace(new RegExp(`(?<=^|[^\\w\\u0590-\\u05FF])${escaped}(?=$|[^\\w\\u0590-\\u05FF])`, 'gu'), eng)
    }

    return result
  }
}

export const translator = new Translator()
