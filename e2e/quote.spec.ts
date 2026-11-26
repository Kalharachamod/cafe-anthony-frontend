import { expect, test } from '@playwright/test';
import { ADMIN_EMAIL, API, adminLogin, inDays, mailsAbout } from './helpers';

/**
 * The whole quote journey (B12): 7 steps -> reference on the thank-you page ->
 * both emails in Mailpit -> the enquiry in the admin.
 */
test('a visitor can request a catering quote', async ({ page }) => {
  const started = Date.now();
  const email = `e2e-${started}@example.com`;
  await page.goto('/catering/quote');
  const next = () => page.getByRole('button', { name: /^Next/ }).click();

  // 1 · contact
  await page.locator('#name').fill('E2E Test Customer');
  await page.locator('#email').fill(email);
  await page.locator('#phone').fill('0412 345 678');
  await page.locator('#contactMethod').getByLabel('Email', { exact: true }).check();
  await next();

  // 2 · event
  await page.locator('#eventType').selectOption('Birthday');
  await page.locator('#date').fill(inDays(21));
  await page.locator('#start').fill('12:00');
  await page.locator('#end').fill('16:00');
  await page.locator('#guests').fill('40');
  await page.locator('#venueAddress').fill('1 King William St');
  await page.locator('#suburb').fill('Adelaide');
  await page.locator('#postcode').fill('5000');
  await page.locator('#venueType').getByLabel('Indoor').check();
  await next();

  // 3 · package
  await page.locator('input[name="package"]').nth(1).check();
  await page.locator('#serviceStyle').getByLabel(/Drop-off/).check();
  await page.locator('#mains input').first().check();
  await page.locator('#drinks').getByLabel('Juice').check();
  await page.locator('#spice').getByLabel('Mild').check();
  await next();

  // 4 · dietary
  await page.locator('#halal').getByLabel('No').check();
  await next();

  // 5 · budget
  await page.locator('#budget').selectOption('Not sure yet');
  await page.locator('input#depositAck').check();
  await page.locator('#invoice').getByLabel('No').check();
  await next();

  // 6 · additional (all optional)
  await next();

  // 7 · confirm: the button never says "Book" (7.45)
  await page.locator('input#terms').check();
  const send = page.getByRole('button', { name: 'Request a quote' });
  await expect(send).toBeVisible();
  // the server refuses requests filled in faster than 5 seconds (spam check)
  await page.waitForTimeout(Math.max(0, 6_000 - (Date.now() - started)));
  await send.click();

  await expect(page).toHaveURL(/\/catering\/quote\/sent\/CAT-\d{4}-\d{4}$/);
  const reference = decodeURIComponent(page.url().split('/').pop()!);
  await expect(page.getByText(reference)).toBeVisible();

  // both emails (sent in the background, so allow a few seconds)
  await expect.poll(async () => (await mailsAbout(reference)).length, { timeout: 30_000 }).toBe(2);
  const mails = await mailsAbout(reference);
  const toCafe = mails.find((m) => m.Subject.startsWith('Catering enquiry'))!;
  expect(toCafe.ReplyTo[0].Address).toBe(email); // Reply goes to the customer (9.4)
  expect(mails.some((m) => m.To[0].Address === email)).toBe(true);

  // the enquiry is in the admin
  test.skip(!ADMIN_EMAIL, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to check the admin');
  await adminLogin(page);
  await page.goto(`${API}/admin/enquiries`);
  await expect(page.getByRole('link', { name: reference })).toBeVisible();
});
