import { HebrewDictionary, PythonASTParser, DebouncedTranslator, TranslationMap, TokenInfo, TranslationCallback } from '../index';

describe('Package exports', () => {
  it('should export HebrewDictionary class', () => {
    const dict = new HebrewDictionary();
    expect(dict).toBeInstanceOf(HebrewDictionary);
    expect(typeof dict.translateToHebrew).toBe('function');
  });

  it('should export PythonASTParser class', () => {
    const dict = new HebrewDictionary();
    const parser = new PythonASTParser(dict);
    expect(parser).toBeInstanceOf(PythonASTParser);
    expect(typeof parser.parse).toBe('function');
  });

  it('should export DebouncedTranslator class', () => {
    const dict = new HebrewDictionary();
    const parser = new PythonASTParser(dict);
    const translator = new DebouncedTranslator(parser);
    expect(translator).toBeInstanceOf(DebouncedTranslator);
  });

  it('should integrate all components together', () => {
    const dictionary = new HebrewDictionary();
    const parser = new PythonASTParser(dictionary);
    const translator = new DebouncedTranslator(parser);

    const code = 'if True:\n    print("hello")';
    
    // Direct parse
    const tokens = parser.parse(code);
    expect(tokens.length).toBeGreaterThan(0);

    // Translate to Hebrew
    const hebrewCode = parser.translateCodeToHebrew(code);
    expect(hebrewCode).toContain('אם');
    expect(hebrewCode).toContain('אמת');
    expect(hebrewCode).toContain('הדפס');

    // Translate back to English
    const englishCode = parser.translateCodeToEnglish(hebrewCode);
    expect(englishCode).toContain('if');
    expect(englishCode).toContain('True');
    expect(englishCode).toContain('print');
  });
});
