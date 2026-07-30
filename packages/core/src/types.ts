// Re-export TokenInfo from ast_parser to avoid duplication
export type { TokenInfo } from './ast_parser';

export interface TranslationResult {
  original: string;
  translated: string;
  line: number;
  column: number;
}

export interface ParseResult {
  tokens: import('./ast_parser').TokenInfo[];
  translatedCode: string;
}

export interface TranslationMap {
  [english: string]: string;
}

export interface ModuleTranslationMap {
  [moduleName: string]: string;
}

export interface ApiMorphemeMap {
  verbs: { [english: string]: string };
  nouns: { [english: string]: string };
}

export interface TranslatedApiName {
  /** The original English API path (e.g. "os.path.join") */
  original: string;
  /** The translated Hebrew API path (e.g. "מערכת_הפעלה.נתיב.חבר") */
  translated: string;
  /** The module part (e.g. "os") */
  moduleName: string;
  /** The translated module name (e.g. "מערכת_הפעלה") */
  translatedModule: string;
  /** The remaining parts after the module (e.g. ["path", "join"]) */
  apiParts: string[];
  /** Each part translated (e.g. ["נתיב", "חבר"]) */
  translatedParts: string[];
}
