/**
 * Typeshed Module Generator
 * ==========================
 * 
 * חולץ אוטומטית את כל שמות המודולים, הפונקציות, המחלקות והחריגים
 * מספריית התקני TypeShed של Python, ומייצר קבצי module_translations.json
 * ו-api_morphemes.json מעודכנים.
 * 
 * שימוש:
 *   node scripts/generate-modules.mjs [--typeshed-path <path>]
 * 
 * דרישות:
 *   - git clone https://github.com/python/typeshed (ברירת מחדל: ./typeshed)
 *   - Node.js 18+
 * 
 * המילון המופק כולל:
 *   - תרגום אוטומטי של שמות מודולים לפי מורפמות
 *   - רשימה מלאה של APIs לכל מודול
 *   - מילות מפתח שמורות (לא מתורגמות)
 */

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'fs'
import { join, dirname, relative } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = join(__dirname, '..')

// ═══════════════════════════════════════════════
//  Configuration
// ═══════════════════════════════════════════════

const args = process.argv.slice(2)
const typeshedIndex = args.indexOf('--typeshed-path')
const TYPESHED_PATH = typeshedIndex !== -1
  ? args[typeshedIndex + 1]
  : join(ROOT, 'typeshed')

const CORE_SRC = join(ROOT, 'packages', 'core', 'src')
const MODULE_TRANSLATIONS_PATH = join(CORE_SRC, 'module_translations.json')
const API_MORPHEMES_PATH = join(CORE_SRC, 'api_morphemes.json')

// מילות מפתח שמורות ב-Python — לא לתרגם
const RESERVED_KEYWORDS = new Set([
  'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue',
  'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from',
  'global', 'if', 'import', 'in', 'is', 'lambda', 'match', 'nonlocal',
  'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
  'case', 'True', 'False', 'None', 'self', 'type',
])

// מילות מפתח מובנות — לא לפרק
const BUILTIN_FUNCTIONS = new Set([
  'print', 'len', 'range', 'input', 'int', 'float', 'str', 'list',
  'dict', 'set', 'tuple', 'bool', 'type', 'isinstance', 'issubclass',
  'open', 'close', 'read', 'write', 'append', 'sort', 'reverse',
  'sum', 'max', 'min', 'abs', 'round', 'pow', 'enumerate', 'zip',
  'map', 'filter', 'reduce', 'all', 'any', 'help', 'dir', 'id',
  'hash', 'hex', 'oct', 'bin', 'chr', 'ord', 'format', 'slice',
  'iter', 'next', 'object', 'property', 'super', 'hasattr',
  'getattr', 'setattr', 'delattr', 'vars', 'globals', 'locals',
  'repr', 'eval', 'exec', 'compile', '__import__', 'memoryview',
  'bytearray', 'bytes', 'callable', 'classmethod', 'staticmethod',
  'divmod', 'frozenset', 'reversed', 'sorted', 'breakpoint',
  'aiter', 'anext', 'ascii', 'repr',
])

// מודולים שכדאי לדלג עליהם
const SKIP_MODULES = new Set([
  'antigravity', 'this', 'turtle', 'tkinter', '__main__', '_*',
])

// ═══════════════════════════════════════════════
//  Verb and Noun roots for automatic translation
// ═══════════════════════════════════════════════

