import { test, expect, type Page } from '@playwright/test'

// Nothing outside this machine may be reached, so a mistake in the setup cannot send a real message
test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => url.hostname !== '127.0.0.1',
    (route) => route.abort(),
  )
  // Arrange and act for every test: open the page
  await page.goto('/')
})

const fillContactForm = async (page: Page, message: string) => {
  await page.getByRole('button', { name: 'Contact me' }).click()
  const dialog = page.getByRole('dialog', { name: 'Send me a message' })
  await dialog.getByLabel('Name').fill('Ada Lovelace')
  await dialog.getByLabel('Email').fill('ada@example.com')
  await dialog.getByLabel('Message').fill(message)
  return dialog
}

test('shows the profile, skills and work experience', async ({ page }) => {
  // Assert
  await expect(page).toHaveTitle('Test Person | CV')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Test Person',
  )
  await expect(page.getByRole('heading', { name: 'Languages' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Developer' })).toBeVisible()
  await expect(page.getByText('Mar 2024 – Present')).toBeVisible()
  await expect(page.getByTestId('pdf-link')).toHaveAttribute(
    'href',
    'https://example.com/cv.pdf',
  )
})

test('sends a message from the contact form', async ({ page }) => {
  // Arrange
  const dialog = await fillContactForm(page, 'Hello there')
  const request = page.waitForRequest(
    (sent) => sent.url().endsWith('/contact') && sent.method() === 'POST',
  )

  // Act
  await dialog.getByRole('button', { name: 'Send message' }).click()

  // Assert
  expect((await request).postDataJSON()).toEqual({
    token: 'e2e-token',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    message: 'Hello there',
  })
  await expect(page.getByRole('status')).toHaveText('Message sent')
  await expect(dialog).toBeHidden()
})

test('keeps the form open when the message is rejected', async ({ page }) => {
  // Arrange
  const dialog = await fillContactForm(page, 'Please fail')

  // Act
  await dialog.getByRole('button', { name: 'Send message' }).click()

  // Assert
  await expect(page.getByRole('status')).toHaveText('Message rejected')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByLabel('Message')).toHaveValue('Please fail')
})

test('fits a phone screen without sideways scrolling', async ({ page }) => {
  // Act
  await page.setViewportSize({ width: 375, height: 800 })

  // Assert
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})
