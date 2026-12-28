import { expect, test } from '@playwright/test'

// Needs a real Supabase behind the build. CI starts a throwaway local one.
test('a new account can sign up, sign in, load its profile and sign out', async ({ page }) => {
  const email = `ci-${Date.now()}@example.com`

  await page.goto('/signup')
  await page.getByLabel('Name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill('correct-horse-1')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.waitForURL('**/signin')

  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill('correct-horse-1')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL('**/dashboard')

  await page.locator('button[title="Settings"]').click()
  await expect(page.getByText('Ada Lovelace')).toBeVisible()
  await expect(page.getByText(email)).toBeVisible()

  await page.getByRole('button', { name: 'Sign out' }).last().click()
  await page.waitForURL('**/signin')
})

test('a wrong password is refused', async ({ page }) => {
  await page.goto('/signin')
  await page.getByLabel('Email').fill('nobody@example.com')
  await page.getByLabel('Password').fill('wrong-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Invalid login credentials')).toBeVisible()
})
