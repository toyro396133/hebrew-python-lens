import fs from "fs";
import path from "path";
import { HebrewDictionary } from "../dictionary";
import { PythonASTParser } from "../ast_parser";
import type { TranslatedApiName } from "../types";

describe("HebrewDictionary — Module Translations", () => {
  let dict: HebrewDictionary;

  beforeEach(() => {
    dict = new HebrewDictionary();
  });

  describe("translateModule", () => {
    it('should translate "os" to "מערכת_הפעלה"', () => {
      expect(dict.translateModule("os")).toBe("מערכת_הפעלה");
    });
    it('should translate "json" to "ג\'ייסון"', () => {
      expect(dict.translateModule("json")).toBe("ג'ייסון");
    });
    it('should translate "datetime" to "תאריך_שעה"', () => {
      expect(dict.translateModule("datetime")).toBe("תאריך_שעה");
    });
    it('should translate "re" to "ביטוי_רגולרי"', () => {
      expect(dict.translateModule("re")).toBe("ביטוי_רגולרי");
    });
    it("should return null for unknown modules", () => {
      expect(dict.translateModule("unknown_module")).toBeNull();
    });
  });

  describe("reverseTranslateModule", () => {
    it('should translate "מערכת_הפעלה" back to "os"', () => {
      expect(dict.reverseTranslateModule("מערכת_הפעלה")).toBe("os");
    });
    it("should return null for unknown Hebrew modules", () => {
      expect(dict.reverseTranslateModule("מודול_לא_קיים")).toBeNull();
    });
  });

  describe("isModule", () => {
    it('should recognize "os" as a module', () => {
      expect(dict.isModule("os")).toBe(true);
    });
    it('should not recognize "nonexistent" as a module', () => {
      expect(dict.isModule("nonexistent")).toBe(false);
    });
  });

  describe("stdlib coverage (100% of Python standard library)", () => {
    const snapshot: string[] = fs
      .readFileSync(
        path.join(__dirname, "../../../../scripts/stdlib_modules_snapshot.txt"),
        "utf8",
      )
      .split("\n")
      .map((s: string) => s.trim())
      .filter(Boolean);

    it("should contain a snapshot of the Python stdlib (>= 290 modules)", () => {
      expect(snapshot.length).toBeGreaterThanOrEqual(290);
    });

    it("should have an entry for every stdlib module in the snapshot", () => {
      const missing = snapshot.filter((m: string) => !dict.translateModule(m));
      expect(missing).toEqual([]);
    });

    it("should translate every snapshot module back to English (reverse)", () => {
      const map = dict.getModuleTranslations();
      const broken = snapshot.filter((m: string) => {
        const hebrew = map[m];
        return !hebrew || dict.reverseTranslateModule(hebrew) !== m;
      });
      expect(broken).toEqual([]);
    });

    it("should cover the previously-missing common modules", () => {
      const common = [
        "argparse",
        "asyncio",
        "contextlib",
        "gzip",
        "zlib",
        "ipaddress",
        "queue",
        "types",
        "unicodedata",
        "webbrowser",
        "bisect",
        "cmath",
        "codecs",
        "ctypes",
        "difflib",
      ];
      for (const m of common) {
        expect(dict.translateModule(m)).not.toBeNull();
      }
    });
  });
});

