import { HebrewDictionary } from '../dictionary';
import { PythonASTParser } from '../ast_parser';
import { DebouncedTranslator } from '../debounced_translator';

describe('DebouncedTranslator', () => {
  let dictionary: HebrewDictionary;
  let parser: PythonASTParser;
  let translator: DebouncedTranslator;

  beforeEach(() => {
    jest.useFakeTimers();
    dictionary = new HebrewDictionary();
    parser = new PythonASTParser(dictionary);
    translator = new DebouncedTranslator(parser, 300);
  });

  afterEach(() => {
    jest.useRealTimers();
    translator.cancel();
  });

  describe('translate', () => {
    it('should debounce translation calls', () => {
      const callback = jest.fn();
      translator.setCallback(callback);

      translator.translate('if x > 5:');
      translator.translate('if x > 10:');
      translator.translate('if x > 15:');

      // Fast-forward past debounce delay
      jest.advanceTimersByTime(300);

      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith('if x > 15:', expect.stringContaining('אם'));
    });

    it('should not process if code has not changed', () => {
      const callback = jest.fn();
      translator.setCallback(callback);

      translator.translate('if x > 5:');
      translator.translate('if x > 5:'); // Same code

      jest.advanceTimersByTime(300);

      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should translate code and return Hebrew version via callback', () => {
      const callback = jest.fn();
      translator.setCallback(callback);

      translator.translate('print("hello")');
      jest.advanceTimersByTime(300);

      expect(callback).toHaveBeenCalledWith(
        'print("hello")',
        expect.stringContaining('הדפס')
      );
    });
  });

  describe('translateImmediate', () => {
    it('should translate immediately without debouncing', () => {
      const result = translator.translateImmediate('if x > 5:');
      expect(result).toContain('אם');
    });
  });

  describe('cancel', () => {
    it('should cancel pending translation', () => {
      const callback = jest.fn();
      translator.setCallback(callback);

      translator.translate('if x > 5:');
      translator.cancel();

      jest.advanceTimersByTime(300);

      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('setDebounceDelay', () => {
    it('should update debounce delay', () => {
      translator.setDebounceDelay(100);
      const callback = jest.fn();
      translator.setCallback(callback);

      translator.translate('if x > 5:');
      jest.advanceTimersByTime(100);

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('reset', () => {
    it('should cancel and clear last code', () => {
      translator.translate('if x > 5:');
      translator.reset();

      expect(translator.getLastCode()).toBe('');
    });
  });
});
