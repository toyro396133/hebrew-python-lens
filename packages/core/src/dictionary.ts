// Web-safe Node.js fs access — returns null in browser/Web Worker environments
function tryRequireFs(): { existsSync: (p: string) => boolean; readFileSync: (p: string, enc: string) => string } | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const fs = require('fs');
    return fs;
  } catch {
    return null;  // Web Worker / browser — no fs available
  }
}

import defaultHebrewMap from './hebrew_map.json';
import defaultModuleTranslations from './module_translations.json';
import defaultApiMorphemes from './api_morphemes.json';
import type { TranslationMap, ModuleTranslationMap, ApiMorphemeMap, TranslatedApiName } from './types';

export interface AlternativeTranslation {
  [english: string]: string[];
}

export interface DialectPreferences {
  default: string;
  [dialect: string]: TranslationMap | string;
}

export interface HebrewLensConfig {
  enabled?: boolean;
  debounceDelay?: number;
  showOriginalOnHover?: boolean;
  customTranslations?: {
    python_keywords?: TranslationMap;
    builtin_functions?: TranslationMap;
    operators?: TranslationMap;
    modules?: TranslationMap;
  };
  alternativeTranslations?: AlternativeTranslation;
  dialectPreferences?: DialectPreferences;
  ignoredKeywords?: string[];
  caseSensitive?: boolean;
  autoUpdateDictionary?: boolean;
}

export class HebrewDictionary {
  private pythonKeywords: TranslationMap;
  private builtinFunctions: TranslationMap;
  private operators: TranslationMap;
  private moduleTranslations: ModuleTranslationMap;
  private apiMorphemes: ApiMorphemeMap;
  private config: HebrewLensConfig | null = null;
  private ignoredKeywords: Set<string> = new Set();
  private searchPaths: string[] = [];

  constructor(workspaceRoot?: string) {
    // Load default maps
    this.pythonKeywords = { ...defaultHebrewMap.python_keywords as TranslationMap };
    this.builtinFunctions = { ...defaultHebrewMap.builtin_functions as TranslationMap };
    this.operators = { ...defaultHebrewMap.operators as TranslationMap };
    this.moduleTranslations = { ...defaultModuleTranslations as unknown as ModuleTranslationMap };
    this.apiMorphemes = {
      verbs: { ...(defaultApiMorphemes as any).verbs as TranslationMap },
      nouns: { ...(defaultApiMorphemes as any).nouns as TranslationMap },
    };

    // Remove meta keys from module translations
    delete (this.moduleTranslations as any)['_description'];
    delete (this.moduleTranslations as any)['_note'];

    // Build search paths for config files (web-safe: actual file loading done lazily)
    if (workspaceRoot) {
      this.searchPaths = [
        workspaceRoot + '/.hebrewlensrc',
        workspaceRoot + '/hebrewlens.json',
        workspaceRoot + '/.hebrewlensrc.json',
      ];
    }

    // Try loading config from workspace (uses dynamic import for web compatibility)
    this.loadConfig();
  }

  private loadConfig(): void {
    for (const configPath of this.searchPaths) {
      try {
        // Dynamic import for web compatibility — fs/path may not exist in Web Workers
        const nodeFs = tryRequireFs();
        if (nodeFs && nodeFs.existsSync(configPath)) {
          const raw = nodeFs.readFileSync(configPath, 'utf8');
          this.config = JSON.parse(raw);
          this.mergeConfig();
          return;
        }
      } catch (err) {
        console.warn(`HebrewLens: Could not load config from ${configPath}:`, err);
      }
    }
  }

  private mergeConfig(): void {
    if (!this.config) return;

    const custom = this.config.customTranslations;
    if (custom) {
      if (custom.python_keywords) Object.assign(this.pythonKeywords, custom.python_keywords);
      if (custom.builtin_functions) Object.assign(this.builtinFunctions, custom.builtin_functions);
      if (custom.operators) Object.assign(this.operators, custom.operators);
      if (custom.modules) Object.assign(this.moduleTranslations, custom.modules);
    }

    if (this.config.ignoredKeywords) {
      this.ignoredKeywords = new Set(this.config.ignoredKeywords);
    }
  }

