import { expect, test } from '@playwright/test';
import { ADMIN_EMAIL, API, adminLogin } from './helpers';

/** A price changed in the admin shows on the website's menu (10.2, 10.17). The old price is put back afterwards. */
test('a price changed in the admin shows on the menu', async ({ page, context }) => {
  test.skip(!ADMIN_EMAIL, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run this test');
  await adminLogin(page);
  await page.goto(`${API}/admin/collections/dishes`);
  await page.getByRole('link', { name: 'Bruschetta' }).click();
  const dishUrl = page.url();
  const field = page.locator('#f-placements-takeaway-price');
  const before = await field.inputValue();
  const price = ((1000 + Math.floor(Math.random() * 900)) / 100).toFixed(2);

  try {
    await field.fill(price);
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(page.getByText('Published.')).toBeVisible();

    const site = await context.newPage();
    await site.goto('/menu/takeaway');
    await expect(site.getByText(`$${price}`).first()).toBeVisible();
  } finally {
    await page.goto(dishUrl);
    await page.locator('#f-placements-takeaway-price').fill(before);
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
  }
});
