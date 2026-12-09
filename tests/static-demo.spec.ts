import { expect, test } from '@playwright/test'

test.skip(process.env.VITE_STATIC_DEMO !== 'true', 'Runs only in the GitHub Pages static-demo build.')

test('static demo loads, persists edits, and analyzes requests without an API server', async ({ page }) => {
  await page.goto(process.env.STATIC_DEMO_URL ?? '.')
  await page.getByRole('button', { name: 'Explore as judge' }).click()
  await expect(page.getByRole('status')).toContainText('saved in this browser only')
  await expect(page.getByRole('heading', { name: /Good projects start/ })).toBeVisible()
  await page.getByRole('button', { name: 'Manage Client portal' }).click()
  await page.getByRole('dialog', { name: 'Manage brief' }).getByLabel('Project name').fill('Client portal demo')
  await page.getByRole('button', { name: 'Save name' }).click()
  await expect(page.getByRole('button', { name: 'Manage Client portal demo' })).toBeVisible()
  await page.waitForTimeout(400)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Manage Client portal demo' })).toBeVisible()
  const openNavigation = page.getByRole('button', { name: 'Open navigation' })
  if (await openNavigation.isVisible()) await openNavigation.click()
  await page.getByRole('link', { name: 'Request input' }).click()
  await page.getByRole('button', { name: 'Analyse request' }).click()
  await expect(page).toHaveURL(/\/analysis$/)
  await expect(page.getByTestId('requirement-card').first()).toBeVisible()
})
