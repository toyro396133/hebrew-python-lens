import { Page, expect } from '@playwright/test'

/** Navigate to the root home page */
export async function goHome(page: Page) {
  await page.goto('/#/')
  await page.waitForLoadState('networkidle')
}

/** Navigate to the releases dashboard */
export async function goToReleases(page: Page) {
  await page.goto('/#/releases')
  await page.waitForLoadState('networkidle')
}

/** Wait for Monaco Editor to fully load */
export async function waitForMonaco(page: Page) {
  // Wait for the monaco editor container
  await page.waitForSelector('.monaco-editor', { timeout: 15_000 })
  // Wait for view-lines to have content (editor fully rendered)
  await page.waitForSelector('.view-line', { timeout: 10_000 })
}

/**
 * Set the Monaco editor content by driving Monaco's own API.
 *
 * Note: writing to the hidden <textarea> and dispatching an input event does NOT
 * update Monaco's model — Monaco keeps its own buffer and the textarea is only
 * the accessibility/IME surface. The reliable path is the editor's model API,
 * which @monaco-editor/react exposes on window.monaco after load.
 */
export async function setMonacoText(page: Page, text: string) {
  // Wait for Monaco API to be available with a live editor
  await page.waitForFunction(() => {
    const w = window as unknown as {
      monaco?: { editor?: { getEditors?: () => unknown[]; getModels?: () => unknown[] } }
    }
    return !!(w.monaco?.editor && (w.monaco.editor.getEditors?.().length ?? 0) > 0)
  }, undefined, { timeout: 15_000 })

  // Set the LIVE editor's model value — fires Monaco's onDidChangeModelContent,
  // which @monaco-editor/react wires to React state, triggering translation.
  await page.evaluate((content: string) => {
    const w = window as unknown as {
      monaco?: {
        editor?: {
          getEditors?: () => Array<{ getModel: () => { setValue: (v: string) => void } | null }>
          getModels?: () => Array<{ setValue: (v: string) => void }>
        }
      }
    }
    const editor = w.monaco?.editor
    const live = editor?.getEditors?.()?.[0]
    const model = live?.getModel() ?? editor?.getModels?.()?.at(-1)
    if (model) model.setValue(content)
  }, text)

  // Wait for the translation debounce + React state update to settle
  await page.waitForTimeout(1_200)
}

/**
 * Switch to a tab by its visible text and wait for the editor to re-render.
 * Returns a locator for the first view-line (for chaining assertions).
 */
export async function switchTab(page: Page, tabLabel: string) {
  const tab = page.locator('.tab-btn', { hasText: tabLabel })
  await tab.click()
  // Wait for the tab to become active (class indicates it)
  await expect(tab).toHaveClass(/active/, { timeout: 5_000 })
  // Wait for the editor to re-render after tab switch
  await page.waitForSelector('.view-line', { timeout: 10_000 })
}

/**
 * Wait for ANY view-line to contain expected text (auto-retrying).
 * Monaco splits code into multiple .view-line divs, so we search across all of them.
 * Use this instead of hardcoded timeouts after tab switches.
 */
export async function expectAnyLineToContain(page: Page, text: string, timeout = 8_000) {
  const lines = page.locator('.view-line')
  await expect(lines).toContainText([text], { timeout })
}
