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

  describe('`#` inside strings (regression: x = "#notacomment")', () => {
    it('should NOT treat a # inside a double-quoted string as a comment', () => {
      const tokens = parser.parse('x = "#notacomment"');
      const commentTokens = tokens.filter(t => t.type === 'comment');
      const stringTokens = tokens.filter(t => t.type === 'string');
      expect(commentTokens.length).toBe(0);
      expect(stringTokens.length).toBe(1);
    });

    it('should parse keywords AFTER a string that contains a #', () => {
      const tokens = parser.parse('x = "#hash" if True else 1');
      expect(tokens.find(t => t.type === 'keyword' && t.text === 'if')).toBeDefined();
      expect(tokens.find(t => t.type === 'keyword' && t.text === 'True')).toBeDefined();
      expect(tokens.find(t => t.type === 'keyword' && t.text === 'else')).toBeDefined();
    });

    it('should keep a # inside a string with an escaped quote as string content', () => {
      // x = 'it\'s # not a comment' — the # is inside the string
      const tokens = parser.parse("x = 'it\\'s # not a comment'");
      expect(tokens.filter(t => t.type === 'comment').length).toBe(0);
      // `not` inside the string must not become a keyword
      expect(tokens.some(t => t.type === 'keyword' && t.text === 'not')).toBe(false);
    });

    it('should keep a # inside a double-quoted string with escaped quotes', () => {
      // Python: x = "say \"hi\" # still string" — the escaped quotes must not
      // end the string, so the # stays inside it (one string token, no comment)
      const tokens = parser.parse('x = "say \\"hi\\" # still string"');
      const stringTokens = tokens.filter(t => t.type === 'string');
      expect(tokens.filter(t => t.type === 'comment').length).toBe(0);
      expect(stringTokens.length).toBe(1);
      expect(stringTokens[0].text).toContain('#');
    });

    it('should NOT treat a # inside a single-line triple-quoted string as a comment', () => {
      const tokens = parser.parse('x = """# not a comment"""');
      expect(tokens.filter(t => t.type === 'comment').length).toBe(0);
      expect(tokens.filter(t => t.type === 'string').length).toBe(1);
    });

    it('should handle # inside a multi-line triple-quoted docstring', () => {
      const code = `"""\n# not a comment\nif for print\n"""\nif True:`;
      const tokens = parser.parse(code);
      // No comment tokens anywhere — the docstring is one string token
      expect(tokens.filter(t => t.type === 'comment').length).toBe(0);
      // Only the real `if` on the last line is a keyword
      const ifTokens = tokens.filter(t => t.type === 'keyword' && t.text === 'if');
      expect(ifTokens.length).toBe(1);
      expect(ifTokens[0].startLine).toBe(4);
    });

    it('should detect a REAL comment after a string that contains a #', () => {
      const tokens = parser.parse('x = "#hash" # real comment if');
      const commentTokens = tokens.filter(t => t.type === 'comment');
      expect(commentTokens.length).toBe(1);
      expect(commentTokens[0].text).toBe('# real comment if');
      // `if` inside the real comment must NOT be a keyword
      expect(tokens.some(t => t.type === 'keyword' && t.text === 'if')).toBe(false);
    });

    it('should report correct line/column boundaries when strings contain #', () => {
      const tokens = parser.parse('x = "#hash"\nif True:');
      const ifToken = tokens.find(t => t.text === 'if');
      const trueToken = tokens.find(t => t.text === 'True');
      expect(ifToken?.startLine).toBe(1);
      expect(ifToken?.startColumn).toBe(0);
      expect(trueToken?.startLine).toBe(1);
      expect(trueToken?.startColumn).toBe(3);
    });

    it('should translate keywords but preserve strings containing # (toHebrew)', () => {
      const result = parser.translateCodeToHebrew('x = "#notacomment"\nif True:');
      expect(result).toBe('x = "#notacomment"\nאם אמת:');
    });

    it('should not reverse-translate Hebrew inside a string containing #', () => {
      // `לא` (Hebrew for `not`) inside a string must not be converted
      const result = parser.translateCodeToEnglish('x = "#לא"\nאם True:');
      expect(result).toBe('x = "#לא"\nif True:');
    });

    it('should keep # inside string and still parse a following comment', () => {
      const tokens = parser.parse('x = "#a" # b');
      const commentTokens = tokens.filter(t => t.type === 'comment');
      expect(commentTokens.length).toBe(1);
      expect(commentTokens[0].text).toBe('# b');
    });
  });
});
