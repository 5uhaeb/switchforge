import { expect, openTool, test, watchPage } from '@e2e/support';

test('edits a table, filters without deleting rows, undoes and downloads', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'data/csv-studio');
  await page.getByRole('button', { name: 'Load sample' }).click();
  await page.getByRole('button', { name: 'Open in editor' }).click();
  const cell = page.getByRole('textbox', { name: 'Row 1, column 2', exact: true });
  await expect(cell).toHaveValue('Avery');
  await cell.fill('New name');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(cell).toHaveValue('Avery');
  await page.getByRole('searchbox', { name: 'Find rows' }).fill('Mei');
  await expect(page.getByText('1 of 2 rows · 3 columns')).toBeVisible();
  await page.getByRole('searchbox', { name: 'Find rows' }).fill('');
  await page.getByRole('button', { name: 'Add row', exact: true }).click();
  await expect(page.getByText('3 of 3 rows · 3 columns')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  expect((await download).suggestedFilename()).toBe('edited.csv');
  watch.assertClean();
});
