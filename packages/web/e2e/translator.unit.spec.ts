import { test, expect } from '@playwright/test'
import { Translator } from '../src/lib/translator'

/**
 * Unit tests for the browser Translator engine (no browser needed).
 *
 * These cover the `#`-inside-string regression (x = "#notacomment"): a `#`
 * inside a string must NOT be treated as the start of a comment, so keywords
 * after it still translate. The KEY distinguishing cases put a keyword AFTER a
 * #-containing string on the SAME line — with the old line-prefix-`#` check
 * those keywords were wrongly swallowed, so every test below would fail if the
 * fix were reverted.
 *
 * NOTE: the web engine is line-based (see .hebrewlensrc.example) — it tracks
 * quote state per line, so multi-line triple-quoted strings are NOT covered
 * here (the core ast_parser covers those).
 */
test.describe('Translator — `#` inside strings (unit)', () => {
  const translator = new Translator()

  test('same line: keywords AFTER a #-containing string still translate', () => {
    // Old behavior: line starts with x = "#hash", so `if True else` on the SAME
    // line was treated as a comment (line-prefix contains `#`). New behavior:
    // the `#` is inside the string, so `if True else` translates.
    const { hebrew } = translator.translateCode('x = "#hash" if True else 1')
    expect(hebrew).toContain('#hash')
    expect(hebrew).toContain('אם')    // if → אם
    expect(hebrew).toContain('אמת')   // True → אמת
    expect(hebrew).toContain('אחרת')  // else → אחרת
  })

  test('keywords inside a #-containing string are NOT translated', () => {
    // `not` and `if` are both keywords, but inside the string they must stay put
    const { hebrew } = translator.translateCode('x = "# not if"')
    expect(hebrew).toBe('x = "# not if"')
  })

  test('backslash escape: escaped quote keeps # inside the string', () => {
    // Python: x = 'it\'s # not' and True — the escaped quote must not end the
    // string, so the `#` stays inside it and `and True` (same line, after the
    // string) still translate. With a broken escape the `#` would land outside
    // the string and `and True` would be swallowed.
    const code = String.raw`x = 'it\'s # not' and True`
    const { hebrew } = translator.translateCode(code)
    expect(hebrew).toContain("s # not'") // string content preserved
    expect(hebrew).toContain('וגם')      // and → וגם (after the string)
    expect(hebrew).toContain('אמת')      // True → אמת
  })

  test('single-line triple-quoted: # inside is not a comment', () => {
    const { hebrew } = translator.translateCode('x = """# not if""" if True:')
    expect(hebrew).toContain('"""# not if"""')
    expect(hebrew).toContain('אם')   // if after the closing triple quote
    expect(hebrew).toContain('אמת')  // True → אמת
  })

  test('comment AFTER a string still hides keywords', () => {
    const { hebrew } = translator.translateCode('x = "#hash" # if hidden\nprint("ok")')
    expect(hebrew).toContain('# if hidden')   // the real comment is preserved
    expect(hebrew).not.toContain('אם')        // `if` in the comment is NOT translated
    expect(hebrew).toContain('הדפס')          // print → הדפס (outside the comment)
  })

  test('boundary: token offsets are correct when a string contains #', () => {
    // "x = \"#notacomment\"" is 18 chars (0..17), \n at 18, so `if` starts at 19
    const { tokens } = translator.translateCode('x = "#notacomment"\nif True:')
    const ifToken = tokens.find(t => t.original === 'if')
    const trueToken = tokens.find(t => t.original === 'True')
    expect(ifToken).toBeDefined()
    expect(ifToken!.from).toBe(19)
    expect(ifToken!.to).toBe(21)
    expect(trueToken).toBeDefined()
    expect(trueToken!.from).toBe(22)
    expect(trueToken!.to).toBe(26)
  })

  test('boundary: keyword at the very start of a later line still translates', () => {
    const { hebrew } = translator.translateCode('x = "#a"\nfor i in range(3):')
    expect(hebrew).toContain('עבור')  // for → עבור at line start
    expect(hebrew).toContain('טווח')  // range → טווח
  })
})
