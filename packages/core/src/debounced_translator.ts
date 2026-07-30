import { PythonASTParser } from './ast_parser';

export interface TranslationCallback {
  (englishCode: string, hebrewCode: string): void;
}

export class DebouncedTranslator {
  private parser: PythonASTParser;
  private debounceTimer: NodeJS.Timeout | null = null;
  private debounceDelay: number;
  private lastCode: string = '';
  private callback: TranslationCallback | null = null;

  constructor(parser: PythonASTParser, debounceDelay: number = 300) {
    this.parser = parser;
    this.debounceDelay = debounceDelay;
  }

  public setCallback(callback: TranslationCallback): void {
    this.callback = callback;
  }

  public setDebounceDelay(delay: number): void {
    this.debounceDelay = delay;
  }

  public translate(code: string): void {
    // Don't process if code hasn't changed (check BEFORE clearing)
    if (code === this.lastCode) {
      return;
    }

    // Clear previous timer
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    this.lastCode = code;

    // Set new timer
    this.debounceTimer = setTimeout(() => {
      this.performTranslation(code);
    }, this.debounceDelay);
  }

  private performTranslation(code: string): void {
    try {
      const hebrewCode = this.parser.translateCodeToHebrew(code);
      
      if (this.callback) {
        this.callback(code, hebrewCode);
      }
    } catch (error) {
      console.error('Translation error:', error);
    }
  }

  public cancel(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }

  public translateImmediate(code: string): string {
    return this.parser.translateCodeToHebrew(code);
  }

  public getLastCode(): string {
    return this.lastCode;
  }

  public reset(): void {
    this.cancel();
    this.lastCode = '';
  }
}
