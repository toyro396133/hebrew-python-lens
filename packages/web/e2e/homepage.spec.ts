import { test, expect } from '@playwright/test'
import { goHome, goToReleases } from './helpers'

test.describe('Homepage', () => {

  test('should load the homepage with correct title', async ({ page }) => {
    await goHome(page)
    await expect(page).toHaveTitle(/Hebrew Python Lens/)
  })

  test('should display hero section with heading', async ({ page }) => {
    await goHome(page)
    const heroTitle = page.locator('.hero-title')
    await expect(heroTitle).toBeVisible()
    await expect(heroTitle).toContainText('Hebrew Python Lens')
  })

  test('should display the version badge', async ({ page }) => {
    await goHome(page)
    const badge = page.locator('.hero-badge')
    await expect(badge).toBeVisible()
    await expect(badge).toContainText('גרסה 1.0.0')
  })

  test('should display the subtitle in Hebrew', async ({ page }) => {
    await goHome(page)
    const subtitle = page.locator('.hero-subtitle')
    await expect(subtitle).toBeVisible()
    await expect(subtitle).toContainText('בעברית')
  })

  test('should display CTA buttons', async ({ page }) => {
    await goHome(page)
    const tryNowBtn = page.locator('.btn-primary')
    await expect(tryNowBtn).toBeVisible()
    await expect(tryNowBtn).toContainText('נסה עכשיו')

    const vsCodeBtn = page.locator('.btn-vscode')
    await expect(vsCodeBtn).toBeVisible()
    await expect(vsCodeBtn).toContainText('VS Code.dev')
  })

  test('should display marketplace badges', async ({ page }) => {
    await goHome(page)
    const badgeRow = page.locator('.hero-badges-row')
    await expect(badgeRow).toBeVisible()

    const marketplaceLink = page.locator('.marketplace-badge').first()
    await expect(marketplaceLink).toBeVisible()
    await expect(marketplaceLink).toContainText('Marketplace')
  })

  test('should display the compatible badge', async ({ page }) => {
    await goHome(page)
    const compatibleBadge = page.locator('.badge-compatible')
    await expect(compatibleBadge).toBeVisible()
    await expect(compatibleBadge).toContainText('vscode.dev')
  })

  test('should display example code cards', async ({ page }) => {
    await goHome(page)
    const exampleCards = page.locator('.example-card')
    const count = await exampleCards.count()
    expect(count).toBeGreaterThanOrEqual(2)
    await expect(exampleCards.first()).toBeVisible()
  })

  test('should display features section with 6 cards', async ({ page }) => {
    await goHome(page)
    const featuresSection = page.locator('#features')
    await expect(featuresSection).toBeVisible()

    const featureCards = page.locator('.feature-card')
    const count = await featureCards.count()
    expect(count).toBe(6)
  })

  test('should display the demo section with Monaco editor', async ({ page }) => {
    await goHome(page)
    const demoSect = page.locator('#demo')
    await expect(demoSect).toBeVisible()
    await expect(demoSect.locator('.section-title')).toContainText('נסה עכשיו')
  })

  test('should have working navigation links', async ({ page }) => {
    await goHome(page)

    // Check navbar links
    const navLinks = page.locator('.nav-links')
    await expect(navLinks.locator('a[href="#features"]')).toBeVisible()
    await expect(navLinks.locator('a[href="#demo"]')).toBeVisible()

    // Check releases link
    const releasesLink = page.locator('.nav-link-releases')
    await expect(releasesLink).toBeVisible()
    await expect(releasesLink).toContainText('גרסאות')

    // Click releases link
    await releasesLink.click()
    await page.waitForTimeout(500)
    // Should navigate to /#/releases
    expect(page.url()).toContain('/#/releases')
  })

  test('should display footer with all columns', async ({ page }) => {
    await goHome(page)
    const footer = page.locator('.footer')
    await expect(footer).toBeVisible()

    const footerCols = page.locator('.footer-col')
    const count = await footerCols.count()
    expect(count).toBe(3)

    // Check first column title
    await expect(footerCols.nth(0).locator('h4')).toContainText('מוצר')
    await expect(footerCols.nth(1).locator('h4')).toContainText('תיעוד')
    await expect(footerCols.nth(2).locator('h4')).toContainText('הרחבות')
  })

  test('should have correct meta tags', async ({ page }) => {
    await goHome(page)

    // Check meta description
    const metaDesc = page.locator('meta[name="description"]')
    await expect(metaDesc).toHaveAttribute('content', /שכבת תצוגה/)

    // Check RTL direction
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('html')).toHaveAttribute('lang', 'he')

    // Check OG tags
    const ogTitle = page.locator('meta[property="og:title"]')
    await expect(ogTitle).toHaveAttribute('content', /Hebrew Python Lens/)
  })
})
