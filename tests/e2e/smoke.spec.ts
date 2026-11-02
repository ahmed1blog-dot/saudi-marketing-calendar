import { expect, test } from '@playwright/test';

// The date is pinned so the assertions don't drift with the real calendar.
const PAGE = '/?today=2026-11-02';

test('loads in Arabic RTL with the next season and its prep window', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(PAGE);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('التقويم التسويقي السعودي');
  const hero = page.locator('.next');
  await expect(hero.getByRole('heading', { level: 2 })).toContainText('11.11');
  await expect(hero).toContainText('ابدأ التحضير الآن');
  await expect(hero.locator('.count b')).toHaveText('9');
  expect(errors).toEqual([]);
});

test('year grid → card with dates, countdown, prep window and 3 ideas', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: /اليوم الوطني.*23 سبتمبر 2026/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'اليوم الوطني' })).toBeVisible();
  await expect(dialog).toContainText('1448');
  await expect(dialog).toContainText('ابدأ قبل 30 يوماً');
  await expect(dialog.locator('ol li')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('category filter and upcoming view', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('[data-cat="religious"]').click();
  await expect(page.locator('.mlist .ev .dot.cat-payday')).toHaveCount(0);
  await expect(page.locator('.mlist .ev .dot.cat-religious').first()).toBeVisible();
  await page.locator('[data-key="upcoming"]').click();
  const first = page.locator('.list .row').first();
  await expect(first).toBeVisible();
  await expect(page.locator('.list .row .dot:not(.cat-religious)')).toHaveCount(0);
  await expect(page.locator('.badge').first()).toHaveText('تقريبي');
});

test('subscribe links point to webcal and Google', async ({ page }) => {
  await page.goto(PAGE);
  const apple = page.locator('[data-sub="apple-all"]');
  await expect(apple).toHaveAttribute('href', /^webcal:\/\/.+\/ics\/all\.ics$/);
  await expect(page.locator('[data-sub="google-religious"]')).toHaveAttribute('href', /^https:\/\/calendar\.google\.com\/calendar\/render\?cid=webcal%3A%2F%2F.+religious\.ics$/);
  const ics = await page.request.get('/ics/all.ics');
  expect(ics.ok()).toBe(true);
  expect(await ics.text()).toContain('BEGIN:VCALENDAR');
});

test('switches to English LTR and the year changes', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Switch to English' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Saudi Marketing Calendar');
  await page.locator('[data-key="2027"]').click();
  await expect(page.getByRole('button', { name: /Ramadan begins.*8 February 2027/ })).toBeVisible();
});

test('no network request leaves for third parties except the GitHub star count', async ({ page }) => {
  const hosts = new Set<string>();
  page.on('request', (r) => hosts.add(new URL(r.url()).host));
  await page.goto(PAGE);
  await page.waitForLoadState('networkidle');
  for (const h of hosts) expect(['localhost:4173', 'api.github.com']).toContain(h);
});