  // ─── Core Translation Methods ───

  public isKeywordIgnored(word: string): boolean {
    return this.ignoredKeywords.has(word);
  }

  public translateToHebrew(englishWord: string): string | null {
    if (this.ignoredKeywords.has(englishWord)) return null;

    if (this.pythonKeywords[englishWord]) return this.pythonKeywords[englishWord];
    if (this.builtinFunctions[englishWord]) return this.builtinFunctions[englishWord];
    if (this.operators[englishWord]) return this.operators[englishWord];

    return null;
  }

  public translateToEnglish(hebrewWord: string): string | null {
    const keywordEntry = Object.entries(this.pythonKeywords).find(
      ([_, hebrew]) => hebrew === hebrewWord
    );
    if (keywordEntry) return keywordEntry[0];

    const functionEntry = Object.entries(this.builtinFunctions).find(
      ([_, hebrew]) => hebrew === hebrewWord
    );
    if (functionEntry) return functionEntry[0];

    const operatorEntry = Object.entries(this.operators).find(
      ([_, hebrew]) => hebrew === hebrewWord
    );
    if (operatorEntry) return operatorEntry[0];

    return null;
  }

  // ─── Module Translation Methods ───

  /**
   * Translate a Python module name to Hebrew.
   * E.g., "os" → "מערכת_הפעלה", "datetime" → "תאריך_שעה"
   */
  public translateModule(moduleName: string): string | null {
    // Try exact match first
    if (this.moduleTranslations[moduleName]) {
      return this.moduleTranslations[moduleName];
    }
    // Try splitting on dots for submodules (e.g., "os.path")
    const parts = moduleName.split('.');
    const translatedParts = parts.map(p => this.moduleTranslations[p]).filter(Boolean);
    if (translatedParts.length === parts.length) {
      return translatedParts.join('.');
    }
    return null;
  }

  /**
   * Reverse lookup: given a Hebrew module name, find the English one.
   */
  public reverseTranslateModule(hebrewModule: string): string | null {
    const entry = Object.entries(this.moduleTranslations).find(
      ([_, hebrew]) => hebrew === hebrewModule
    );
    return entry ? entry[0] : null;
  }

  /**
   * Check if a given identifier is a known Python module.
   */
  public isModule(name: string): boolean {
    return name in this.moduleTranslations;
  }

  /**
   * Check if a given Hebrew string is a known translated module name.
   */
  public isHebrewModule(hebrew: string): boolean {
    return Object.values(this.moduleTranslations).includes(hebrew);
  }

  // ─── Automatic API Name Translation ───

  /**
   * Split an API name into its constituent English morphemes.
   * Handles camelCase, PascalCase, snake_case, and mixed.
   *
   * Examples:
   *   "listdir" → ["list", "dir"]
   *   "getenv" → ["get", "env"]
   *   "strftime" → ["str", "f", "time"]
   *   "os.path.join" → ["os", "path", "join"]
   *   "datetime.now" → ["datetime", "now"]
   */
  public splitApiName(name: string): string[] {
    // Handle dots as separators first (module.attribute)
    if (name.includes('.')) {
      const parts: string[] = [];
      for (const segment of name.split('.')) {
        parts.push(...this.splitCamelSnake(segment));
      }
      return parts;
    }
    return this.splitCamelSnake(name);
  }

  private splitCamelSnake(name: string): string[] {
    // Handle snake_case first
    if (name.includes('_')) {
      return name.split('_').filter(Boolean);
    }
    // Handle camelCase / PascalCase using standard regex approach:
    // 1. Insert underscore between lowercase/digit and uppercase: "simpleTest" → "simple_Test"
    // 2. Insert underscore between consecutive uppercase and uppercase+lowercase: "parseHTML" → "parse_HTML"
    // 3. Lowercase everything and split
    return name
      .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
      .toLowerCase()
      .split('_')
      .filter(Boolean);
  }

