import { HebrewDictionary } from './dictionary';

export interface TokenInfo {
  text: string;
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
  type: 'keyword' | 'identifier' | 'string' | 'comment' | 'operator' | 'builtin' | 'module_call';
  hebrewTranslation?: string;
}

interface MatchRange {
  text: string;
  start: number;
  end: number;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class PythonASTParser {
  private dictionary: HebrewDictionary;
  private keywordRegex: RegExp;
  private hebrewKeywordRegex: RegExp;
  private operatorRegex: RegExp;
  private moduleCallRegex: RegExp;
  private hebrewApiCallRegex: RegExp;

  constructor(dictionary: HebrewDictionary) {
    this.dictionary = dictionary;
    
    const allEnglishKeywords = this.dictionary.getAllEnglishKeywords();
    const escaped = allEnglishKeywords.map(k => escapeRegex(k));
    this.keywordRegex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'g');
    
    const allHebrewKeywords = this.dictionary.getAllHebrewKeywords();
    const escapedHebrew = allHebrewKeywords.map(k => escapeRegex(k));
    this.hebrewKeywordRegex = new RegExp(
      `(?<=^|[^\\w\\u0590-\\u05FF])(${escapedHebrew.join('|')})(?=$|[^\\w\\u0590-\\u05FF])`,
      'gu'
    );
    
    this.operatorRegex = /==|!=|<=|>=|\+=|-=|\*=|%=|\*\*=|&=|\|=|\^=|<<=|>>=|~|<<|>>|\/\/|\/|\*|\+|-|%|\*\*/g;
    this.moduleCallRegex = /([a-zA-Z_][a-zA-Z0-9_]*)\.([a-zA-Z_][a-zA-Z0-9_.]*)(?=\s*\()/g;

    // Build Hebrew module call regex for reverse translation
    // The API name after the dot can be Hebrew chars or ASCII identifiers
    const moduleTranslations = this.dictionary.getModuleTranslations();
    const hebrewModuleNames = Object.values(moduleTranslations);
    const escapedHebrewModules = hebrewModuleNames.map(m => escapeRegex(m));
    this.hebrewApiCallRegex = new RegExp(
      `(${escapedHebrewModules.join('|')})\\.([\\w\\u0590-\\u05FF][\\w\\u0590-\\u05FF.]*)(?=\\s*\\()`,
      'gu'
    );
  }

  public parse(code: string): TokenInfo[] {
    const tokens: TokenInfo[] = [];
    const lines = code.split('\n');
    let inMultiLineString: string | null = null;

    for (let lineNum = 0; lineNum < lines.length; lineNum++) {
      const line = lines[lineNum];
      const lineResult = this.parseLine(line, lineNum, inMultiLineString);
      inMultiLineString = lineResult.nextState;
      tokens.push(...lineResult.tokens);
    }
    return tokens;
  }

  private parseLine(line: string, lineNum: number, inMultiLineString: string | null): { tokens: TokenInfo[], nextState: string | null } {
    if (inMultiLineString) {
      const closeIdx = line.indexOf(inMultiLineString);
      if (closeIdx !== -1) {
        const tokens: TokenInfo[] = [{
          text: line.substring(0, closeIdx + 3),
          startLine: lineNum,
          startColumn: 0,
          endLine: lineNum,
          endColumn: closeIdx + 3,
          type: 'string'
        }];
        const rest = line.substring(closeIdx + 3);
        if (rest.length > 0) {
          tokens.push(...this.parseLineContent(rest, lineNum, closeIdx + 3));
        }
        return { tokens, nextState: null };
      }
      return {
        tokens: [{
          text: line,
          startLine: lineNum,
          startColumn: 0,
          endLine: lineNum,
          endColumn: line.length,
          type: 'string'
        }],
        nextState: inMultiLineString
      };
    }

    const contentTokens = this.parseLineContent(line, lineNum, 0);
    
    let nextState: string | null = null;
    for (const token of contentTokens) {
      if (token.type === 'string') {
        const startsTripleDouble = token.text.startsWith('"""');
        const startsTripleSingle = token.text.startsWith("'''");
        const endsTripleDouble = token.text.endsWith('"""') && token.text.length > 3;
        const endsTripleSingle = token.text.endsWith("'''") && token.text.length > 3;
        
        if ((startsTripleDouble && !endsTripleDouble) ||
            (startsTripleSingle && !endsTripleSingle) ||
            token.text === '"""' ||
            token.text === "'''") {
          nextState = startsTripleDouble || token.text === '"""' ? '"""' : "'''";
        }
      }
    }
    return { tokens: contentTokens, nextState };
  }

  private parseLineContent(line: string, lineNum: number, columnOffset: number): TokenInfo[] {
    const tokens: TokenInfo[] = [];
    
    const skipRanges = this.findSkipRanges(line);
    const skipPositions = new Set<number>();
    for (const range of skipRanges) {
      for (let i = range.start; i < range.end; i++) {
        skipPositions.add(i);
      }
    }

    for (const range of skipRanges) {
      tokens.push({
        text: range.text,
        startLine: lineNum,
        startColumn: range.start + columnOffset,
        endLine: lineNum,
        endColumn: range.end + columnOffset,
        type: range.text.startsWith('#') ? 'comment' : 'string'
      });
    }

    // Find module.function() calls first
    const moduleCallMatches = this.findModuleCalls(line, skipPositions);
    const moduleCallSkipPositions = new Set<number>(skipPositions);
    for (const match of moduleCallMatches) {
      for (let i = match.start; i < match.end; i++) {
        moduleCallSkipPositions.add(i);
      }
    }

    for (const match of moduleCallMatches) {
      const translated = this.dictionary.translateApiName(match.text);
      if (translated) {
        tokens.push({
          text: match.text,
          startLine: lineNum,
          startColumn: match.start + columnOffset,
          endLine: lineNum,
          endColumn: match.end + columnOffset,
          type: 'module_call',
          hebrewTranslation: translated.translated,
        });
      }
    }

    // Find keywords and builtins
    const keywordMatches = this.findMatches(line, this.keywordRegex);
    keywordMatches.forEach(match => {
      if (this.isPositionInSkipRange(match.start, moduleCallSkipPositions)) return;

      const hebrewTranslation = this.dictionary.translateToHebrew(match.text);
      if (!hebrewTranslation) return;

      let tokenType: 'keyword' | 'builtin' | 'operator' = 'keyword';
      if (this.dictionary.isBuiltinFunction(match.text)) tokenType = 'builtin';
      else if (this.dictionary.isOperator(match.text)) tokenType = 'operator';

      tokens.push({
        text: match.text,
        startLine: lineNum,
        startColumn: match.start + columnOffset,
        endLine: lineNum,
        endColumn: match.end + columnOffset,
        type: tokenType,
        hebrewTranslation
      });
    });

    return tokens.sort((a, b) => (a.startColumn - columnOffset) - (b.startColumn - columnOffset));
  }

  private findModuleCalls(line: string, skipPositions: Set<number>): MatchRange[] {
    const matches: MatchRange[] = [];

    this.moduleCallRegex.lastIndex = 0;
    let match;
    while ((match = this.moduleCallRegex.exec(line)) !== null) {
      if (this.isPositionInSkipRange(match.index, skipPositions)) continue;

      const modulePart = match[1];
      const fullMatch = match[0];

      if (this.dictionary.isPythonKeyword(modulePart) ||
          this.dictionary.isBuiltinFunction(modulePart) ||
          !this.dictionary.isModule(modulePart)) {
        continue;
      }

      matches.push({
        text: fullMatch,
        start: match.index,
        end: match.index + fullMatch.length,
      });
    }
    return matches;
  }

  private findSkipRanges(line: string): MatchRange[] {
    const ranges: MatchRange[] = [];
    // Collect string ranges first so a `#` inside a string
    // (e.g. x = "#notacomment") is NOT treated as a comment start.
    this.findStringRanges(line, ranges);
    const commentStart = this.findCommentStart(line, ranges);
    if (commentStart !== -1) {
      ranges.push({ text: line.substring(commentStart), start: commentStart, end: line.length });
    }
    ranges.sort((a, b) => a.start - b.start);
    return this.mergeRanges(ranges);
  }

  /** Find the first '#' that is outside any string range (i.e. a real comment). */
  private findCommentStart(line: string, stringRanges: MatchRange[]): number {
    for (let i = 0; i < line.length; i++) {
      if (line[i] !== '#') continue;
      const insideString = stringRanges.some(r => i >= r.start && i < r.end);
      if (!insideString) return i;
    }
    return -1;
  }

  private findStringRanges(line: string, ranges: MatchRange[]): void {
    let i = 0;
    while (i < line.length) {
      const tripleSingle = line.substring(i).startsWith("'''");
      const tripleDouble = line.substring(i).startsWith('"""');
      
      if (tripleSingle || tripleDouble) {
        const quote = tripleSingle ? "'''" : '"""';
        const start = i;
        const rest = line.substring(i + 3);
        const endIdx = rest.indexOf(quote);
        if (endIdx !== -1) {
          ranges.push({ text: line.substring(start, i + 3 + endIdx + 3), start, end: i + 3 + endIdx + 3 });
          i = i + 3 + endIdx + 3;
        } else {
          ranges.push({ text: line.substring(start), start, end: line.length });
          i = line.length;
        }
        continue;
      }

      const ch = line[i];
      if (ch === "'" || ch === '"') {
        const start = i;
        i++;
        let escaped = false;
        while (i < line.length) {
          if (escaped) { escaped = false; i++; continue; }
          if (line[i] === '\\') { escaped = true; i++; continue; }
          if (line[i] === ch) { i++; break; }
          i++;
        }
        ranges.push({ text: line.substring(start, i), start, end: i });
        continue;
      }
      i++;
    }
  }

  private mergeRanges(ranges: MatchRange[]): MatchRange[] {
    if (ranges.length === 0) return [];
    const merged: MatchRange[] = [];
    let current = ranges[0];
    for (let i = 1; i < ranges.length; i++) {
      if (ranges[i].start <= current.end) {
        current = { text: current.text + ranges[i].text.substring(current.end - ranges[i].start), start: current.start, end: Math.max(current.end, ranges[i].end) };
      } else {
        merged.push(current);
        current = ranges[i];
      }
    }
    merged.push(current);
    return merged;
  }

  private findMatches(text: string, regex: RegExp): MatchRange[] {
    const matches: MatchRange[] = [];
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
      matches.push({ text: match[0], start: match.index, end: match.index + match[0].length });
    }
    return matches;
  }