const VERB_ROOTS = {
  get: 'קבל', set: 'קבע', put: 'שים', post: 'שלח', send: 'שלח',
  list: 'רשום', find: 'מצא', search: 'חפש', create: 'צור',
  make: 'צור', build: 'בנה', generate: 'צור', produce: 'ייצר',
  delete: 'מחק', remove: 'הסר', clear: 'נקה', erase: 'מחק',
  update: 'עדכן', modify: 'שנה', change: 'שנה', edit: 'ערוך',
  add: 'הוסף', insert: 'הכנס', push: 'דחוף', pop: 'שלף',
  append: 'הוסף_לסוף', extend: 'הרחב',
  read: 'קרא', write: 'כתוב', load: 'טען', save: 'שמור',
  dump: 'זרוק', export: 'ייצא', import: 'ייבא',
  open: 'פתח', close: 'סגור', start: 'התחל', stop: 'עצור',
  run: 'הרץ', execute: 'בצע', call: 'קרא', invoke: 'הפעל',
  init: 'אתחל', reset: 'אפס', config: 'קבע_תצורה',
  parse: 'נתח', compile: 'קמפל', transform: 'המר',
  convert: 'המר', encode: 'קודד', decode: 'פענח',
  encrypt: 'הצפן', decrypt: "פענח", hash: 'גבב',
  format: 'פרמט', print: 'הדפס', log: 'תעד',
  debug: 'נקה_שגיאות', test: 'בדוק', validate: 'אמת',
  check: 'בדוק', verify: 'אמת', confirm: 'אשר',
  connect: 'התחבר', disconnect: 'נתק', bind: 'קשור',
  attach: 'צרף', detach: 'נתק',
  send: 'שלח', receive: 'קבל', fetch: 'הבא',
  count: 'ספור', calc: 'חשב', compute: 'חשב',
  measure: 'מדוד', compare: 'השווה',
  sort: 'מיין', filter: 'סנן', group: 'קבץ',
  join: 'חבר', split: 'פצל', merge: 'מזג',
  map: 'מפה', reduce: 'צמצם', each: 'כל_אחד',
  wait: 'חכה', sleep: 'נום', delay: 'עכב',
  lock: 'נעל', unlock: 'פתח',
  raise: 'זרוק', throw: 'זרוק', catch: 'תפוס',
  commit: 'בצע', rollback: 'חזור',
  enable: 'אפשר', disable: 'נטרל',
  show: 'הראה', hide: 'הסתר', display: 'הצג',
  collect: 'אסוף', gather: 'כנס', assemble: 'הרכב',
  assign: 'שבץ', allocate: 'הקצה',
  register: 'רשום', unregister: 'בטל_רישום',
  subscribe: 'הירשם', unsubscribe: 'בטל_הרשמה',
  dispatch: 'שלח', emit: 'פלוט', publish: 'פרסם',
  resolve: 'פתור', solve: 'פתור',
  contain: 'הכיל', include: 'כלול', exclude: 'החרג',
  extend: 'הרחב', inherit: 'ירש', override: 'דרוס',
  abstract: 'הפשט', implement: 'ממש',
  convert: 'המר', cast: 'המר',
  notify: 'הודע', alert: 'התר',
  manage: 'נהל', control: 'שלוט',
  process: 'עבד', handle: 'טפל',
  prepare: 'הכן', finalize: 'סיים',
  represent: 'ייצג', describe: 'תאר',
  require: 'דרוש', ensure: 'ודא',
  release: 'שחרר', deploy: 'פרוס',
  suggest: 'הצע', recommend: 'המלץ',
}