  /**
   * Translate a single English morpheme (word) to Hebrew.
   * Checks: builtins → keywords → verbs → nouns → fallback
   */
  public translateMorpheme(word: string): string | null {
    const lowerWord = word.toLowerCase();

    // Check builtins / keywords first (e.g., "str" → "מחרוזת", "int" → "מספר_שלם")
    if (this.builtinFunctions[lowerWord]) return this.builtinFunctions[lowerWord];
    if (this.pythonKeywords[lowerWord]) return this.pythonKeywords[lowerWord];

    // Check verb roots
    if (this.apiMorphemes.verbs[lowerWord]) return this.apiMorphemes.verbs[lowerWord];

    // Check noun roots
    if (this.apiMorphemes.nouns[lowerWord]) return this.apiMorphemes.nouns[lowerWord];

    // Handle common abbreviations
    const abbreviationMap: TranslationMap = {
      'dir': 'תיקייה',
      'env': 'סביבה',
      'str': 'מחרוזת',
      'int': 'מספר_שלם',
      'bool': 'בוליאני',
      'float': 'מספר_צף',
      'hex': 'הקסדצימלי',
      'oct': 'אוקטלי',
      'bin': 'בינארי',
      'arg': 'ארגומנט',
      'args': 'ארגומנטים',
      'param': 'פרמטר',
      'params': 'פרמטרים',
      'attr': 'תכונה',
      'config': 'תצורה',
      'conf': 'תצורה',
      'info': 'מידע',
      'prev': 'קודם',
      'next': 'הבא',
      'curr': 'נוכחי',
      'cur': 'נוכחי',
      'tmp': 'זמני',
      'temp': 'זמני',
      'buf': 'חוצץ',
      'buff': 'חוצץ',
      'num': 'מספר',
      'max': 'מקסימום',
      'min': 'מינימום',
      'val': 'ערך',
      'err': 'שגיאה',
      'msg': 'הודעה',
      'dest': 'יעד',
      'src': 'מקור',
      'regex': 'ביטוי_רגולרי',
      'expr': 'ביטוי',
      'calc': 'חישוב',
      'util': 'כלי_עזר',
      'utils': 'כלי_עזר',
      'ctx': 'קונטקסט',
      'ref': 'הפניה',
      'doc': 'תיעוד',
      'spec': 'מפרט',
      'impl': 'מימוש',
      'init': 'אתחול',
    };

    if (abbreviationMap[lowerWord]) return abbreviationMap[lowerWord];

    return null;
  }

  /**
   * Translate an API name (module.function or module.Class.method) to Hebrew.
   *
   * Example:
   *   "os.path.join" → "מערכת_הפעלה.נתיב.חבר"
   *   "datetime.datetime.now" → "תאריך_שעה.תאריך_שעה.עכשיו"
   *   "json.dumps" → "ג'ייסון.מחרוזת"
   */
  public translateApiName(apiPath: string): TranslatedApiName | null {
    const parts = apiPath.split('.');
    if (parts.length < 2) return null; // Need at least module.name

    // First part might be a module name
    const moduleName = parts[0];
    const remainingParts = parts.slice(1);

    // Try to translate the module name
    const translatedModule = this.translateModule(moduleName);

    // If we can't translate the module, try if it's just a dotted API call
    if (!translatedModule && parts.length >= 2) {
      const allParts = this.splitApiName(apiPath);
      const translatedParts = allParts.map(p => this.translateMorpheme(p)).filter(Boolean) as string[];
      if (translatedParts.length > 0) {
        return {
          original: apiPath,
          translated: translatedParts.join('.'),
          moduleName: parts[0],
          translatedModule: translatedParts[0] || parts[0],
          apiParts: allParts,
          translatedParts,
        };
      }
      return null;
    }

    // Translate each remaining part separately, preserving the dot structure
    // Each part is split by camelCase/snake_case, translated morpheme-by-morpheme,
    // then the parts are joined back with dots and underscores appropriately
    const translatedRemaining: string[] = remainingParts.map(part => {
      const morphemes = this.splitApiName(part);
      return morphemes.map(m => this.translateMorpheme(m) || m).join('_');
    });

    const allMorphemes = remainingParts.flatMap(p => this.splitApiName(p));
    const translatedMorphemes = allMorphemes.map(m => this.translateMorpheme(m) || m);

    const result: TranslatedApiName = {
      original: apiPath,
      translated: translatedModule
        ? [translatedModule, ...translatedRemaining].join('.')
        : translatedRemaining.join('.'),
      moduleName,
      translatedModule: translatedModule || moduleName,
      apiParts: allMorphemes,
      translatedParts: translatedMorphemes,
    };

    return result;
  }

