import { expect, test } from '@playwright/test';
import { categories } from '../src/content/categories';

test('dashboard category cards expose every category and open its index', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('[data-category-cards]');
  await expect(cards.getByRole('link')).toHaveCount(categories.length);
  for (const category of categories) {
    await expect(cards.locator(`a[href="/${category.id}/"]`)).toBeVisible();
  }
  const pdf = cards.locator('a[href="/pdf/"]');
  await pdf.focus();
  await expect(pdf).toBeFocused();
  await pdf.press('Enter');
  await expect(page).toHaveURL(/\/pdf\/$/);
  await expect(page.locator('h1')).toBeVisible();
});