const NOUN_ROOTS = {
  file: 'קובץ', dir: 'תיקייה', directory: 'תיקייה',
  folder: 'תיקייה', path: 'נתיב', name: 'שם',
  base: 'בסיס', root: 'שורש', ext: 'סיומת',
  line: 'שורה', char: 'תו', char_: 'תו',
  byte: 'בית', bytes: 'בתים', bit: 'סיבית',
  string: 'מחרוזת', str: 'מחרוזת',
  number: 'מספר', int: 'מספר_שלם', integer: 'מספר_שלם',
  float: 'מספר_צף', double: 'מספר_צף_כפול',
  bool: 'בוליאני', boolean: 'בוליאני',
  array: 'מערך', list: 'רשימה', dict: 'מילון',
  map: 'מיפוי', set: 'קבוצה', tuple: 'זוג',
  object: 'אובייקט', class: 'מחלקה',
  function: 'פונקציה', method: 'מתודה', func: 'פונקציה',
  module: 'מודול', package: 'חבילה',
  type: 'סוג', kind: 'סוג',
  value: 'ערך', val: 'ערך', values: 'ערכים',
  key: 'מפתח', keys: 'מפתחות',
  item: 'פריט', items: 'פריטים',
  index: 'אינדקס', idx: 'אינדקס',
  size: 'גודל', len: 'אורך', length: 'אורך',
  width: 'רוחב', height: 'גובה', depth: 'עומק',
  min: 'מינימום', max: 'מקסימום', sum: 'סכום',
  total: 'סך_הכל', avg: 'ממוצע', average: 'ממוצע',
  count: 'כמות', num: 'מספר', n: 'מספר',
  source: 'מקור', src: 'מקור',
  dest: 'יעד', destination: 'יעד', target: 'מטרה',
  temp: 'זמני', tmp: 'זמני',
  data: 'נתונים', info: 'מידע',
  message: 'הודעה', msg: 'הודעה',
  error: 'שגיאה', err: 'שגיאה', exception: 'חריג',
  warning: 'אזהרה', warn: 'אזהרה',
  status: 'סטטוס', state: 'מצב',
  config: 'תצורה', configuration: 'תצורה',
  setting: 'הגדרה', settings: 'הגדרות',
  option: 'אפשרות', options: 'אפשרויות',
  param: 'פרמטר', parameter: 'פרמטר',
  arg: 'ארגומנט', args: 'ארגומנטים',
  input: 'קלט', output: 'פלט', io: 'קלט_פלט',
  stream: 'זרם', buffer: 'חוצץ', buf: 'חוצץ',
  connection: 'חיבור', conn: 'חיבור', socket: 'שקע',
  port: 'פורט', host: 'מארח', addr: 'כתובת',
  url: 'כתובת_URL', uri: 'כתובת_URI',
  server: 'שרת', client: 'לקוח',
  request: 'בקשה', req: 'בקשה',
  response: 'תגובה', res: 'תגובה',
  session: 'פגישה', token: 'אסימון',
  task: 'משימה', job: 'עבודה', thread: 'חוט',
  process: 'תהליך', proc: 'תהליך',
  time: 'זמן', date: 'תאריך', datetime: 'תאריך_שעה',
  year: 'שנה', month: 'חודש', day: 'יום',
  hour: 'שעה', minute: 'דקה', second: 'שנייה',
  millisecond: 'אלפית_שנייה', microsecond: 'מיליונית_שנייה',
  now: 'עכשיו', today: 'היום', utc: 'זמן_UTC',
  delta: 'הפרש', interval: 'מרווח',
  math: 'מתמטיקה', calc: 'חישוב',
  random: 'אקראי', seed: 'גרעין',
  regex: 'ביטוי_רגולרי', pattern: 'תבנית',
  text: 'טקסט', code: 'קוד',
  html: 'HTML', xml: 'XML', json: 'JSON',
  sql: 'SQL', csv: 'CSV',
  meta: 'מטא', attribute: 'תכונה', attr: 'תכונה',
  property: 'מאפיין', field: 'שדה',
  handler: 'מטפל', handler_: 'מטפל',
  callback: 'קולבק', listener: 'מאזין',
  iterator: 'איטרטור', iter: 'איטרטור',
  generator: 'גנרטור', gen: 'גנרטור',
  context: 'קונטקסט', ctx: 'קונטקסט',
  scope: 'טווח', range: 'טווח',
  environment: 'סביבה', env: 'סביבה',
  language: 'שפה', locale: 'לוקל',
  version: 'גרסה', ver: 'גרסה',
  default: 'ברירת_מחדל',
  custom: 'מותאם_אישית',
  global: 'גלובלי', local: 'מקומי',
  public: 'ציבורי', private: 'פרטי',
  shared: 'משותף', unique: 'ייחודי',
  common: 'נפוץ', standard: 'תקני',
  normal: 'רגיל', special: 'מיוחד',
  action: 'פעולה', operation: 'פעולה', op: 'פעולה',
}

// ═══════════════════════════════════════════════
//  Simplified Python .pyi parser
// ═══════════════════════════════════════════════