  /**
   * Translate a Hebrew API path back to English.
   * E.g., "מערכת_הפעלה.נתיב.חבר" → "os.path.join"
   */
  public reverseTranslateApiPath(hebrewPath: string): string | null {
    const hebrewParts = hebrewPath.split('.');
    if (hebrewParts.length < 1) return null;

    // First part is the Hebrew module name (e.g. "מערכת_הפעלה")
    const hebrewModule = hebrewParts[0];
    const englishModule = this.reverseTranslateModule(hebrewModule);

    if (englishModule && hebrewParts.length === 1) return englishModule;

    // Translate the remaining Hebrew parts
    const remainingParts = hebrewParts.slice(1);
    const translatedRemaining = remainingParts.map(hebrewPart => {
      // This Hebrew part may contain underscores (e.g. "תאריך_שעה")
      // We need to reverse-translate each morpheme
      const segments = hebrewPart.split('_');
      const englishSegments = segments.map(seg => {
        // Check verbs first
        for (const [eng, heb] of Object.entries(this.apiMorphemes.verbs)) {
          if (heb === seg) return eng;
        }
        // Check nouns
        for (const [eng, heb] of Object.entries(this.apiMorphemes.nouns)) {
          if (heb === seg) return eng;
        }
        return seg;
      });
      return englishSegments.join('_');
    });

    if (englishModule) {
      return [englishModule, ...translatedRemaining].join('.');
    }

    return null;
  }

  // ─── Getters ───

  public getAllEnglishKeywords(): string[] {
    return [
      ...Object.keys(this.pythonKeywords),
      ...Object.keys(this.builtinFunctions),
      ...Object.keys(this.operators)
    ];
  }

  public getAllHebrewKeywords(): string[] {
    return [
      ...Object.values(this.pythonKeywords),
      ...Object.values(this.builtinFunctions),
      ...Object.values(this.operators)
    ];
  }

  public getModuleTranslations(): ModuleTranslationMap {
    return { ...this.moduleTranslations };
  }

  public getApiMorphemes(): ApiMorphemeMap {
    return {
      verbs: { ...this.apiMorphemes.verbs },
      nouns: { ...this.apiMorphemes.nouns },
    };
  }

  public isPythonKeyword(word: string): boolean {
    return word in this.pythonKeywords;
  }

  public isBuiltinFunction(word: string): boolean {
    return word in this.builtinFunctions;
  }

  public isOperator(word: string): boolean {
    return word in this.operators;
  }

  public getConfig(): HebrewLensConfig | null {
    return this.config;
  }

  public getPythonKeywords(): TranslationMap {
    return this.pythonKeywords;
  }

  public getBuiltinFunctions(): TranslationMap {
    return this.builtinFunctions;
  }

  public getOperators(): TranslationMap {
    return this.operators;
  }
}
