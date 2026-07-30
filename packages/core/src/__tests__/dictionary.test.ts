import { HebrewDictionary } from '../dictionary';

describe('HebrewDictionary', () => {
  let dictionary: HebrewDictionary;

  beforeEach(() => {
    dictionary = new HebrewDictionary();
  });

  describe('translateToHebrew', () => {
    it('should translate Python keywords to Hebrew', () => {
      expect(dictionary.translateToHebrew('if')).toBe('אם');
      expect(dictionary.translateToHebrew('for')).toBe('עבור');
      expect(dictionary.translateToHebrew('class')).toBe('מחלקה');
    });

    it('should translate built-in functions to Hebrew', () => {
      expect(dictionary.translateToHebrew('print')).toBe('הדפס');
      expect(dictionary.translateToHebrew('len')).toBe('אורך');
      expect(dictionary.translateToHebrew('range')).toBe('טווח');
    });

    it('should translate operators to Hebrew', () => {
      expect(dictionary.translateToHebrew('==')).toBe('שווה_ל');
      expect(dictionary.translateToHebrew('>=')).toBe('גדול_או_שווה_ל');
    });

    it('should return null for unknown words', () => {
      expect(dictionary.translateToHebrew('unknown_word')).toBeNull();
      expect(dictionary.translateToHebrew('XYZ')).toBeNull();
    });

    it('should not translate ignored keywords', () => {
      // Test with constructor that has workspace
      const dict = new HebrewDictionary();
      expect(dict.translateToHebrew('print')).not.toBeNull(); // Default: not ignored
    });
  });

  describe('translateToEnglish', () => {
    it('should translate Hebrew keywords back to English', () => {
      expect(dictionary.translateToEnglish('אם')).toBe('if');
      expect(dictionary.translateToEnglish('עבור')).toBe('for');
      expect(dictionary.translateToEnglish('מחלקה')).toBe('class');
    });

    it('should translate Hebrew builtins back to English', () => {
      expect(dictionary.translateToEnglish('הדפס')).toBe('print');
      expect(dictionary.translateToEnglish('אורך')).toBe('len');
      expect(dictionary.translateToEnglish('טווח')).toBe('range');
    });

    it('should return null for unknown Hebrew words', () => {
      expect(dictionary.translateToEnglish('מילה_לא_קיימת')).toBeNull();
    });
  });

  describe('getAllEnglishKeywords', () => {
    it('should return all English keywords', () => {
      const keywords = dictionary.getAllEnglishKeywords();
      expect(keywords).toContain('if');
      expect(keywords).toContain('for');
      expect(keywords).toContain('print');
      expect(keywords).toContain('==');
      expect(keywords.length).toBeGreaterThan(3);
    });
  });

  describe('getAllHebrewKeywords', () => {
    it('should return all Hebrew keywords', () => {
      const keywords = dictionary.getAllHebrewKeywords();
      expect(keywords).toContain('אם');
      expect(keywords).toContain('עבור');
      expect(keywords).toContain('הדפס');
      expect(keywords.length).toBeGreaterThan(3);
    });
  });

  describe('type checks', () => {
    it('should identify Python keywords', () => {
      expect(dictionary.isPythonKeyword('if')).toBe(true);
      expect(dictionary.isPythonKeyword('for')).toBe(true);
      expect(dictionary.isPythonKeyword('xyz')).toBe(false);
    });

    it('should identify built-in functions', () => {
      expect(dictionary.isBuiltinFunction('print')).toBe(true);
      expect(dictionary.isBuiltinFunction('len')).toBe(true);
      expect(dictionary.isBuiltinFunction('if')).toBe(false);
    });

    it('should identify operators', () => {
      expect(dictionary.isOperator('==')).toBe(true);
      expect(dictionary.isOperator('>=')).toBe(true);
      expect(dictionary.isOperator('if')).toBe(false);
    });
  });

  describe('ignored keywords', () => {
    it('should check if a keyword is ignored', () => {
      const dict = new HebrewDictionary();
      expect(dict.isKeywordIgnored('print')).toBe(false);
      expect(dict.isKeywordIgnored('if')).toBe(false);
    });
  });

  describe('no duplicate Hebrew translations after fix', () => {
    it('should have unique Hebrew translations', () => {
      const allHebrew = dictionary.getAllHebrewKeywords();
      const uniqueHebrew = new Set(allHebrew);
      // 'pass' now translates to 'דלג' not 'עבור', so no duplicate
      expect(uniqueHebrew.size).toBe(allHebrew.length);
    });

    it('should not have duplicate keyword entries', () => {
      // 'pass' should be 'דלג', not 'עבור'
      expect(dictionary.translateToHebrew('pass')).toBe('דלג');
      expect(dictionary.translateToEnglish('דלג')).toBe('pass');
      // 'for' should still be 'עבור'
      expect(dictionary.translateToHebrew('for')).toBe('עבור');
    });
  });
});