function extractApiFromStub(code, moduleName) {
  const functions = new Set()
  const classes = new Set()
  const constants = new Set()
  const exceptions = new Set()

  const lines = code.split('\n')
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()

    // Class definitions
    const classMatch = line.match(/^class\s+(\w+)\s*(?:\(([^)]*)\))?\s*:/)
    if (classMatch) {
      const className = classMatch[1]
      const bases = (classMatch[2] || '').split(',').map(b => b.trim())
      classes.add(className)
      const isException = bases.some(b =>
        b.includes('Exception') || b.includes('Error') || b === 'BaseException'
      )
      if (isException) exceptions.add(className)
      continue
    }

    // Function definitions (module-level)
    const funcMatch = line.match(/^def\s+(\w+)\s*\(/)
    if (funcMatch && !funcMatch[1].startsWith('_')) {
      functions.add(funcMatch[1])
      continue
    }

    // Constants (ALL_CAPS = ...)
    const constMatch = line.match(/^([A-Z][A-Z0-9_]+)\s*[=:]/)
    if (constMatch) {
      constants.add(constMatch[1])
      continue
    }

    // Type alias (name: Type)
    const typeMatch = line.match(/^([a-z]\w+)\s*:\s*(?:Final\[)?(?:str|int|float|bool|bytes)\b/)
    if (typeMatch && !RESERVED_KEYWORDS.has(typeMatch[1]) && !BUILTIN_FUNCTIONS.has(typeMatch[1])) {
      constants.add(typeMatch[1])
    }
  }

  return {
    functions: [...functions].sort(),
    classes: [...classes].sort(),
    constants: [...constants].sort(),
    exceptions: [...exceptions].sort(),
  }
}

function translateModuleName(name) {
  // Try direct known translation
  const knownTranslations = {
    os: 'מערכת_הפעלה', sys: 'מערכת', io: 'קלט_פלט',
    re: 'ביטוי_רגולרי', json: "ג'ייסון",
    datetime: 'תאריך_שעה', math: 'מתמטיקה',
    collections: 'אוספים', itertools: 'איטרטורים',
    functools: 'כלי_פונקציות', pathlib: 'נתיב',
    typing: 'טיפוסים', logging: 'תיעוד',
    random: 'אקראי', statistics: 'סטטיסטיקה',
    subprocess: 'תהליכי_משנה', threading: 'הברגות',
    unittest: 'בדיקות_יחידה', time: 'זמן',
    hashlib: 'ספריית_גיבוב', csv: 'קובץ_CSV',
    sqlite3: 'מסד_SQLite', http: 'פרוטוקול_HTTP',
    urllib: 'ספריית_URL', email: 'דואר_אלקטרוני',
    socket: 'שקע', html: 'HTML', xml: 'XML',
    base64: 'בסיס_64', copy: 'העתקה',
    pprint: 'הדפסה_מסודרת', uuid: 'מזהה_ייחודי',
    tempfile: 'קובץ_זמני', glob: 'התאמת_נתיבים',
    shutil: 'כלי_מערכת', pickle: 'כבישה',
    configparser: 'מנתח_תצורה', enum: 'מניה',
    fractions: 'שברים', decimal: 'מספר_עשרוני',
    calendar: 'לוח_שנה', inspect: 'בדיקה',
    warnings: 'אזהרות', traceback: 'עקבות_שגיאה',
    abc: 'מחלקות_מופשטות', dataclasses: 'מחלקות_נתונים',
    contextlib: 'כלי_קונטקסט', functools: 'כלי_פונקציות',
    operator: 'אופרטורים', filedialog: 'דו_שיח_קובץ',
    messagebox: 'תיבת_הודעה', simpledialog: 'דו_שיח_פשוט',
    tkinter: 'ממשק_Tk', pathlib: 'נתיב',
    asyncio: 'קלט_פלט_אסינכרוני', signal: 'אות',
    mmap: 'מיפוי_זיכרון', struct: 'מבנה',
    array: 'מערך', stat: 'סטטוס_קובץ',
    filecmp: 'השוואת_קבצים', fileinput: 'קלט_קובץ',
    getpass: 'קבלת_סיסמה', platform: 'פלטפורמה',
    errno: 'קודי_שגיאה', ctypes: 'טיפוסי_C',
    multiprocessing: 'ריבוי_תהליכים', concurrent: 'מקביליות',
    queue: 'תור', select: 'בחירה',
    difflib: 'השוואה', textwrap: 'גלישת_טקסט',
    string: 'מחרוזת', unicodedata: 'נתוני_יוניקוד',
    codecs: 'קידודים', locale: 'לוקליזציה',
    gettext: 'תרגום', optparse: 'ניתוח_אפשרויות',
    argparse: 'ניתוח_ארגומנטים',
    profile: 'פרופיל', pstats: 'סטטיסטיקת_פרופיל',
    cmath: 'מתמטיקה_מרוכבת', decimal: 'עשרוני',
    fractions: 'שברים', statistics: 'סטטיסטיקה',
    hashlib: 'גיבוב', hmac: 'אימות_הודעה',
    secrets: 'סודות', zlib: 'דחיסה',
    gzip: 'דחיסת_GZIP', bz2: 'דחיסת_BZ2',
    lzma: 'דחיסת_LZMA',
    zipfile: 'קובץ_ZIP', tarfile: 'קובץ_TAR',
    doctest: 'בדיקת_תיעוד', pytest: 'בדיקות',
    venv: 'סביבה_וירטואלית', ensurepip: 'התקנת_pip',
    webbrowser: 'דפדפן', antigravity: 'אנטיגרביטציה',
    __future__: 'עתיד', __main__: 'ראשי',
  }

  if (knownTranslations[name]) return knownTranslations[name]

  // Try automatic translation based on morphemes
  const parts = name.replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .toLowerCase()
    .split('_')
    .filter(Boolean)

  const translated = parts.map(p => NOUN_ROOTS[p] || VERB_ROOTS[p] || null).filter(Boolean)
  if (translated.length > 0) return translated.join('_')

  // Fallback: return the name as-is (untranslated)
  return null
}

