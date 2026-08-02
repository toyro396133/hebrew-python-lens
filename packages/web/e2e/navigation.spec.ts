import { test, expect } from '@playwright/test'
import { goHome, goToReleases } from './helpers'

/**
 * Regression tests for the HashRouter + section-anchor bug.
 *
 * With HashRouter the URL hash is reserved for routing, so plain
 * `href="#features"` / `href="#demo"` anchors would navigate to an unknown
 * route and render a blank page. Section links must scroll via JS instead.
 *
 * Each test asserts two things:
 *   1. The page is NOT blank (home content is still mounted).
 *   2. The target section becomes visible in the viewport.
 */
test.describe('Section Navigation (no blank page)', () => {

  test('Hero CTA "נסה עכשיו" scrolls to the demo section', async ({ page }) => {
    await goHome(page)

    await page.locator('.btn-primary').click()

    // Page must not be blank — home content still mounted
    await expect(page.locator('.hero')).toBeVisible()
    // Target section scrolled into view
    await expect(page.locator('#demo')).toBeInViewport({ timeout: 5_000 })
  })

  test('NavBar "תכונות" scrolls to the features section', async ({ page }) => {
    await goHome(page)

    await page.locator('.nav-links a[href="#features"]').click()

    await expect(page.locator('.hero')).toBeVisible()
    await expect(page.locator('#features')).toBeInViewport({ timeout: 5_000 })
  })

  test('NavBar "נסה עכשיו" scrolls to the demo section', async ({ page }) => {
    await goHome(page)

    await page.locator('.nav-links a[href="#demo"]').click()

    await expect(page.locator('.hero')).toBeVisible()
    await expect(page.locator('#demo')).toBeInViewport({ timeout: 5_000 })
  })

  test('Footer "הדגמה" scrolls to the demo section', async ({ page }) => {
    await goHome(page)

    // Footer has its own #demo link (text differs from NavBar)
    await page.locator('.footer-col a[href="#demo"]').click()

    await expect(page.locator('.hero')).toBeVisible()
    await expect(page.locator('#demo')).toBeInViewport({ timeout: 5_000 })
  })

  test('from /releases, clicking a section link returns home and scrolls', async ({ page }) => {
    await goToReleases(page)
    await expect(page.locator('.releases-title')).toBeVisible()

    // Section links live in the NavBar which is present on every route
    await page.locator('.nav-links a[href="#features"]').click()

    // Should navigate back to the home route (not a blank page)
    await expect(page.locator('.hero')).toBeVisible()
    await expect(page.locator('#features')).toBeInViewport({ timeout: 5_000 })
  })

  test('clicking "גרסאות" still navigates to the releases dashboard', async ({ page }) => {
    await goHome(page)

    await page.locator('.nav-link-releases').click()

    await expect(page.locator('.releases-title')).toBeVisible()
    expect(page.url()).toContain('/#/releases')
  })
})
