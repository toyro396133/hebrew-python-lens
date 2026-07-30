import hebrewMap from './hebrew_map.json';

export interface TranslationMap {
  [english: string]: string;
}

export class HebrewDictionary {
  private pythonKeywords: TranslationMap;
  private builtinFunctions: TranslationMap;
  private operators: TranslationMap;

  constructor() {
    this.pythonKeywords = hebrewMap.python_keywords;
    this.builtinFunctions = hebrewMap.builtin_functions;
    this.operators = hebrewMap.operators;
  }

  public translateToHebrew(englishWord: string): string | null {
    // Check keywords first
    if (this.pythonKeywords[englishWord]) {
      return this.pythonKeywords[englishWord];
    }
    
    // Check built-in functions
    if (this.builtinFunctions[englishWord]) {
      return this.builtinFunctions[englishWord];
    }
    
    // Check operators
    if (this.operators[englishWord]) {
      return this.operators[englishWord];
    }
    
    return null;
  }

  public translateToEnglish(hebrewWord: string): string | null {
    // Reverse lookup in keywords
    const keywordEntry = Object.entries(this.pythonKeywords).find(
      ([_, hebrew]) => hebrew === hebrewWord
    );
    if (keywordEntry) return keywordEntry[0];

    // Reverse lookup in built-in functions
    const functionEntry = Object.entries(this.builtinFunctions).find(
      ([_, hebrew]) => hebrew === hebrewWord
    );
    if (functionEntry) return functionEntry[0];

    // Reverse lookup in operators
    const operatorEntry = Object.entries(this.operators).find(
      ([_, hebrew]) => hebrew === hebrewWord
    );
    if (operatorEntry) return operatorEntry[0];

    return null;
  }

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

  public isPythonKeyword(word: string): boolean {
    return word in this.pythonKeywords;
  }

  public isBuiltinFunction(word: string): boolean {
    return word in this.builtinFunctions;
  }

  public isOperator(word: string): boolean {
    return word in this.operators;
  }
}