import { HebrewDictionary } from '../dictionary';
import { PythonASTParser } from '../ast_parser';

describe('PythonASTParser', () => {
  let dictionary: HebrewDictionary;
  let parser: PythonASTParser;

  beforeEach(() => {
    dictionary = new HebrewDictionary();
    parser = new PythonASTParser(dictionary);
  });

  describe('parse', () => {
    it('should parse Python keywords', () => {
      const tokens = parser.parse('if x > 5:');
      const keywordTokens = tokens.filter(t => t.type === 'keyword');
      expect(keywordTokens.length).toBeGreaterThan(0);
      expect(keywordTokens.some(t => t.text === 'if')).toBe(true);
    });

    it('should not translate words inside single-quoted strings', () => {
      const tokens = parser.parse("x = 'if this is a string'");
      const keywordTokens = tokens.filter(t => t.type === 'keyword');
      // 'if' inside a string should NOT be parsed as a keyword
      expect(keywordTokens.some(t => t.text === 'if')).toBe(false);
    });

    it('should not translate words inside double-quoted strings', () => {
      const tokens = parser.parse('x = "for each item in list"');
      const keywordTokens = tokens.filter(t => t.type === 'keyword');
      expect(keywordTokens.some(t => t.text === 'for')).toBe(false);
      expect(keywordTokens.some(t => t.text === 'in')).toBe(false);
      expect(keywordTokens.some(t => t.text === 'list')).toBe(false); // 'list' is a builtin but inside string
    });

    it('should not translate words inside triple-quoted strings (docstrings)', () => {
      const tokens = parser.parse('"""if for print class"""');
      const keywordTokens = tokens.filter(t => t.type === 'keyword');
      const builtinTokens = tokens.filter(t => t.type === 'builtin');
      expect(keywordTokens.length).toBe(0);
      expect(builtinTokens.length).toBe(0);
    });

    it('should not translate words inside triple-single-quoted strings', () => {
      const tokens = parser.parse("'''if for print class'''");
      const keywordTokens = tokens.filter(t => t.type === 'keyword');
      const builtinTokens = tokens.filter(t => t.type === 'builtin');
      expect(keywordTokens.length).toBe(0);
      expect(builtinTokens.length).toBe(0);
    });

    it('should not translate words inside comments', () => {
      const tokens = parser.parse('# if for in print');
      const keywordTokens = tokens.filter(t => t.type === 'keyword');
      const builtinTokens = tokens.filter(t => t.type === 'builtin');
      expect(keywordTokens.length).toBe(0);
      expect(builtinTokens.length).toBe(0);
    });

    it('should handle mixed content: code and comment on same line', () => {
      const tokens = parser.parse('if x > 5: # if condition is true');
      const keywordTokens = tokens.filter(t => t.type === 'keyword' && t.text === 'if');
      // Only one 'if' should be flagged as keyword (the code one)
      expect(keywordTokens.length).toBe(1);
    });

    it('should handle escaped quotes in strings', () => {
      const tokens = parser.parse("x = 'it\\'s a test'");
      const keywordTokens = tokens.filter(t => t.type === 'keyword');
      // 'it' should not be parsed as a keyword
      expect(keywordTokens.some(t => t.text === 'it')).toBe(false);
    });

    it('should identify built-in functions', () => {
      const tokens = parser.parse('print("hello")');
      const builtinTokens = tokens.filter(t => t.type === 'builtin');
      expect(builtinTokens.length).toBeGreaterThan(0);
      expect(builtinTokens[0].text).toBe('print');
    });

    it('should provide Hebrew translations for keywords', () => {
      const tokens = parser.parse('if x > 5:');
      const ifToken = tokens.find(t => t.text === 'if');
      expect(ifToken?.hebrewTranslation).toBe('אם');
    });

    it('should provide Hebrew translations for builtins', () => {
      const tokens = parser.parse('print("hello")');
      const printToken = tokens.find(t => t.text === 'print');
      expect(printToken?.hebrewTranslation).toBe('הדפס');
    });

    it('should handle code inside strings that contains keywords', () => {
      const tokens = parser.parse('x = "if for while def"');
      const keywordTokens = tokens.filter(t => t.type === 'keyword');
      expect(keywordTokens.length).toBe(0);
    });

    it('should handle print statements with keyword-like content', () => {
      const tokens = parser.parse('print("if for while")');
      const keywordTokens = tokens.filter(t => t.type === 'keyword');
      const printToken = tokens.find(t => t.text === 'print');
      // The 'print' should be a builtin
      expect(printToken?.type).toBe('builtin');
      // Keywords inside the string should NOT be parsed
      expect(keywordTokens.length).toBe(0);
    });

    it('should handle multi-line docstrings', () => {
      const code = `"""\nThis is a docstring\nwith if for and print\n"""\nx = if True:`;
      const tokens = parser.parse(code);
      const keywordTokens = tokens.filter(t => t.type === 'keyword');
      // There should be one 'if' keyword (the real code one)
      expect(keywordTokens.filter(t => t.text === 'if').length).toBe(1);
    });
  });

  describe('translateCodeToHebrew', () => {
    it('should translate a simple Python statement', () => {
      const result = parser.translateCodeToHebrew('if x > 5:');
      expect(result).toContain('אם');
    });

    it('should not translate code inside strings', () => {
      const code = 'x = "if"';
      const result = parser.translateCodeToHebrew(code);
      expect(result).toBe(code); // 'if' inside quotes stays as-is
    });

    it('should translate multiple keywords', () => {
      const result = parser.translateCodeToHebrew('if x > 5 and y < 10:');
      expect(result).toContain('אם');
      expect(result).toContain('וגם');
    });
  });

  describe('translateCodeToEnglish', () => {
    it('should translate Hebrew code back to English', () => {
      const hebrewCode = 'אם x > 5:';
      const result = parser.translateCodeToEnglish(hebrewCode);
      expect(result).toContain('if');
    });

    it('should not translate Hebrew inside strings', () => {
      const code = 'x = "אם"';
      const result = parser.translateCodeToEnglish(code);
      expect(result).toBe(code);
    });
  });
});
