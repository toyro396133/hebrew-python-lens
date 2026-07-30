export interface TranslationResult {
  original: string;
  translated: string;
  line: number;
  column: number;
}

export interface ParseResult {
  tokens: TokenInfo[];
  translatedCode: string;
}

export interface TokenInfo {
  text: string;
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
  type: 'keyword' | 'identifier' | 'string' | 'comment' | 'operator' | 'builtin';
  hebrewTranslation?: string;
}

export interface TranslationMap {
  [english: string]: string;
}