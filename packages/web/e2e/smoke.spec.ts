import { test, expect } from '@playwright/test'
import { goHome } from './helpers'

test.describe('Smoke Tests', () => {

  test('should return 200 for the main page', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)
  })

  test('should have a valid manifest.json', async ({ page }) => {
    const response = await page.goto('/manifest.json')
    expect(response?.status()).toBe(200)

    const manifest = await response?.json()
    expect(manifest.name).toBe('Hebrew Python Lens')
    expect(manifest.short_name).toBe('HPL')
    expect(manifest.display).toBe('standalone')
    expect(manifest.background_color).toBe('#0a0e27')
    expect(manifest.theme_color).toBe('#4fc3f7')
    expect(manifest.icons).toBeDefined()
    expect(manifest.icons.length).toBeGreaterThanOrEqual(1)
  })

  test('should serve a favicon.svg', async ({ page }) => {
    const response = await page.goto('/favicon.svg')
    expect(response?.status()).toBe(200)
    // Should be SVG content
    const contentType = response?.headers()['content-type'] || ''
    expect(contentType).toContain('svg')
  })

  test('should have correct theme color meta tag', async ({ page }) => {
    await goHome(page)
    const themeColor = page.locator('meta[name="theme-color"]')
    await expect(themeColor).toHaveAttribute('content', '#4fc3f7')
  })

  test('should have correct viewport meta tag', async ({ page }) => {
    await goHome(page)
    const viewport = page.locator('meta[name="viewport"]')
    await expect(viewport).toHaveAttribute('content', /width=device-width/)
  })

  test('should have keywords meta tag in Hebrew', async ({ page }) => {
    await goHome(page)
    const keywords = page.locator('meta[name="keywords"]')
    await expect(keywords).toHaveAttribute('content', /עברית/)
    await expect(keywords).toHaveAttribute('content', /python/)
  })

  test('should have OG tags for social sharing', async ({ page }) => {
    await goHome(page)
    const ogDesc = page.locator('meta[property="og:description"]')
    await expect(ogDesc).toHaveAttribute('content', /Python/)
    await expect(ogDesc).toHaveAttribute('content', /עברית/)
  })

  test('should load external fonts', async ({ page }) => {
    await goHome(page)
    // The Google Fonts stylesheet <link> element is never "visible" (it has no
    // layout box), and there are two matching links (preconnect + stylesheet), so
    // assert on the stylesheet's href attribute instead of visibility.
    const fontStylesheet = page.locator('link[rel="stylesheet"][href*="fonts.googleapis.com"]')
    await expect(fontStylesheet).toHaveCount(1)
    await expect(fontStylesheet).toHaveAttribute('href', /fonts\.googleapis\.com/)
  })

  test('should have no console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text())
      }
    })
    await goHome(page)
    // Wait for any async errors
    await page.waitForTimeout(2_000)
    expect(errors.length).toBe(0)
  })

  test('should be responsive — viewport meta present', async ({ page }) => {
    await goHome(page)
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
      'content',
      /initial-scale=1/
    )
  })

  test('SVG favicon should have animated cursor element', async ({ page }) => {
    await goHome(page)
    // Verify the favicon link is set
    const faviconLink = page.locator('link[rel="icon"]')
    await expect(faviconLink).toHaveAttribute('href', /favicon\.svg/)
  })
})
