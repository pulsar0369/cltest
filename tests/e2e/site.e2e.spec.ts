import { expect, test } from '@playwright/test'

import { createPortalFixtures } from './fixtures'

let fixtures: Awaited<ReturnType<typeof createPortalFixtures>>

test.beforeAll(async () => {
  fixtures = await createPortalFixtures()
})

test.afterAll(async () => {
  await fixtures?.cleanup()
})

test.describe('public website', () => {
  test('homepage shows the hero and links to contact', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.getByRole('link', { name: /start a project|get in touch/i }).first().click()
    await expect(page).toHaveURL(/\/contact$/)
    await expect(page.getByRole('heading', { level: 1, name: /let’s talk/i })).toBeVisible()
  })

  test('unknown pages show a friendly 404', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  })
})

test.describe('contact form', () => {
  test('shows validation errors, then sends a valid message', async ({ page }) => {
    await page.goto('/contact')

    await page.getByLabel('Name').fill('A')
    await page.getByLabel('Email').fill('not-an-email')
    await page.getByLabel('How can we help?').fill('short')
    await page.getByRole('button', { name: 'Send message' }).click()

    await expect(page.getByText('Please enter a valid email address.')).toBeVisible()
    await expect(page.getByText('Message must be at least 10 characters.')).toBeVisible()
    // What the visitor typed is kept after an error.
    await expect(page.getByLabel('Name')).toHaveValue('A')

    await page.getByLabel('Name').fill('Playwright Visitor')
    await page.getByLabel('Email').fill('visitor@test.example')
    await page.getByLabel('How can we help?').fill(`I would like a new website. (${fixtures.run})`)
    await page.getByRole('button', { name: 'Send message' }).click()

    await expect(page.getByRole('status')).toContainText('Thanks!')
  })
})

test.describe('client portal', () => {
  test('redirects signed-out visitors to the login page', async ({ page }) => {
    await page.goto('/portal')
    await expect(page).toHaveURL(/\/login$/)
  })

  test('rejects a wrong password with a generic message', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(fixtures.user.email)
    await page.getByLabel('Password').fill('wrong-password')
    await page.getByRole('button', { name: 'Sign in' }).click()
    // (Next.js adds its own empty role="alert" route announcer, so match by text.)
    await expect(page.getByRole('alert').filter({ hasText: 'not correct' })).toBeVisible()
  })

  test('a client sees only their own projects, then signs out', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(fixtures.user.email)
    await page.getByLabel('Password').fill(fixtures.user.password)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL(/\/portal$/)
    await expect(page.getByRole('heading', { name: `Welcome back, ${fixtures.user.name}` })).toBeVisible()
    await expect(page.getByText(fixtures.ownOrg)).toBeVisible()
    await expect(page.getByRole('heading', { name: fixtures.ownProject })).toBeVisible()
    await expect(page.getByText(fixtures.otherProject)).toHaveCount(0)

    // The REST API applies the same isolation: only this client's projects, no staff notes.
    const apiProjects = await page.evaluate(() =>
      fetch('/api/projects?depth=0&limit=100').then((response) => response.json()),
    )
    const titles = apiProjects.docs.map((doc: { title: string }) => doc.title)
    expect(titles).toContain(fixtures.ownProject)
    expect(titles).not.toContain(fixtures.otherProject)
    expect(apiProjects.docs.some((doc: object) => 'internalNotes' in doc)).toBe(false)

    // Clients are not allowed into the admin panel.
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/admin\/unauthorized$/)
    await expect(page.getByText('this user does not have access to the admin panel')).toBeVisible()

    await page.goto('/portal')

    await page.getByRole('button', { name: 'Sign out' }).click()
    await expect(page).toHaveURL(/\/login$/)
    await page.goto('/portal')
    await expect(page).toHaveURL(/\/login$/)
  })
})
