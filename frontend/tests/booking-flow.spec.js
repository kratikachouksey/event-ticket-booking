import { randomUUID } from 'node:crypto'
import { test, expect } from '@playwright/test'

test('registers, searches, books tickets, and cancels a booking', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Create an account' }).click()
  await page.getByLabel('Your name').fill('Gather Test')
  await page.getByLabel('Email address').fill(`gather-${randomUUID()}@example.com`)
  await page.getByLabel('Password').fill('gather-test-password')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: 'Upcoming events' })).toBeVisible()
  await expect(page.locator('.event-card')).toHaveCount(4)
  await page.screenshot({ path: '../screenshots/gather-events.png', fullPage: true })

  await page.getByLabel('Event name').fill('Stories on Stage')
  await page.getByRole('button', { name: 'Search' }).click()
  const event = page.locator('.event-card').filter({ hasText: 'Stories on Stage' })
  await expect(event).toHaveCount(1)
  await event.getByLabel('Tickets for Stories on Stage').fill('2')
  await event.getByRole('button', { name: 'Book' }).click()
  await expect(page.getByRole('status')).toContainText('Your tickets are confirmed')

  await page.getByRole('button', { name: 'My bookings' }).click()
  const booking = page.locator('.booking-card')
  await expect(booking).toContainText('Stories on Stage')
  await expect(booking).toContainText('$70.00')
  await page.screenshot({ path: '../screenshots/gather-bookings.png', fullPage: true })
  await booking.getByRole('button', { name: 'Cancel booking' }).click()
  await expect(booking.locator('.booking-status')).toContainText('Cancelled')
})