// ═══════════════════════════════════════════════
//  Main
// ═══════════════════════════════════════════════

async function main() {
  console.log('🔍 Hebrew Python Lens — Typeshed Module Generator\n')

  // Check if Typeshed exists
  if (!existsSync(TYPESHED_PATH)) {
    console.log(`⚠️  Typeshed not found at: ${TYPESHED_PATH}`)
    console.log(`   Clone it first:`)
    console.log(`   git clone https://github.com/python/typeshed.git ${TYPESHED_PATH}\n`)
    console.log('   Or specify a custom path:')
    console.log(`   node scripts/generate-modules.mjs --typeshed-path /path/to/typeshed\n`)
    console.log('   Generating fallback module translations instead...\n')

    // Generate fallback using known translations
    writeModuleTranslations({})
    console.log('✅ Fallback module translations generated (using known translations)')
    return
  }

  // Walk through stdlib stubs
  const stdlibPath = join(TYPESHED_PATH, 'stdlib')
  if (!existsSync(stdlibPath)) {
    console.error(`❌ Expected stdlib stubs at: ${stdlibPath}`)
    process.exit(1)
  }

  console.log(`📁 Scanning: ${stdlibPath}`)
  const modules = {}

  // Read all .pyi files recursively
  const files = walkDir(stdlibPath)
  const pyiFiles = files.filter(f => f.endsWith('.pyi'))

  console.log(`   Found ${pyiFiles.length} .pyi stub files\n`)

  for (const pyiFile of pyiFiles) {
    const relativePath = relative(stdlibPath, pyiFile)
    const moduleName = relativePath.replace(/\.pyi$/, '').replace(/\\/g, '/')

    // Skip certain modules
    if (SKIP_MODULES.has(moduleName)) continue
    if (moduleName.includes('/_')) continue  // Private modules

    try {
      const code = readFileSync(pyiFile, 'utf8')
      const api = extractApiFromStub(code, moduleName)

      // Only include modules that have at least one function, class, or constant
      if (api.functions.length > 0 || api.classes.length > 0 || api.constants.length > 0) {
        modules[moduleName] = {
          hebrewName: translateModuleName(moduleName) || moduleName,
          functions: api.functions,
          classes: api.classes,
          constants: api.constants,
          exceptions: api.exceptions,
        }
      }
    } catch (err) {
      console.warn(`   ⚠️  Error parsing ${relativePath}: ${err.message}`)
    }
  }

  console.log(`✅ Parsed ${Object.keys(modules).length} modules\n`)

  // Generate module_translations.json (name-only mapping)
  writeModuleTranslations(modules)

  // Generate api_morphemes.json (API-level mapping)
  writeApiMorphemes(modules)
}

function walkDir(dir) {
  const result = []
  try {
    const entries = readdirSync(dir)
    for (const entry of entries) {
      const fullPath = join(dir, entry)
      try {
        const stat = statSync(fullPath)
        if (stat.isDirectory()) {
          result.push(...walkDir(fullPath))
        } else if (entry.endsWith('.pyi')) {
          result.push(fullPath)
        }
      } catch { /* skip */ }
    }
  } catch { /* skip */ }
  return result
}

