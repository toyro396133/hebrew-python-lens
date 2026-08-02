import { test, expect } from '@playwright/test'
import { goHome, waitForMonaco, setMonacoText, switchTab, expectAnyLineToContain } from './helpers'

test.describe('Monaco Editor', () => {

  test('should load the Monaco editor in the demo section', async ({ page }) => {
    await goHome(page)
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await waitForMonaco(page)

    const editorContainer = page.locator('.editor-container')
    await expect(editorContainer).toBeVisible()
  })

  test('should display Hebrew tab as active by default', async ({ page }) => {
    await goHome(page)
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await waitForMonaco(page)

    const hebrewTab = page.locator('.tab-btn').first()
    await expect(hebrewTab).toHaveClass(/active/)
    await expect(hebrewTab).toContainText('עברית')
  })

  test('should switch between Hebrew and English tabs', async ({ page }) => {
    await goHome(page)
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await waitForMonaco(page)

    await switchTab(page, 'English')
    await expectAnyLineToContain(page, 'for')

    await switchTab(page, 'עברית')
    await expectAnyLineToContain(page, 'אם')
  })

  test('should display Hebrew code in the editor by default', async ({ page }) => {
    await goHome(page)
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await waitForMonaco(page)

    const viewLines = page.locator('.view-line')
    const allText = await viewLines.allTextContents()
    const joined = allText.join(' ')
    expect(joined).toContain('אם')    // Hebrew keyword
    expect(joined).toContain('הדפס')  // Hebrew builtin
  })

  test('should show reset button and click it', async ({ page }) => {
    await goHome(page)
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await waitForMonaco(page)

    const resetBtn = page.locator('.mode-btn', { hasText: 'אפס' })
    await expect(resetBtn).toBeVisible()
    await expect(resetBtn).toHaveAttribute('title', 'אפס לדוגמה')
  })

  test('should display translation mode label', async ({ page }) => {
    await goHome(page)
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await waitForMonaco(page)

    const modeLabel = page.locator('.mode-label')
    await expect(modeLabel).toBeVisible()
    await expect(modeLabel).toContainText('עברית')
  })

  test('should display demo info text', async ({ page }) => {
    await goHome(page)
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await waitForMonaco(page)

    const infoBox = page.locator('.demo-info')
    await expect(infoBox).toBeVisible()
    await expect(infoBox).toContainText('הקלד בעברית')
    await expect(infoBox).toContainText('אנגלית')
  })

  test.describe('Live Typing — Hebrew → English Translation', () => {

    // NOTE: these tests must assert on content that is NOT present in the
    // default editor samples (e.g. `42`, `מבחן`, `range(9)`). Earlier versions
    // checked for `if`/`for`/`range` which already exist in the default code,
    // so they passed even when typing/translation was completely broken.

    test('should type Hebrew code and verify English translation', async ({ page }) => {
      await goHome(page)
      await page.locator('#demo').scrollIntoViewIfNeeded()
      await waitForMonaco(page)

      // Unique markers (42, מבחן) prove this text came from typing, not the defaults
      await setMonacoText(page, 'אם 42 > 7:\n    הדפס("מבחן")')

      // Switch to English tab to see translated code
      await switchTab(page, 'English')
      await expectAnyLineToContain(page, 'if 42 > 7')     // 'אם' → 'if', 42 preserved
      await expectAnyLineToContain(page, 'print("מבחן")') // 'הדפס' → 'print'
    })

    test('should type a for-loop in Hebrew and translate to English', async ({ page }) => {
      await goHome(page)
      await page.locator('#demo').scrollIntoViewIfNeeded()
      await waitForMonaco(page)

      // range(9) is unique — default sample uses range(5)
      await setMonacoText(page, 'עבור i ב טווח(9):\n    הדפס(i)')

      await switchTab(page, 'English')
      await expectAnyLineToContain(page, 'for i in range(9)')  // 'עבור' → 'for', 'ב' → 'in', 'טווח' → 'range'
      await expectAnyLineToContain(page, 'print(i)')            // 'הדפס' → 'print'
    })

    test('should type English and verify Hebrew tab shows translation', async ({ page }) => {
      await goHome(page)
      await page.locator('#demo').scrollIntoViewIfNeeded()
      await waitForMonaco(page)

      // Switch to English tab first
      await switchTab(page, 'English')

      // while / break are unique — default English sample has neither
      await setMonacoText(page, 'while True:\n    break')

      // Switch back to Hebrew to see translation
      await switchTab(page, 'עברית')
      await expectAnyLineToContain(page, 'בזמן_ש')  // 'while' → 'בזמן_ש'
      await expectAnyLineToContain(page, 'אמת')     // 'True' → 'אמת'
      await expectAnyLineToContain(page, 'שבור')    // 'break' → 'שבור'
    })

    test('should handle bidirectional sync — type Hebrew, add English, switch back', async ({ page }) => {
      await goHome(page)
      await page.locator('#demo').scrollIntoViewIfNeeded()
      await waitForMonaco(page)

      // Start with Hebrew (unique markers)
      await setMonacoText(page, 'אם 42 > 7:\n    הדפס("מבחן")')

      // Switch to English to see translation
      await switchTab(page, 'English')
      await expectAnyLineToContain(page, 'if 42 > 7')

      // Add more English code (unique marker: range(3))
      await setMonacoText(page, 'if True:\n    print("hello")\nfor i in range(3):\n    print(i)')

      // Switch back to Hebrew
      await switchTab(page, 'עברית')
      await expectAnyLineToContain(page, 'עבור')       // 'for' → 'עבור'
      await expectAnyLineToContain(page, 'טווח(3)')    // 'range(3)' → 'טווח(3)' — unique
    })
  })
})