  private isPositionInSkipRange(position: number, skipPositions: Set<number>): boolean {
    return skipPositions.has(position);
  }

  public translateCodeToHebrew(code: string): string {
    const tokens = this.parse(code);
    return this.applyReverseReplacements(code, tokens);
  }

  public translateCodeToEnglish(code: string): string {
    const lines = code.split('\n');
    let inMultiLineString: string | null = null;

    for (let lineNum = 0; lineNum < lines.length; lineNum++) {
      const line = lines[lineNum];

      if (inMultiLineString) {
        const closeIdx = line.indexOf(inMultiLineString);
        if (closeIdx !== -1) inMultiLineString = null;
        continue;
      }

      const tripleDouble = line.includes('"""');
      const tripleSingle = line.includes("'''");
      if (tripleDouble || tripleSingle) {
        const tripleDoubleStart = tripleDouble ? line.indexOf('"""') : -1;
        const tripleSingleStart = tripleSingle ? line.indexOf("'''") : -1;
        let tripleStart: number;
        let quoteType: string;
        if (tripleDoubleStart !== -1 && (tripleSingleStart === -1 || tripleDoubleStart < tripleSingleStart)) {
          tripleStart = tripleDoubleStart; quoteType = '"""';
        } else if (tripleSingleStart !== -1) {
          tripleStart = tripleSingleStart; quoteType = "'''";
        } else { tripleStart = -1; quoteType = ''; }
        if (tripleStart !== -1) {
          const afterStart = line.substring(tripleStart + 3);
          const closeIdx = afterStart.indexOf(quoteType);
          if (closeIdx === -1) { inMultiLineString = quoteType; continue; }
        }
      }

      const skipRanges = this.findSkipRanges(line);
      const skipPositions = new Set<number>();
      for (const range of skipRanges) {
        for (let i = range.start; i < range.end; i++) skipPositions.add(i);
      }

      let translatedLine = line;

      // STEP 1: Reverse-translate Hebrew module calls
      const hebrewCalls = this.findMatches(line, this.hebrewApiCallRegex);
      const sortedHebrew = [...hebrewCalls].sort((a, b) => b.start - a.start);
      for (const callMatch of sortedHebrew) {
        if (!this.isPositionInSkipRange(callMatch.start, skipPositions)) {
          const dotIdx = callMatch.text.indexOf('.');
          const hebrewModule = callMatch.text.substring(0, dotIdx);
          const apiPart = callMatch.text.substring(dotIdx + 1);
          const englishModule = this.dictionary.reverseTranslateModule(hebrewModule);
          if (englishModule) {
            const before = translatedLine.substring(0, callMatch.start);
            const after = translatedLine.substring(callMatch.end);
            translatedLine = before + englishModule + '.' + apiPart + after;
          }
        }
      }

      // STEP 2: Reverse-translate individual Hebrew keywords
      const hebrewMatches = this.findMatches(translatedLine, this.hebrewKeywordRegex);
      const sorted = [...hebrewMatches].sort((a, b) => b.start - a.start);
      for (const match of sorted) {
        if (!this.isPositionInSkipRange(match.start, skipPositions)) {
          const englishTranslation = this.dictionary.translateToEnglish(match.text);
          if (englishTranslation) {
            const before = translatedLine.substring(0, match.start);
            const after = translatedLine.substring(match.end);
            translatedLine = before + englishTranslation + after;
          }
        }
      }

      lines[lineNum] = translatedLine;
    }

    return lines.join('\n');
  }

  private applyReverseReplacements(code: string, tokens: TokenInfo[]): string {
    let result = code;
    const sortedTokens = [...tokens].sort((a, b) => {
      if (a.startLine !== b.startLine) return b.startLine - a.startLine;
      return b.startColumn - a.startColumn;
    });

    for (const token of sortedTokens) {
      if (token.hebrewTranslation && token.type !== 'string' && token.type !== 'comment') {
        const lines = result.split('\n');
        const line = lines[token.startLine];
        lines[token.startLine] = line.substring(0, token.startColumn) + token.hebrewTranslation + line.substring(token.endColumn);
        result = lines.join('\n');
      }
    }
    return result;
  }
}
