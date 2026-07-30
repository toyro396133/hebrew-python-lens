import { HebrewDictionary } from './dictionary';

export interface TokenInfo {
  text: string;
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
  type: 'keyword' | 'identifier' | 'string' | 'comment' | 'operator' | 'builtin';
  hebrewTranslation?: string;
}

export class PythonASTParser {
  private dictionary: HebrewDictionary;
  private keywordRegex: RegExp;
  private stringRegex: RegExp;
  private commentRegex: RegExp;
  private operatorRegex: RegExp;

  constructor(dictionary: HebrewDictionary) {
    this.dictionary = dictionary;
    
    // Regular expressions for Python syntax
    this.keywordRegex = new RegExp(
      `\\b(${this.dictionary.getAllEnglishKeywords().join('|')})\\b`,
      'g'
    );
    
    this.stringRegex = /(['"])(?:(?!\1|\\).|\\.)*\1/g;
    this.commentRegex = /#.*/g;
    this.operatorRegex = /==|!=|<=|>=|\+=|-=|\*=|\/=|\/\/=|%=|\*\*=|&=|\|=|\^=|<<=|>>=|&|\||\^|~|<<|>>|\/\/|\/|\*|\+|-|%|\*\*|<|>/g;
  }

  public parse(code: string): TokenInfo[] {
    const tokens: TokenInfo[] = [];
    const lines = code.split('\n');

    for (let lineNum = 0; lineNum < lines.length; lineNum++) {
      const line = lines[lineNum];
      const lineTokens = this.parseLine(line, lineNum);
      tokens.push(...lineTokens);
    }

    return tokens;
  }

  private parseLine(line: string, lineNum: number): TokenInfo[] {
    const tokens: TokenInfo[] = [];
    
    // First, identify and skip strings and comments
    const stringMatches = this.findMatches(line, this.stringRegex);
    const commentMatches = this.findMatches(line, this.commentRegex);
    
    // Create a set of positions to skip
    const skipPositions = new Set<number>();
    stringMatches.forEach(match => {
      for (let i = match.start; i < match.end; i++) {
        skipPositions.add(i);
      }
    });
    commentMatches.forEach(match => {
      for (let i = match.start; i < match.end; i++) {
        skipPositions.add(i);
      }
    });

    // Add string tokens
    stringMatches.forEach(match => {
      tokens.push({
        text: match.text,
        startLine: lineNum,
        startColumn: match.start,
        endLine: lineNum,
        endColumn: match.end,
        type: 'string'
      });
    });

    // Add comment tokens
    commentMatches.forEach(match => {
      tokens.push({
        text: match.text,
        startLine: lineNum,
        startColumn: match.start,
        endLine: lineNum,
        endColumn: match.end,
        type: 'comment'
      });
    });

    // Find keywords and operators (not in strings/comments)
    const keywordMatches = this.findMatches(line, this.keywordRegex);
    keywordMatches.forEach(match => {
      // Skip if inside string or comment
      if (this.isPositionInSkipRange(match.start, skipPositions)) {
        return;
      }

      const hebrewTranslation = this.dictionary.translateToHebrew(match.text);
      let tokenType: 'keyword' | 'builtin' | 'operator' = 'keyword';

      if (this.dictionary.isBuiltinFunction(match.text)) {
        tokenType = 'builtin';
      } else if (this.dictionary.isOperator(match.text)) {
        tokenType = 'operator';
      }

      tokens.push({
        text: match.text,
        startLine: lineNum,
        startColumn: match.start,
        endLine: lineNum,
        endColumn: match.end,
        type: tokenType,
        hebrewTranslation: hebrewTranslation || undefined
      });
    });

    // Find operators that might not be caught by keyword regex
    const operatorMatches = this.findMatches(line, this.operatorRegex);
    operatorMatches.forEach(match => {
      // Skip if inside string or comment
      if (this.isPositionInSkipRange(match.start, skipPositions)) {
        return;
      }

      const hebrewTranslation = this.dictionary.translateToHebrew(match.text);
      if (hebrewTranslation) {
        tokens.push({
          text: match.text,
          startLine: lineNum,
          startColumn: match.start,
          endLine: lineNum,
          endColumn: match.end,
          type: 'operator',
          hebrewTranslation: hebrewTranslation
        });
      }
    });

    return tokens.sort((a, b) => a.startColumn - b.startColumn);
  }

  private findMatches(text: string, regex: RegExp): Array<{text: string, start: number, end: number}> {
    const matches: Array<{text: string, start: number, end: number}> = [];
    let match;
    
    // Reset regex state
    regex.lastIndex = 0;
    
    while ((match = regex.exec(text)) !== null) {
      matches.push({
        text: match[0],
        start: match.index,
        end: match.index + match[0].length
      });
    }
    
    return matches;
  }

  private isPositionInSkipRange(position: number, skipPositions: Set<number>): boolean {
    return skipPositions.has(position);
  }

  public translateCodeToHebrew(code: string): string {
    const tokens = this.parse(code);
    let result = code;
    
    // Process tokens in reverse order to maintain correct positions
    const sortedTokens = [...tokens].sort((a, b) => {
      if (a.startLine !== b.startLine) return b.startLine - a.startLine;
      return b.startColumn - a.startColumn;
    });

    for (const token of sortedTokens) {
      if (token.hebrewTranslation && token.type !== 'string' && token.type !== 'comment') {
        const lines = result.split('\n');
        const line = lines[token.startLine];
        
        const before = line.substring(0, token.startColumn);
        const after = line.substring(token.endColumn);
        
        lines[token.startLine] = before + token.hebrewTranslation + after;
        result = lines.join('\n');
      }
    }

    return result;
  }

  public translateCodeToEnglish(code: string): string {
    const lines = code.split('\n');
    
    for (let lineNum = 0; lineNum < lines.length; lineNum++) {
      const line = lines[lineNum];
      let translatedLine = line;
      
      // Skip strings and comments
      const stringMatches = this.findMatches(line, this.stringRegex);
      const commentMatches = this.findMatches(line, this.commentRegex);
      
      const skipPositions = new Set<number>();
      stringMatches.forEach(match => {
        for (let i = match.start; i < match.end; i++) {
          skipPositions.add(i);
        }
      });
      commentMatches.forEach(match => {
        for (let i = match.start; i < match.end; i++) {
          skipPositions.add(i);
        }
      });

      // Translate Hebrew keywords to English
      const hebrewKeywords = this.dictionary.getAllHebrewKeywords();
      
      for (const hebrewKeyword of hebrewKeywords) {
        const regex = new RegExp(`\\b${hebrewKeyword}\\b`, 'g');
        let match;
        
        while ((match = regex.exec(line)) !== null) {
          if (!this.isPositionInSkipRange(match.index, skipPositions)) {
            const englishTranslation = this.dictionary.translateToEnglish(hebrewKeyword);
            if (englishTranslation) {
              const before = translatedLine.substring(0, match.index);
              const after = translatedLine.substring(match.index + hebrewKeyword.length);
              translatedLine = before + englishTranslation + after;
              
              // Adjust for the change in length
              const lengthDiff = englishTranslation.length - hebrewKeyword.length;
              regex.lastIndex += lengthDiff;
            }
          }
        }
      }
      
      lines[lineNum] = translatedLine;
    }

    return lines.join('\n');
  }
}