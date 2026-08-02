import { test, expect } from '@playwright/test'
import { goToReleases } from './helpers'

test.describe('Releases Dashboard', () => {

  test('should load the releases page with correct title', async ({ page }) => {
    await goToReleases(page)
    await expect(page.locator('.releases-title')).toBeVisible()
    await expect(page.locator('.releases-title')).toContainText('Release Dashboard')
  })

  test('should display the releases badge', async ({ page }) => {
    await goToReleases(page)
    const badge = page.locator('.releases-badge')
    await expect(badge).toBeVisible()
    await expect(badge).toContainText('Hebrew Python Lens')
  })

  test('should show pipeline status section', async ({ page }) => {
    await goToReleases(page)
    const pipelineSection = page.locator('.releases-section').first()
    await expect(pipelineSection).toBeVisible()
    await expect(pipelineSection).toContainText('סטטוס הפצה')
  })

  test('should display 4 pipeline cards', async ({ page }) => {
    await goToReleases(page)
    const pipelineCards = page.locator('.pipeline-card')
    const count = await pipelineCards.count()
    expect(count).toBe(4)
  })

  test('should display pipeline stages in order', async ({ page }) => {
    await goToReleases(page)
    const pipelineCards = page.locator('.pipeline-card')

    // First card should be "מתוכנן" (pending)
    await expect(pipelineCards.nth(0)).toContainText('מתוכנן')
    // Last card should be "Stable"
    await expect(pipelineCards.nth(3)).toContainText('Stable')
  })

  test('should show badges section', async ({ page }) => {
    await goToReleases(page)
    // Badges section is the second section
    const badgesSection = page.locator('.releases-section').nth(1)
    await expect(badgesSection).toBeVisible()
    await expect(badgesSection).toContainText('סטטוס הרחבות')
  })

  test('should display badge cards with image and name', async ({ page }) => {
    await goToReleases(page)
    const badgeCards = page.locator('.badge-card')
    const count = await badgeCards.count()
    expect(count).toBeGreaterThanOrEqual(3)

    // Each badge should have an image and a name
    const firstBadge = badgeCards.first()
    await expect(firstBadge.locator('.badge-img')).toBeVisible()
    await expect(firstBadge.locator('.badge-name')).toBeVisible()
  })

  test('should show version history section', async ({ page }) => {
    await goToReleases(page)
    const historySection = page.locator('.releases-section').nth(2)
    await expect(historySection).toBeVisible()
    await expect(historySection).toContainText('היסטוריית גרסאות')
  })

  test('should display release cards with versions', async ({ page }) => {
    await goToReleases(page)
    const releaseCards = page.locator('.release-card')
    const count = await releaseCards.count()
    expect(count).toBeGreaterThanOrEqual(2) // At least 2 releases

    // All release cards should have a version badge
    const firstCard = releaseCards.first()
    await expect(firstCard.locator('.release-version')).toBeVisible()
  })

  test('should display changelog items in release cards', async ({ page }) => {
    await goToReleases(page)
    const releaseCards = page.locator('.release-card')
    const firstCard = releaseCards.first()

    // Should have a changelog list
    const changelog = firstCard.locator('.release-changelog li')
    const count = await changelog.count()
    expect(count).toBeGreaterThanOrEqual(1)
  })

  test('should show download buttons for completed releases', async ({ page }) => {
    await goToReleases(page)
    // The completed release (v1.0.0) should have download buttons
    const completedCard = page.locator('.release-card.release-completed')
    await expect(completedCard).toBeVisible()

    const dlBtns = completedCard.locator('.dl-btn')
    const count = await dlBtns.count()
    expect(count).toBeGreaterThanOrEqual(1)
  })

  test('should show the releases footer with back link', async ({ page }) => {
    await goToReleases(page)
    const footer = page.locator('.releases-footer')
    await expect(footer).toBeVisible()
    await expect(footer).toContainText('Hebrew Python Lens')
    await expect(footer).toContainText('חזרה')
  })

  test('should have correct status badges on release cards', async ({ page }) => {
    await goToReleases(page)
    const statusBadges = page.locator('.release-status-badge')
    const count = await statusBadges.count()
    expect(count).toBeGreaterThanOrEqual(2)

    // First release should have a status
    const firstStatus = await statusBadges.first().textContent()
    expect(firstStatus).toBeTruthy()
  })
})
