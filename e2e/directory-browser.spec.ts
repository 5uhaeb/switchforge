import { expect, test } from './support';

test('the directory filters by category, tool type and query, then resets', async ({ page }) => {
  await page.goto('/tools/');
  const filter = page.getByRole('searchbox', { name: 'Filter tools' });
  await page.getByLabel('Category', { exact: true }).selectOption('pdf');
  await page.getByLabel('Tool type').selectOption('primary');
  const results = page.getByRole('region', { name: 'Filter tools' });
  await expect(results.getByRole('status')).toHaveText('71 matching tools');
  await filter.fill('merge pdf');
  await expect(results.locator('a[href="/pdf/merge-pdf/"]')).toBeVisible();
  await filter.fill('zzzzqqqqxxvv');
  await expect(results.getByRole('status')).toHaveText('0 matching tools');
  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect(filter).toHaveValue('');
  await expect(results).toHaveCount(0);
  await expect(page.locator('#pdf')).toBeVisible();
});