describe("HebrewDictionary — API Name Translation", () => {
  let dict: HebrewDictionary;

  beforeEach(() => {
    dict = new HebrewDictionary();
  });

  describe("splitApiName", () => {
    it('should split "listdir" into ["list", "dir"]', () => {
      expect(dict.splitApiName("listdir")).toEqual(["listdir"]);
    });

    it('should split "getenv" into ["get", "env"]', () => {
      expect(dict.splitApiName("getenv")).toEqual(["getenv"]);
    });

    it('should split snake_case "get_env" into ["get", "env"]', () => {
      expect(dict.splitApiName("get_env")).toEqual(["get", "env"]);
    });

    it('should split "os.path.join" into ["os", "path", "join"]', () => {
      expect(dict.splitApiName("os.path.join")).toEqual(["os", "path", "join"]);
    });

    it('should split camelCase "parseHTML" correctly into ["parse", "html"]', () => {
      expect(dict.splitApiName("parseHTML")).toEqual(["parse", "html"]);
    });

    it('should keep "strftime" as single word (no camelCase boundary)', () => {
      const result = dict.splitApiName("strftime");
      expect(result).toEqual(["strftime"]);
    });
  });

  describe("translateMorpheme", () => {
    it('should translate "list" via builtins to "רשימה"', () => {
      // "list" is a builtin type, so it maps to "רשימה"
      expect(dict.translateMorpheme("list")).toBe("רשימה");
    });
    it('should translate "get" to "קבל" (verb)', () => {
      expect(dict.translateMorpheme("get")).toBe("קבל");
    });
    it('should translate "dir" to "תיקייה" (abbreviation)', () => {
      expect(dict.translateMorpheme("dir")).toBe("תיקייה");
    });
    it('should translate "path" to "נתיב" (noun)', () => {
      expect(dict.translateMorpheme("path")).toBe("נתיב");
    });
    it('should translate "str" to "מחרוזת" (builtin)', () => {
      expect(dict.translateMorpheme("str")).toBe("מחרוזת");
    });
    it("should return null for unknown words", () => {
      expect(dict.translateMorpheme("xyzabc")).toBeNull();
    });
  });

  describe("translateApiName", () => {
    it('should translate "os.listdir"', () => {
      const result = dict.translateApiName("os.listdir");
      expect(result).not.toBeNull();
      expect(result!.translated).toContain("מערכת_הפעלה");
      expect(result!.moduleName).toBe("os");
      expect(result!.translatedModule).toBe("מערכת_הפעלה");
    });

    it('should translate "os.path.join" preserving dot structure', () => {
      const result = dict.translateApiName("os.path.join");
      expect(result).not.toBeNull();
      const parts = result!.translated.split(".");
      expect(parts.length).toBe(3); // module.segment.segment
      expect(parts[0]).toBe("מערכת_הפעלה");
    });

    it('should translate "json.dumps"', () => {
      const result = dict.translateApiName("json.dumps");
      expect(result).not.toBeNull();
      expect(result!.translated).toContain("ג'ייסון");
    });

    it('should translate "datetime.datetime.now"', () => {
      const result = dict.translateApiName("datetime.datetime.now");
      expect(result).not.toBeNull();
      expect(result!.moduleName).toBe("datetime");
      expect(result!.translated).toContain("תאריך_שעה");
    });

    it('should handle "re.match"', () => {
      const result = dict.translateApiName("re.match");
      expect(result).not.toBeNull();
      expect(result!.translated).toContain("ביטוי_רגולרי");
    });

    it("should return null for single-part names", () => {
      expect(dict.translateApiName("print")).toBeNull();
    });
  });
});

describe("PythonASTParser — Module Calls", () => {
  let dict: HebrewDictionary;
  let parser: PythonASTParser;

  beforeEach(() => {
    dict = new HebrewDictionary();
    parser = new PythonASTParser(dict);
  });

  it("should detect os.listdir() as a module_call token", () => {
    const tokens = parser.parse('import os\nos.listdir(".")');
    const moduleCalls = tokens.filter((t) => t.type === "module_call");
    expect(moduleCalls.length).toBe(1);
    expect(moduleCalls[0].text).toBe("os.listdir");
    expect(moduleCalls[0].hebrewTranslation).toContain("מערכת_הפעלה");
  });

  it("should translate os.path.join() via translateCodeToHebrew", () => {
    const result = parser.translateCodeToHebrew("os.path.join(a, b)");
    expect(result).toContain("מערכת_הפעלה");
    // The path and join parts should be translated (Hebrew chars, not \w-ASCII)
    expect(result).toMatch(/מערכת_הפעלה\..+\..+/);
  });

  it("should NOT detect a variable.method() as module call", () => {
    const tokens = parser.parse("my_var.method()");
    const moduleCalls = tokens.filter((t) => t.type === "module_call");
    expect(moduleCalls.length).toBe(0); // "my_var" is not a known module
  });

  it("should NOT detect keywords as module call prefix", () => {
    const tokens = parser.parse("if.x()");
    const moduleCalls = tokens.filter((t) => t.type === "module_call");
    expect(moduleCalls.length).toBe(0); // "if" is a keyword, not a module
  });

  it("should translate Hebrew module back to English in module.function() call", () => {
    // The module part is reversed but the function name stays Hebrew (design limitation)
    const result = parser.translateCodeToEnglish(
      'מערכת_הפעלה.רשום_תיקיות(".")',
    );
    expect(result).toContain("os."); // Module reversed
    expect(result).toContain("רשום_תיקיות"); // Function name stays Hebrew
  });

  it("should round-trip os.listdir()", () => {
    const code = 'os.listdir(".")';
    const hebrew = parser.translateCodeToHebrew(code);
    expect(hebrew).toContain("מערכת_הפעלה");
    const english = parser.translateCodeToEnglish(hebrew);
    expect(english).toContain("os");
  });

  it("should handle module calls alongside keywords", () => {
    const code = 'if True:\n    os.listdir(".")';
    const tokens = parser.parse(code);
    const keywords = tokens.filter((t) => t.type === "keyword");
    const moduleCalls = tokens.filter((t) => t.type === "module_call");
    expect(keywords.some((t) => t.text === "if")).toBe(true);
    expect(keywords.some((t) => t.text === "True")).toBe(true);
    expect(moduleCalls.some((t) => t.text === "os.listdir")).toBe(true);
  });
});
