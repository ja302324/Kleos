import { expect, test } from '@playwright/test'

test.beforeEach(({ page }) => {
  page.on('pageerror', (error) => { throw error })
})

for (const [path, heading] of [
  ['/', /creative spirit/],
  ['/signin', 'Welcome back'],
  ['/signup', 'Begin your journey'],
  ['/privacy', /privacy/i],
]) {
  test(`${path} opens`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible()
  })
}

test('the landing page does not download Supabase or the dashboard', async ({ page }) => {
  const scripts = []
  page.on('request', (r) => { if (r.resourceType() === 'script') scripts.push(r.url()) })
  await page.goto('/', { waitUntil: 'networkidle' })
  expect(scripts.length).toBeGreaterThan(0)
  expect(scripts.filter((url) => /supabase|Dashboard/i.test(url))).toEqual([])
})

test('every dashboard section opens', async ({ page }) => {
  await page.goto('/dashboard')
  for (const [button, text] of [
    ['Home', 'What will you create today?'],
    ['New Brief', 'Describe your vision'],
    ['Projects', 'Your library'],
    ['Settings', 'Account'],
  ]) {
    await page.locator(`button[title="${button}"]`).click()
    await expect(page.getByText(text, { exact: true })).toBeVisible()
  }
})
