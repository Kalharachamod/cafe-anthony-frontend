import { expect, type Page } from '@playwright/test';

export const API = process.env.E2E_API_URL ?? 'http://localhost:8081';
export const MAILPIT = process.env.E2E_MAILPIT_URL ?? 'http://localhost:8025';
export const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL;
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;

/** Logs in to the backend's staff area in this page. */
export async function adminLogin(page: Page) {
  await page.goto(`${API}/admin/login`);
  await page.getByLabel('Username or email').fill(ADMIN_EMAIL!);
  await page.getByLabel('Password').fill(ADMIN_PASSWORD!);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(`${API}/admin`);
}

type Mail = { Subject: string; To: { Address: string }[]; ReplyTo: { Address: string }[] };

/** Emails in Mailpit that mention a text (e.g. a reference number). */
export async function mailsAbout(text: string): Promise<Mail[]> {
  const res = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`"${text}"`)}`);
  return (await res.json()).messages ?? [];
}

/** A date some days from today, as YYYY-MM-DD. */
export function inDays(n: number) {
  return new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
}