function writeModuleTranslations(modules) {
  const translations = {}

  // Always include known translations
  const knownModules = {
    os: 'מערכת_הפעלה', sys: 'מערכת', io: 'קלט_פלט',
    re: 'ביטוי_רגולרי', json: "ג'ייסון",
    datetime: 'תאריך_שעה', math: 'מתמטיקה',
    collections: 'אוספים', itertools: 'איטרטורים',
    functools: 'כלי_פונקציות', pathlib: 'נתיב',
    typing: 'טיפוסים', logging: 'תיעוד',
    random: 'אקראי', statistics: 'סטטיסטיקה',
    subprocess: 'תהליכי_משנה', threading: 'הברגות',
    unittest: 'בדיקות_יחידה', time: 'זמן',
    hashlib: 'ספריית_גיבוב', csv: 'קובץ_CSV',
    sqlite3: 'מסד_SQLite', http: 'פרוטוקול_HTTP',
    urllib: 'ספריית_URL', email: 'דואר_אלקטרוני',
    socket: 'שקע', html: 'HTML', xml: 'XML',
    base64: 'בסיס_64', copy: 'העתקה',
    pprint: 'הדפסה_מסודרת', uuid: 'מזהה_ייחודי',
    tempfile: 'קובץ_זמני', glob: 'התאמת_נתיבים',
    shutil: 'כלי_מערכת', pickle: 'כבישה',
    configparser: 'מנתח_תצורה', enum: 'מניה',
    fractions: 'שברים', decimal: 'מספר_עשרוני',
    calendar: 'לוח_שנה',
  }

  Object.assign(translations, knownModules)

  // Add generated translations (only if they don't conflict with known)
  for (const [name, info] of Object.entries(modules)) {
    if (!translations[name] && info.hebrewName) {
      translations[name] = info.hebrewName
    }
  }

  // Sort alphabetically
  const sorted = {}
  for (const key of Object.keys(translations).sort()) {
    sorted[key] = translations[key]
  }

  writeFileSync(MODULE_TRANSLATIONS_PATH, JSON.stringify(sorted, null, 2) + '\n')
  console.log(`📝 Wrote ${Object.keys(sorted).length} module translations → module_translations.json`)
}

function writeApiMorphemes(modules) {
  // Merge module APIs into the existing morpheme files
  // This adds coverage data but doesn't change the translation maps

  const existingApi = existsSync(API_MORPHEMES_PATH)
    ? JSON.parse(readFileSync(API_MORPHEMES_PATH, 'utf8'))
    : { verbs: VERB_ROOTS, nouns: NOUN_ROOTS, modules: {} }

  // Add API coverage data per module
  const coverage = existingApi.modules || {}
  for (const [name, info] of Object.entries(modules)) {
    coverage[name] = {
      hebrew: info.hebrewName,
      function_count: info.functions.length,
      class_count: info.classes.length,
      constant_count: info.constants.length,
      sample_functions: info.functions.slice(0, 20),
      sample_classes: info.classes.slice(0, 10),
    }
  }

  const output = {
    verbs: { ...VERB_ROOTS, ...(existingApi.verbs || {}) },
    nouns: { ...NOUN_ROOTS, ...(existingApi.nouns || {}) },
    module_coverage: coverage,
    _meta: {
      generated: new Date().toISOString(),
      typeshed_path: TYPESHED_PATH,
      total_modules: Object.keys(coverage).length,
      total_verbs: Object.keys(VERB_ROOTS).length,
      total_nouns: Object.keys(NOUN_ROOTS).length,
    },
  }

  writeFileSync(API_MORPHEMES_PATH, JSON.stringify(output, null, 2) + '\n')

  const verbCount = Object.keys(VERB_ROOTS).length
  const nounCount = Object.keys(NOUN_ROOTS).length
  console.log(`📝 Wrote ${verbCount} verbs + ${nounCount} nouns + ${Object.keys(coverage).length} module APIs → api_morphemes.json`)
  console.log(`   (module_coverage contains API surface data for each module)`)
}

main().catch(err => {
  console.error('❌ Error:', err)
  process.exit(1)
})
